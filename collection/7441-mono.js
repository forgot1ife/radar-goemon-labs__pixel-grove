window.pixelBatch("7441-mono",[
function(){
const coral_bubble_heal_fx_mono = (() => {
  // 珊瑚色の優しい泡が昇る回復光　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - t), y0 = Math.max(3, by0 - t);
    const x1 = Math.min(N - 4, bx1 + t), y1 = Math.min(N - 4, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          let hit = false;
          for (let d = 1; d <= t; d++) {
            if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) {
              hit = true;
              break;
            }
          }
          if (hit) main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawOrb(cx, cy, r, shade) {
    const rr = r + 0.4;
    part(() => {
      for (let y = Math.floor(cy - rr); y <= Math.ceil(cy + rr); y++) {
        for (let x = Math.floor(cx - rr); x <= Math.ceil(cx + rr); x++) {
          const dx = (x - cx) / r, dy = (y - cy) / r;
          const d2 = dx * dx + dy * dy;
          if (d2 > 1.0) continue;
          const d = Math.sqrt(d2);
          // Hollow airy engraved soap-bubble shading with crisp Bayer crescent shadow
          let inkDensity = 0.04 + shade * 0.14;
          if (d > 0.78) {
            inkDensity = (dx + dy > 0.25) ? 0.52 + shade * 0.18 : 0.14 + shade * 0.12;
          } else {
            const lit = -dx * 0.52 - dy * 0.58 + (1 - d) * 0.32;
            inkDensity = Math.max(0.0, 0.38 - lit * 0.58) + shade * 0.08;
            // Subtle concentric woodcut sheen lines on lower-right curve
            if (d > 0.54 && dx + dy > 0.45 && ((x - y) & 3) === 0) inkDensity += 0.35;
          }
          // Crisp glossy highlight patch on upper-left
          const hiDist = Math.hypot(dx + 0.38, dy + 0.38);
          if (hiDist < 0.28 || (d > 0.62 && d < 0.74 && dx < -0.15 && dy < -0.15)) {
            px(x, y, W);
          } else {
            px(x, y, bayer(x, y) < inkDensity ? K : W);
          }
        }
      }
      // Crisp tiny counter-reflection glint dot on lower-right rim
      if (r >= 8.5) {
        px(cx + r * 0.36, cy + r * 0.42, W);
        px(cx + r * 0.44, cy + r * 0.34, W);
        px(cx + r * 0.36, cy + r * 0.34, W);
      }
    }, K, r >= 10 ? 2 : 1);
  }

  function drawSwirlRibbon(t) {
    const ph = (t / PERIOD) * Math.PI * 2;
    part(() => {
      for (let i = -54; i <= 54; i++) {
        const u = i / 54;
        const arch = Math.pow(1 - u * u, 0.72);
        const yMid = 123 - Math.sin(u * 2.3 + ph) * 4.2 - arch * 11.5;
        const halfH = 3.8 + arch * 3.4;
        for (let k = -Math.ceil(halfH); k <= Math.ceil(halfH); k++) {
          const v = k / halfH;
          if (Math.abs(v) > 1.0) continue;
          let col = W;
          if (v < -0.35) col = W;
          else if (v < 0.2) col = bayer(78 + i, yMid + k) < 0.26 ? K : W;
          else if (v > 0.62) col = bayer(78 + i, yMid + k) < 0.74 ? K : W;
          else col = (Math.abs(k - 1) < 0.6) ? K : (bayer(78 + i, yMid + k) < 0.46 ? K : W);
          px(78 + i, yMid + k, col);
        }
      }
      // Lower trailing delicate wave ripple ribbon
      for (let i = -38; i <= 38; i++) {
        const u = i / 38;
        const y2 = 132 - (1 - u * u) * 6.5 + Math.cos(u * 2.8 - ph) * 2.4;
        px(78 + i, y2 - 1, W);
        px(78 + i, y2, bayer(78 + i, y2) < 0.35 ? K : W);
        px(78 + i, y2 + 1, K);
      }
    }, K, 2);
  }

  function drawHealCross(cx, cy, pulse) {
    const auraR = 27 + pulse * 4.5;
    // Soft radial engraved halo aura behind cross
    part(() => {
      for (let y = Math.floor(cy - auraR); y <= Math.ceil(cy + auraR); y++) {
        for (let x = Math.floor(cx - auraR); x <= Math.ceil(cx + auraR); x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy) / auraR;
          if (d > 1.0) continue;
          const ang = Math.atan2(dy, dx);
          // Delicate radial engraving ray ticks inside soft Bayer halo
          const ray = Math.abs(Math.sin(ang * 12)) > 0.92 && d > 0.56 && d < 0.92;
          const dens = d < 0.52 ? 0.0 : (d - 0.52) * 0.65;
          px(x, y, ray || bayer(x, y) < dens ? K : W);
        }
      }
    }, K, 1);

    // Sculpted plump healing cross with crisp beveled woodcut shading
    const armLen = Math.round(21 + pulse * 3.5);
    const armHalf = pulse > 0.52 ? 9 : 8;
    part(() => {
      for (let dy = -armLen; dy <= armLen; dy++) {
        for (let dx = -armLen; dx <= armLen; dx++) {
          const ax = Math.abs(dx), ay = Math.abs(dy);
          const inV = ax <= armHalf && ay <= armLen;
          const inH = ay <= armHalf && ax <= armLen;
          const cornerCut = (ax >= armHalf - 1 && ay >= armLen - 1 && ax + ay >= armHalf + armLen - 1) ||
                            (ay >= armHalf - 1 && ax >= armLen - 1 && ax + ay >= armHalf + armLen - 1);
          const fillet = (ax <= armHalf + 2 && ay <= armHalf + 2 && (ax + ay <= armHalf * 2 + 2));
          if (((inV || inH) && !cornerCut) || fillet) {
            let col = W;
            // Engraved diagonal hatch bevel on right/bottom rim
            const edgeRight = (dx >= armHalf - 2 && ay >= armHalf) || (dx >= armLen - 3);
            const edgeBot = (dy >= armHalf - 2 && ax >= armHalf) || (dy >= armLen - 3);
            if (edgeRight || edgeBot) {
              col = ((dx + dy) & 1) === 0 || bayer(cx + dx, cy + dy) < 0.65 ? K : W;
            } else if (dx > 2 && dy > 2 && Math.hypot(dx, dy) > 10) {
              col = bayer(cx + dx, cy + dy) < 0.28 ? K : W;
            }
            px(cx + dx, cy + dy, col);
          }
        }
      }
      // Crisp inner beveled border notch lines along upper-left lit face
      for (let k = -armLen + 4; k <= -armHalf - 1; k++) {
        px(cx - armHalf + 3, cy + k, K);
        px(cx + k, cy - armHalf + 3, K);
      }
    }, K, 2);
  }

  function drawSparkle(cx, cy, r) {
    r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, W);
        px(cx, cy + i, W);
      }
      const k = Math.max(1, Math.floor(r * 0.32));
      for (let dy = -k; dy <= k; dy++) {
        for (let dx = -k; dx <= k; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= k) px(cx + dx, cy + dy, W);
        }
      }
    }, K, 1);
  }

  function drawBead(cx, cy, r) {
    part(() => {
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) px(cx + dx, cy + dy, W);
        }
      }
    }, K, 1);
  }

  const BUBBLES = [
    { bx: 36, r: 12.6, off: 0.05, amp: 5.8, shade: 0.0 },
    { bx: 118, r: 13.8, off: 0.23, amp: -6.2, shade: 0.35 },
    { bx: 54, r: 10.2, off: 0.42, amp: 5.0, shade: 0.12 },
    { bx: 101, r: 11.0, off: 0.61, amp: -4.8, shade: 0.28 },
    { bx: 76, r: 9.5, off: 0.79, amp: 6.8, shade: 0.05 },
    { bx: 31, r: 8.4, off: 0.53, amp: 4.2, shade: 0.22 },
    { bx: 125, r: 8.8, off: 0.71, amp: -4.5, shade: 0.15 },
    { bx: 50, r: 7.4, off: 0.15, amp: -3.8, shade: 0.30 },
    { bx: 106, r: 7.8, off: 0.89, amp: 4.2, shade: 0.08 },
    { bx: 84, r: 6.8, off: 0.34, amp: -5.4, shade: 0.20 }
  ];

  function render(t) {
    const ph = (t / PERIOD) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // Gently orbiting halo pearl beads framing the healing cross
    for (let i = 0; i < 6; i++) {
      const a = ph + i * (Math.PI / 3);
      const rx = 40 + Math.sin(ph * 2 + i) * 3.5;
      const ry = 32 + Math.cos(ph * 2 + i) * 3.2;
      drawBead(78 + Math.cos(a) * rx, 75 + Math.sin(a) * ry, i % 2 === 0 ? 3.1 : 2.3);
    }

    drawSwirlRibbon(t);

    // Back bubbles
    for (let i = 0; i < BUBBLES.length; i += 2) {
      const b = BUBBLES[i];
      const u = (t / PERIOD + b.off) % 1;
      const y = 128 - u * 100;
      const x = b.bx + Math.sin(u * Math.PI * 2 + b.off * 9) * b.amp;
      const sc = u < 0.12 ? 0.55 + (u / 0.12) * 0.45 : u > 0.88 ? 1.0 - ((u - 0.88) / 0.12) * 0.45 : 1.0;
      drawOrb(x, y, Math.max(5.2, b.r * sc), b.shade);
    }

    drawHealCross(78, 73 + Math.round(Math.sin(ph * 2) * 2.5), pulse);

    // Front bubbles
    for (let i = 1; i < BUBBLES.length; i += 2) {
      const b = BUBBLES[i];
      const u = (t / PERIOD + b.off) % 1;
      const y = 128 - u * 100;
      const x = b.bx + Math.sin(u * Math.PI * 2 + b.off * 9) * b.amp;
      const sc = u < 0.12 ? 0.55 + (u / 0.12) * 0.45 : u > 0.88 ? 1.0 - ((u - 0.88) / 0.12) * 0.45 : 1.0;
      drawOrb(x, y, Math.max(5.2, b.r * sc), b.shade);
    }

    // Twinkling diamond sparkles with crisp ink halos
    const sp1 = Math.max(0, Math.sin(ph * 2 + 0.4));
    const sp2 = Math.max(0, Math.sin(ph * 2 + 2.6));
    const sp3 = Math.max(0, Math.sin(ph * 2 + 4.4));
    if (sp1 > 0.22) drawSparkle(43, 44, sp1 * 8.5);
    if (sp2 > 0.22) drawSparkle(114, 41, sp2 * 8.0);
    if (sp3 > 0.22) drawSparkle(110, 105, sp3 * 7.5);
    // Steady gentle framing glints top and bottom
    drawSparkle(60, 26, 3 + Math.round(pulse * 2.8));
    drawSparkle(98, 118, 3 + Math.round((1 - pulse) * 2.6));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coral_bubble_heal_fx_mono;
},
function(){
const aurora_ice_halo_sun_mono = (() => {
  // 光の輪と十字が輝く氷晶の太陽　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - t), y0 = Math.max(3, by0 - t);
    const x1 = Math.min(N - 4, bx1 + t), y1 = Math.min(N - 4, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          let hit = false;
          for (let d = 1; d <= t; d++) {
            if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) {
              hit = true;
              break;
            }
          }
          if (hit) main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawHaloRing(cx, cy, ph) {
    part(() => {
      for (let y = cy - 54; y <= cy + 54; y++) {
        for (let x = cx - 54; x <= cx + 54; x++) {
          const dx = x - cx, dy = y - cy;
          const r = Math.hypot(dx, dy);
          if (r < 40.5 || r > 52.8) continue;
          const ang = Math.atan2(dy, dx);
          const band = (r - 40.5) / 12.3;
          const shimmer = Math.sin(ang * 8 - ph * 2) * 0.5 + 0.5;
          // Iridescent woodcut concentric halo ring: etched inner & outer rims around bright ice gleam band
          let col = W;
          if (band < 0.22) {
            const dens = 0.24 + (1 - shimmer) * 0.28;
            col = bayer(x, y) < dens ? K : W;
          } else if (band < 0.36) {
            col = (Math.floor(r * 2) & 1) === 0 && bayer(x, y) < 0.25 ? K : W;
          } else if (band < 0.64) {
            // Luminous center ring with delicate rotating prismatic hatch facets
            const prism = Math.sin(ang * 12 + ph * 2);
            col = (prism > 0.72 && ((x + y) & 3) === 0) ? K : W;
          } else if (band < 0.84) {
            const dens = 0.22 + shimmer * 0.28;
            col = bayer(x, y) < dens ? K : W;
          } else {
            col = bayer(x, y) < 0.56 ? K : W;
          }
          px(x, y, col);
        }
      }
    }, K, 2);
  }

  function drawCrossPillars(cx, cy, ph) {
    const ext = 61 + Math.round(Math.sin(ph * 2) * 2.5);
    part(() => {
      // Vertical crystal light pillar
      for (let dy = -ext; dy <= ext; dy++) {
        const ad = Math.abs(dy);
        const w = ad > ext - 12 ? (ext - ad) * 0.58 : ad < 28 ? 8.2 : 5.4 + Math.sin(ph * 2) * 0.5;
        for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
          const adx = Math.abs(dx);
          if (adx > w) continue;
          let col = W;
          if (adx > w - 1.6) col = K;
          else if (adx > 2.2) {
            // Fine etched flank rays tapering outward
            const dens = 0.20 + (ad / ext) * 0.28;
            col = ((Math.abs(dy) % 3 === 0) || bayer(cx + dx, cy + dy) < dens) ? K : W;
          } else if (adx >= 1.2 && ad > 24 && ((ad & 3) === 0)) {
            col = K;
          }
          px(cx + dx, cy + dy, col);
        }
      }
      // Horizontal crystal light pillar
      for (let dx = -ext; dx <= ext; dx++) {
        const ad = Math.abs(dx);
        const w = ad > ext - 12 ? (ext - ad) * 0.58 : ad < 28 ? 8.2 : 5.4 + Math.cos(ph * 2) * 0.5;
        for (let dy = -Math.ceil(w); dy <= Math.ceil(w); dy++) {
          const ady = Math.abs(dy);
          if (ady > w) continue;
          let col = W;
          if (ady > w - 1.6) col = K;
          else if (ady > 2.2) {
            const dens = 0.20 + (ad / ext) * 0.28;
            col = ((Math.abs(dx) % 3 === 0) || bayer(cx + dx, cy + dy) < dens) ? K : W;
          } else if (ady >= 1.2 && ad > 24 && ((ad & 3) === 0)) {
            col = K;
          }
          px(cx + dx, cy + dy, col);
        }
      }
      // Four diagonal engraved solar spikes
      const diagLen = 31 + Math.round(Math.sin(ph * 2 + 1.0) * 3.0);
      for (let k = 6; k <= diagLen; k++) {
        const halfW = k < 18 ? 2.1 : 1.0;
        for (let o = -Math.ceil(halfW); o <= Math.ceil(halfW); o++) {
          const col = Math.abs(o) === 0 ? W : (k < 20 ? W : K);
          px(cx + k + o, cy + k, col);
          px(cx - k + o, cy + k, col);
          px(cx + k + o, cy - k, col);
          px(cx - k + o, cy - k, col);
        }
      }
    }, K, 2);
  }

  function drawSunCore(cx, cy, ph) {
    const r = 22 + Math.sin(ph * 2) * 1.1;
    part(() => {
      for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
        for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy) / r;
          if (d > 1.0) continue;
          // Crisp gleaming solar orb fading through radial engraving rings
          let col = W;
          if (d > 0.86) {
            col = bayer(x, y) < 0.72 ? K : W;
          } else if (d > 0.70) {
            col = bayer(x, y) < 0.42 ? K : W;
          } else if (d > 0.50) {
            const ang = Math.atan2(dy, dx);
            const flare = Math.sin(ang * 16 - ph * 2) > 0.4;
            col = flare ? W : (bayer(x, y) < 0.22 ? K : W);
          } else if (d > 0.34) {
            col = bayer(x, y) < 0.08 ? K : W;
          }
          // Upper-left crisp pure white glint crescent
          if (dx < -4 && dy < -4 && d > 0.32 && d < 0.76) col = W;
          px(x, y, col);
        }
      }
    }, K, 2);
  }

  function drawDiamondNode(cx, cy, r) {
    const ri = Math.round(r);
    part(() => {
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const m = Math.abs(dx) + Math.abs(dy);
          if (m > ri) continue;
          let col = W;
          if (m >= ri - 1 && dx + dy > 0) col = K;
          else if (m >= ri - 2 && bayer(cx + dx, cy + dy) < 0.35) col = K;
          px(cx + dx, cy + dy, col);
        }
      }
    }, K, 2);
  }

  function drawIceStar(cx, cy, r, phase) {
    const s = Math.sin(phase) * 0.5 + 0.5;
    if (s < 0.18) {
      part(() => {
        px(cx, cy, W);
        px(cx + 1, cy, W);
        px(cx, cy + 1, W);
      }, K, 1);
      return;
    }
    const len = Math.max(3, Math.round(r * (0.65 + s * 0.55)));
    part(() => {
      for (let k = -len; k <= len; k++) {
        px(cx + k, cy, W);
        px(cx, cy + k, W);
      }
      if (len >= 5) {
        for (let d = -2; d <= 2; d++) {
          px(cx + d, cy + d, W);
          px(cx + d, cy - d, W);
        }
      }
    }, K, 1);
  }

  function render(t) {
    const cx = 78, cy = 78;
    const ph = (t / PERIOD) * Math.PI * 2;

    drawHaloRing(cx, cy, ph);
    drawCrossPillars(cx, cy, ph);

    // 4 sundog diamond prism nodes seated on halo intersections
    const pr = 46.8;
    const nodeR = 7.6 + (Math.sin(ph * 2) * 0.5 + 0.5) * 1.8;
    drawDiamondNode(cx, cy - pr, nodeR);
    drawDiamondNode(cx, cy + pr, nodeR);
    drawDiamondNode(cx - pr, cy, nodeR);
    drawDiamondNode(cx + pr, cy, nodeR);

    // 8 rotating ice-crystal starlets orbiting along the ring
    for (let i = 0; i < 8; i++) {
      const a = ph + i * (Math.PI / 4) + Math.PI / 8;
      drawIceStar(
        cx + Math.cos(a) * 46.8,
        cy + Math.sin(a) * 46.8,
        i % 2 === 0 ? 7.2 : 5.0,
        ph * 3 + i * 1.4
      );
    }

    drawSunCore(cx, cy, ph);

    // 4 subtle counter-rotating inner frost stars
    for (let i = 0; i < 4; i++) {
      const a = -ph + i * (Math.PI / 2) + Math.PI / 4;
      drawIceStar(
        cx + Math.cos(a) * 33.5,
        cy + Math.sin(a) * 33.5,
        4.6,
        ph * 2 + i * 1.9
      );
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aurora_ice_halo_sun_mono;
},
function(){
const wooden_spring_caterpillar_mono = (() => {
  // ばね胴体が揺れる木製いもむし　12fps・24コマ
  const N = 156;
  const PERIOD = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - t), y0 = Math.max(3, by0 - t);
    const x1 = Math.min(N - 4, bx1 + t), y1 = Math.min(N - 4, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          let hit = false;
          for (let d = 1; d <= t; d++) {
            if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) {
              hit = true;
              break;
            }
          }
          if (hit) main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function segLine(x0, y0, x1, y1, c, halfW = 1.4) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r = Math.ceil(halfW);
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= halfW * halfW) px(cx + dx, cy + dy, c);
        }
      }
    }
  }

  // Style modes: 0=red (dark bayer + wood grain), 1=yellow (airy bright white), 2=green (diagonal hatch + mid tone), 3=blue knob
  function woodSphere(cx, cy, r, style) {
    part(() => {
      for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
        for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
          const u = (x - cx) / r, v = (y - cy) / r;
          const d2 = u * u + v * v;
          if (d2 > 1.0) continue;
          const z = Math.sqrt(1 - d2);
          const grain = Math.sin((u * 1.6 + v * 3.0) * 2.4) * 0.08;
          const light = -0.45 * u - 0.52 * v + 0.68 * z + grain;
          const hi = Math.hypot(u + 0.36, v + 0.36);
          if (hi < 0.24 && r >= 8) { px(x, y, W); continue; }
          let col = W;
          if (style === 0) {
            const dens = Math.max(0.08, Math.min(0.84, 0.72 - light * 0.68));
            const ring = Math.abs(Math.sin((u * 0.9 + v * 2.6) * 3.2)) > 0.90 && light < 0.68;
            col = (ring || bayer(x, y) < dens) ? K : W;
          } else if (style === 1) {
            const dens = Math.max(0.0, Math.min(0.46, 0.36 - light * 0.52));
            col = bayer(x, y) < dens ? K : W;
          } else if (style === 2) {
            const hatch = ((x + y) & 3) === 0;
            const dens = Math.max(0.05, Math.min(0.76, 0.58 - light * 0.62));
            col = ((hatch && light < 0.48) || bayer(x, y) < dens * 0.72) ? K : W;
          } else {
            const dens = Math.max(0.15, Math.min(0.85, 0.66 - light * 0.56));
            col = bayer(x, y) < dens ? K : W;
          }
          px(x, y, col);
        }
      }
      // Glossy oval reflection patch
      if (r >= 10) {
        const hx = cx - r * 0.36, hy = cy - r * 0.36;
        segLine(hx - 1.5, hy, hx + 1.5, hy - 1, W, 1.3);
      }
    }, K, 2);
  }

  function drawSpring(x0, y0, x1, y1, coils, amp) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    part(() => {
      const steps = coils * 32;
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const ang = u * coils * Math.PI * 2;
          const isFront = Math.cos(ang) >= 0;
          if ((pass === 0 && isFront) || (pass === 1 && !isFront)) continue;
          const off = Math.sin(ang) * amp;
          const sx = x0 + dx * u + nx * off;
          const sy = y0 + dy * u + ny * off;
          if (pass === 0) {
            segLine(sx, sy, sx, sy + 1.2, K, 1.6);
          } else {
            // Gleaming white steel front coil with underside edge stroke
            segLine(sx, sy, sx, sy, W, 1.9);
            px(sx, sy + 1.8, K);
          }
        }
      }
    }, K, 1);
  }

  function drawWheel(cx, cy, r) {
    part(() => {
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r + 0.1) continue;
          let col = W;
          if (d < 2.2) col = W;
          else if (d < 4.0) col = bayer(cx + dx, cy + dy) < 0.72 ? K : W;
          else if (dy > 1.2) col = bayer(cx + dx, cy + dy) < 0.56 ? K : W;
          else col = bayer(cx + dx, cy + dy) < 0.18 ? K : W;
          px(cx + dx, cy + dy, col);
        }
      }
      px(cx - 2, cy - 2, W);
      px(cx - 1, cy - 2, W);
    }, K, 2);
  }

  function render(t) {
    const ph = (t / PERIOD) * Math.PI * 2;
    // Balanced horizontal span across x=18..136 (~118-124px => 76-80% occ) with clear visible springs!
    const hx = 40 - Math.round(Math.cos(ph) * 2.5);
    const hy = 76 + Math.round(Math.sin(ph) * 9.5);

    const sx1 = 69 - Math.round(Math.cos(ph - 0.9) * 2.0);
    const sy1 = 85 + Math.round(Math.sin(ph - 1.2) * 10.5);

    const sx2 = 96 + Math.round(Math.cos(ph - 1.7) * 2.0);
    const sy2 = 78 + Math.round(Math.sin(ph - 2.3) * 10.5);

    const tx = 121 + Math.round(Math.cos(ph - 2.2) * 2.8);
    const ty = 87 + Math.round(Math.sin(ph - 3.2) * 9.0);

    // Subtle crisp wooden bounce lines underneath wheels when airborne
    if (Math.sin(ph) < -0.22) {
      part(() => segLine(hx - 6, hy + 36, hx + 6, hy + 36, W, 1.2), K, 1);
    }
    if (Math.sin(ph - 2.3) < -0.22) {
      part(() => segLine(sx2 - 5, sy2 + 27, sx2 + 5, sy2 + 27, W, 1.2), K, 1);
    }

    // Turned wooden antennae behind head
    const a1x = hx - 8 - Math.round(Math.sin(ph) * 3.2);
    const a1y = hy - 32;
    const a2x = hx + 7 + Math.round(Math.cos(ph) * 2.8);
    const a2y = hy - 30;
    part(() => {
      segLine(hx - 4, hy - 14, a1x, a1y, W, 1.6);
      segLine(hx + 4, hy - 14, a2x, a2y, W, 1.6);
    }, K, 2);
    woodSphere(a1x, a1y - 2, 5.2, 1);
    woodSphere(a2x, a2y - 2, 5.0, 1);

    // Small blue wooden tail knob
    woodSphere(tx + 12, ty - 2, 4.8, 3);

    // Three prominently coiled metallic springs spanning visible gaps!
    drawSpring(hx + 14, hy + 2, sx1 - 10, sy1 + 1, 3, 6.4);
    drawSpring(sx1 + 10, sy1 + 1, sx2 - 10, sy2 + 1, 3, 6.4);
    drawSpring(sx2 + 10, sy2 + 1, tx - 9, ty + 1, 3, 5.8);

    // Wooden balls back-to-front: tail(red) -> green -> yellow -> head(red)
    woodSphere(tx, ty, 10.6, 0);
    woodSphere(sx2, sy2, 11.8, 2);
    woodSphere(sx1, sy1, 12.6, 1);
    woodSphere(hx, hy, 17.6, 0);

    // Cheerful smiling face sculpted on red head (crisp white plate accents for high readability)
    const blink = t === 11 || t === 12;
    if (blink) {
      part(() => {
        segLine(hx - 10, hy - 2, hx - 7, hy - 5, K, 1.1);
        segLine(hx - 7, hy - 5, hx - 4, hy - 2, K, 1.1);
      }, W, 1);
    } else {
      part(() => {
        for (let dy = -5; dy <= 1; dy++) {
          for (let dx = -10; dx <= -4; dx++) {
            const d = Math.hypot((dx + 7) / 3.2, (dy + 2) / 3.5);
            if (d <= 1.0) px(hx + dx, hy + dy, K);
          }
        }
        // Crisp bright white eye sparkle catchlight
        px(hx - 8, hy - 4, W);
        px(hx - 7, hy - 4, W);
        px(hx - 8, hy - 3, W);
      }, W, 1);
    }
    // Cute light smiling cheek dot
    part(() => {
      px(hx - 1, hy + 2, W); px(hx, hy + 2, W);
      px(hx - 1, hy + 3, W); px(hx, hy + 3, W);
    }, K, 1);
    // Warm curved smiling mouth with crisp white outer glow
    part(() => {
      segLine(hx - 11, hy + 5, hx - 8, hy + 8, K, 1.0);
      segLine(hx - 8, hy + 8, hx - 5, hy + 8, K, 1.0);
      segLine(hx - 5, hy + 8, hx - 3, hy + 5, K, 1.0);
    }, W, 1);

    // Wooden dowel struts and turned wooden wheels underneath
    part(() => {
      segLine(hx, hy + 16, hx, hy + 23, W, 1.8);
      segLine(sx1, sy1 + 11, sx1, sy1 + 18, W, 1.8);
      segLine(tx, ty + 10, tx, ty + 16, W, 1.8);
    }, K, 2);
    drawWheel(hx, hy + 25, 6.2);
    drawWheel(sx1, sy1 + 20, 5.5);
    drawWheel(tx, ty + 18, 5.2);

    // Little pull-string nose knob bead at front left
    part(() => {
      segLine(hx - 18, hy + 2, hx - 21, hy + 3, W, 2.0);
    }, K, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_spring_caterpillar_mono;
},
function(){
const herb_poultice_cloth_mono = (() => {
  // 薬草を包んだ温湿布ボール　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - t), y0 = Math.max(3, by0 - t);
    const x1 = Math.min(N - 4, bx1 + t), y1 = Math.min(N - 4, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          let hit = false;
          for (let d = 1; d <= t; d++) {
            if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) {
              hit = true;
              break;
            }
          }
          if (hit) main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function drawSteamWisp(baseX, baseY, height, phase, side, amp) {
    part(() => {
      for (let k = 0; k < height; k++) {
        const u = k / height;
        const cycle = (u - phase + 10) % 1;
        if (Math.sin(cycle * Math.PI * 2) < -0.15) continue;
        const sway = Math.sin(u * 7.8 - phase * Math.PI * 2) * amp + side * Math.sin(u * Math.PI) * 9.5;
        const cx = baseX + sway;
        const cy = baseY - k;
        const fade = Math.sin(cycle * Math.PI);
        const half = (fade > 0.45 && u > 0.10 && u < 0.88) ? 3.2 : 1.9;
        for (let dx = -Math.ceil(half); dx <= Math.ceil(half); dx++) {
          const shaded = dx > 0.9 && fade < 0.72;
          px(cx + dx, cy, shaded && bayer(cx + dx, cy) < 0.32 ? K : W);
        }
      }
    }, K, 1);
  }

  function drawLeaf(x0, y0, ang, len, wid) {
    part(() => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let s = 0; s <= len; s += 0.5) {
        const u = s / len;
        const w = Math.sin(u * Math.PI) * wid;
        for (let p = -Math.ceil(w); p <= Math.ceil(w); p += 0.5) {
          const x = x0 + ca * s - sa * p;
          const y = y0 + sa * s + ca * p;
          let col = K;
          if (Math.abs(p) < 0.85) col = W; // crisp pale leaf midrib
          else {
            const vein = Math.abs(Math.sin((s - Math.abs(p) * 1.1) * 0.95)) > 0.88;
            const dens = p < 0 ? 0.36 + u * 0.18 : 0.62 + u * 0.20;
            col = (vein || bayer(x, y) < dens) ? K : W;
          }
          px(x, y, col);
        }
      }
    }, K, 2);
  }

  function render(t) {
    const ph = t / PERIOD;
    const wave = Math.sin(ph * Math.PI * 2);

    // Back steam rising softly from sides
    drawSteamWisp(36, 128, 92, ph, -1, 7.2);
    drawSteamWisp(120, 128, 92, (ph + 0.5) % 1, 1, 7.2);

    // Gathered linen crown pleats rising above neck tie
    part(() => {
      poly([[66, 57], [49, 29], [61, 34], [73, 22], [83, 32], [95, 24], [107, 34], [90, 57]], (x, y) => {
        const fold = Math.sin((x - 78) * 0.31 + (y - 32) * 0.06);
        const l = -0.3 * (x - 78) / 30 - 0.45 * (y - 40) / 22 + fold * 0.34;
        const dens = Math.max(0.02, Math.min(0.62, 0.28 - l * 0.42));
        return bayer(x, y) < dens ? K : W;
      });
      // Crisp engraved vertical pleat fold lines converging to tie
      for (const tx of [61, 74, 86, 95]) {
        for (let y = 31; y <= 55; y++) {
          const x = tx + (78 - tx) * ((y - 31) / 28);
          px(x, y, K);
          if (y < 48) px(x + 1, y, K);
        }
      }
    }, K, 2);

    // Fresh herb leaves tucked prominently beside the neck tie
    drawLeaf(92, 54, -0.45 + wave * 0.04, 30, 8.8);
    drawLeaf(64, 54, -2.68 - wave * 0.04, 28, 8.2);

    // Plump woven cotton poultice sack body
    part(() => {
      const cx = 78, cy = 96, rx = 42.5, ry = 35.0;
      for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          const u = (x - cx) / rx;
          const v = (y - cy) / ry;
          const taper = v < 0 ? 1 + v * 0.16 : 1 - v * 0.05;
          const d2 = (u / taper) * (u / taper) + v * v;
          if (d2 > 1.0) continue;
          const z = Math.sqrt(Math.max(0, 1 - d2));
          // Fine woven linen cross-hatch texture + radial gathering creases
          const weave = (((x & 3) === 0 && (y & 1) === 0) || ((y & 3) === 0 && (x & 1) === 0)) ? 0.10 : 0.0;
          const ang = Math.atan2(y - 59, x - cx);
          const crease = Math.sin(ang * 10) * Math.max(0, 0.30 - (y - 59) / 82) * 0.65;
          const light = -0.42 * u - 0.50 * v + 0.68 * z - weave + crease;

          // Damp warm herbal stain along bottom third
          const damp = v + Math.sin(x * 0.16) * 0.11;
          let col = W;
          if (damp > 0.56) {
            const dens = Math.max(0.28, Math.min(0.84, 0.72 - light * 0.45));
            const diag = ((x - y) & 3) === 0;
            col = (diag || bayer(x, y) < dens * 0.85) ? K : W;
          } else {
            const dens = Math.max(0.0, Math.min(0.62, 0.38 - light * 0.54));
            col = bayer(x, y) < dens ? K : W;
          }
          // Subtle radiating engraved fold creases below collar
          if (y > 60 && y < 86 && Math.sin(ang * 9) > 0.94 && u < 0.75 && u > -0.75) col = K;
          px(x, y, col);
        }
      }
      // Neck collar cylinder bridging sack to crown
      poly([[62, 55], [94, 55], [98, 68], [58, 68]], (x, y) => {
        const u = (x - 78) / 20;
        const dens = 0.08 + Math.max(0, u + 0.3) * 0.25;
        return bayer(x, y) < dens ? K : W;
      });
    }, K, 2);

    // Three-turn twisted hemp twine rope collar + knot & bow tails
    part(() => {
      for (let w = 0; w < 3; w++) {
        const yy = 55 + w * 4.5;
        for (let x = 59; x <= 97; x++) {
          const curve = Math.sin(((x - 59) / 38) * Math.PI) * 3.2;
          for (let k = 0; k < 4; k++) {
            const twist = ((x + k * 2 + w * 3) % 6) < 2;
            const shadow = x > 86 || k === 3;
            px(x, yy + curve + k, (twist || shadow) ? K : W);
          }
        }
      }
      // Draped knot bow ends on right side
      for (let i = 0; i < 14; i++) {
        const tx1 = 94 + i * 1.1;
        const ty1 = 66 + i * 2.2;
        px(tx1, ty1, W); px(tx1 + 1, ty1, K); px(tx1 + 2, ty1, W);
        const tx2 = 98 + i * 1.6;
        const ty2 = 66 + i * 1.8;
        px(tx2, ty2, W); px(tx2 + 1, ty2, K);
      }
      // Twine knot lump
      for (let dy = -2; dy <= 3; dy++) {
        for (let dx = -2; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 7) px(94 + dx, 63 + dy, dy > 0 || dx > 1 ? K : W);
        }
      }
    }, K, 2);

    // Foreground warm curling steam wisps from lower center-sides
    drawSteamWisp(55, 134, 60, (ph + 0.25) % 1, -0.6, 4.2);
    drawSteamWisp(101, 134, 60, (ph + 0.72) % 1, 0.6, 4.2);

    // Small rising warm steam beads beneath the compress
    part(() => {
      const o1 = Math.floor(ph * 22) % 14;
      const o2 = (Math.floor(ph * 22) + 7) % 14;
      for (const [bx, by, rr] of [[68, 136 - o1, 2.5], [88, 136 - o2, 2.2]]) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= rr * rr) px(bx + dx, by + dy, W);
          }
        }
      }
    }, K, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return herb_poultice_cloth_mono;
},
function(){
const pocket_star_tracker_mono = (() => {
  // 星を追尾する小型赤道儀ユニット　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - t), y0 = Math.max(3, by0 - t);
    const x1 = Math.min(N - 4, bx1 + t), y1 = Math.min(N - 4, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          let hit = false;
          for (let d = 1; d <= t; d++) {
            if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) {
              hit = true;
              break;
            }
          }
          if (hit) main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }

  function drawStar(cx, cy, r) {
    r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        px(cx + k, cy, W);
        px(cx, cy + k, W);
      }
      const c = Math.max(1, Math.floor(r * 0.3));
      for (let dy = -c; dy <= c; dy++) {
        for (let dx = -c; dx <= c; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= c) px(cx + dx, cy + dy, W);
        }
      }
    }, K, 1);
  }

  function render(t) {
    const ph = (t / PERIOD) * Math.PI * 2;

    // Guiding stars twinkling cleanly above tracker
    const tw1 = Math.sin(ph * 2) * 0.5 + 0.5;
    const tw2 = Math.cos(ph * 2 + 1.2) * 0.5 + 0.5;
    drawStar(28, 30, 5 + Math.round(tw1 * 3.5));
    drawStar(54, 22, 3.5 + Math.round(tw2 * 2.8));
    drawStar(124, 30, 3.5 + Math.round(tw1 * 2.5));

    // Machined aluminum dovetail mounting foot underneath
    part(() => {
      poly([[34, 117], [108, 117], [113, 132], [29, 132]], (x, y) => {
        if (y <= 119) return W;
        const dens = x < 76 ? 0.16 : 0.34;
        return (y >= 129 || bayer(x, y) < dens) ? K : W;
      });
      ell(71, 125, 6.2, 3.5, K);
      px(69, 124, W);
    }, K, 2);

    // Compact anodized red & matte black main rectangular housing
    part(() => {
      // Top bevel face (lighter engraved brushed metal tone)
      poly([[34, 50], [94, 50], [115, 66], [32, 66]], (x, y) => {
        if (y <= 52) return W;
        const dens = (x + y < 126) ? 0.24 : 0.42;
        return bayer(x, y) < dens ? K : W;
      });
      // Main front red housing frame (rich hatched vertical anodized shading)
      poly([[32, 66], [106, 66], [106, 119], [32, 119]], (x, y) => {
        if (y <= 68 || x <= 35) return W;
        if (x >= 103 || y >= 116) return K;
        const hatch = (x % 3 === 0);
        return (hatch && bayer(x, y) < 0.72) || bayer(x, y) < 0.44 ? K : W;
      });
      // Matte dark right side body depth
      poly([[106, 66], [124, 62], [124, 112], [106, 119]], (x, y) => {
        const dens = y < 84 ? 0.68 : 0.86;
        return bayer(x, y) < dens ? K : W;
      });
      // Recessed matte black control faceplate
      poly([[39, 73], [96, 73], [96, 112], [39, 112]], (x, y) => {
        if (y === 73) return K;
        const dens = x < 64 ? 0.72 : 0.84;
        return bayer(x, y) < dens ? K : W;
      });
      // Four machined hex corner bolts
      for (const [bx, by] of [[44, 78], [91, 78], [44, 107], [91, 107]]) {
        ell(bx, by, 2.2, 2.2, (u, v) => (u + v < 0 ? W : K));
      }
      // Power LED dot (pulses bright white)
      const ledOn = Math.sin(ph * 4) > -0.2;
      ell(49, 98, 2.6, 2.6, ledOn ? W : K);
      // Small recessed slide switch on right
      poly([[80, 96], [92, 96], [92, 103], [80, 103]], K);
      poly([[85, 97], [89, 97], [89, 102], [85, 102]], W);
      // Polar alignment peep aperture
      ell(49, 86, 5.2, 5.2, K);
      ell(48.5, 85.2, 2.4, 2.4, (u, v) => (u + v < 0 ? W : K));
    }, K, 2);

    // Side circular degree dial wheel (3/4 ellipse on right side, no numbers!)
    part(() => {
      // Knurled outer black collar teeth
      ell(117, 89, 20.5, 25.6, (u, v, x, y) => {
        const ang = Math.atan2(v, u);
        const knurl = Math.sin(ang * 16) > 0.25;
        if (u < -0.2) return knurl ? W : (bayer(x, y) < 0.72 ? K : W);
        return knurl ? (bayer(x, y) < 0.65 ? K : W) : K;
      });
      // Inner silver degree scale ring with radial white tick marks (strictly no text!)
      ell(120.5, 89, 15.6, 20.2, (u, v, x, y) => {
        const r = Math.hypot(u, v);
        if (r > 0.68) {
          const ang = Math.atan2(v, u);
          const tick = Math.abs(Math.sin(ang * 12)) > 0.90;
          return tick ? W : (bayer(x, y) < 0.72 ? K : W);
        }
        return bayer(x, y) < (v < -0.2 ? 0.68 : 0.88) ? K : W;
      });
      // Raised silver central dial cap
      ell(120.5, 89, 5.0, 6.4, (u, v) => (u + v < 0.1 ? W : K));
      // Small red index indicator bead at top
      ell(115, 67, 2.0, 2.0, W);
    }, K, 2);

    // Central smoothly rotating WHITE tracking shaft & flange (constant angular velocity!)
    const cx = 71, cy = 80;
    const rot = ph;

    // Stationary machined base collar
    part(() => {
      ell(cx, cy + 4.5, 24.0, 21.8, (u, v, x, y) => {
        const dens = v < -0.1 ? 0.22 : 0.56;
        return bayer(x, y) < dens ? K : W;
      });
    }, K, 2);

    // Smoothly rotating snowy-white tracking flange disc
    part(() => {
      ell(cx, cy, 21.0, 19.2, (u, v, x, y) => {
        const d = Math.hypot(u, v);
        if (d > 0.86) return (u + v < 0) ? W : (bayer(x, y) < 0.42 ? K : W);
        const dens = (u * 0.4 + v * 0.5 < -0.1) ? 0.0 : 0.10;
        return bayer(x, y) < dens ? K : W;
      });
      // Bold dark rotating index arm + two fine engraved radial grooves
      for (let r = 4; r <= 18.8; r += 0.6) {
        const x1 = cx + Math.cos(rot) * r;
        const y1 = cy + Math.sin(rot) * r * 0.9;
        px(x1, y1, K); px(x1 + 1, y1, K); px(x1, y1 + 1, K); px(x1 + 1, y1 + 1, K);

        const x2 = cx + Math.cos(rot + Math.PI * 2 / 3) * (r * 0.88);
        const y2 = cy + Math.sin(rot + Math.PI * 2 / 3) * (r * 0.78);
        px(x2, y2, K);

        const x3 = cx + Math.cos(rot + Math.PI * 4 / 3) * (r * 0.88);
        const y3 = cy + Math.sin(rot + Math.PI * 4 / 3) * (r * 0.78);
        px(x3, y3, K);
      }
      // Revolving alignment screw head on flange rim
      const bx = cx + Math.cos(rot) * 14.5;
      const by = cy + Math.sin(rot) * 13.0;
      ell(bx, by, 4.0, 3.8, (u, v, x, y) => {
        if (Math.hypot(u, v) > 0.72) return K;
        return bayer(x, y) < (u + v < 0 ? 0.12 : 0.48) ? K : W;
      });
      // Opposite dark revolving bolt
      const bx2 = cx + Math.cos(rot + Math.PI) * 14.0;
      const by2 = cy + Math.sin(rot + Math.PI) * 12.6;
      ell(bx2, by2, 3.3, 3.1, (u, v) => (u + v < -0.2 ? W : K));
    }, K, 2);

    // Protruding central white cylindrical spindle pointing slightly toward camera-up
    const tipX = cx + Math.cos(rot) * 3.2;
    const tipY = cy - 9 + Math.sin(rot) * 1.8;
    part(() => {
      poly([[cx - 9, cy - 2], [cx + 9, cy - 2], [tipX + 9, tipY], [tipX - 9, tipY]], (x, y) => {
        const dens = x < cx - 2 ? 0.0 : x < cx + 4 ? 0.18 : 0.56;
        return bayer(x, y) < dens ? K : W;
      });
      // Top circular cap of white shaft
      ell(tipX, tipY, 9.6, 8.6, (u, v, x, y) => {
        if (Math.hypot(u, v) > 0.85) return u + v < 0 ? W : K;
        return bayer(x, y) < (u + v < -0.1 ? 0.0 : 0.12) ? K : W;
      });
      // Crisp rotating pointer line etched on end face
      for (let r = 0; r <= 7.8; r += 0.5) {
        const lx = tipX + Math.cos(rot) * r;
        const ly = tipY + Math.sin(rot) * r * 0.88;
        px(lx, ly, K); px(lx + 1, ly, K);
      }
      ell(tipX, tipY, 2.0, 2.0, K);
    }, K, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pocket_star_tracker_mono;
},
function(){
const table_tennis_score_flip_mono = (() => {
  // めくる卓球の赤青得点フリップ（文字なし）　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - t), y0 = Math.max(3, by0 - t);
    const x1 = Math.min(N - 4, bx1 + t), y1 = Math.min(N - 4, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          let hit = false;
          for (let d = 1; d <= t; d++) {
            if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) {
              hit = true;
              break;
            }
          }
          if (hit) main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function drawBindingRing(cx, cy) {
    part(() => {
      for (let a = 0; a < 36; a++) {
        const ang = -Math.PI * 0.85 + (a / 35) * Math.PI * 1.48;
        const rx = cx + Math.cos(ang) * 3.4;
        const ry = cy + Math.sin(ang) * 8.6;
        const col = Math.sin(ang) < -0.25 ? W : (Math.cos(ang) < 0 ? W : K);
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            px(rx + ox, ry + oy, oy > 0 && Math.sin(ang) > 0.2 ? K : col);
          }
        }
      }
    }, K, 1);
  }

  // Strictly blank/geometric card faces (zero digits or letters!)
  // style: 0 = left dark cross-hatched ("red"), 1 = right lighter diagonal-hatched ("blue")
  function drawScoreCard(x0, x1, topY, botY, style, skewBottom) {
    const h = botY - topY;
    poly([[x0, topY], [x1, topY], [x1 + skewBottom, botY], [x0 + skewBottom, botY]], (x, y) => {
      const u = (y - topY) / (h || 1);
      const sx = x0 + skewBottom * u;
      const ex = x1 + skewBottom * u;
      const fx = (x - sx) / ((ex - sx) || 1);
      // Crisp white bottom paper bevel
      if (u > 0.90) return W;
      // Dark card outer margin
      if (fx < 0.10 || fx > 0.90 || u < 0.08 || u > 0.84) return K;
      // Crisp pure-white inner frame border
      if (Math.abs(fx - 0.16) < 0.045 || Math.abs(fx - 0.84) < 0.045 ||
          Math.abs(u - 0.14) < 0.036 || Math.abs(u - 0.78) < 0.036) {
        return W;
      }
      if (style === 0) {
        // Rich dark woodcut shade for red card (with glossy top-left sheen)
        if (u < 0.32 && fx < 0.56) return bayer(x, y) < 0.36 ? K : W;
        const hatch = ((x + y) % 3 === 0);
        const dens = (u + fx * 0.42 < 0.88) ? 0.54 : 0.74;
        return (hatch || bayer(x, y) < dens * 0.82) ? K : W;
      } else {
        // Lighter airy diagonal-hatch tone for blue card
        if (u < 0.32 && fx < 0.56) return bayer(x, y) < 0.14 ? K : W;
        const hatch = ((x - y) % 4 === 0);
        const dens = (u + fx * 0.42 < 0.88) ? 0.24 : 0.40;
        return (hatch || bayer(x, y) < dens * 0.72) ? K : W;
      }
    });
    // Clean punch holes near top edge
    for (const hx of [x0 + 11, x0 + 13, x1 - 13, x1 - 11]) {
      for (let dy = 0; dy <= 3; dy++) px(hx, topY + 4 + dy, K);
    }
  }

  function render(t) {
    let flipAngle = 0;
    let joltY = 0;
    let showSnap = false;
    if (t >= 10 && t < 30) {
      const u = (t - 10) / 20;
      const eased = u < 0.35 ? (u / 0.35) * (u / 0.35) * 0.28 : 0.28 + Math.pow((u - 0.35) / 0.65, 1.8) * 0.72;
      flipAngle = eased * Math.PI;
    } else if (t >= 30 && t < 35) {
      flipAngle = Math.PI;
      joltY = t === 30 ? 4 : t === 31 ? 2 : t === 32 ? -2 : 0;
      showSnap = t <= 33;
    }

    const baseOff = joltY;

    // Matte black triangular A-frame tabletop stand (3/4 view)
    part(() => {
      // Back angled strut wing on right
      poly([[118, 55 + baseOff], [137, 128 + baseOff], [124, 131 + baseOff], [110, 64 + baseOff]], (x, y) => {
        return x < 126 ? (bayer(x, y) < 0.56 ? K : W) : (bayer(x, y) < 0.84 ? K : W);
      });
      // Left side triangular strut edge
      poly([[21, 55 + baseOff], [14, 128 + baseOff], [25, 128 + baseOff], [32, 55 + baseOff]], (x, y) => {
        return bayer(x, y) < 0.70 ? K : W;
      });
      // Lower flat base tray bar
      poly([[14, 121 + baseOff], [133, 121 + baseOff], [137, 131 + baseOff], [16, 131 + baseOff]], (x, y) => {
        if (y <= 123 + baseOff) return W;
        return bayer(x, y) < (y <= 126 + baseOff ? 0.68 : 0.88) ? K : W;
      });
      // Main slanted front backing board
      poly([[21, 52 + baseOff], [119, 52 + baseOff], [126, 121 + baseOff], [14, 121 + baseOff]], (x, y) => {
        if (y <= 54 + baseOff) return W;
        if (x < 28) return bayer(x, y) < 0.52 ? K : W;
        return bayer(x, y) < (y < 90 + baseOff ? 0.72 : 0.86) ? K : W;
      });
      // Thin center slate divider strip
      poly([[66, 57 + baseOff], [73, 57 + baseOff], [75, 119 + baseOff], [68, 119 + baseOff]], K);
      for (let yy = 86; yy <= 90; yy++) { px(69, yy + baseOff, W); px(71, yy + baseOff, W); }
    }, K, 2);

    // Left stack: dark "red" cards with layered white paper stack edges
    part(() => {
      poly([[25, 66 + baseOff], [66, 66 + baseOff], [69, 119 + baseOff], [23, 119 + baseOff]], (x, y) => (y & 1) === 0 ? K : W);
      poly([[25, 64 + baseOff], [64, 64 + baseOff], [66, 114 + baseOff], [23, 114 + baseOff]], W);
      drawScoreCard(25, 64, 59 + baseOff, 112 + baseOff, 0, 2.5);
    }, K, 2);

    // Right stack: lighter "blue" cards with layered paper stack edges
    part(() => {
      poly([[78, 66 + baseOff], [117, 66 + baseOff], [121, 119 + baseOff], [80, 119 + baseOff]], (x, y) => (y & 1) === 0 ? K : W);
      poly([[78, 64 + baseOff], [115, 64 + baseOff], [119, 114 + baseOff], [78, 114 + baseOff]], W);
      drawScoreCard(76, 115, 59 + baseOff, 112 + baseOff, 1, 3.5);
    }, K, 2);

    // Four metallic spiral binding rings along top hinge bar
    drawBindingRing(37, 52 + baseOff);
    drawBindingRing(53, 52 + baseOff);
    drawBindingRing(87, 52 + baseOff);
    drawBindingRing(103, 52 + baseOff);

    // Animated flipping right ("blue") card whipping forward over top rings!
    if (t >= 10 && t < 35) {
      const hingeY = 52 + baseOff;
      const c = Math.cos(flipAngle);
      const s = Math.sin(flipAngle);
      const cardH = 44 * Math.abs(c);
      const flare = s * 11.5;
      const lx = 76 - flare * 0.4;
      const rx = 115 + flare * 0.6;
      const tilt = Math.round(flare * 0.35);

      if (cardH >= 4) {
        part(() => {
          if (c > 0) {
            // Back paper face of rising card
            const topY = Math.max(12, hingeY - cardH);
            poly([[lx, topY], [rx, topY], [115, hingeY + 4], [76, hingeY + 4]], (x, y) => {
              const u = (y - topY) / (hingeY + 4 - topY || 1);
              if (u < 0.10 || x < lx + 4 || x > rx - 4) {
                return bayer(x, y) < 0.35 ? K : W;
              }
              return bayer(x, y) < (u < 0.55 ? 0.04 : 0.14) ? K : W;
            });
          } else {
            // Front patterned blue face snapping forward down onto stack
            const botY = hingeY + 7 + cardH;
            poly([[76, hingeY + 7], [115, hingeY + 7], [rx + 3.5 + tilt, botY], [lx + 3.5 + tilt, botY]], (x, y) => {
              const u = (y - hingeY - 7) / (cardH || 1);
              const sx = 76 + (lx + 3.5 + tilt - 76) * u;
              const ex = 115 + (rx + 3.5 + tilt - 115) * u;
              const fx = (x - sx) / ((ex - sx) || 1);
              if (u > 0.90) return W;
              if (fx < 0.10 || fx > 0.90 || u < 0.08 || u > 0.84) return K;
              if (Math.abs(fx - 0.16) < 0.045 || Math.abs(fx - 0.84) < 0.045 ||
                  Math.abs(u - 0.15) < 0.04 || Math.abs(u - 0.78) < 0.04) {
                return W;
              }
              const hatch = ((x - y) % 4 === 0);
              return (hatch || bayer(x, y) < (u < 0.45 ? 0.16 : 0.32)) ? K : W;
            });
          }
        }, K, 2);
      } else {
        // Edge-on peak crossing hinge
        part(() => {
          poly([[lx, hingeY - 4], [rx + 4, hingeY - 4], [rx + 4, hingeY + 2], [lx, hingeY + 2]], W);
        }, K, 2);
      }
    }

    // Crisp action motion snap ticks when blue card slams shut
    if (showSnap) {
      part(() => {
        for (let k = 0; k < 7; k++) {
          px(124 + k, 110 - k, W);
          px(126 + k, 117 - k * 0.3, W);
          px(72 - k, 108 - k * 0.8, W);
        }
      }, K, 1);
    }

    // Subtle hinge specular sparkle keeping upper zone lively
    const gleam = Math.sin((t / PERIOD) * Math.PI * 2) * 0.5 + 0.5;
    if (gleam > 0.58) {
      part(() => {
        for (let k = -4; k <= 4; k++) {
          px(87 + k, 41 + baseOff, W);
          px(87, 41 + baseOff + k, W);
        }
      }, K, 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return table_tennis_score_flip_mono;
},
function(){
const bamboo_outrigger_canoe_mono = (() => {
  // 横木浮きが付いたアウトリガー舟　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - t), y0 = Math.max(3, by0 - t);
    const x1 = Math.min(N - 4, bx1 + t), y1 = Math.min(N - 4, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          let hit = false;
          for (let d = 1; d <= t; d++) {
            if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) {
              hit = true;
              break;
            }
          }
          if (hit) main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function segLine(x0, y0, x1, y1, c, halfW = 1.0) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    const r = Math.ceil(halfW);
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= halfW * halfW) px(cx + dx, cy + dy, c);
        }
      }
    }
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function render(t) {
    const ph = (t / PERIOD) * Math.PI * 2;
    const bob = Math.sin(ph) * 4.0;
    const billow = 7.0 + Math.sin(ph * 2) * 3.2;
    const by = Math.round(bob);

    // Back rolling ocean swell behind canoe hull
    part(() => {
      for (let x = 23; x <= 131; x++) {
        const u = (x - 23) / 108;
        const env = Math.sin(u * Math.PI);
        const crest = 105 - env * 5.8 + Math.sin(u * 10 + ph * 2) * 3.0;
        for (let y = Math.floor(crest); y <= 119; y++) {
          const d = y - crest;
          const col = d < 2.8 ? W : (bayer(x, y) < (0.30 + d * 0.03) ? K : W);
          px(x, y, col);
        }
      }
    }, K, 1);

    // Rigging stay lines behind sail
    part(() => {
      segLine(73, 25 + by, 32, 90 + by, K, 0.8);
      segLine(73, 25 + by, 124, 87 + by, K, 0.8);
    }, W, 1);

    // Slender wooden mast & fluttering pennant at tip
    part(() => {
      segLine(73, 22 + by, 76, 100 + by, W, 2.2);
      segLine(75, 23 + by, 77, 100 + by, K, 0.9);
      for (let i = 0; i < 18; i++) {
        const wy = 24 + by + Math.sin(ph * 3 + i * 0.38) * 2.5;
        const half = Math.max(0.6, 2.6 * (1 - i / 19));
        for (let k = -Math.ceil(half); k <= Math.ceil(half); k++) {
          px(71 - i, wy + k, bayer(71 - i, wy + k) < 0.72 ? K : W);
        }
      }
    }, K, 2);

    // Billowing triangular lateen sail curving dynamically in sea breeze
    part(() => {
      for (let y = 27 + by; y <= 88 + by; y++) {
        const v = (y - (27 + by)) / 61;
        const xL = 75 - (1 - v) * 4.5 + Math.sin(v * Math.PI) * (-billow * 0.3);
        const xR = 75 + v * 48 + Math.sin(v * Math.PI) * (billow + 5.8);
        for (let x = Math.floor(xL); x <= Math.ceil(xR); x++) {
          const u = (x - xL) / ((xR - xL) || 1);
          const seam = Math.abs((y - by - 27) % 15) < 1.2;
          const swell = Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
          let col = W;
          if (seam) col = K;
          else if (swell > 0.68 && u > 0.24 && u < 0.70) {
            col = bayer(x, y) < 0.08 ? K : W;
          } else if (u < 0.30 || v < 0.22) {
            col = bayer(x, y) < 0.28 ? K : W;
          } else if (u > 0.80 || v > 0.86) {
            const cross = (((x + y) % 3 === 0) || ((x - y) % 3 === 0));
            col = cross || bayer(x, y) < 0.78 ? K : W;
          } else {
            const hatch = ((x + y) % 3 === 0);
            col = (hatch || bayer(x, y) < (u > 0.60 ? 0.62 : 0.44)) ? K : W;
          }
          px(x, y, col);
        }
      }
      // Bottom bamboo boom spar
      segLine(71, 88 + by, 124 + Math.round(billow * 0.2), 88 + by, W, 1.8);
    }, K, 2);

    // Long hand-carved wooden canoe hull
    part(() => {
      const hullPts = [
        [23, 89 + by], [34, 96 + by], [112, 96 + by], [131, 82 + by],
        [124, 98 + by], [110, 112 + by], [39, 112 + by], [25, 101 + by]
      ];
      poly(hullPts, (x, y) => {
        const yy = y - (96 + by);
        if (yy < 1.8) return W;
        const grain = Math.sin(y * 0.72 + Math.sin(x * 0.08) * 1.4) > 0.78;
        if (yy < 6) return (grain || bayer(x, y) < (x < 78 ? 0.30 : 0.48)) ? K : W;
        if (yy < 11) return (grain || bayer(x, y) < 0.68) ? K : W;
        return bayer(x, y) < 0.84 ? K : W;
      });
      // Upturned carved bow prow at right
      poly([[121, 92 + by], [133, 78 + by], [135, 83 + by], [126, 96 + by]], (x, y) => {
        return y < 86 + by ? W : (bayer(x, y) < 0.45 ? K : W);
      });
      // Recessed dark hollow cockpit interior
      poly([[41, 94 + by], [105, 94 + by], [103, 99 + by], [43, 99 + by]], K);
      // Wooden cross-seat thwarts
      poly([[56, 95 + by], [62, 95 + by], [62, 98 + by], [56, 98 + by]], W);
      poly([[88, 95 + by], [94, 95 + by], [94, 98 + by], [88, 98 + by]], W);
      // Decorative light carved side band along hull
      segLine(34, 101 + by, 115, 101 + by, W, 1.1);
    }, K, 2);

    // Two protruding bamboo outrigger cross-arms (iako)
    part(() => {
      segLine(55, 96 + by, 41, 119 + by, W, 2.4);
      segLine(94, 96 + by, 80, 119 + by, W, 2.4);
      // Dark cord lashings wrapping joints
      for (const [lx, ly] of [[53, 100], [92, 100], [43, 116], [82, 116]]) {
        segLine(lx - 2, ly + by, lx + 3, ly + by + 1, K, 1.4);
      }
    }, K, 2);

    // Foreground segmented cylindrical bamboo outrigger float (ama)
    part(() => {
      poly([[21, 117 + by], [94, 117 + by], [105, 119 + by], [94, 124 + by], [23, 124 + by]], (x, y) => {
        if (y <= 118 + by) return W;
        const nodeRing = (x % 20 === 0 || x % 20 === 1);
        if (nodeRing) return K;
        return bayer(x, y) < (y <= 121 + by ? 0.14 : 0.42) ? K : W;
      });
    }, K, 2);

    // Sculpted rolling foreground ocean wave ribbon + white curling sea spray!
    part(() => {
      for (let x = 18; x <= 136; x++) {
        const u = (x - 18) / 118;
        const env = Math.sin(u * Math.PI);
        const top = 121 - Math.sin(u * 14 + ph * 2.0) * 4.0 - env * 3.4;
        const bot = 131 + env * 5.0 + Math.cos(u * 9 - ph * 2.0) * 2.5;
        for (let y = Math.floor(top); y <= Math.ceil(bot); y++) {
          const d = y - top;
          if (d < 2.6) {
            px(x, y, Math.sin(x * 0.28 + ph * 2) > -0.25 ? W : (bayer(x, y) < 0.22 ? K : W));
          } else if (d < 6.0) {
            const waveLine = Math.abs(Math.sin(y * 1.1 + Math.sin(x * 0.15) * 1.2)) > 0.86;
            px(x, y, waveLine || bayer(x, y) < 0.42 ? K : W);
          } else if (y > bot - 2.6) {
            px(x, y, bayer(x, y) < 0.88 ? K : W);
          } else {
            px(x, y, bayer(x, y) < 0.68 ? K : W);
          }
        }
      }
      // Crisp white sea spray droplets bursting at bow and ama tip
      const sOff = (t % 12) / 12;
      const sx1 = 126 + sOff * 9;
      const sy1 = 110 - Math.sin(sOff * Math.PI) * 11.5;
      segLine(sx1, sy1, sx1 + 1, sy1, W, 2.0);
      const sx2 = 122 + sOff * 11;
      const sy2 = 113 - Math.sin(sOff * Math.PI) * 7.5;
      segLine(sx2, sy2, sx2, sy2, W, 1.5);
      const sOff2 = ((t + 6) % 12) / 12;
      segLine(103 + sOff2 * 7, 115 - Math.sin(sOff2 * Math.PI) * 7.0, 103 + sOff2 * 7, 115 - Math.sin(sOff2 * Math.PI) * 7.0, W, 1.7);
    }, K, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_outrigger_canoe_mono;
},
function(){
const hex_honeycomb_aluminum_mono = (() => {
  // 軽量な銀色のアルミハニカム材　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - t), y0 = Math.max(3, by0 - t);
    const x1 = Math.min(N - 4, bx1 + t), y1 = Math.min(N - 4, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          let hit = false;
          for (let d = 1; d <= t; d++) {
            if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) {
              hit = true;
              break;
            }
          }
          if (hit) main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function drawLine(x0, y0, x1, y1, colFn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u;
      px(x, y, colFn(x, y));
    }
  }

  function hexVertices(cx, cy, rx, ry) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = i * (Math.PI / 3);
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return pts;
  }

  function drawSpark(cx, cy, r) {
    r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        px(cx + k, cy, W);
        px(cx, cy + k, W);
      }
      const c = Math.max(1, Math.floor(r * 0.28));
      for (let dy = -c; dy <= c; dy++) {
        for (let dx = -c; dx <= c; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= c) px(cx + dx, cy + dy, W);
        }
      }
    }, K, 1);
  }

  // Isometric cluster of flat-top precision aluminum honeycomb cells spanning ~120px!
  const RX = 20.2;
  const RY = 16.0;
  const DEPTH = 34;
  const CELLS = [];
  const colPitch = RX * 1.5;
  const rowPitch = RY * Math.sqrt(3);
  for (let c = -2; c <= 2; c++) {
    for (let r = -2; r <= 2; r++) {
      const q = c;
      const s = r - Math.floor((c - (c & 1)) / 2);
      const dist = (Math.abs(q) + Math.abs(s) + Math.abs(q + s)) / 2;
      if (dist <= 1.7 || (Math.abs(c) === 2 && (r === -1 || r === 0))) {
        const cx = 78 + c * colPitch;
        const cy = 63 + (r + (c & 1) * 0.5) * rowPitch;
        if (cx > 22 && cx < 134 && cy > 25 && cy < 103) {
          CELLS.push({ cx, cy });
        }
      }
    }
  }
  CELLS.sort((a, b) => a.cy - b.cy);

  function render(t) {
    // Diagonal metallic razor glint sweeping smoothly top-left -> bottom-right
    const sweepPos = -46 + (t / PERIOD) * 320;
    const sweepInk = (x, y, baseDens) => {
      const d = Math.abs((x * 0.85 + y * 1.05) - sweepPos);
      if (d < 5.5) return W;
      if (d < 12.0) return bayer(x, y) < baseDens * 0.25 ? K : W;
      if (d < 18.0) return bayer(x, y) < baseDens * 0.65 ? K : W;
      return bayer(x, y) < baseDens ? K : W;
    };

    part(() => {
      // Lower extruded 3D aluminum foil walls
      for (const cell of CELLS) {
        const vTop = hexVertices(cell.cx, cell.cy, RX, RY);
        const vBot = hexVertices(cell.cx, cell.cy + DEPTH, RX, RY);

        // Front-right wall: light brushed vertical metal
        poly([vTop[0], vTop[1], vBot[1], vBot[0]], (x, y) => {
          const brush = (x % 4 === 0) ? 0.14 : 0.0;
          const base = ((y - cell.cy) > DEPTH * 0.72 ? 0.44 : 0.22) + brush;
          return sweepInk(x, y, base);
        });
        // Front center wall: medium Bayer aluminum tone
        poly([vTop[1], vTop[2], vBot[2], vBot[1]], (x, y) => {
          const base = (y - cell.cy) > DEPTH * 0.78 ? 0.62 : 0.42;
          return sweepInk(x, y, base);
        });
        // Front-left wall: darker hatched metal shade
        poly([vTop[2], vTop[3], vBot[3], vBot[2]], (x, y) => {
          const hatch = ((x + y) % 4 === 0) ? 0.18 : 0.0;
          const base = ((y - cell.cy) > DEPTH * 0.65 ? 0.78 : 0.56) + hatch;
          return sweepInk(x, y, Math.min(0.92, base));
        });
        // Crisp corner crease edge separators
        drawLine(vTop[1][0], vTop[1][1], vBot[1][0], vBot[1][1], () => W);
        drawLine(vTop[2][0], vTop[2][1], vBot[2][0], vBot[2][1], () => K);
      }

      // Hollow inner faces & crisp silver machined top bevel rims
      for (const cell of CELLS) {
        const outer = hexVertices(cell.cx, cell.cy, RX, RY);
        const inner = hexVertices(cell.cx, cell.cy, RX - 3.6, RY - 3.0);
        const floor = hexVertices(cell.cx, cell.cy + DEPTH * 0.72, RX - 3.6, RY - 3.0);

        // Deep hollow floor (cross-hatched dark recess)
        poly(inner, (x, y) => {
          return (((x + y) & 1) === 0 || bayer(x, y) < 0.86) ? K : W;
        });

        // Interior sloped aluminum walls
        poly([inner[3], inner[4], floor[4], floor[3]], (x, y) => {
          return sweepInk(x, y, y < cell.cy + 2 ? 0.24 : 0.46);
        });
        poly([inner[4], inner[5], floor[5], floor[4]], (x, y) => {
          return sweepInk(x, y, y < cell.cy + 4 ? 0.50 : 0.68);
        });
        poly([inner[5], inner[0], floor[0], floor[5]], (x, y) => {
          return sweepInk(x, y, y < cell.cy + 2 ? 0.64 : 0.78);
        });
        // Subtle interior vertical crease highlight
        drawLine(
          inner[4][0], inner[4][1],
          inner[4][0], Math.min(cell.cy + RY - 2, floor[4][1]),
          (x, y) => sweepInk(x, y, 0.20)
        );

        // Machined top foil rim bevel faces
        for (let i = 0; i < 6; i++) {
          const j = (i + 1) % 6;
          poly([outer[i], outer[j], inner[j], inner[i]], (x, y) => {
            const base = (i === 3 || i === 4) ? 0.02 : (i === 2 || i === 5) ? 0.16 : 0.34;
            return sweepInk(x, y, base);
          });
        }
        // Dark crisp inner groove outlining hollow mouth
        for (let i = 0; i < 6; i++) {
          const j = (i + 1) % 6;
          drawLine(inner[i][0], inner[i][1], inner[j][0], inner[j][1], () => K);
        }
        // Razor bright outer top edge highlight line
        for (let i = 0; i < 6; i++) {
          const j = (i + 1) % 6;
          drawLine(outer[i][0], outer[i][1], outer[j][0], outer[j][1], (x, y) => {
            const base = (i === 3 || i === 4) ? 0.0 : 0.24;
            return sweepInk(x, y, base);
          });
        }
      }
    }, K, 2);

    // Metallic vertex glint sparkles jumping sequentially as sheen sweeps across
    const spots = [
      [48, 50, 11],
      [78, 41, 17],
      [101, 57, 25],
      [66, 82, 29],
      [106, 89, 34]
    ];
    for (const [sx, sy, peak] of spots) {
      const dist = Math.abs(t - peak);
      const wrap = Math.min(dist, PERIOD - dist);
      if (wrap <= 4) {
        drawSpark(sx, sy, 7 - Math.floor(wrap * 1.3));
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hex_honeycomb_aluminum_mono;
},
function(){
const electric_bottle_sterilizer_mono = (() => {
  // 哺乳瓶を蒸すドーム型除菌家電　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - t), y0 = Math.max(3, by0 - t);
    const x1 = Math.min(N - 4, bx1 + t), y1 = Math.min(N - 4, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          let hit = false;
          for (let d = 1; d <= t; d++) {
            if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) {
              hit = true;
              break;
            }
          }
          if (hit) main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }

  function drawBottle(cx, collarStyle) {
    part(() => {
      // Clear glass bottle body with crisp vertical sheen & horizontal tick marks (no numbers!)
      poly([[cx - 11.5, 67], [cx + 11.5, 67], [cx + 11.5, 99], [cx - 11.5, 99]], (x, y) => {
        if (x <= cx - 6) return W;
        if (x >= cx + 7) return bayer(x, y) < 0.38 ? K : W;
        // Clean measurement tick marks along front center
        if ((y === 75 || y === 76 || y === 82 || y === 83 || y === 89 || y === 90) &&
            x >= cx - 3 && x <= cx + 3) {
          return K;
        }
        return bayer(x, y) < 0.12 ? K : W;
      });
      // Rounded glass bottle shoulder
      poly([[cx - 11.5, 67], [cx - 8, 60], [cx + 8, 60], [cx + 11.5, 67]], (x, y) => {
        return x < cx ? W : (bayer(x, y) < 0.24 ? K : W);
      });
      // Screw collar ring (differentiate blue vs pink collars via distinct texture!)
      poly([[cx - 9.6, 53], [cx + 9.6, 53], [cx + 9.6, 61], [cx - 9.6, 61]], (x, y) => {
        if (y <= 55 && x < cx + 2) return W;
        if (collarStyle === 0) {
          return (((x + y) % 3 === 0) || bayer(x, y) < 0.36) ? K : W;
        }
        return bayer(x, y) < 0.62 ? K : W;
      });
      // Rounded silicone nipple tip
      ell(cx, 47, 5.8, 6.8, (u, v, x, y) => {
        if (u + v < -0.25) return W;
        return bayer(x, y) < (u > 0.3 ? 0.45 : 0.18) ? K : W;
      });
      poly([[cx - 7.3, 50.5], [cx + 7.3, 50.5], [cx + 8.0, 54], [cx - 8.0, 54]], (x, y) => {
        return x < cx ? W : (bayer(x, y) < 0.30 ? K : W);
      });
    }, K, 2);
  }

  function drawSparkle(cx, cy, r) {
    r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        px(cx + k, cy, W);
        px(cx, cy + k, W);
      }
      const c = Math.max(1, Math.floor(r * 0.28));
      for (let dy = -c; dy <= c; dy++) {
        for (let dx = -c; dx <= c; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= c) px(cx + dx, cy + dy, W);
        }
      }
    }, K, 1);
  }

  function render(t) {
    const ph = (t / PERIOD) * Math.PI * 2;
    const domeCx = 78, domeCy = 94, domeRx = 42.5, domeRy = 63.0;

    // Bottom rubber feet
    part(() => {
      poly([[37, 128], [51, 128], [48, 136], [39, 136]], (x, y) => bayer(x, y) < 0.78 ? K : W);
      poly([[105, 128], [119, 128], [117, 136], [108, 136]], (x, y) => bayer(x, y) < 0.78 ? K : W);
    }, K, 2);

    // Subtle stippled transparent steam chamber interior inside dome
    part(() => {
      for (let y = 32; y <= 96; y++) {
        const v = (y - domeCy) / domeRy;
        if (v < -1 || v > 1) continue;
        const hw = domeRx * Math.sqrt(Math.max(0, 1 - v * v));
        for (let x = Math.ceil(domeCx - hw); x <= Math.floor(domeCx + hw); x++) {
          const edge = Math.abs(x - domeCx) > hw - 4.5 || y < 37;
          const dens = edge ? 0.22 : 0.04;
          px(x, y, bayer(x, y) < dens ? K : W);
        }
      }
    }, K, 1);

    // Rising airy back steam puffs inside dome
    for (let i = 0; i < 6; i++) {
      const u = ((t / PERIOD) + i * 0.17) % 1;
      const sx = 55 + (i % 3) * 23 + Math.sin(u * Math.PI * 2 + i) * 7.0;
      const sy = 96 - u * 55;
      const r = 6.0 + Math.sin(u * Math.PI) * 5.0;
      ell(sx, sy, r, r * 0.85, (uu, vv, x, y) => {
        const d = Math.hypot(uu, vv);
        return d > 0.85 && bayer(x, y) < 0.35 ? K : W;
      });
    }

    // Two crisp baby bottles standing inside chamber
    drawBottle(63, 0);
    drawBottle(93, 1);

    // Soft swirling white foreground steam clouds (keeping both bottles ultra clear!)
    const puffs = [
      { bx: 48, off: 0.05, r: 8.2 },
      { bx: 78, off: 0.25, r: 9.2 },
      { bx: 108, off: 0.48, r: 8.0 },
      { bx: 55, off: 0.65, r: 6.8 },
      { bx: 101, off: 0.82, r: 7.4 },
      { bx: 78, off: 0.90, r: 7.2 }
    ];
    for (const p of puffs) {
      const u = ((t / PERIOD) + p.off) % 1;
      if (u > 0.88) continue;
      const sx = p.bx + Math.sin(u * Math.PI * 2 + p.off * 8) * 5.0;
      const sy = 96 - u * 41;
      const rr = p.r * (0.65 + Math.sin(u * Math.PI) * 0.45);
      for (let dy = -Math.ceil(rr); dy <= Math.ceil(rr); dy++) {
        for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) {
          const xx = Math.round(sx + dx), yy = Math.round(sy + dy);
          if (yy >= 96 || yy <= 35) continue;
          const du = (xx - domeCx) / (domeRx - 3.5), dv = (yy - domeCy) / (domeRy - 3.5);
          if (du * du + dv * dv > 0.95) continue;
          const d = Math.hypot(dx, dy) / rr;
          if (d <= 1.0 && (u < 0.35 || Math.abs(xx - 78) > 7 || yy > 82 || d < 0.55)) {
            px(xx, yy, d > 0.88 ? K : W);
          }
        }
      }
    }

    // Crisp transparent dome rim & curved glass highlight reflection arc
    part(() => {
      poly([[35, 92], [121, 92], [121, 97], [35, 97]], (x, y) => {
        return x < 74 ? W : (bayer(x, y) < 0.28 ? K : W);
      });
      const shineShift = Math.sin(ph) * 1.8;
      for (let y = 39; y <= 88; y++) {
        const v = (y - domeCy) / domeRy;
        const hw = domeRx * Math.sqrt(Math.max(0, 1 - v * v));
        const gx = domeCx - hw + 6.5 + shineShift;
        px(gx, y, W); px(gx + 1, y, W);
        if (y >= 46 && y <= 78) px(gx + 3, y, W);
        // Right subtle etched rim reflection line
        px(domeCx + hw - 4.5, y, (y & 1) === 0 ? K : W);
      }
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.025) {
        const ex = domeCx + Math.cos(a) * domeRx;
        const ey = domeCy + Math.sin(a) * domeRy;
        px(ex, ey, K); px(ex, ey + 1, K);
      }
    }, K, 2);

    // Rounded sky-blue top handle knob
    part(() => {
      ell(78, 29, 11.2, 7.4, (u, v, x, y) => {
        if (u + v < -0.25) return W;
        const dens = v > 0.4 ? 0.62 : 0.26;
        return bayer(x, y) < dens ? K : W;
      });
      poly([[70, 32], [86, 32], [87, 37], [69, 37]], (x, y) => {
        return x < 78 ? (bayer(x, y) < 0.24 ? K : W) : (bayer(x, y) < 0.56 ? K : W);
      });
    }, K, 2);

    // Main smooth rounded white & blue heater base housing
    part(() => {
      // Upper collar bezel where dome seats
      poly([[32, 96], [124, 96], [126, 105], [30, 105]], (x, y) => {
        if (y <= 98) return W;
        const dens = x < 78 ? 0.26 : 0.46;
        return bayer(x, y) < dens ? K : W;
      });
      // Smooth rounded white appliance body
      poly([[30, 104], [126, 104], [122, 130], [34, 130]], (x, y) => {
        if (y <= 106 || x < 44) return W;
        if (x > 108 || y >= 126) return bayer(x, y) < 0.46 ? K : W;
        if (y >= 119) return bayer(x, y) < 0.24 ? K : W;
        return bayer(x, y) < 0.08 ? K : W;
      });
      // Recessed decorative front control band (darkened for crisp contrast)
      poly([[50, 110], [106, 110], [106, 124], [50, 124]], (x, y) => {
        if (y <= 111) return W;
        if (y >= 122) return K;
        return bayer(x, y) < 0.52 ? K : W;
      });
      // Round white central power button
      ell(78, 117, 7.0, 5.6, (u, v, x, y) => {
        if (u + v < 0.1) return W;
        return bayer(x, y) < 0.36 ? K : W;
      });
      // Blinking status LED dot beside button
      const ledOn = Math.sin(ph * 2) > -0.2;
      ell(60, 117, 2.5, 2.5, ledOn ? W : K);
      // Small steam-heat dot vents on right
      ell(94, 117, 1.8, 1.8, K);
      ell(100, 117, 1.8, 1.8, K);
    }, K, 2);

    // Cleanliness diamond sparkles outside dome
    const s1 = Math.max(0, Math.sin(ph * 2));
    const s2 = Math.max(0, Math.sin(ph * 2 + 2.1));
    const s3 = Math.max(0, Math.sin(ph * 2 + 4.2));
    if (s1 > 0.2) drawSparkle(33, 51, 3 + Math.round(s1 * 5.0));
    if (s2 > 0.2) drawSparkle(122, 57, 3 + Math.round(s2 * 5.0));
    if (s3 > 0.2) drawSparkle(111, 28, 2.5 + Math.round(s3 * 4.2));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_bottle_sterilizer_mono;
},
function(){
const plaza_drinking_spout_arc_mono = (() => {
  // 放物線の水が跳ねる広場の水盤　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - t), y0 = Math.max(3, by0 - t);
    const x1 = Math.min(N - 4, bx1 + t), y1 = Math.min(N - 4, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          let hit = false;
          for (let d = 1; d <= t; d++) {
            if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) {
              hit = true;
              break;
            }
          }
          if (hit) main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }

  function render(t) {
    const ph = (t / PERIOD) * Math.PI * 2;
    const cx = 78;

    // Classical stepped stone pedestal plinth & fluted column
    part(() => {
      poly([[50, 124], [106, 124], [111, 134], [45, 134]], (x, y) => {
        if (y <= 126) return W;
        const dens = x < 71 ? 0.24 : x > 94 ? 0.72 : 0.48;
        return bayer(x, y) < dens ? K : W;
      });
      poly([[57, 117], [99, 117], [104, 124], [52, 124]], (x, y) => {
        if (y <= 118) return W;
        return bayer(x, y) < (x < 78 ? 0.14 : 0.48) ? K : W;
      });
      // Fluted supporting stone pillar
      poly([[64, 96], [92, 96], [96, 117], [60, 117]], (x, y) => {
        const flute = Math.sin((x - 64) * 0.62);
        const dens = (x < 71 ? 0.14 : x < 85 ? 0.36 : 0.68) + (flute < -0.4 ? 0.26 : -0.08);
        return bayer(x, y) < Math.max(0.0, Math.min(0.88, dens)) ? K : W;
      });
      // Small engraved moss tufts near base foot
      ell(53, 125, 3.2, 2.2, (u, v, x, y) => bayer(x, y) < 0.76 ? K : W);
      ell(103, 126, 2.6, 2.0, K);
    }, K, 2);

    // Sculpted circular stone receiving basin (ribbed belly + broad rim)
    part(() => {
      for (let y = 78; y <= 106; y++) {
        const v = (y - 78) / 28;
        const hw = 51 * Math.sqrt(Math.max(0.08, 1 - v * v * 0.85));
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          const rib = Math.sin(u * 10);
          const light = -0.45 * u - 0.55 * v + 0.52 + (rib > 0.45 ? 0.14 : 0);
          const dens = Math.max(0.04, Math.min(0.84, 0.54 - light * 0.58));
          const groove = Math.abs(rib) < 0.12 && v > 0.15 && v < 0.88;
          px(x, y, (groove || bayer(x, y) < dens) ? K : W);
        }
      }
      // Thick rounded stone rim ellipse (top surface)
      ell(cx, 77, 55.5, 21.2, (u, v, x, y) => {
        if (v < -0.25 && u < 0.4) return W;
        const dens = (u + v < 0.1) ? 0.08 : (u + v > 0.65) ? 0.42 : 0.22;
        return bayer(x, y) < dens ? K : W;
      });
    }, K, 2);

    // Inner recessed clear rippling water pool
    part(() => {
      const impX = 84, impY = 77;
      ell(cx, 77, 45.2, 14.8, (u, v, x, y) => {
        const d = Math.hypot(x - impX, (y - impY) * 2.5);
        const ripple = Math.sin(d * 0.5 - ph * 4.0);
        if (v < -0.65) return bayer(x, y) < 0.86 ? K : W; // deep rim shadow
        if (d < 8.4) return ripple > 0.0 ? W : (bayer(x, y) < 0.24 ? K : W);
        if (ripple > 0.55) return W;
        if (ripple > 0.22) return bayer(x, y) < 0.18 ? K : W;
        if (Math.hypot(u, v) > 0.85) return bayer(x, y) < 0.78 ? K : W;
        return bayer(x, y) < 0.48 ? K : W;
      });
    }, K, 2);

    // Ornate carved stone mounting block & aged-bronze spout nozzle on left rim
    part(() => {
      poly([[23, 53], [37, 53], [39, 76], [21, 76]], (x, y) => {
        if (y <= 55) return W;
        return bayer(x, y) < (x < 30 ? 0.12 : 0.48) ? K : W;
      });
      ell(30, 52, 8.2, 5.8, (u, v, x, y) => {
        return bayer(x, y) < (u + v < -0.2 ? 0.04 : 0.36) ? K : W;
      });
      // Protruding angled bronze nozzle
      poly([[32, 60], [46, 53], [48, 58], [34, 66]], (x, y) => {
        return y < 58 ? W : (bayer(x, y) < 0.78 ? K : W);
      });
      px(46, 53, W);
    }, K, 2);

    // Graceful parabolic water arc shooting from nozzle (46, 55) to pool center (84, 77)!
    part(() => {
      const steps = 82;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = 46 + u * 38.0;
        const y = 55 + (77 - 55) * u - Math.sin(u * Math.PI) * 38.5;
        const thick = 3.8 - Math.abs(u - 0.5) * 1.0;
        const pulse = Math.sin(u * 18 - ph * 5.0);
        for (let dy = -Math.ceil(thick); dy <= Math.ceil(thick); dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.hypot(dx, dy) > thick + 0.15) continue;
            let col = W;
            if (dy < -0.6 || pulse > 0.55) col = W;
            else if (dy > 1.8) col = bayer(x + dx, y + dy) < 0.62 ? K : W;
            else col = bayer(x + dx, y + dy) < (pulse > 0.0 ? 0.18 : 0.36) ? K : W;
            px(x + dx, y + dy, col);
          }
        }
      }
      // Flying sparkling droplets drifting alongside arc
      const d1 = (t / 12) % 1;
      ell(51 + d1 * 32, 34 - Math.sin(d1 * Math.PI) * 8.0, 1.8, 1.8, W);
      const d2 = ((t + 6) / 12) % 1;
      ell(62 + d2 * 25, 45 - Math.sin(d2 * Math.PI) * 10.5, 1.5, 1.5, W);
    }, K, 1);

    // Lively white splash crown & bursting water droplets at impact (84, 76)!
    part(() => {
      for (let k = 0; k < 7; k++) {
        const cycle = ((t / PERIOD) * 4 + k / 7) % 1;
        const ang = -Math.PI * 0.88 + (k / 6) * Math.PI * 0.76;
        const speed = 10.5 + (k % 3) * 5.0;
        const sx = 84 + Math.cos(ang) * (cycle * speed * 1.6);
        const sy = 76 + Math.sin(ang) * (cycle * speed) + cycle * cycle * 15.0;
        if (cycle < 0.85) {
          ell(sx, sy, cycle < 0.45 ? 2.1 : 1.4, cycle < 0.45 ? 2.1 : 1.4, W);
        }
      }
      const fw = 7.4 + Math.sin(ph * 6) * 1.8;
      ell(84, 76, fw, 4.0, W);
    }, K, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plaza_drinking_spout_arc_mono;
}
]);
