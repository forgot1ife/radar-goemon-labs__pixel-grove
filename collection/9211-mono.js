window.pixelBatch("9211-mono",[
function(){
const gui_ranking_podium_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  function drawPolyOutlined(pts, shadeFn, lw = 2.6) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    for (let y = Math.floor(y0 - lw - 1); y <= Math.ceil(y1 + lw + 1); y++) {
      for (let x = Math.floor(x0 - lw - 1); x <= Math.ceil(x1 + lw + 1); x++) {
        if (inPoly(x, y, pts)) setPx(x, y, shadeFn(x, y));
        else {
          for (let i = 0; i < pts.length; i++) {
            const a = pts[i], b = pts[(i + 1) % pts.length];
            if (distSeg(x, y, a[0], a[1], b[0], b[1]) <= lw) { setPx(x, y, 1); break; }
          }
        }
      }
    }
  }

  function drawRectBox(x0, y0, x1, y1, shadeFn, lw = 2.6) {
    drawPolyOutlined([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], shadeFn, lw);
  }

  function drawStar5(cx, cy, rOut, rIn) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * (Math.PI / 5);
      const r = (i % 2 === 0) ? rOut : rIn;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    drawPolyOutlined(pts, (x, y) => (y < cy + 1 ? 2 : (bayer(x, y) < 0.72 ? 2 : 1)), 1.8);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = cx | 0, y0 = cy | 0;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(x0 + i, y0 - 1, 1); setPx(x0 + i, y0 + 1, 1);
      setPx(x0 - 1, y0 + i, 1); setPx(x0 + 1, y0 + i, 1);
    }
    setPx(x0 - r - 2, y0, 1); setPx(x0 + r + 2, y0, 1);
    setPx(x0, y0 - r - 2, 1); setPx(x0, y0 + r + 2, 1);
    for (let i = -r; i <= r; i++) { setPx(x0 + i, y0, 2); setPx(x0, y0 + i, 2); }
  }

  const base = new Uint8Array(N);

  function buildPodium() {
    buf.fill(0);

    // 1. 2nd Place (Left, silver bright woodcut block)
    drawRectBox(21, 82, 56, 126, (x, y) => {
      if (y < 90) return 2;
      if (y === 91) return 1;
      const u = (x - 21) / 35;
      return bayer(x, y) < (0.88 - u * 0.28 - (y - 90) / 140) ? 2 : 1;
    }, 2.6);
    // Top cap overhang
    drawRectBox(18, 79, 57, 87, (x, y) => (y < 83 ? 2 : (bayer(x, y) < 0.68 ? 2 : 1)), 2.2);
    // Recessed side shadow line & Roman numeral II mark
    for (let y = 98; y <= 116; y++) {
      for (const bx of [33, 42]) {
        for (let dx = -1; dx <= 1; dx++) setPx(bx + dx, y, 1);
      }
    }
    for (let x = 30; x <= 45; x++) { setPx(x, 98, 1); setPx(x, 116, 1); }

    // 2. 3rd Place (Right, darker bronze cross-hatched block)
    drawRectBox(100, 94, 135, 126, (x, y) => {
      if (y < 101) return bayer(x, y) < 0.72 ? 2 : 1;
      const cross = hatch(x, y, 4, 1, 1, 1) || hatch(x, y, 4, 1, -1, 1);
      if (x > 125 || y > 119) return 1;
      return cross ? 1 : (bayer(x, y) < 0.42 ? 2 : 1);
    }, 2.6);
    drawRectBox(99, 91, 138, 98, (x, y) => (y < 94 ? 2 : (hatch(x, y, 3, 1, -1, 1) ? 1 : 2)), 2.2);
    // Small white diamond emblem for 3rd place
    drawPolyOutlined([[118, 105], [125, 112], [118, 119], [111, 112]], () => 2, 2.0);
    setPx(118, 112, 1);

    // 3. 1st Place (Center, tallest regal gold-style pedestal)
    drawRectBox(55, 62, 101, 126, (x, y) => {
      if (y < 71) return 2;
      const u = (x - 55) / 46;
      const v = (y - 62) / 64;
      if (u < 0.16) return 2;
      if (u > 0.82) return hatch(x, y, 4, 1, 1, 1) ? 1 : 2;
      return bayer(x, y) < (0.82 - u * 0.25 - v * 0.2) ? 2 : 1;
    }, 2.8);
    // Ornate cornice ledge
    drawRectBox(51, 58, 105, 68, (x, y) => (y < 63 ? 2 : (bayer(x, y) < 0.55 ? 2 : 1)), 2.4);
    // Recessed decorative frame on front of 1st place block
    drawRectBox(62, 74, 94, 116, (x, y) => {
      if (x < 65 || y < 77) return 1;
      return hatch(x, y, 4, 1, -1, 1) ? 1 : (bayer(x, y) < 0.62 ? 2 : 1);
    }, 2.0);
    // Iconic embossed #1 star badge
    drawStar5(78, 95, 12.5, 5.4);

    // 4. Heavy stone plinth base slab spanning entire podium
    drawRectBox(16, 125, 140, 134, (x, y) => {
      if (y < 128) return bayer(x, y) < 0.72 ? 2 : 1;
      return 1;
    }, 2.6);

    base.set(buf);
  }

  function drawCrown(oy) {
    // Classic 3-point regal crown hovering above 1st place
    const pts = [
      [58, 49 + oy],
      [53, 27 + oy],
      [68, 37 + oy],
      [78, 21 + oy],
      [88, 37 + oy],
      [103, 27 + oy],
      [98, 49 + oy]
    ];
    drawPolyOutlined(pts, (x, y) => {
      if (y > 43 + oy) {
        return hatch(x, y, 3, 1, 1, 1) ? 1 : 2;
      }
      if (x < 78) return bayer(x, y) < 0.94 ? 2 : 1;
      return bayer(x, y) < (0.76 - (x - 78) / 80) ? 2 : 1;
    }, 2.6);

    // Base band & jewel studs
    drawRectBox(57, 43 + oy, 99, 50 + oy, (x, y) => (y < 46 + oy ? 2 : 1), 2.0);
    // Central diamond jewel on crown band
    drawPolyOutlined([[78, 33 + oy], [83, 39 + oy], [78, 44 + oy], [73, 39 + oy]], (x, y) => (x < 78 ? 2 : 1), 1.8);

    // Three round pearl finials on crown tips
    const pearls = [[53, 24 + oy], [78, 19 + oy], [103, 24 + oy]];
    for (const [px, py] of pearls) {
      for (let j = -5; j <= 5; j++) {
        for (let i = -5; i <= 5; i++) {
          const d = Math.hypot(i, j);
          if (d <= 4.8 && d > 2.8) setPx(px + i, py + j, 1);
          else if (d <= 2.8) setPx(px + i, py + j, (i < 1 && j < 1) ? 2 : 1);
        }
      }
    }
  }

  buildPodium();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    buf.set(base);

    const bob = Math.round(Math.sin(ph) * 3.5);
    drawCrown(bob - 1);

    // Twinkling stars celebrating the champion
    const s1 = Math.max(0, Math.sin(ph * 2));
    const s2 = Math.max(0, Math.sin(ph * 2 + Math.PI * 0.7));
    const s3 = Math.max(0, Math.sin(ph * 2 + Math.PI * 1.4));
    if (s1 > 0.25) drawSparkle(40, 32, Math.round(7 * s1));
    if (s2 > 0.25) drawSparkle(118, 36, Math.round(7 * s2));
    if (s3 > 0.25) drawSparkle(78, 94, Math.round(6 * s3));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_ranking_podium_mono;
},
function(){
const gui_gacha_ticket_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  function inStar5(lx, ly, rOut, rIn) {
    // Fast exact angular polygon test for centered 5-pointed star
    const ang = Math.atan2(ly, lx) + Math.PI / 2;
    const step = Math.PI / 5;
    let a = ((ang % (step * 2)) + step * 2) % (step * 2);
    if (a > step) a = step * 2 - a;
    const x1 = 0, y1 = -rOut;
    const x2 = Math.sin(step) * rIn, y2 = -Math.cos(step) * rIn;
    const r = Math.hypot(lx, ly);
    const px = Math.sin(a) * r, py = -Math.cos(a) * r;
    // Cross product sign relative to edge (x1,y1)->(x2,y2)
    return (x2 - x1) * (py - y1) - (y2 - y1) * (px - x1) >= 0;
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = cx | 0, y0 = cy | 0;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(x0 + i, y0 - 1, 1); setPx(x0 + i, y0 + 1, 1);
      setPx(x0 - 1, y0 + i, 1); setPx(x0 + 1, y0 + i, 1);
    }
    setPx(x0 - r - 2, y0, 1); setPx(x0 + r + 2, y0, 1);
    setPx(x0, y0 - r - 2, 1); setPx(x0, y0 + r + 2, 1);
    for (let i = -r; i <= r; i++) { setPx(x0 + i, y0, 2); setPx(x0, y0 + i, 2); }
  }

  // Ticket half-dimensions in local unrotated coordinates
  const HW = 59;
  const HH = 33;
  const NOTCH_R = 11.5;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    // Gentle floating tilt wobble & subtle vertical bob
    const ang = -0.38 + Math.sin(ph) * 0.08;
    const ca = Math.cos(-ang);
    const sa = Math.sin(-ang);
    const CX = 78;
    const CY = 78 + Math.round(Math.sin(ph * 2) * 2.5);

    // Sweeping shimmer band crossing ticket horizontally in local space
    const sheenU = -85 + (f / 48) * 170;

    // Slight drop shadow offset for crisp lifted premium feel
    for (let y = 16; y <= 140; y++) {
      for (let x = 10; x <= 146; x++) {
        // Inverse-rotate into ticket local coordinates
        const dx = x - CX;
        const dy = y - CY;
        const u = dx * ca - dy * sa;
        const v = dx * sa + dy * ca;

        const au = Math.abs(u);
        const av = Math.abs(v);
        if (au > HW + 4 || av > HH + 4) continue;

        // Punch-out semicircular side notches at both ends (u = ±HW, v = 0)
        const dNotchL = Math.hypot(u + HW, v);
        const dNotchR = Math.hypot(u - HW, v);
        if (dNotchL < NOTCH_R - 2.6 || dNotchR < NOTCH_R - 2.6) continue;

        // Outer black ink outline (including crisp curve around punch-out notches)
        const onOuterEdge = au > HW || av > HH || dNotchL < NOTCH_R || dNotchR < NOTCH_R;
        if (onOuterEdge) {
          if (au <= HW + 2.8 && av <= HH + 2.8) setPx(x, y, 1);
          continue;
        }

        // Check sweeping diagonal golden-white glint band
        const sheenDist = Math.abs((u + v * 0.55) - sheenU);
        const inSheen = sheenDist < 8.5 || (sheenDist > 11.5 && sheenDist < 14.5);

        // Thick bright metallic outer frame border
        const borderDist = Math.min(HW - au, HH - av, dNotchL - NOTCH_R, dNotchR - NOTCH_R);
        if (borderDist < 7.2) {
          if (borderDist > 5.8) {
            setPx(x, y, 1);
          } else if (inSheen) {
            setPx(x, y, 2);
          } else if (v < 0 || u < -15) {
            setPx(x, y, bayer(x, y) < 0.92 ? 2 : 1);
          } else {
            setPx(x, y, hatch(x, y, 3, 1, 1, 1) ? 1 : 2);
          }
          continue;
        }

        // Perforated stub tear lines on left & right ends
        if ((Math.abs(u + 34) < 1.3 || Math.abs(u - 34) < 1.3) && Math.floor((v + 30) / 5) % 2 === 0) {
          setPx(x, y, 2);
          continue;
        }

        // Central prominent 5-pointed star emblem
        const inStarOuter = inStar5(u, v, 21.5, 9.8);
        const inStarInner = inStar5(u, v, 17.5, 7.6);
        if (inStarOuter && !inStarInner) {
          setPx(x, y, 1);
          continue;
        }
        if (inStarInner) {
          if (inSheen || (v < 2 && u < 4)) setPx(x, y, 2);
          else setPx(x, y, bayer(x, y) < 0.85 ? 2 : 1);
          continue;
        }

        // Subtle inner pinstripe frame border
        if (borderDist < 10.5 && borderDist > 9.0 && au < 32) {
          setPx(x, y, 2);
          continue;
        }

        // Ticket inner field: rich dark woodcut engraving with light sheen sparkle
        if (inSheen) {
          setPx(x, y, 2);
        } else if (au > 36) {
          // Slightly lighter stippled stub end tabs
          setPx(x, y, hatch(x, y, 4, 1, -1, 1) ? 2 : 1);
        } else {
          // Deep patterned premium dark velvet center behind bright white star
          const cross = hatch(x, y, 4, 1, 1, 1) || hatch(x, y, 4, 1, -1, 1);
          const tone = 0.24 - Math.hypot(u, v) / 140;
          setPx(x, y, cross ? 1 : (bayer(x, y) < tone ? 2 : 1));
        }
      }
    }

    // Crisp rim sparkle glints orbiting the premium ticket
    const sp1 = Math.max(0, Math.sin(ph * 2));
    const sp2 = Math.max(0, Math.sin(ph * 2 + Math.PI * 0.8));
    if (sp1 > 0.25) drawSparkle(116, 36, Math.round(7 * sp1));
    if (sp2 > 0.25) drawSparkle(42, 114, Math.round(6 * sp2));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_gacha_ticket_mono;
},
function(){
const gui_stamina_bolt_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  const CX = 78;
  const CY = 78;
  const baseRing = new Uint8Array(N);

  function buildRing() {
    buf.fill(0);
    for (let y = 16; y <= 140; y++) {
      for (let x = 16; x <= 140; x++) {
        const dx = x - CX;
        const dy = y - CY;
        const r = Math.hypot(dx, dy);
        if (r > 58.5) continue;

        const lum = (dx * -0.62 + dy * -0.78) / Math.max(1, r);

        if (r > 55.4) {
          setPx(x, y, 1);
        } else if (r >= 46.8) {
          if (r < 48.3 || r > 54.0) setPx(x, y, 1);
          else if (lum > 0.35) setPx(x, y, 2);
          else if (lum < -0.3) setPx(x, y, hatch(x, y, 3, 1, 1, 1) ? 1 : 2);
          else setPx(x, y, bayer(x, y) < (0.68 + lum * 0.3) ? 2 : 1);
        } else if (r >= 44.0) {
          setPx(x, y, 1);
        } else {
          // Dark radial energy chamber
          const cross = hatch(x, y, 4, 1, 1, 1) || hatch(x, y, 4, 1, -1, 1);
          const core = clamp(1 - r / 44, 0, 1);
          setPx(x, y, (cross && core < 0.72) ? 1 : (bayer(x, y) < (0.14 + core * 0.32) ? 2 : 1));
        }
      }
    }

    // 4 cardinal gauge tabs riveted onto outer circle
    const tabs = [[78, 25], [131, 78], [78, 131], [25, 78]];
    for (const [tx, ty] of tabs) {
      for (let j = -5; j <= 5; j++) {
        for (let i = -5; i <= 5; i++) {
          if (Math.abs(i) <= 4 && Math.abs(j) <= 4) {
            setPx(tx + i, ty + j, (Math.abs(i) === 4 || Math.abs(j) === 4) ? 1 : 2);
          }
        }
      }
      setPx(tx + 1, ty + 1, 1);
    }

    baseRing.set(buf);
  }

  function drawCrackArc(x0, y0, x1, y1, jag) {
    const mx = (x0 + x1) / 2 + jag;
    const my = (y0 + y1) / 2 - jag * 0.7;
    const pts = [[x0, y0], [mx, my], [x1, y1]];
    for (let i = 0; i < 2; i++) {
      const a = pts[i], b = pts[i + 1];
      const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * (k / n));
        const y = Math.round(a[1] + (b[1] - a[1]) * (k / n));
        setPx(x, y, 2);
        setPx(x + 1, y, 2);
      }
    }
  }

  buildRing();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (f / 24) * Math.PI * 2;
    buf.set(baseRing);

    // Pulsing concentric shockwave energy ring inside the chamber
    const rp = (f % 12) / 12;
    const rr = 14 + rp * 28;
    for (let y = 34; y <= 122; y++) {
      for (let x = 34; x <= 122; x++) {
        const d = Math.hypot(x - CX, y - CY);
        if (d < 43 && Math.abs(d - rr) < 1.8) {
          setPx(x, y, bayer(x, y) < (1 - rp * 0.65) ? 2 : 1);
        }
      }
    }

    // Energetic jitter pulse scale on iconic central lightning bolt
    const pulse = 1 + Math.sin(ph * 2) * 0.055;
    const rawBolt = [
      [88, 17],
      [50, 82],
      [75, 82],
      [64, 139],
      [108, 70],
      [82, 70]
    ];
    const bolt = rawBolt.map(([px, py]) => [
      CX + (px - CX) * pulse,
      CY + (py - CY) * pulse
    ]);

    // Bold black ink halo + crisp beveled pure-white lightning bolt
    for (let y = 12; y <= 144; y++) {
      for (let x = 42; x <= 116; x++) {
        if (inPoly(x, y, bolt)) {
          // Top-left bright face vs lower-right crisp hatched bevel
          const rightShade = x > 86 && y < 74;
          const lowerShade = (y > 96 && x > 74) || (x > 96);
          if (rightShade || lowerShade) {
            setPx(x, y, hatch(x, y, 3, 1, -1, 1) ? 1 : 2);
          } else {
            setPx(x, y, 2);
          }
        } else {
          for (let i = 0; i < bolt.length; i++) {
            const a = bolt[i], b = bolt[(i + 1) % bolt.length];
            const d = distSeg(x, y, a[0], a[1], b[0], b[1]);
            if (d <= 3.0) { setPx(x, y, 1); break; }
            else if (d <= 4.6 && buf[y * S + x] === 1) {
              // Subtle bright energy edge halo separating bolt from dark inner circle
              setPx(x, y, bayer(x, y) < 0.72 ? 2 : 1);
            }
          }
        }
      }
    }

    // Crisp zapping electric arcs jumping out on alternating beats
    if (f % 6 < 3) {
      drawCrackArc(51, 57, 42, 46, (f % 12 < 6) ? 4 : -4);
      drawCrackArc(103, 98, 114, 110, (f % 12 < 6) ? -4 : 4);
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_stamina_bolt_mono;
},
function(){
const gui_friend_heart_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  // Classic plump heart SDF in normalized coordinates
  function heartVal(u, v) {
    // Flip v so lobes are top (-v), tip bottom (+v)
    const x = Math.abs(u);
    const y = -v + 0.14;
    if (y + x > 1.0) {
      return Math.hypot(x - 0.25, y - 0.75) - Math.SQRT2 / 4;
    }
    const a = x - 0.5;
    const b = y - 0.5;
    const m = Math.max(x + y, 0.0) * 0.5;
    return Math.sqrt(Math.min(x * x + (y - 1) * (y - 1), (x - m) * (x - m) + (y - m) * (y - m))) * (x - y < 0 ? -1 : 1);
  }

  function drawHeart(cx, cy, scale, darkMode) {
    const span = Math.ceil(scale * 1.45);
    const pad = 3.2;
    for (let y = Math.floor(cy - span); y <= Math.ceil(cy + span); y++) {
      for (let x = Math.floor(cx - span); x <= Math.ceil(cx + span); x++) {
        // Explicit algebraic heart field gives super crisp plump curves
        const nx = (x - cx) / scale;
        const ny = -(y - cy) / scale + 0.18;
        const a = nx * nx + ny * ny - 0.64;
        const f = a * a * a - nx * nx * ny * ny * ny;

        if (f > 0.095) continue;

        if (f > 0.0) {
          setPx(x, y, 1);
          continue;
        }

        // Specular crescent on upper-left lobe
        const specL = Math.hypot((nx + 0.36) * 1.4, (ny - 0.38) * 1.15);
        const specDot = Math.hypot(nx + 0.44, ny - 0.12);
        if (specL < 0.25 && ny > 0.2) {
          setPx(x, y, 2);
          continue;
        }
        if (specDot < 0.08) {
          setPx(x, y, 2);
          continue;
        }

        if (darkMode) {
          // Foreground rich ink-hatched heart with sculpted volume
          const lum = -nx * 0.38 + ny * 0.55;
          if (lum > 0.42) {
            setPx(x, y, bayer(x, y) < 0.72 ? 2 : 1);
          } else if (lum < -0.18) {
            const cross = hatch(x, y, 4, 1, 1, 1) || hatch(x, y, 4, 1, -1, 1);
            setPx(x, y, cross || lum < -0.45 ? 1 : 2);
          } else {
            setPx(x, y, hatch(x, y, 3, 1, -1, 1) ? 1 : 2);
          }
        } else {
          // Companion lighter stippled heart
          const lum = -nx * 0.32 + ny * 0.55;
          if (lum > 0.18) {
            setPx(x, y, bayer(x, y) < 0.90 ? 2 : 1);
          } else if (lum < -0.35) {
            setPx(x, y, hatch(x, y, 4, 1, 1, 1) ? 1 : 2);
          } else {
            setPx(x, y, bayer(x, y) < 0.66 ? 2 : 1);
          }
        }
      }
    }
    void heartVal;
    void pad;
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = cx | 0, y0 = cy | 0;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(x0 + i, y0 - 1, 1); setPx(x0 + i, y0 + 1, 1);
      setPx(x0 - 1, y0 + i, 1); setPx(x0 + 1, y0 + i, 1);
    }
    setPx(x0 - r - 2, y0, 1); setPx(x0 + r + 2, y0, 1);
    setPx(x0, y0 - r - 2, 1); setPx(x0, y0 + r + 2, 1);
    for (let i = -r; i <= r; i++) { setPx(x0 + i, y0, 2); setPx(x0, y0 + i, 2); }
  }

  const CX = 78;
  const CY = 78;
  const ringBase = new Uint8Array(N);

  function buildRing() {
    buf.fill(0);
    for (let y = 18; y <= 138; y++) {
      for (let x = 18; x <= 138; x++) {
        const dx = x - CX;
        const dy = y - CY;
        const r = Math.hypot(dx, dy);
        if (r < 44.5 || r > 57.5) continue;

        const lum = (dx * -0.65 + dy * -0.76) / Math.max(1, r);
        if (r < 47.4 || r > 54.8) {
          setPx(x, y, 1);
        } else if (lum > 0.35) {
          setPx(x, y, 2);
        } else if (lum < -0.35) {
          setPx(x, y, hatch(x, y, 3, 1, 1, 1) ? 1 : 2);
        } else {
          setPx(x, y, bayer(x, y) < (0.72 + lum * 0.3) ? 2 : 1);
        }
      }
    }
    ringBase.set(buf);
  }

  buildRing();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    buf.set(ringBase);

    // Alternating playful bounce pulses on the two overlapping hearts
    const b1 = Math.max(0, Math.sin(ph));
    const b2 = Math.max(0, Math.sin(ph + Math.PI));

    const leftScale = 30.0 + b1 * 3.0;
    const rightScale = 36.5 + b2 * 3.2;

    drawHeart(52, Math.round(85 - b1 * 4), leftScale, false);
    drawHeart(94, Math.round(73 - b2 * 4), rightScale, true);

    // Twinkling diamond sparkles around the golden ring
    const s1 = Math.max(0, Math.sin(ph * 2));
    const s2 = Math.max(0, Math.sin(ph * 2 + 2.1));
    const s3 = Math.max(0, Math.sin(ph * 2 + 4.2));
    if (s1 > 0.25) drawSparkle(120, 42, Math.round(8 * s1));
    if (s2 > 0.25) drawSparkle(36, 52, Math.round(7 * s2));
    if (s3 > 0.25) drawSparkle(106, 118, Math.round(6 * s3));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_friend_heart_mono;
},
function(){
const gui_craft_hammer_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = cx | 0, y0 = cy | 0;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(x0 + i, y0 - 1, 1); setPx(x0 + i, y0 + 1, 1);
      setPx(x0 - 1, y0 + i, 1); setPx(x0 + 1, y0 + i, 1);
    }
    setPx(x0 - r - 2, y0, 1); setPx(x0 + r + 2, y0, 1);
    setPx(x0, y0 - r - 2, 1); setPx(x0, y0 + r + 2, 1);
    for (let i = -r; i <= r; i++) { setPx(x0 + i, y0, 2); setPx(x0, y0 + i, 2); }
  }

  const CX = 78;
  const CY = 78;

  function drawGear(rot) {
    const teeth = 8;
    const step = (Math.PI * 2) / teeth;
    for (let y = 16; y <= 140; y++) {
      for (let x = 16; x <= 140; x++) {
        const dx = x - CX;
        const dy = y - CY;
        const r = Math.hypot(dx, dy);
        if (r > 61.5 || r < 24.5) continue;

        const a = Math.atan2(dy, dx) - rot;
        const m = ((a % step) + step) % step;
        const frac = m / step;
        // Trapezoidal gear tooth profile
        const toothHeight = (frac > 0.16 && frac < 0.56) ? 10.5
          : (frac > 0.08 && frac <= 0.16) ? ((frac - 0.08) / 0.08) * 10.5
          : (frac >= 0.56 && frac < 0.64) ? ((0.64 - frac) / 0.08) * 10.5
          : 0;

        const outerR = 47.0 + toothHeight;
        if (r > outerR + 2.8) continue;

        const lum = (dx * -0.62 + dy * -0.78) / Math.max(1, r);

        if (r > outerR || r < 27.2) {
          setPx(x, y, 1);
        } else if (r > 43.2 || r < 31.8) {
          // Outer toothed rim & inner hub collar
          if (lum > 0.35) setPx(x, y, 2);
          else if (lum < -0.35) setPx(x, y, hatch(x, y, 3, 1, 1, 1) ? 1 : 2);
          else setPx(x, y, bayer(x, y) < (0.72 + lum * 0.25) ? 2 : 1);
        } else {
          // Recessed dark cross-hatched gear web channel
          const cross = hatch(x, y, 4, 1, 1, 1) || hatch(x, y, 4, 1, -1, 1);
          setPx(x, y, cross || r > 41.5 ? 1 : (bayer(x, y) < 0.3 ? 2 : 1));
        }
      }
    }
  }

  // Pre-bake static crossed wrench & hammer overlay with crisp separation masks
  const toolsMask = new Uint8Array(N);
  const toolsVal = new Uint8Array(N);

  function buildTools() {
    toolsMask.fill(0);
    toolsVal.fill(0);

    // 1. Wrench / spanner running bottom-left -> upper-right (behind hammer)
    const WX = 78, WY = 78;
    const WUX = Math.SQRT1_2, WUY = -Math.SQRT1_2;
    const WNX = -WUY, WNY = WUX;

    for (let y = 20; y <= 136; y++) {
      for (let x = 20; x <= 136; x++) {
        const dx = x - WX, dy = y - WY;
        const s = dx * WUX + dy * WUY; // -52..+52
        const p = dx * WNX + dy * WNY;
        const ap = Math.abs(p);

        let inside = false;
        let outline = false;

        // Straight steel beam shaft
        if (Math.abs(s) <= 34 && ap <= 10.0) {
          inside = ap <= 7.0;
          outline = !inside;
        }
        // Upper-right & lower-left open U-shaped jaw heads
        for (const endS of [-40, 40]) {
          const sign = endS > 0 ? 1 : -1;
          const d = Math.hypot(s - endS, p);
          const inSlot = (s - endS) * sign > 0.5 && ap < 6.8;
          if (d <= 17.5 && !inSlot) {
            if (d <= 14.5 && !((s - endS) * sign > -1.5 && ap < 9.2)) {
              inside = true;
              outline = false;
            } else if (!inside) {
              outline = true;
            }
          }
        }

        if (!inside && !outline) continue;
        const i = y * S + x;
        toolsMask[i] = 1;
        if (outline) { toolsVal[i] = 1; continue; }
        // Sleek brushed metallic highlight strip
        if (p < -1.5) toolsVal[i] = 2;
        else if (p > 3.5) toolsVal[i] = hatch(x, y, 3, 1, 1, 1) ? 1 : 2;
        else toolsVal[i] = bayer(x, y) < 0.78 ? 2 : 1;
      }
    }

    // 2. Blacksmith's hammer running upper-left -> bottom-right (in front of wrench)
    const HX = 78, HY = 78;
    const HUX = Math.SQRT1_2, HUY = Math.SQRT1_2;
    const HNX = -HUY, HNY = HUX;

    for (let y = 18; y <= 138; y++) {
      for (let x = 18; x <= 138; x++) {
        const dx = x - HX, dy = y - HY;
        const s = dx * HUX + dy * HUY; // -46 head, +50 handle end
        const p = dx * HNX + dy * HNY;
        const ap = Math.abs(p);

        // Wooden handle (s: -34..52)
        if (s >= -34 && s <= 52 && ap <= 10.6) {
          const i = y * S + x;
          toolsMask[i] = 1;
          if (ap > 7.6 || s > 49.0) {
            toolsVal[i] = 1;
          } else {
            // Woodcut engraved longitudinal grain lines
            const lum = p < -1.0 ? 0.72 : 0.34;
            const grain = Math.abs(((p + 8) % 4.0) - 2.0) < 0.65;
            toolsVal[i] = grain ? 1 : (bayer(x, y) < lum ? 2 : 1);
          }
        }

        // Heavy steel hammerhead perched crosswise around s = -34
        const hs = s + 34;
        if (Math.abs(hs) <= 13.5 && ap <= 27.5) {
          const headTaper = (p > 12) ? (1 - (p - 12) / 22) : 1.0;
          const maxHs = 10.5 * headTaper;
          if (Math.abs(hs) <= maxHs + 3.0 && ap <= 26.0) {
            const i = y * S + x;
            toolsMask[i] = 1;
            if (Math.abs(hs) > maxHs || ap > 23.0) {
              toolsVal[i] = 1;
            } else if (hs < -2.5) {
              toolsVal[i] = 2; // bright top hammer strike face
            } else if (hs > 4.0) {
              toolsVal[i] = hatch(x, y, 3, 1, -1, 1) ? 1 : 2;
            } else {
              toolsVal[i] = bayer(x, y) < 0.68 ? 2 : 1;
            }
          }
        }
      }
    }
  }

  buildTools();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    // Smoothly rotating mechanical gear wheel behind crossed tools
    drawGear(ph);

    // Stamp crossed tools over rotating gear
    for (let i = 0; i < N; i++) {
      if (toolsMask[i]) buf[i] = toolsVal[i];
    }

    // Metallic glint sparkles popping on hammerhead & wrench jaw
    const s1 = Math.max(0, Math.sin(ph * 2));
    const s2 = Math.max(0, Math.sin(ph * 2 + Math.PI * 0.85));
    if (s1 > 0.25) drawSparkle(44, 42, Math.round(8 * s1));
    if (s2 > 0.25) drawSparkle(114, 46, Math.round(7 * s2));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_craft_hammer_mono;
},
function(){
const gui_sound_bgm_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  const CX = 78;
  const CY = 78;
  const baseBtn = new Uint8Array(N);

  function buildButton() {
    buf.fill(0);
    for (let y = 14; y <= 142; y++) {
      for (let x = 14; x <= 142; x++) {
        const dx = x - CX;
        const dy = y - CY;
        const r = Math.hypot(dx, dy);
        if (r > 59.5) continue;

        const lum = (dx * -0.62 + dy * -0.78) / Math.max(1, r);

        if (r > 56.2) {
          setPx(x, y, 1);
        } else if (r >= 48.0) {
          // Outer metallic glossy button rim
          if (r < 49.5 || r > 54.8) setPx(x, y, 1);
          else if (lum > 0.35) setPx(x, y, 2);
          else if (lum < -0.35) setPx(x, y, hatch(x, y, 3, 1, 1, 1) ? 1 : 2);
          else setPx(x, y, bayer(x, y) < (0.68 + lum * 0.3) ? 2 : 1);
        } else {
          // Dark engraved speaker/disc button interior
          const cross = hatch(x, y, 4, 1, 1, 1) || hatch(x, y, 4, 1, -1, 1);
          const groove = Math.abs((r - 12) % 9.0) < 1.1 && r > 18 && r < 45;
          if (r > 44.5) {
            setPx(x, y, 1);
          } else if (groove) {
            setPx(x, y, bayer(x, y) < 0.35 ? 2 : 1);
          } else if (r < 42 && lum > 0.38 && r > 27) {
            // Crisp glossy upper-left inner disc reflection crescent
            setPx(x, y, (lum > 0.56 && r > 31 && r < 39) ? 2 : (bayer(x, y) < 0.65 ? 2 : 1));
          } else {
            setPx(x, y, cross ? 1 : (bayer(x, y) < (0.20 + Math.max(0, lum) * 0.16) ? 2 : 1));
          }
        }
      }
    }
    baseBtn.set(buf);
  }

  function drawNoteHead(cx, cy, rx, ry, ang) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    for (let y = Math.floor(cy - ry - 5); y <= Math.ceil(cy + ry + 5); y++) {
      for (let x = Math.floor(cx - rx - 5); x <= Math.ceil(cx + rx + 5); x++) {
        const u = ((x - cx) * ca - (y - cy) * sa) / rx;
        const v = ((x - cx) * sa + (y - cy) * ca) / ry;
        const d = Math.hypot(u, v);
        if (d > 1.32) continue;
        if (d > 1.0) setPx(x, y, 1);
        else if (u < 0.25 && v < 0.15) setPx(x, y, 2);
        else if (v > 0.5) setPx(x, y, hatch(x, y, 3, 1, -1, 1) ? 1 : 2);
        else setPx(x, y, bayer(x, y) < 0.85 ? 2 : 1);
      }
    }
  }

  function drawStemOrBeam(pts, lw) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    for (let y = Math.floor(y0 - lw - 1); y <= Math.ceil(y1 + lw + 1); y++) {
      for (let x = Math.floor(x0 - lw - 1); x <= Math.ceil(x1 + lw + 1); x++) {
        if (inPoly(x, y, pts)) {
          setPx(x, y, y < y0 + 8 ? 2 : (x < x0 + (x1 - x0) * 0.7 ? 2 : (bayer(x, y) < 0.75 ? 2 : 1)));
        } else {
          for (let i = 0; i < pts.length; i++) {
            const a = pts[i], b = pts[(i + 1) % pts.length];
            if (distSeg(x, y, a[0], a[1], b[0], b[1]) <= lw) { setPx(x, y, 1); break; }
          }
        }
      }
    }
  }

  buildButton();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    buf.set(baseBtn);

    // Pulsing rhythmic soundwave arcs expanding inside button rim
    const wp = (f % 18) / 18;
    const wr = 24 + wp * 20;
    for (let y = 32; y <= 124; y++) {
      for (let x = 32; x <= 124; x++) {
        const dx = x - CX, dy = y - CY;
        const r = Math.hypot(dx, dy);
        if (r > 46) continue;
        if (Math.abs(r - wr) < 1.5 && Math.abs(Math.atan2(dy, dx)) < 1.2 || Math.abs(Math.atan2(dy, dx)) > 1.94) {
          if (Math.abs(r - wr) < 1.5 && bayer(x, y) < (1 - wp * 0.7)) setPx(x, y, 2);
        }
      }
    }

    // Playful bouncing beamed pair of eighth notes
    const bL = Math.round(Math.sin(ph * 2) * 3.5);
    const bR = Math.round(Math.sin(ph * 2 + 0.8) * 3.5);

    const lx = 57, ly = 99 + bL;
    const rx = 95, ry = 89 + bR;
    const topLY = 52 + bL;
    const topRY = 42 + bR;

    // Thick connecting beam
    drawStemOrBeam([[lx + 4, topLY], [rx + 12, topRY], [rx + 12, topRY + 13], [lx + 4, topLY + 13]], 2.8);
    // Vertical stems
    drawStemOrBeam([[lx + 4, topLY + 2], [lx + 11, topLY + 2], [lx + 11, ly], [lx + 4, ly]], 2.6);
    drawStemOrBeam([[rx + 5, topRY + 2], [rx + 12, topRY + 2], [rx + 12, ry], [rx + 5, ry]], 2.6);

    // Note heads
    drawNoteHead(lx, ly, 12.5, 9.5, -0.35);
    drawNoteHead(rx, ry, 12.5, 9.5, -0.35);

    // Crisp musical highlight bar along upper beam
    for (let i = 0; i <= 38; i++) {
      const t = i / 38;
      setPx(Math.round(lx + 7 + (rx - lx + 1) * t), Math.round(topLY + 4 + (topRY - topLY) * t), 2);
    }

    // Small upbeat diamond note sparkle near upper-right edge
    const sp = Math.max(0, Math.sin(ph * 2));
    if (sp > 0.3) {
      const sr = Math.round(6 * sp);
      for (let i = -sr; i <= sr; i++) { setPx(116 + i, 44, 2); setPx(116, 44 + i, 2); }
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_sound_bgm_mono;
},
function(){
const fx_water_splash_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  function drawDrop(cx, cy, r, ang) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const span = Math.ceil(r * 2.4 + 4);
    for (let y = Math.floor(cy - span); y <= Math.ceil(cy + span); y++) {
      for (let x = Math.floor(cx - span); x <= Math.ceil(cx + span); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca - dy * sa) / r;
        const v = (dx * sa + dy * ca) / r;
        const tailFactor = u < 0 ? Math.max(0.08, 1 + u * 0.58) : 1.0;
        const d = u < 0 ? (u * u * 0.42 + (v / tailFactor) * (v / tailFactor)) : (u * u + v * v);
        if (d > 1.8) continue;
        if (d > 1.0) setPx(x, y, 1);
        else if (u > 0.1 && v < 0.08) setPx(x, y, 2);
        else setPx(x, y, bayer(x, y) < 0.72 ? 2 : 1);
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = cx | 0, y0 = cy | 0;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(x0 + i, y0 - 1, 1); setPx(x0 + i, y0 + 1, 1);
      setPx(x0 - 1, y0 + i, 1); setPx(x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { setPx(x0 + i, y0, 2); setPx(x0, y0 + i, 2); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    buf.fill(0);

    const CX = 78;
    const BASE_Y = 104;

    // 1. Rear shaded hollow of water crown ring
    for (let y = 78; y <= 114; y++) {
      for (let x = 34; x <= 122; x++) {
        const u = (x - CX) / 42;
        const v = (y - BASE_Y) / 13;
        const d = Math.hypot(u, v);
        if (d > 1.06 || v > 0.2) continue;
        if (d > 0.90) setPx(x, y, 1);
        else setPx(x, y, hatch(x, y, 3, 1, 1, 1) ? 1 : (bayer(x, y) < 0.38 ? 2 : 1));
      }
    }

    // 2. Sculpted distinct royal-crown wave fingers leaping upward
    const prongs = [
      [-1.02, 34, -12],
      [-0.68, 46, -8],
      [-0.34, 41, -3],
      [0.00, 52, 0],
      [0.34, 44, 4],
      [0.68, 48, 9],
      [1.02, 35, 12]
    ];

    for (let pass = 0; pass < 2; pass++) {
      const outlineOnly = pass === 0;
      const pad = outlineOnly ? 2.6 : 0.0;

      for (let i = 0; i < prongs.length; i++) {
        const [angN, baseH, flare] = prongs[i];
        const surge = Math.sin(ph * 2 + i * 1.05) * 6.5;
        const h = baseH + surge;
        const rootX = CX + angN * 36;
        const rootY = BASE_Y + (1 - Math.min(1, angN * angN)) * 8 - 1;
        const steps = 26;

        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const cx = rootX + flare * t * t;
          const cy = rootY - h * t;
          // Distinct narrow tapered tips with plump foamy crest pearls at apex
          const hw = (8.8 * (1 - t * 0.65) + (t > 0.8 ? 1.8 * Math.sin(((t - 0.8) / 0.2) * Math.PI) : 0)) + pad;
          const rInt = Math.ceil(hw);

          for (let dy = -rInt; dy <= rInt; dy++) {
            for (let dx = -rInt; dx <= rInt; dx++) {
              if (dx * dx + dy * dy > hw * hw) continue;
              const px = Math.round(cx + dx);
              const py = Math.round(cy + dy);
              if (outlineOnly) {
                setPx(px, py, 1);
              } else {
                if (t > 0.66 || dx < -hw * 0.22) {
                  setPx(px, py, 2);
                } else if (dx > hw * 0.34) {
                  setPx(px, py, hatch(px, py, 4, 1, -1, 1) ? 1 : 2);
                } else {
                  setPx(px, py, bayer(px, py) < (0.48 + t * 0.45) ? 2 : 1);
                }
              }
            }
          }
        }
      }
    }

    // 3. Churning lower splashing water skirt & curved foam collar ripples
    for (let y = 94; y <= 128; y++) {
      for (let x = 28; x <= 128; x++) {
        const u = (x - CX) / 45;
        const wave = Math.sin(u * Math.PI * 5 + ph) * 2.2;
        const topEdge = 97 + (1 - Math.min(1, u * u)) * 6 + wave;
        const botEdge = 114 + Math.sqrt(Math.max(0, 1 - u * u)) * 12;
        if (Math.abs(u) > 1.04 || y < topEdge || y > botEdge) continue;

        if (y > botEdge - 2.8 || Math.abs(u) > 0.96) {
          setPx(x, y, 1);
        } else if (y < topEdge + 5.8) {
          setPx(x, y, 2);
        } else if (y > botEdge - 7.5) {
          setPx(x, y, hatch(x, y, 3, 1, 1, 1) ? 1 : (bayer(x, y) < 0.35 ? 2 : 1));
        } else {
          setPx(x, y, bayer(x, y) < (0.64 - (y - topEdge) * 0.028) ? 2 : 1);
        }
      }
    }

    // Curved specular wave ripple lines hugging bottom splash bowl
    for (let x = 38; x <= 118; x++) {
      const u = (x - CX) / 40;
      const ry = Math.round(115 + Math.sqrt(Math.max(0, 1 - u * u)) * 6);
      if (Math.abs(Math.sin(u * Math.PI * 3 + ph)) > 0.25) setPx(x, ry, 2);
    }

    // 4. Tightly framed teardrop water droplets bursting around crown apex (stays ~80-84% occ)
    const drops = [
      [-1.55, 0.05, 4.6],
      [-0.95, 0.32, 4.2],
      [-0.35, 0.58, 4.8],
      [0.25, 0.16, 4.4],
      [0.85, 0.45, 4.6],
      [1.45, 0.78, 4.2]
    ];
    for (const [spread, off, dr] of drops) {
      const t = ((f / 36) + off) % 1;
      const sx = CX + spread * 18;
      const sy = 56;
      const dx = sx + spread * t * 14;
      const dy = sy - t * 22 + t * t * 30;
      const ang = Math.atan2(-22 + 60 * t, spread * 14);
      const rNow = dr * Math.sin(t * Math.PI);
      if (rNow >= 2.1) drawDrop(dx, dy, rNow, ang);
    }

    // Crisp splash sparkle stars inside frame
    const s1 = Math.max(0, Math.sin(ph * 2));
    const s2 = Math.max(0, Math.sin(ph * 2 + 2.3));
    if (s1 > 0.3) drawSparkle(54, 34, Math.round(5 * s1));
    if (s2 > 0.3) drawSparkle(104, 38, Math.round(5 * s2));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_water_splash_mono;
},
function(){
const fx_leaf_burst_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  function drawLeaf(cx, cy, len, wid, ang, shadeDark) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const span = Math.ceil(len * 1.25 + 5);
    for (let y = Math.floor(cy - span); y <= Math.ceil(cy + span); y++) {
      for (let x = Math.floor(cx - span); x <= Math.ceil(cx + span); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca - dy * sa) / len; // -1 stem -> +1 pointed tip
        const v = (dx * sa + dy * ca) / wid;
        // Stem tail protruding cleanly from base
        if (u >= -1.25 && u < -0.82 && Math.abs(v) < 0.14) {
          setPx(x, y, 1);
          continue;
        }
        if (Math.abs(u) > 1.15 || Math.abs(v) > 1.35) continue;

        // Tapered pointed botanical leaf silhouette
        const edge = Math.sin(((u + 1) / 2) * Math.PI) * (1 - 0.18 * u);
        const av = Math.abs(v);
        if (u >= -1 && u <= 1 && av <= edge + 0.24) {
          if (av > edge || u < -0.92 || u > 0.94) {
            setPx(x, y, 1);
            continue;
          }
          // Crisp central midrib vein
          if (av < 0.09) {
            setPx(x, y, shadeDark ? 2 : 1);
            continue;
          }
          // Herringbone diagonal side veins
          const veinWave = Math.abs(((u * 3.8 - av * 1.6) % 1.0 + 1.0) % 1.0 - 0.5);
          if (veinWave < 0.07 && av < edge * 0.8) {
            setPx(x, y, shadeDark ? 2 : 1);
            continue;
          }
          // Sculpted two-tone leaf blade: sunlit upper half vs hatched shaded lower half
          if (v < 0) {
            setPx(x, y, shadeDark ? (bayer(x, y) < 0.72 ? 2 : 1) : 2);
          } else {
            if (shadeDark) {
              setPx(x, y, hatch(x, y, 3, 1, 1, 1) ? 1 : (bayer(x, y) < 0.45 ? 2 : 1));
            } else {
              setPx(x, y, hatch(x, y, 4, 1, -1, 1) ? 1 : (bayer(x, y) < 0.78 ? 2 : 1));
            }
          }
        }
      }
    }
  }

  function drawSwirlTrail(cx, cy, ph) {
    // Graceful bold swirling wind ribbons spiraling around center
    for (let arm = 0; arm < 2; arm++) {
      const baseA = ph + arm * Math.PI;
      for (let k = 0; k < 56; k++) {
        const t = k / 56;
        if (k % 12 >= 8) continue;
        const a = baseA + t * 3.3;
        const r = 10 + t * 44;
        const px = Math.round(cx + Math.cos(a) * r);
        const py = Math.round(cy + Math.sin(a) * r);
        setPx(px, py, 1); setPx(px + 1, py, 1);
        setPx(px, py + 1, 1);
        if (t < 0.72) { setPx(px + 1, py - 1, 2); setPx(px, py - 1, 1); }
      }
    }
  }

  const CX = 78;
  const CY = 78;
  // 8 swirling leaves along layered orbital radii
  const leaves = [
    [0.0, 0.0, 22, 11, 1, -0.3, true],
    [0.125, 42, 18, 8.8, 1.4, 0.5, false],
    [0.25, 34, 15.5, 7.6, -1.8, 1.2, true],
    [0.375, 46, 17.5, 8.5, 1.6, 2.1, false],
    [0.5, 29, 15, 7.2, -1.5, -2.4, true],
    [0.625, 44, 18, 8.8, 1.2, -1.2, false],
    [0.75, 36, 16, 7.8, -1.3, 0.1, true],
    [0.875, 43, 17, 8.4, 1.5, 2.8, false]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    // Wind spiral ribbons behind leaves
    drawSwirlTrail(CX, CY, ph);

    // Orbiting & spinning leaves radiating gracefully around the vortex
    for (let i = 0; i < leaves.length; i++) {
      const [off, orbitR, len, wid, spinDir, baseRot, dark] = leaves[i];
      if (i === 0) {
        // Central swirling hero leaf bobbing gently
        const lx = CX + Math.cos(ph) * 4;
        const ly = CY + Math.sin(ph) * 3;
        drawLeaf(lx, ly, len, wid, baseRot + ph, dark);
        continue;
      }
      const a = off * Math.PI * 2 + ph;
      const rPulse = orbitR + Math.sin(ph * 2 + i * 1.1) * 5.5;
      const lx = CX + Math.cos(a) * rPulse;
      const ly = CY + Math.sin(a) * rPulse;
      const rot = baseRot + a + (spinDir > 0 ? ph : -ph);
      drawLeaf(lx, ly, len, wid, rot, dark);
    }

    // Small crisp diamond pollen motes swirling gently
    for (let m = 0; m < 6; m++) {
      const a = m * (Math.PI / 3) - ph * 1.0;
      const r = 24 + (m % 2) * 28 + Math.sin(ph * 2 + m) * 4;
      const mx = Math.round(CX + Math.cos(a) * r);
      const my = Math.round(CY + Math.sin(a) * r);
      setPx(mx, my, 2);
      setPx(mx - 1, my, 1); setPx(mx + 1, my, 1);
      setPx(mx, my - 1, 1); setPx(mx, my + 1, 1);
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_leaf_burst_mono;
},
function(){
const fx_heart_pop_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  function drawHeart(cx, cy, scale, dark) {
    if (scale < 4) return;
    const span = Math.ceil(scale * 1.45) + 4;
    const x0 = Math.max(2, Math.floor(cx - span));
    const x1 = Math.min(S - 3, Math.ceil(cx + span));
    const y0 = Math.max(2, Math.floor(cy - span));
    const y1 = Math.min(S - 3, Math.ceil(cy + span));
    const w = x1 - x0 + 1;
    const h = y1 - y0 + 1;
    const local = new Uint8Array(w * h);

    // Fill exact interior mask first so morphological outline is razor-uniform on every heart size
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / scale;
        const ny = -(y - cy) / scale + 0.16;
        const a = nx * nx + ny * ny - 0.64;
        const f = a * a * a - nx * nx * ny * ny * ny;
        if (f <= 0.0) local[(y - y0) * w + (x - x0)] = 1;
      }
    }

    const rOut = scale > 20 ? 3 : 2;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const li = (y - y0) * w + (x - x0);
        if (local[li]) {
          const nx = (x - cx) / scale;
          const ny = -(y - cy) / scale + 0.16;
          if (Math.hypot((nx + 0.35) * 1.45, (ny - 0.36) * 1.15) < 0.25 && ny > 0.2) {
            setPx(x, y, 2);
            continue;
          }
          if (Math.hypot(nx + 0.43, ny - 0.10) < 0.08 && scale > 16) {
            setPx(x, y, 2);
            continue;
          }
          const lum = -nx * 0.36 + ny * 0.52;
          if (dark) {
            if (lum > 0.40) setPx(x, y, bayer(x, y) < 0.72 ? 2 : 1);
            else if (lum < -0.18) {
              const cross = hatch(x, y, 4, 1, 1, 1) || hatch(x, y, 4, 1, -1, 1);
              setPx(x, y, cross || lum < -0.46 ? 1 : 2);
            } else {
              setPx(x, y, hatch(x, y, 3, 1, -1, 1) ? 1 : 2);
            }
          } else {
            if (lum > 0.16) setPx(x, y, 2);
            else if (lum < -0.34) setPx(x, y, hatch(x, y, 4, 1, 1, 1) ? 1 : 2);
            else setPx(x, y, bayer(x, y) < 0.74 ? 2 : 1);
          }
        } else {
          let hit = false;
          for (let dy = -rOut; dy <= rOut && !hit; dy++) {
            const yy = y + dy;
            if (yy < y0 || yy > y1) continue;
            for (let dx = -rOut; dx <= rOut; dx++) {
              if (dx * dx + dy * dy > rOut * rOut + 0.5) continue;
              const xx = x + dx;
              if (xx < x0 || xx > x1) continue;
              if (local[(yy - y0) * w + (xx - x0)]) { hit = true; break; }
            }
          }
          if (hit) setPx(x, y, 1);
        }
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    const x0 = cx | 0, y0 = cy | 0;
    for (let i = -r - 1; i <= r + 1; i++) {
      setPx(x0 + i, y0 - 1, 1); setPx(x0 + i, y0 + 1, 1);
      setPx(x0 - 1, y0 + i, 1); setPx(x0 + 1, y0 + i, 1);
    }
    for (let i = -r; i <= r; i++) { setPx(x0 + i, y0, 2); setPx(x0, y0 + i, 2); }
  }

  const CX = 78;
  const CY = 80;
  // Surrounding mini hearts radiating joyfully outward around hero heart
  const miniHearts = [
    [-1.56, 46, 13.5, false, 0.0],
    [-0.78, 49, 12.5, true, 0.18],
    [-2.38, 47, 13.0, true, 0.35],
    [0.05, 50, 12.0, false, 0.52],
    [3.02, 48, 12.5, false, 0.68],
    [0.85, 45, 13.0, false, 0.84],
    [2.25, 46, 11.5, false, 0.42]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (f / 36) * Math.PI * 2;
    buf.fill(0);

    // Subtle crisp radial pop-burst motion ticks
    const burst = Math.abs(Math.sin(ph * 2));
    for (let i = 0; i < 8; i++) {
      const a = i * (Math.PI / 4) + 0.32;
      const r0 = 33 + burst * 4;
      const r1 = r0 + 5 + burst * 4;
      for (let r = r0; r <= r1; r += 0.7) {
        setPx(CX + Math.cos(a) * r, CY + Math.sin(a) * r, 1);
      }
    }

    // Surrounding popping satellite hearts
    for (const [ang, dist, sc, dark, off] of miniHearts) {
      const p = (Math.sin(ph + off * Math.PI * 2) + 1) * 0.5;
      const rr = dist - 4 + p * 8.5;
      const hx = CX + Math.cos(ang) * rr;
      const hy = CY + Math.sin(ang) * rr;
      drawHeart(hx, hy, sc * (0.88 + p * 0.2), dark);
    }

    // Central bold hero heart pumping joyfully
    const pump = Math.pow(Math.abs(Math.sin(ph * 2)), 1.4);
    drawHeart(CX, CY - 2, 30.5 + pump * 4.5, true);

    // Crisp rim sparkle glints
    const s1 = Math.max(0, Math.sin(ph * 2));
    const s2 = Math.max(0, Math.sin(ph * 2 + Math.PI * 0.8));
    if (s1 > 0.3) drawSparkle(102, 48, Math.round(6 * s1));
    if (s2 > 0.3) drawSparkle(48, 108, Math.round(6 * s2));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_heart_pop_mono;
},
function(){
const fx_anger_mark_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hatch = (x, y, p, dx, dy, w) => (((x * dx + y * dy) % p) + p) % p < w;
  const setPx = (x, y, v) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = v;
  };

  function drawCurvedArm(sx, sy, scale) {
    // Each of the 4 iconic rounded L-shaped manga anger veins lies in quadrant (sx, sy)
    // Inner rounded elbow bends smoothly around center gap, ends bulge slightly like plump capsules
    const CX = 78;
    const CY = 78;
    const R_ARM = 11.2 * scale;
    const OUTLINE = 3.2;

    // Sample smooth quadratic bezier curve inside quadrant (sx, sy)
    const p0x = 54 * scale, p0y = 14 * scale;
    const cpx = 14 * scale, cpy = 14 * scale;
    const p1x = 14 * scale, p1y = 54 * scale;

    // Pass 1: thick crisp black outer outline
    // Pass 2: plump sculpted tubular 1-bit shading
    const samples = 44;
    const pts = [];
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const mt = 1 - t;
      const lx = mt * mt * p0x + 2 * mt * t * cpx + t * t * p1x;
      const ly = mt * mt * p0y + 2 * mt * t * cpy + t * t * p1y;
      pts.push([CX + sx * lx, CY + sy * ly]);
    }

    const rOuter = R_ARM + OUTLINE;
    const span = Math.ceil(58 * scale + rOuter + 2);
    const x0 = Math.max(2, Math.floor(CX - span));
    const x1 = Math.min(S - 3, Math.ceil(CX + span));
    const y0 = Math.max(2, Math.floor(CY - span));
    const y1 = Math.min(S - 3, Math.ceil(CY + span));

    // Only scan quadrant bounding box for speed
    const qx0 = sx > 0 ? Math.max(2, CX) : x0;
    const qx1 = sx > 0 ? x1 : Math.min(S - 3, CX);
    const qy0 = sy > 0 ? Math.max(2, CY) : y0;
    const qy1 = sy > 0 ? y1 : Math.min(S - 3, CY);

    for (let y = qy0; y <= qy1; y++) {
      for (let x = qx0; x <= qx1; x++) {
        let minD2 = Infinity;
        let bestX = 0, bestY = 0;
        for (let i = 0; i < pts.length; i++) {
          const dx = x - pts[i][0];
          const dy = y - pts[i][1];
          const d2 = dx * dx + dy * dy;
          if (d2 < minD2) {
            minD2 = d2;
            bestX = dx;
            bestY = dy;
          }
        }
        const d = Math.sqrt(minD2);
        if (d > rOuter) continue;
        if (d > R_ARM) {
          setPx(x, y, 1);
          continue;
        }
        // Sculpted 3D tubular shading with upper-left specular highlight ribbon
        const nx = bestX / R_ARM;
        const ny = bestY / R_ARM;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const lum = -nx * 0.55 - ny * 0.65 + nz * 0.52;

        if (lum > 0.66) {
          // Gleaming crisp white anime highlight ridge along curved bend
          setPx(x, y, 2);
        } else if (lum < 0.08) {
          // Bold dark shaded underside lip
          const cross = hatch(x, y, 4, 1, 1, 1) || hatch(x, y, 4, 1, -1, 1);
          setPx(x, y, cross || lum < -0.18 ? 1 : 2);
        } else if (lum < 0.34) {
          setPx(x, y, hatch(x, y, 3, 1, -1, 1) ? 1 : 2);
        } else {
          setPx(x, y, bayer(x, y) < (0.45 + lum * 0.65) ? 2 : 1);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    buf.fill(0);

    // Iconic manga double-beat "pikun! pikun!" twitch-pulse with lively idle breathing
    const ph = (f / 24) * Math.PI * 2;
    let pop = Math.sin(ph) * 0.12;
    if (f >= 2 && f < 6) pop += Math.sin(((f - 2) / 4) * Math.PI) * 0.9;
    else if (f >= 9 && f < 14) pop += Math.sin(((f - 9) / 5) * Math.PI) * 1.1;
    else if (f >= 18 && f < 22) pop += Math.sin(((f - 18) / 4) * Math.PI) * 0.35;

    const scale = 0.84 + pop * 0.11;

    // Four symmetric anger vein corners around crisp center cross gap
    drawCurvedArm(-1, -1, scale);
    drawCurvedArm(1, -1, scale);
    drawCurvedArm(-1, 1, scale);
    drawCurvedArm(1, 1, scale);

    // Crisp outer radial ink twitch-emphasis lines popping sharply on beats
    if (pop > 0.35) {
      const len = Math.round(5 + pop * 7);
      const dist = Math.round(54 * scale);
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const bx = 78 + sx * dist;
        const by = 78 + sy * dist;
        for (let k = 0; k <= len; k++) {
          const px = Math.round(bx + sx * k * 0.72);
          const py = Math.round(by + sy * k * 0.72);
          setPx(px, py, 1);
          setPx(px + sx, py, 1);
          setPx(px, py + sy, 1);
        }
      }
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 2 ? PAPER : v === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_anger_mark_mono;
}
]);
