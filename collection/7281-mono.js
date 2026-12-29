window.pixelBatch("7281-mono",[
function(){
const dried_indigo_seed_pod_mono = (() => {
  // 藍の種が詰まった乾いた小房束　12fps・48コマ
  const S = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function put(target, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    target[yi * S + xi] = v;
  }

  const OFFS = [null, [], [], []];
  for (let w = 1; w <= 3; w++) {
    const r2 = w * w + 0.5;
    for (let dy = -w; dy <= w; dy++) {
      for (let dx = -w; dx <= w; dx++) {
        if ((dx || dy) && dx * dx + dy * dy <= r2) OFFS[w].push(dy * S + dx);
      }
    }
  }
  function stampPart(draw, edgeW = 3, innerWhiteRim = false) {
    const box = { x0: S, y0: S, x1: -1, y1: -1 };
    const pset = (x, y, v) => {
      const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
      if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5 || !v) return;
      tmp[yi * S + xi] = v;
      if (xi < box.x0) box.x0 = xi;
      if (xi > box.x1) box.x1 = xi;
      if (yi < box.y0) box.y0 = yi;
      if (yi > box.y1) box.y1 = yi;
    };
    draw(pset);
    if (box.x1 < box.x0) return;
    const x0 = box.x0 < 3 ? 3 : box.x0;
    const y0 = box.y0 < 3 ? 3 : box.y0;
    const x1 = box.x1 > S - 4 ? S - 4 : box.x1;
    const y1 = box.y1 > S - 4 ? S - 4 : box.y1;
    const offs = OFFS[edgeW] || OFFS[3];
    const oLen = offs.length;
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const v = tmp[idx];
        if (!v) continue;
        if (!tmp[idx - 1] || !tmp[idx + 1] || !tmp[idx - S] || !tmp[idx + S]) {
          for (let k = 0; k < oLen; k++) {
            const ni = idx + offs[k];
            if (!tmp[ni]) buf[ni] = 2;
          }
          buf[idx] = innerWhiteRim ? 1 : v;
        } else {
          buf[idx] = v;
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  // Draw one dense indigo seed spike covered in overlapping engraved pod clusters
  function drawSpike(bx, by, tx, ty, wBase, wTop, seedBias) {
    stampPart((pset) => {
      const vx = tx - bx, vy = ty - by;
      const len = Math.hypot(vx, vy) || 1;
      const nx = -vy / len, ny = vx / len;
      const ux = vx / len, uy = vy / len;
      const pad = Math.max(wBase, wTop) + 4;
      const minX = Math.floor(Math.min(bx, tx) - pad);
      const maxX = Math.ceil(Math.max(bx, tx) + pad);
      const minY = Math.floor(Math.min(by, ty) - pad);
      const maxY = Math.ceil(Math.max(by, ty) + pad);

      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const rx = x - bx, ry = y - by;
          const along = rx * ux + ry * uy;
          const t = along / len;
          if (t < -0.06 || t > 1.06) continue;
          const across = rx * nx + ry * ny;
          // Gently plump rounded ear silhouette
          const profile = t > 0.85
            ? wTop * Math.sqrt(Math.max(0, 1 - ((t - 0.85) / 0.21) * ((t - 0.85) / 0.21)))
            : t < 0.08
              ? wBase * 0.72 + t * 4
              : wBase + (wTop - wBase) * t + Math.sin(t * Math.PI) * 1.6;
          if (Math.abs(across) <= profile) {
            const uAcross = across / (profile > 1 ? profile : 1);
            const row = ((along / 6.2 + seedBias) | 0);
            const colOff = (row & 1) * 3.1;
            const localX = (((across + 30 + colOff) % 6.2) + 6.2) % 6.2 - 3.1;
            const localY = (((along + seedBias * 6.2) % 6.2) + 6.2) % 6.2 - 3.1;
            const lx = localX / 2.7, ly = localY / 2.9;
            const cellD2 = lx * lx + ly * ly;
            const shade = clamp(0.36 + uAcross * 0.30 - (1 - t) * 0.04, 0.12, 0.80);
            if (cellD2 > 0.7744 && cellD2 < 1.2544) {
              pset(x, y, 2);
            } else if (cellD2 < 0.2304 && localX < 0.7 && localY < 0.7 && uAcross < 0.65) {
              pset(x, y, 1);
            } else {
              const dens = shade + (cellD2 > 0.3136 ? 0.14 : -0.14) + (((row * 7 + (across | 0) * 13) & 7) === 7 ? 0.14 : 0);
              pset(x, y, bayer(x, y) < dens ? 2 : 1);
            }
          }
        }
      }
      // Subtle crisp rim glint down upper-left flank
      for (let i = 10; i < Math.floor(len * 0.82); i += 5) {
        const px = bx + ux * i - nx * (wBase * 0.65);
        const py = by + uy * i - ny * (wBase * 0.65);
        pset(px, py, 1);
      }
    }, 3, true);
  }

  function drawBract(bx, by, tx, ty, width) {
    stampPart((pset) => {
      const vx = tx - bx, vy = ty - by, len = Math.hypot(vx, vy) || 1;
      const ux = vx / len, uy = vy / len, nx = -uy, ny = ux;
      const minX = Math.floor(Math.min(bx, tx) - width - 3);
      const maxX = Math.ceil(Math.max(bx, tx) + width + 3);
      const minY = Math.floor(Math.min(by, ty) - width - 3);
      const maxY = Math.ceil(Math.max(by, ty) + width + 3);
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const rx = x - bx, ry = y - by;
          const t = (rx * ux + ry * uy) / len;
          if (t < 0 || t > 1) continue;
          const w = Math.sin(t * Math.PI) * width * (1 - t * 0.15);
          const across = rx * nx + ry * ny;
          if (Math.abs(across) <= w) {
            const dens = 0.52 + (across / Math.max(1, w)) * 0.25 + (t > 0.65 ? 0.15 : 0);
            pset(x, y, Math.abs(across) < 0.8 ? 1 : (bayer(x, y) < dens ? 2 : 1));
          }
        }
      }
    }, 2, false);
  }

  function drawStar(cx, cy, r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 2);
      put(buf, cx + i, cy + 1, 2);
      put(buf, cx - 1, cy + i, 2);
      put(buf, cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      put(buf, cx + i, cy, 1);
      put(buf, cx, cy + i, 1);
    }
    put(buf, cx, cy, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.fill(0);

    const sway = Math.sin(ph) * 2.8;

    // 1. Subtle ground contact stipple beneath stem bundle
    for (let y = 131; y <= 140; y++) {
      for (let x = 50; x <= 106; x++) {
        const r = Math.pow((x - 78) / 26, 2) + Math.pow((y - 135) / 4.2, 2);
        if (r < 1 && bayer(x, y) < (1 - r) * 0.34) put(buf, x, y, 2);
      }
    }

    // 2. Small flared dried side bracts/leaves tucking behind waist
    drawBract(64, 96, 40 + sway * 0.3, 82, 8.2);
    drawBract(92, 96, 116 + sway * 0.3, 83, 8.2);

    // 3. Flared bundled dried woody stems base (y: 94..134)
    stampPart((pset) => {
      for (let y = 93; y <= 134; y++) {
        const u = (y - 93) / 41;
        const half = 12 + u * 11.5;
        for (let x = Math.round(78 - half); x <= Math.round(78 + half); x++) {
          const sx = (x - 78) / half;
          const stalk = Math.abs(Math.sin(sx * 9.5)) < 0.25;
          const dens = 0.24 + (sx + 1) * 0.16 + (stalk ? 0.56 : 0) + (y > 128 ? 0.28 : 0);
          pset(x, y, y === 134 ? 2 : (bayer(x, y) < dens ? 2 : 1));
        }
      }
    }, 3, false);

    // 4. Five fanning dried indigo seed spikes (back outer -> center hero)
    const spikes = [
      { bx: 64, by: 92, tx: 32 + sway * 1.15, ty: 38, wb: 8.5, wt: 11.5, sb: 0.2 },
      { bx: 92, by: 92, tx: 124 + sway * 1.15, ty: 38, wb: 8.5, wt: 11.5, sb: 1.7 },
      { bx: 70, by: 90, tx: 52 + sway * 0.9, ty: 26, wb: 9.2, wt: 12.2, sb: 2.9 },
      { bx: 86, by: 90, tx: 104 + sway * 0.9, ty: 26, wb: 9.2, wt: 12.2, sb: 4.1 },
      { bx: 78, by: 88, tx: 78 + sway * 0.75, ty: 22, wb: 10.5, wt: 13.0, sb: 0.8 }
    ];
    for (const sp of spikes) {
      drawSpike(sp.bx, sp.by, sp.tx, sp.ty, sp.wb, sp.wt, sp.sb);
    }

    // 5. Rustic twine cord band wrapped snugly around stem waist (y: 86..98)
    stampPart((pset) => {
      for (let y = 86; y <= 98; y++) {
        const half = 16.5 + Math.sin(((y - 86) / 12) * Math.PI) * 1.5;
        for (let x = Math.round(78 - half); x <= Math.round(78 + half); x++) {
          const twist = ((x + y * 2) % 4 === 0);
          const brightTop = y <= 88 || y === 92;
          pset(x, y, brightTop ? 1 : (twist || bayer(x, y) < 0.45 ? 2 : 1));
        }
      }
      // Small tucked cord knot bow on center-front
      for (let dy = -3; dy <= 5; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.hypot(dx / 3.8, dy / 3.5) <= 1) pset(78 + dx, 94 + dy, Math.abs(dx) < 1.5 && dy < 2 ? 1 : 2);
        }
      }
    }, 3, false);
    // Tiny hanging twine tail strings fluttering lightly
    for (let k = 0; k < 10; k++) {
      const f = k / 10;
      put(buf, 75 - f * 5 + Math.sin(ph) * f * 2, 98 + k, 2);
      put(buf, 81 + f * 6 + Math.sin(ph) * f * 2, 98 + k, 2);
      put(buf, 76 - f * 5 + Math.sin(ph) * f * 2, 98 + k, 1);
    }

    // 6. Twinkling glossy seed glints & one drifting tiny black seed bead
    const sp1 = Math.sin(clamp((t - 8) / 10, 0, 1) * Math.PI);
    if (sp1 > 0.2) drawStar(61 + sway * 0.6, 46, 6 * sp1);
    const sp2 = Math.sin(clamp((t - 27) / 10, 0, 1) * Math.PI);
    if (sp2 > 0.2) drawStar(105 + sway * 0.8, 39, 5.5 * sp2);

    const drop = (t % 24) / 24;
    if (drop > 0.1 && drop < 0.85) {
      const dx = 118 + Math.sin(drop * 6) * 2.5;
      const dy = 74 + drop * 48;
      put(buf, dx, dy, 2);
      put(buf, dx + 1, dy, 2);
      put(buf, dx, dy + 1, 2);
      put(buf, dx + 1, dy + 1, 2);
      put(buf, dx - 1, dy, 1);
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dried_indigo_seed_pod_mono;
},
function(){
const acupressure_hand_roller_mono = (() => {
  // 手のひらをほぐす突起ローラー　12fps・24コマ
  const S = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(target, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    target[yi * S + xi] = v;
  }

  function stampPart(target, draw, edgeW = 3, innerWhiteRim = false) {
    const box = { x0: S, y0: S, x1: -1, y1: -1 };
    const pset = (x, y, v) => {
      const xi = Math.round(x), yi = Math.round(y);
      if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5 || !v) return;
      tmp[yi * S + xi] = v;
      if (xi < box.x0) box.x0 = xi;
      if (xi > box.x1) box.x1 = xi;
      if (yi < box.y0) box.y0 = yi;
      if (yi > box.y1) box.y1 = yi;
    };
    draw(pset);
    if (box.x1 < box.x0) return;
    const x0 = Math.max(3, box.x0 - edgeW);
    const y0 = Math.max(3, box.y0 - edgeW);
    const x1 = Math.min(S - 4, box.x1 + edgeW);
    const y1 = Math.min(S - 4, box.y1 + edgeW);
    const r2 = edgeW * edgeW + 0.5;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) {
          if (innerWhiteRim && (!tmp[idx - 1] || !tmp[idx + 1] || !tmp[idx - S] || !tmp[idx + S])) {
            target[idx] = 1;
          } else {
            target[idx] = tmp[idx];
          }
        } else {
          let hit = false;
          for (let dy = -edgeW; dy <= edgeW && !hit; dy++) {
            for (let dx = -edgeW; dx <= edgeW; dx++) {
              if (dx * dx + dy * dy <= r2 && tmp[(y + dy) * S + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) target[idx] = 2;
        }
      }
    }
    for (let y = box.y0; y <= box.y1; y++) tmp.fill(0, y * S + box.x0, y * S + box.x1 + 1);
  }

  function capsule(pset, x0, y0, x1, y1, r0, r1, shade) {
    const pad = Math.ceil(Math.max(r0, r1)) + 2;
    const vx = x1 - x0, vy = y1 - y0, len2 = vx * vx + vy * vy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - pad); y <= Math.ceil(Math.max(y0, y1) + pad); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - pad); x <= Math.ceil(Math.max(x0, x1) + pad); x++) {
        const t = clamp(((x - x0) * vx + (y - y0) * vy) / len2, 0, 1);
        const cx = x0 + vx * t, cy = y0 + vy * t;
        const r = r0 + (r1 - r0) * t;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d <= r) pset(x, y, shade(x, y, t, d / r, dx / r, dy / r));
      }
    }
  }

  // Diagonal orientation matching 16bit: handle lower-left -> roller wheel upper-right
  const axX = Math.SQRT1_2, axY = -Math.SQRT1_2; // along handle (up-right)
  const perpX = Math.SQRT1_2, perpY = Math.SQRT1_2; // roller axle axis (down-right)
  const rCx = 102, rCy = 51; // wheel center

  function bakeStaticHandle() {
    base.fill(0);

    // Subtle shadow strip underneath diagonal handle
    for (let y = 78; y <= 139; y++) {
      for (let x = 22; x <= 90; x++) {
        const u = ((x - 49) * 0.7 - (y - 111) * 0.7) / 36;
        const v = ((x - 49) * 0.7 + (y - 111) * 0.7) / 11;
        const r = u * u + v * v;
        if (r < 1 && bayer(x, y) < (1 - r) * 0.25) put(base, x, y, 2);
      }
    }

    // Back steel fork arm connecting handle neck to rear side of wheel
    stampPart(base, (pset) => {
      capsule(pset, 70, 82, 78, 39, 4.2, 4.0, (x, y, t, d) => (d < 0.35 ? 1 : (bayer(x, y) < 0.55 ? 2 : 1)));
      capsule(pset, 78, 39, 86, 36, 4.0, 4.0, () => 1);
    }, 3, false);

    // Ergonomic carved wooden handle (lower-left: 29,124 -> neck: 71,82)
    stampPart(base, (pset) => {
      capsule(pset, 29, 124, 71, 82, 11.5, 9.2, (x, y, t, d, nx, ny) => {
        const light = clamp(0.68 - 0.38 * nx - 0.45 * ny, 0, 1);
        // Longitudinal wood grain lines running along handle
        const cross = ((x - 29) * perpX + (y - 124) * perpY);
        const grainLine = Math.sin(cross * 0.92 + Math.sin(t * 9) * 0.8);
        if (light > 0.72 && d < 0.75) return 1;
        let dens = (1 - light) * 0.72 + (grainLine > 0.62 ? 0.32 : 0);
        if (ny > 0.5) dens += 0.16;
        return bayer(x, y) < dens ? 2 : 1;
      });
      // Metal ferrule collar ring at neck
      capsule(pset, 66, 87, 73, 80, 9.2, 8.8, (x, y, t, d, nx, ny) => {
        return (nx + ny < -0.15) ? 1 : (bayer(x, y) < 0.58 ? 2 : 1);
      });
      // Small hanging cord loop hole punched near bottom tip
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 2.9 && d >= 1.5) pset(28 + dx, 125 + dy, 2);
          else if (d < 1.5) pset(28 + dx, 125 + dy, 1);
        }
      }
    }, 3, false);
  }

  bakeStaticHandle();

  // Draw rotating massage roller wheel with 3D rows of rounded studs spinning smoothly!
  function drawRotatingWheel(phase) {
    // 1. Core shaded drum cylinder along axle perpendicular to handle
    const halfLen = 22;
    const rad = 22;
    stampPart(buf, (pset) => {
      for (let dy = -34; dy <= 34; dy++) {
        for (let dx = -34; dx <= 34; dx++) {
          const al = dx * perpX + dy * perpY; // along axle
          const ac = dx * axX + dy * axY;     // radial across drum height
          if (Math.abs(al) <= halfLen && Math.abs(ac) <= rad) {
            const endCurve = 1 - Math.pow(Math.abs(ac) / (rad + 2), 2) * 0.12;
            if (Math.abs(al) <= halfLen * endCurve) {
              const u = ac / rad;
              // Crisp cylindrical shading: upper-left bright, lower-right woodcut halftone
              const light = clamp(0.68 + 0.42 * u, 0.08, 0.95);
              let dens = (1 - light) * 0.78;
              // Rotating circumferential groove bands
              const ring = Math.sin(al * 0.48);
              if (ring > 0.75) dens += 0.25;
              // Curved shadow line right on underside
              if (u < -0.58) dens += 0.26;
              pset(rCx + dx, rCy + dy, bayer(Math.round(rCx + dx), Math.round(rCy + dy)) < dens ? 2 : 1);
            }
          }
        }
      }
    }, 3, false);

    // 2. Smoothly rotating 3D rounded acupressure nodules around drum circumference!
    const cols = [-16, -5.5, 5.5, 16];
    const numAround = 10;
    const studs = [];
    for (let c = 0; c < cols.length; c++) {
      const al = cols[c];
      const stagger = (c & 1) * (Math.PI / numAround);
      for (let k = 0; k < numAround; k++) {
        const ang = (k / numAround) * Math.PI * 2 + phase + stagger;
        const depth = Math.cos(ang); // -1 back, +1 front facing viewer
        if (depth > -0.35) {
          studs.push({ al, ang, depth, ac: Math.sin(ang) * rad });
        }
      }
    }
    studs.sort((a, b) => a.depth - b.depth);

    for (const s of studs) {
      const radialPush = s.depth * 3.5;
      const sx = rCx + s.al * perpX + (s.ac + Math.sin(s.ang) * 4.5) * axX;
      const sy = rCy + s.al * perpY + (s.ac + Math.sin(s.ang) * 4.5) * axY - radialPush * 0.45;
      const sr = 4.6 + s.depth * 1.4;
      stampPart(buf, (pset) => {
        const lim = Math.ceil(sr) + 1;
        for (let dy = -lim; dy <= lim; dy++) {
          for (let dx = -lim; dx <= lim; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= sr) {
              const nx = dx / sr, ny = dy / sr;
              const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
              const lum = clamp(0.18 + 0.85 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * z), 0, 1);
              // Bright glossy white tip dot on every rounded massage bump
              if (nx < -0.1 && ny < -0.1 && d < sr * 0.45) pset(sx + dx, sy + dy, 1);
              else pset(sx + dx, sy + dy, bayer(Math.round(sx + dx), Math.round(sy + dy)) < (1 - lum) * 0.82 ? 2 : 1);
            }
          }
        }
      }, 2, false);
    }

    // 3. Foreground shiny metal fork arm & center axle cap bolt!
    stampPart(buf, (pset) => {
      capsule(pset, 70, 82, 117, 68, 4.5, 4.2, (x, y, t, d, nx, ny) => {
        return ny < -0.1 ? 1 : (bayer(x, y) < 0.62 ? 2 : 1);
      });
      capsule(pset, 117, 68, 121, 64, 4.6, 4.2, () => 1);
      // Center axle nut dot
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9) pset(118 + dx, 66 + dy, dx + dy < 0 ? 1 : 2);
        }
      }
    }, 3, false);
  }

  function drawSparkle(cx, cy, r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 2);
      put(buf, cx + i, cy + 1, 2);
      put(buf, cx - 1, cy + i, 2);
      put(buf, cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      put(buf, cx + i, cy, 1);
      put(buf, cx, cy + i, 1);
    }
    put(buf, cx, cy, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 24) + 24) % 24;
    const phase = (t / 24) * ((Math.PI * 2) / 5) * 2; // smooth continuous spin matching 10 studs
    buf.set(base);

    drawRotatingWheel(phase);

    // Subtle curved rotation motion lines beside the spinning wheel
    const dashShift = (t % 8) / 8;
    for (let i = 0; i < 6; i++) {
      const a = -2.4 + i * 0.14 + dashShift * 0.25;
      put(buf, rCx + Math.cos(a) * 38, rCy + Math.sin(a) * 38, 2);
    }
    for (let i = 0; i < 6; i++) {
      const a = 0.25 + i * 0.14 - dashShift * 0.25;
      put(buf, rCx + Math.cos(a) * 38, rCy + Math.sin(a) * 38, 2);
    }

    // Crisp twinkle star on upper-right glossy bumps
    const sp = Math.sin(clamp((t - 4) / 10, 0, 1) * Math.PI);
    if (sp > 0.2) drawSparkle(80, 22, 5.5 * sp);
    const sp2 = Math.sin(clamp((t - 14) / 9, 0, 1) * Math.PI);
    if (sp2 > 0.2) drawSparkle(132, 34, 5 * sp2);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return acupressure_hand_roller_mono;
},
function(){
const star_anise_branch_pod_mono = (() => {
  // 八角形の実が成るトウシキミの枝　12fps・48コマ
  const S = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(target, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    target[yi * S + xi] = v;
  }

  const OFFS = [null, [], [], []];
  for (let w = 1; w <= 3; w++) {
    const r2 = w * w + 0.5;
    for (let dy = -w; dy <= w; dy++) {
      for (let dx = -w; dx <= w; dx++) {
        if ((dx || dy) && dx * dx + dy * dy <= r2) OFFS[w].push(dy * S + dx);
      }
    }
  }
  function stampPart(draw, edgeW = 3, innerWhiteRim = false) {
    const box = { x0: S, y0: S, x1: -1, y1: -1 };
    const pset = (x, y, v) => {
      const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
      if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5 || !v) return;
      tmp[yi * S + xi] = v;
      if (xi < box.x0) box.x0 = xi;
      if (xi > box.x1) box.x1 = xi;
      if (yi < box.y0) box.y0 = yi;
      if (yi > box.y1) box.y1 = yi;
    };
    draw(pset);
    if (box.x1 < box.x0) return;
    const x0 = box.x0 < 3 ? 3 : box.x0;
    const y0 = box.y0 < 3 ? 3 : box.y0;
    const x1 = box.x1 > S - 4 ? S - 4 : box.x1;
    const y1 = box.y1 > S - 4 ? S - 4 : box.y1;
    const offs = OFFS[edgeW] || OFFS[3];
    const oLen = offs.length;
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const v = tmp[idx];
        if (!v) continue;
        if (!tmp[idx - 1] || !tmp[idx + 1] || !tmp[idx - S] || !tmp[idx + S]) {
          for (let k = 0; k < oLen; k++) {
            const ni = idx + offs[k];
            if (!tmp[ni]) buf[ni] = 2;
          }
          buf[idx] = innerWhiteRim ? 1 : v;
        } else {
          buf[idx] = v;
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  // Glossy veined leaf radiating outward with crisp bright midrib and halftone gradient
  function drawLeaf(bx, by, tx, ty, maxW) {
    stampPart((pset) => {
      const vx = tx - bx, vy = ty - by, len = Math.hypot(vx, vy) || 1;
      const ux = vx / len, uy = vy / len, nx = -uy, ny = ux;
      const pad = maxW + 4;
      for (let y = Math.floor(Math.min(by, ty) - pad); y <= Math.ceil(Math.max(by, ty) + pad); y++) {
        for (let x = Math.floor(Math.min(bx, tx) - pad); x <= Math.ceil(Math.max(bx, tx) + pad); x++) {
          const rx = x - bx, ry = y - by;
          const t = (rx * ux + ry * uy) / len;
          if (t < 0 || t > 1) continue;
          const across = rx * nx + ry * ny;
          const w = Math.sin(t * Math.PI) * maxW * (1 - 0.12 * t);
          if (Math.abs(across) <= w) {
            const u = across / Math.max(1, w);
            // Glossy curved midrib line + delicate herringbone lateral veins
            const midrib = Math.abs(across) < 1.35;
            const vein = Math.abs(Math.sin((t * 14 - Math.abs(u) * 3.8))) < 0.16 && Math.abs(u) > 0.15 && Math.abs(u) < 0.88;
            // Upper side bright halftone, lower side richer dark evergreen engraving
            let dens = across < 0 ? 0.28 + Math.abs(u) * 0.24 : 0.56 + Math.abs(u) * 0.26;
            if (t > 0.72) dens += 0.14;
            if (midrib) pset(x, y, 1);
            else if (vein) pset(x, y, across < 0 ? 1 : 2);
            else pset(x, y, bayer(x, y) < dens ? 2 : 1);
          }
        }
      }
    }, 3, false);
  }

  // Crisp 8-pointed star anise pod with boat-shaped recessed carpels & glossy white-glinted seeds
  function drawStarAnisePod(cx, cy, outerR, rot, seedGlintPhase) {
    stampPart((pset) => {
      const innerR = outerR * 0.34;
      const lim = outerR + 1.5;
      const lim2 = lim * lim;
      const box = Math.ceil(outerR) + 4;
      const stepQ = Math.PI / 4;
      const halfQ = Math.PI / 8;
      for (let dy = -box; dy <= box; dy++) {
        for (let dx = -box; dx <= box; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > lim2) continue;
          const d = Math.sqrt(d2);
          const a = Math.atan2(dy, dx) - rot;
          const seg = ((a % stepQ) + stepQ) % stepQ;
          const rel = Math.abs(seg - halfQ) / halfQ;
          const invR = 1 - rel;
          const lobeR = innerR + (outerR - innerR) * Math.sqrt(invR) * (0.25 + 0.75 * invR);
          if (d <= lobeR) {
            const inCavity = d > innerR * 0.78 && d < lobeR * 0.76 && rel < 0.36;
            const rimWall = rel >= 0.36 && rel < 0.52 && d > innerR * 0.7 && d < lobeR * 0.85;
            if (inCavity) {
              const sd = Math.abs(d - (innerR + outerR) * 0.43);
              if (sd < outerR * 0.14 && rel < 0.24) {
                const glint = sd < outerR * 0.06 && dx < 0 && dy < 0;
                pset(cx + dx, cy + dy, glint ? 1 : 2);
              } else {
                pset(cx + dx, cy + dy, 2);
              }
            } else if (rimWall) {
              pset(cx + dx, cy + dy, (dx + dy < outerR * 0.35) ? 1 : (bayer(((cx + dx) + 0.5) | 0, ((cy + dy) + 0.5) | 0) < 0.4 ? 2 : 1));
            } else if (d < innerR * 0.65) {
              pset(cx + dx, cy + dy, d < innerR * 0.32 ? 1 : 2);
            } else {
              const shade = clamp(0.42 + (dx / outerR) * 0.26 + (dy / outerR) * 0.24, 0.16, 0.86);
              pset(cx + dx, cy + dy, bayer(((cx + dx) + 0.5) | 0, ((cy + dy) + 0.5) | 0) < shade ? 2 : 1);
            }
          }
        }
      }
      // Subtle animated specular glint on 2 glossy seeds
      for (let k = 0; k < 8; k++) {
        if ((k === Math.floor(seedGlintPhase * 8) % 8)) {
          const ga = rot + k * (Math.PI / 4) + Math.PI / 8;
          const gx = cx + Math.cos(ga) * outerR * 0.54;
          const gy = cy + Math.sin(ga) * outerR * 0.54;
          pset(gx, gy, 1);
          pset(gx + 1, gy, 1);
          pset(gx, gy + 1, 1);
        }
      }
    }, 3, true);
  }

  function drawStar(cx, cy, r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 2);
      put(buf, cx + i, cy + 1, 2);
      put(buf, cx - 1, cy + i, 2);
      put(buf, cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      put(buf, cx + i, cy, 1);
      put(buf, cx, cy + i, 1);
    }
    put(buf, cx, cy, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.6;
    buf.fill(0);

    // 1. Diagonal woody stem twig (upper-left -> lower-right)
    stampPart((pset) => {
      for (let i = 0; i <= 98; i++) {
        const u = i / 98;
        const x = 32 + u * 84 + sway * (u * 0.4);
        const y = 30 + u * 86 + Math.sin(u * Math.PI) * 5 + sway * (u * 0.25);
        const r = 4.6 - u * 1.1;
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r) {
              const bark = (i % 7 === 0) ? 0.72 : 0.36;
              pset(x + dx, y + dy, dx + dy < -1.2 ? 1 : (bayer(Math.round(x + dx), Math.round(y + dy)) < bark ? 2 : 1));
            }
          }
        }
      }
    }, 3, false);

    // 2. Three glossy veined evergreen leaves radiating out cleanly around twig
    drawLeaf(72, 68, 92 + sway * 0.8, 17, 17);       // top leaf
    drawLeaf(58, 79, 17 + sway * 0.5, 58, 15.5);     // left leaf
    drawLeaf(94, 96, 128 + sway * 0.9, 128, 17);     // lower-right leaf

    // 3. Two star anise 8-point pods with bright white inner rim separation!
    drawStarAnisePod(99 + sway * 0.55, 62, 22, 0.25 + sway * 0.02, t / 48); // smaller upper-right pod
    drawStarAnisePod(62 + sway * 0.35, 96, 33, -0.18 - sway * 0.015, (t + 20) / 48); // hero foreground pod

    // 4. Crisp spice-sheen sparkle stars over seeds
    const sp1 = Math.sin(clamp((t - 8) / 10, 0, 1) * Math.PI);
    if (sp1 > 0.2) drawStar(54 + sway * 0.35, 86, 6.5 * sp1);
    const sp2 = Math.sin(clamp((t - 28) / 10, 0, 1) * Math.PI);
    if (sp2 > 0.2) drawStar(105 + sway * 0.55, 54, 5.5 * sp2);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return star_anise_branch_pod_mono;
},
function(){
const wireless_tally_light_mono = (() => {
  // カメラ上の赤緑タリーランプ機器　12fps・45コマ
  const S = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(target, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    target[yi * S + xi] = v;
  }

  function bakeChassis() {
    base.fill(0);

    // 1. Subtle ground contact shadow beneath hot-shoe base
    for (let y = 132; y <= 141; y++) {
      for (let x = 44; x <= 112; x++) {
        const r = Math.pow((x - 78) / 31, 2) + Math.pow((y - 136) / 4.2, 2);
        if (r < 1 && bayer(x, y) < (1 - r) * 0.34) put(base, x, y, 2);
      }
    }

    // 2. Stubby wireless antenna on top-right roof (x: 84..104, y: 17..35)
    for (let y = 20; y <= 39; y++) {
      const half = y <= 26 ? 9 : 4.2;
      for (let x = Math.round(92 - half); x <= Math.round(92 + half); x++) {
        const edge = Math.abs(x - 92) >= half - 1.5 || y <= 21 || (y === 26);
        if (edge) put(base, x, y, 2);
        else put(base, x, y, x < 90 ? 1 : (bayer(x, y) < 0.62 ? 2 : 1));
      }
    }

    // 3. Hot-shoe mounting pedestal stem & ribbed lock wheel (y: 109..136)
    for (let y = 109; y <= 136; y++) {
      let half = 15;
      if (y >= 117 && y <= 125) half = 22; // knurled thumb locking wheel
      else if (y >= 130) half = 26;       // flat bottom hot-shoe slide plate
      for (let x = Math.round(78 - half); x <= Math.round(78 + half); x++) {
        const edge = Math.abs(x - 78) >= half - 2 || y === 109 || y === 117 || y === 125 || y === 130 || y >= 135;
        if (edge) put(base, x, y, 2);
        else if (y === 118 || y === 131) put(base, x, y, 1);
        else if (y >= 117 && y <= 125) {
          // Vertical knurled grip ridges on locking ring
          const ridge = ((x % 4) === 0);
          put(base, x, y, ridge ? 2 : (x < 78 ? 1 : (bayer(x, y) < 0.45 ? 2 : 1)));
        } else {
          const dens = 0.25 + ((x - 52) / 52) * 0.45;
          put(base, x, y, bayer(x, y) < dens ? 2 : 1);
        }
      }
    }

    // 4. Compact boxy camera tally housing (front face x:42..98, y:43..107 + right side face x:98..119, y:37..101)
    for (let y = 37; y <= 111; y++) {
      // Slanted top bevel roof face connecting front to back
      if (y >= 37 && y <= 45) {
        const shift = (45 - y) * 2.2;
        const x0 = Math.round(44 + shift * 0.5);
        const x1 = Math.round(98 + shift);
        for (let x = x0; x <= x1; x++) {
          const edge = y <= 39 || x <= x0 + 2 || x >= x1 - 2;
          put(base, x, y, edge ? 2 : (bayer(x, y) < 0.16 ? 2 : 1));
        }
      }
      // Front face bezel casing (x: 42..100, y: 43..110)
      if (y >= 43 && y <= 110) {
        for (let x = 42; x <= 100; x++) {
          const cx = Math.max(0, 48 - x, x - 94);
          const cy = Math.max(0, 49 - y, y - 104);
          const dCorner = Math.hypot(cx, cy);
          if (dCorner > 6.5) continue;
          const border = dCorner > 3.6 || x <= 44 || x >= 98 || y <= 45 || y >= 108;
          if (border) {
            put(base, x, y, 2);
          } else {
            // Clean white inner rim highlight along top/left bezel
            const innerRim = x === 45 || y === 46;
            // Rich cross-hatched dark studio metal housing
            const cross = ((x + y) % 4 === 0) || ((x - y) % 6 === 0 && x > 86);
            put(base, x, y, innerRim ? 1 : (cross || bayer(x, y) < 0.68 ? 2 : 1));
          }
        }
      }
      // Right isometric side casing panel with cooling vents (x: 100..118)
      if (y >= 40 && y <= 105) {
        const topSlope = 43 - (y < 43 ? 0 : 0);
        const maxX = 117 - (y > 99 ? (y - 99) * 2.2 : 0) - (y < 44 ? (44 - y) * 1.1 : 0);
        for (let x = 100; x <= Math.round(maxX); x++) {
          const isEdge = x >= maxX - 2.2 || y <= 41 || y >= 103;
          const vent = x >= 105 && x <= 112 && y >= 55 && y <= 89 && ((y - 55) % 6 < 2);
          if (isEdge || vent) put(base, x, y, 2);
          else {
            const dens = 0.56 + ((x - 100) / 18) * 0.25;
            put(base, x, y, bayer(x, y) < dens ? 2 : 1);
          }
        }
        // Bright corner ridge separating front from side face
        if (y >= 46 && y <= 106 && topSlope > 0) put(base, 99, y, 1);
      }
    }
  }

  bakeChassis();

  // Front tally screen smoothly shifts between ON-AIR (solid bright glowing iris + bold halo)
  // and STANDBY (crisp clean woodcut check/grid dim-glow with radial transition!)
  function drawTallyScreen(t) {
    const cycle = (t / 45) * Math.PI * 2;
    const modeBlend = 0.5 + 0.5 * Math.sin(cycle); // 0 = dense glowing dark-rim core, 1 = crisp bright open pulse
    const lx0 = 51, lx1 = 91, ly0 = 53, ly1 = 97;
    const lcx = 71, lcy = 75;

    for (let y = ly0; y <= ly1; y++) {
      for (let x = lx0; x <= lx1; x++) {
        const cx = Math.max(0, 56 - x, x - 86);
        const cy = Math.max(0, 58 - y, y - 92);
        const rc = Math.hypot(cx, cy);
        if (rc > 5.5) continue;
        // Crisp 2px dark bezel frame
        if (rc > 3.5 || x === lx0 || x === lx1 || y === ly0 || y === ly1) {
          put(buf, x, y, 2);
          continue;
        }
        const dx = (x - lcx) / 20;
        const dy = (y - lcy) / 22;
        const dist = Math.hypot(dx, dy);

        // Smooth Bayer radial lamp core transition matching red->green tally shift
        const glowRadius = 0.34 + modeBlend * 0.38;
        if (dist < glowRadius) {
          // Bright luminous lit filament core
          put(buf, x, y, 1);
        } else if (dist < glowRadius + 0.08) {
          // Crisp ring highlight boundary
          put(buf, x, y, (modeBlend > 0.5) ? 2 : 1);
        } else {
          // Animated transition shade: heavy halftone concentric state vs. crisp clean striped standby
          const redState = clamp((dist - 0.25) * 0.95, 0.22, 0.92);
          const greenState = ((y & 3) === 0 ? 0.65 : 0.26) + dist * 0.22;
          const dens = redState * (1 - modeBlend) + greenState * modeBlend;
          put(buf, x, y, bayer(x, y) < dens ? 2 : 1);
        }
      }
    }

    // Glossy diagonal specular glass glint across screen upper-left
    for (let k = 0; k < 10; k++) {
      put(buf, 55 + k, 61 - Math.floor(k * 0.45), 1);
      put(buf, 55 + k, 62 - Math.floor(k * 0.45), 1);
    }

    // Distinct crisp status glyph hint tucked in upper-right lens corner:
    // solid circle dot (ON AIR) vs open diamond ring (STANDBY)
    if (modeBlend < 0.45) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dy) <= 2.3) put(buf, 84 + dx, 60 + dy, 2);
        }
      }
      put(buf, 84, 60, 1);
    } else if (modeBlend > 0.55) {
      put(buf, 84, 57, 2);
      put(buf, 84, 63, 2);
      put(buf, 81, 60, 2);
      put(buf, 87, 60, 2);
      put(buf, 83, 59, 1);
      put(buf, 85, 59, 1);
    }

    // Crisp side broadcast emission ticks pulsing outward when bright!
    const pulse = Math.abs(Math.sin(cycle * 2));
    if (pulse > 0.35) {
      const gap = Math.round(4 + pulse * 5);
      for (let i = -2; i <= 2; i++) {
        const y = 74 + i * 7;
        const dx = Math.abs(i) === 2 ? 2 : Math.abs(i) === 1 ? 1 : 0;
        put(buf, 34 - gap + dx, y, 2);
        put(buf, 33 - gap + dx, y, 2);
        put(buf, 124 + gap - dx, y, 2);
        put(buf, 125 + gap - dx, y, 2);
      }
    }

    // Wireless signal arc blinking smoothly over stubby top antenna
    const sig = (t % 22);
    if (sig < 15) {
      const r = 6 + sig * 0.65;
      for (let a = -2.35; a <= -0.8; a += 0.12) {
        put(buf, 92 + Math.cos(a) * r, 21 + Math.sin(a) * r, 2);
      }
    }
    if (sig > 6 && sig < 18) {
      const r = 10 + (sig - 6) * 0.7;
      for (let a = -2.25; a <= -0.9; a += 0.1) {
        put(buf, 92 + Math.cos(a) * r, 21 + Math.sin(a) * r, 2);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 45) + 45) % 45;
    buf.set(base);
    drawTallyScreen(t);
    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wireless_tally_light_mono;
},
function(){
const sand_pendulum_trace_mono = (() => {
  // 砂に模様を描く振り子遊び　12fps・48コマ
  const S = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(target, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    target[yi * S + xi] = v;
  }

  function stampPart(target, draw, edgeW = 3) {
    const box = { x0: S, y0: S, x1: -1, y1: -1 };
    const pset = (x, y, v) => {
      const xi = Math.round(x), yi = Math.round(y);
      if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5 || !v) return;
      tmp[yi * S + xi] = v;
      if (xi < box.x0) box.x0 = xi;
      if (xi > box.x1) box.x1 = xi;
      if (yi < box.y0) box.y0 = yi;
      if (yi > box.y1) box.y1 = yi;
    };
    draw(pset);
    if (box.x1 < box.x0) return;
    const x0 = Math.max(3, box.x0 - edgeW);
    const y0 = Math.max(3, box.y0 - edgeW);
    const x1 = Math.min(S - 4, box.x1 + edgeW);
    const y1 = Math.min(S - 4, box.y1 + edgeW);
    const r2 = edgeW * edgeW + 0.5;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) target[idx] = tmp[idx];
        else {
          let hit = false;
          for (let dy = -edgeW; dy <= edgeW && !hit; dy++) {
            for (let dx = -edgeW; dx <= edgeW; dx++) {
              if (dx * dx + dy * dy <= r2 && tmp[(y + dy) * S + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) target[idx] = 2;
        }
      }
    }
    for (let y = box.y0; y <= box.y1; y++) tmp.fill(0, y * S + box.x0, y * S + box.x1 + 1);
  }

  function capsule(pset, x0, y0, x1, y1, r, shade) {
    const pad = Math.ceil(r) + 1;
    const vx = x1 - x0, vy = y1 - y0, len2 = vx * vx + vy * vy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - pad); y <= Math.ceil(Math.max(y0, y1) + pad); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - pad); x <= Math.ceil(Math.max(x0, x1) + pad); x++) {
        const t = clamp(((x - x0) * vx + (y - y0) * vy) / len2, 0, 1);
        const cx = x0 + vx * t, cy = y0 + vy * t;
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) pset(x, y, shade(x, y, t, (x - cx) / r));
      }
    }
  }

  const trayCx = 78, trayCy = 112, trayRx = 52, trayRy = 20;
  const apexX = 78, apexY = 26;

  function bakeBase() {
    base.fill(0);

    // 1. Soft ground shadow ellipse underneath round sand tray
    for (let y = 128; y <= 141; y++) {
      for (let x = 22; x <= 134; x++) {
        const r = Math.pow((x - 78) / 53, 2) + Math.pow((y - 134) / 6.2, 2);
        if (r < 1 && bayer(x, y) < (1 - r) * 0.34) put(base, x, y, 2);
      }
    }

    // 2. Round wooden rimmed sand tray tilted in perspective (y: 90..136)
    stampPart(base, (pset) => {
      // Lower wooden rim wall skirt
      for (let y = trayCy; y <= trayCy + trayRy + 10; y++) {
        for (let x = trayCx - trayRx - 4; x <= trayCx + trayRx + 4; x++) {
          const u = (x - trayCx) / (trayRx + 3);
          const v = (y - (trayCy + 9)) / trayRy;
          if (u * u + v * v <= 1 && y >= trayCy) {
            const dens = 0.56 + u * 0.24 + ((y % 4 === 0) ? 0.2 : 0);
            pset(x, y, bayer(x, y) < dens ? 2 : 1);
          }
        }
      }
      // Top circular rim edge & sunlit inner sand bed
      for (let y = trayCy - trayRy - 3; y <= trayCy + trayRy + 3; y++) {
        for (let x = trayCx - trayRx - 4; x <= trayCx + trayRx + 4; x++) {
          const dx = (x - trayCx) / (trayRx + 3);
          const dy = (y - trayCy) / (trayRy + 2);
          const dOuter = dx * dx + dy * dy;
          const ix = (x - trayCx) / (trayRx - 5);
          const iy = (y - trayCy) / (trayRy - 4);
          const dInner = ix * ix + iy * iy;
          if (dOuter <= 1 && dInner >= 1) {
            // Crisp beveled wooden rim ring
            pset(x, y, dy < 0.2 && dx < 0.4 ? 1 : (bayer(x, y) < 0.42 ? 2 : 1));
          } else if (dInner < 1) {
            // Airy fine sand surface with subtle inner lip shadow on upper edge
            const lipShadow = dy < -0.58 && dInner > 0.68 ? 0.34 : 0.08 + dy * 0.08;
            pset(x, y, bayer(x, y) < lipShadow ? 2 : 1);
          }
        }
      }
    }, 3);

    // 3. Geometric rosette / Lissajous sand grooves etched gracefully inside sand bed!
    for (let i = 0; i <= 720; i++) {
      const a = (i / 720) * Math.PI * 2;
      const rad = 0.58 + 0.28 * Math.cos(a * 4);
      const px = trayCx + Math.cos(a) * (trayRx - 10) * rad;
      const py = trayCy + Math.sin(a) * (trayRy - 6) * rad;
      put(base, px, py, 2);
      put(base, px, py - 1, 1); // bright raised sand ridge next to groove!
    }
    for (let i = 0; i <= 360; i++) {
      const a = (i / 360) * Math.PI * 2;
      const rad = 0.34 + 0.14 * Math.sin(a * 4);
      const px = trayCx + Math.cos(a) * (trayRx - 10) * rad;
      const py = trayCy + Math.sin(a) * (trayRy - 6) * rad;
      put(base, px, py, 2);
    }

    // 4. Slender wooden tripod rear leg (behind apex -> upper rim)
    stampPart(base, (pset) => {
      capsule(pset, apexX, apexY + 6, trayCx, trayCy - trayRy + 1, 3.0, (x, y, t, side) => {
        return side < -0.1 ? 1 : (bayer(x, y) < 0.62 ? 2 : 1);
      });
    }, 2);

    // 5. Tall angled foreground wooden A-frame legs (left & right corners of sand tray)
    stampPart(base, (pset) => {
      capsule(pset, apexX - 4, apexY + 3, 27, 117, 4.2, (x, y, t, side) => {
        return side < -0.2 ? 1 : (bayer(x, y) < 0.46 + (y % 5 === 0 ? 0.2 : 0) ? 2 : 1);
      });
      capsule(pset, apexX + 4, apexY + 3, 129, 117, 4.2, (x, y, t, side) => {
        return side < -0.25 ? 1 : (bayer(x, y) < 0.62 + (y % 5 === 0 ? 0.2 : 0) ? 2 : 1);
      });
      // Rounded brass collar joints & apex dome cap
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 8.2) {
            const lum = clamp(0.18 + 0.85 * Math.max(0, -0.45 * dx / 8 - 0.55 * dy / 8 + 0.68), 0, 1);
            pset(apexX + dx, apexY + dy, (dx < -1 && dy < -1 && d < 4.2) ? 1 : (bayer(Math.round(apexX + dx), Math.round(apexY + dy)) < (1 - lum) * 0.78 ? 2 : 1));
          }
        }
      }
    }, 3);
  }

  bakeBase();

  function drawStar(cx, cy, r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 2);
      put(buf, cx + i, cy + 1, 2);
      put(buf, cx - 1, cy + i, 2);
      put(buf, cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      put(buf, cx + i, cy, 1);
      put(buf, cx, cy + i, 1);
    }
    put(buf, cx, cy, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.set(base);

    // Smooth elliptical swing of the hanging brass conical pendulum cup
    const bobX = trayCx + Math.sin(ph) * 20;
    const bobY = 74 + Math.cos(ph) * 6;

    // 1. Subtle moving contact shadow dot on sand bed directly below nozzle tip
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        if ((dx * dx) / 49 + (dy * dy) / 9 <= 1 && bayer(Math.round(bobX + dx), Math.round(112 + dy)) < 0.45) {
          put(buf, bobX + dx, 112 + dy + Math.cos(ph) * 4, 2);
        }
      }
    }

    // 2. Thin taut suspension cord from brass apex down to pendulum cone
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const lx = apexX + (bobX - apexX) * u;
      const ly = (apexY + 7) + (bobY - 12 - (apexY + 7)) * u;
      put(buf, lx, ly, 2);
    }

    // 3. Faceted brass conical pendulum cup (flared top lip -> tapered pointed pouring tip)
    stampPart(buf, (pset) => {
      for (let dy = -11; dy <= 14; dy++) {
        const half = dy < -4 ? 10 : Math.max(0.9, 10 * (1 - (dy + 4) / 18.5));
        for (let dx = -Math.ceil(half); dx <= Math.ceil(half); dx++) {
          const u = dx / Math.max(1, half);
          // Crisp shiny brass specular ribbon on left cone facet, engraved shade on right
          if (dy <= -6 && Math.abs(u) < 0.72) pset(bobX + dx, bobY + dy, 2); // dark hollow opening holding sand
          else if (u < -0.2 && u > -0.68) pset(bobX + dx, bobY + dy, 1);
          else pset(bobX + dx, bobY + dy, bayer(Math.round(bobX + dx), Math.round(bobY + dy)) < 0.25 + (u + 1) * 0.3 ? 2 : 1);
        }
      }
    }, 3);

    // 4. Tiny falling sand grain trickle straight into the sand pattern!
    const tipY = bobY + 15;
    for (let k = 0; k < 4; k++) {
      const py = tipY + ((t * 2 + k * 5) % 22);
      if (py < trayCy + 10) {
        put(buf, bobX, py, 2);
        put(buf, bobX - 1, py, 1);
      }
    }

    // 5. Shimmering sparkle stars dancing across the traced sand rosette
    const sp1 = Math.sin(clamp((t - 6) / 10, 0, 1) * Math.PI);
    if (sp1 > 0.2) drawStar(trayCx - 20, trayCy + 2, 6 * sp1);
    const sp2 = Math.sin(clamp((t - 26) / 10, 0, 1) * Math.PI);
    if (sp2 > 0.2) drawStar(trayCx + 22, trayCy - 4, 5.5 * sp2);
    const sp3 = Math.sin(clamp((t - 35) / 10, 0, 1) * Math.PI);
    if (sp3 > 0.2) drawStar(bobX + 6, bobY - 12, 4.5 * sp3);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sand_pendulum_trace_mono;
},
function(){
const forest_log_skidder_mono = (() => {
  // 丸太を運ぶ黄色い林業作業重機　12fps・48コマ
  const S = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(target, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    target[yi * S + xi] = v;
  }

  function stampPart(draw, edgeW = 3, innerWhiteRim = false) {
    const box = { x0: S, y0: S, x1: -1, y1: -1 };
    const pset = (x, y, v) => {
      const xi = Math.round(x), yi = Math.round(y);
      if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5 || !v) return;
      tmp[yi * S + xi] = v;
      if (xi < box.x0) box.x0 = xi;
      if (xi > box.x1) box.x1 = xi;
      if (yi < box.y0) box.y0 = yi;
      if (yi > box.y1) box.y1 = yi;
    };
    draw(pset);
    if (box.x1 < box.x0) return;
    const x0 = Math.max(3, box.x0 - edgeW);
    const y0 = Math.max(3, box.y0 - edgeW);
    const x1 = Math.min(S - 4, box.x1 + edgeW);
    const y1 = Math.min(S - 4, box.y1 + edgeW);
    const r2 = edgeW * edgeW + 0.5;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) {
          if (innerWhiteRim && (!tmp[idx - 1] || !tmp[idx + 1] || !tmp[idx - S] || !tmp[idx + S])) {
            buf[idx] = 1;
          } else {
            buf[idx] = tmp[idx];
          }
        } else {
          let hit = false;
          for (let dy = -edgeW; dy <= edgeW && !hit; dy++) {
            for (let dx = -edgeW; dx <= edgeW; dx++) {
              if (dx * dx + dy * dy <= r2 && tmp[(y + dy) * S + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) buf[idx] = 2;
        }
      }
    }
    for (let y = box.y0; y <= box.y1; y++) tmp.fill(0, y * S + box.x0, y * S + box.x1 + 1);
  }

  function fillPoly(pset, pts, shade) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) pset(x, y, shade(x, y));
      }
    }
  }

  function capsule(pset, x0, y0, x1, y1, r, shade) {
    const pad = Math.ceil(r) + 1;
    const vx = x1 - x0, vy = y1 - y0, len2 = vx * vx + vy * vy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - pad); y <= Math.ceil(Math.max(y0, y1) + pad); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - pad); x <= Math.ceil(Math.max(x0, x1) + pad); x++) {
        const t = clamp(((x - x0) * vx + (y - y0) * vy) / len2, 0, 1);
        const cx = x0 + vx * t, cy = y0 + vy * t;
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) pset(x, y, shade(x, y, t, d / r));
      }
    }
  }

  // Spinning massive forestry treaded block tire
  function drawTire(cx, cy, rOuter, rot) {
    stampPart((pset) => {
      const box = Math.ceil(rOuter) + 3;
      for (let dy = -box; dy <= box; dy++) {
        for (let dx = -box; dx <= box; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rOuter + 2.4) continue;
          const a = Math.atan2(dy, dx) - rot;
          // 10 chunky rotating forestry tire lugs around outer edge
          const lugWave = Math.sin(a * 10);
          const treadR = rOuter + (lugWave > 0.05 ? 2.2 : -0.6);
          if (d <= treadR) {
            if (d > rOuter * 0.56) {
              // Deep rubber sidewall with subtle engraved ring + lug shadow
              const rimRing = Math.abs(d - rOuter * 0.72) < 1.3;
              const dens = rimRing ? 0.14 : (lugWave > 0.05 && d > rOuter - 1.5 ? 0.96 : 0.76 + (dy > 0 ? 0.16 : 0));
              pset(cx + dx, cy + dy, bayer(Math.round(cx + dx), Math.round(cy + dy)) < dens ? 2 : 1);
            } else if (d > rOuter * 0.44) {
              // Bright yellow-metal wheel rim ring
              pset(cx + dx, cy + dy, 1);
            } else if (d > rOuter * 0.2) {
              // Hub dish with spinning lug bolts
              const bolt = Math.sin(a * 5) > 0.75 && Math.abs(d - rOuter * 0.31) < 2.1;
              pset(cx + dx, cy + dy, bolt ? 2 : (bayer(Math.round(cx + dx), Math.round(cy + dy)) < 0.22 ? 2 : 1));
            } else {
              // Center axle cap
              pset(cx + dx, cy + dy, (dx < 0 && dy < 0) ? 1 : 2);
            }
          }
        }
      }
    }, 3, false);
  }

  function drawSmoke(cx, cy, r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    const rr = Math.max(1.8, r);
    const lim = Math.ceil(rr) + 2;
    for (let dy = -lim; dy <= lim; dy++) {
      for (let dx = -lim; dx <= lim; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rr) {
          const shad = dy > rr * 0.3 && bayer(cx + dx, cy + dy) < 0.32;
          put(buf, cx + dx, cy + dy, shad ? 2 : 1);
        } else if (d <= rr + 1.5) {
          put(buf, cx + dx, cy + dy, 2);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const rumble = Math.sin(ph * 4) * 1.1;
    const wheelRot = ph * 2;
    const armBob = Math.sin(ph) * 3.0;
    buf.fill(0);

    // 1. Ground contact stipple strip under big forestry tires
    for (let y = 123; y <= 136; y++) {
      for (let x = 18; x <= 138; x++) {
        const r = Math.pow((x - 78) / 57, 2) + Math.pow((y - 129) / 5.5, 2);
        if (r < 1 && bayer(x, y) < (1 - r) * 0.38) put(buf, x, y, 2);
      }
    }

    // 2. Dark exhaust stack rising from hood front-left
    stampPart((pset) => {
      capsule(pset, 54, 65 + rumble, 54, 46 + rumble, 3.0, (x, y, tt, d) => (d < 0.3 ? 1 : 2));
      capsule(pset, 54, 46 + rumble, 49, 43 + rumble, 2.8, () => 2);
    }, 2, false);

    // 3. Yellow forestry chassis, sloped engine hood (LEFT) & tall cab (MIDDLE)
    stampPart((pset) => {
      // Lower dark frame rail
      fillPoly(pset, [[22, 86 + rumble], [116, 86 + rumble], [116, 102 + rumble], [22, 102 + rumble]],
        (x, y) => (bayer(x, y) < 0.72 ? 2 : 1));
      // Engine hood on LEFT (bright sunlit top yellow -> crisp light side shading)
      fillPoly(pset, [[20, 68 + rumble], [59, 64 + rumble], [59, 92 + rumble], [20, 92 + rumble]],
        (x, y) => {
          if (y < 74 + rumble) return 1;
          if (x < 28 && y > 74 + rumble && y < 88 + rumble) return ((y % 4) === 0 ? 2 : 1); // radiator louver slats
          const dens = 0.06 + (y - 68) / 115 + (x > 48 ? 0.1 : 0);
          return bayer(x, y) < dens ? 2 : 1;
        });
      // Center operator cab body & sloped roof visor
      fillPoly(pset, [[56, 48 + rumble], [88, 48 + rumble], [94, 88 + rumble], [56, 88 + rumble]],
        (x, y) => {
          if (y < 54 + rumble) return 1;
          return bayer(x, y) < 0.14 + (y - 48) / 170 ? 2 : 1;
        });
      // Cab tinted glass pane with crisp bright diagonal glint
      fillPoly(pset, [[61, 54 + rumble], [84, 54 + rumble], [87, 72 + rumble], [61, 72 + rumble]],
        (x, y) => {
          const glint = Math.abs((x - 63) + (y - 66 + rumble) * 0.9 - 9) < 2.2;
          return glint ? 1 : (bayer(x, y) < 0.74 ? 2 : 1);
        });
      // Rear counterweight sloping down toward grapple arm
      fillPoly(pset, [[88, 70 + rumble], [116, 76 + rumble], [116, 95 + rumble], [88, 95 + rumble]],
        (x, y) => (y < 76 + rumble ? 1 : (bayer(x, y) < 0.28 + (x - 88) / 90 ? 2 : 1)));
      // Headlight bright lens on left nose
      pset(21, 74 + rumble, 1);
      pset(22, 74 + rumble, 1);
    }, 3, false);

    // 4. Articulated rear grapple boom arm extending RIGHT holding a round log
    const logX = 123, logY = 109 + armBob;
    stampPart((pset) => {
      capsule(pset, 106, 79 + rumble, 121, 91 + armBob * 0.6, 5.2, (x, y, tt, d) => (d < 0.3 ? 1 : (bayer(x, y) < 0.66 ? 2 : 1)));
      capsule(pset, 121, 91 + armBob * 0.6, 122, 100 + armBob, 4.4, (x, y, tt, d) => (d < 0.25 ? 1 : 2));
      // Twin curved claw jaws clamping round log
      capsule(pset, 114, 98 + armBob, 111, 112 + armBob, 2.8, () => 2);
      capsule(pset, 129, 98 + armBob, 134, 112 + armBob, 2.8, () => 2);
    }, 3, true);

    // Round heavy timber log end cradled in grapple jaws (showing growth rings!)
    stampPart((pset) => {
      const rx = 14.5, ry = 13.5;
      for (let dy = -16; dy <= 16; dy++) {
        for (let dx = -17; dx <= 17; dx++) {
          const d = Math.hypot(dx / rx, dy / ry);
          if (d <= 1) {
            if (d > 0.78) {
              // Dark rugged outer tree bark collar
              pset(logX + dx, logY + dy, bayer(Math.round(logX + dx), Math.round(logY + dy)) < 0.84 ? 2 : 1);
            } else {
              // Sunlit cut timber face with crisp concentric annual rings
              const ring = Math.abs(Math.sin(d * 18)) > 0.78;
              pset(logX + dx, logY + dy, ring ? 2 : 1);
            }
          }
        }
      }
    }, 3, false);

    // 5. Massive spinning front & rear forestry block tires (drawn in front of frame!)
    drawTire(42, 106, 22, wheelRot);
    drawTire(90, 106, 21, wheelRot);

    // 6. Clean ink-outlined diesel exhaust puffs drifting left-up from stack
    const puffs = [
      { lag: 0, x0: 47, y0: 38, r: 5.2 },
      { lag: 16, x0: 45, y0: 35, r: 6.2 },
      { lag: 32, x0: 43, y0: 32, r: 5.8 }
    ];
    for (const p of puffs) {
      const h = (t + p.lag) % 48;
      const u = h / 48;
      const rad = p.r * (0.45 + Math.sin(u * Math.PI) * 0.72);
      if (rad > 1.8) {
        drawSmoke(p.x0 - u * 20, p.y0 - u * 20, rad);
      }
    }

    // Small dust pebbles kicking up behind rotating left tire
    for (let k = 0; k < 2; k++) {
      const h = (t + k * 24) % 24;
      if (h < 14) {
        const px = 21 - h * 0.7;
        const py = 123 - Math.sin((h / 14) * Math.PI) * 6;
        put(buf, px, py, 2);
        put(buf, px + 1, py, 1);
      }
    }

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return forest_log_skidder_mono;
},
function(){
const snow_depth_measure_pole_mono = (() => {
  // 雪の深さを測る赤白の積雪標柱　12fps・48コマ
  const S = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(target, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    target[yi * S + xi] = v;
  }

  function bakePole() {
    base.fill(0);

    // 1. Projecting snow-depth marker flag plate on upper-right (x: 84..107, y: 38..56)
    for (let y = 39; y <= 55; y++) {
      for (let x = 84; x <= 106; x++) {
        const edge = y <= 41 || y >= 53 || x >= 104;
        if (edge) put(base, x, y, 2);
        else {
          // Crisp alternating dark-and-white horizontal stripe + small vertical marker tick
          const stripe = y < 47;
          if (x === 97 && y >= 43 && y <= 51) put(base, x, y, stripe ? 1 : 2);
          else put(base, x, y, stripe ? (bayer(x, y) < 0.72 ? 2 : 1) : 1);
        }
      }
    }
    // Small mounting brace bar underneath flag plate
    for (let x = 84; x <= 97; x++) {
      put(base, x, 56, 2);
      put(base, x, 57, 2);
    }

    // 2. Tall vertical red-and-white alternating measuring pole (x: 68..88, y: 20..115)
    for (let y = 18; y <= 116; y++) {
      for (let x = 67; x <= 89; x++) {
        // Rounded top knob dome cap
        if (y < 27) {
          const d = Math.hypot((x - 78) / 11, (y - 27) / 9);
          if (d > 1) continue;
          if (d > 0.76) put(base, x, y, 2);
          else {
            const dens = (x < 75 && y < 24) ? 0.04 : 0.42 + ((x - 67) / 22) * 0.4;
            put(base, x, y, bayer(x, y) < dens ? 2 : 1);
          }
          continue;
        }
        // Thick crisp outer pole ink border
        if (x <= 69 || x >= 87) {
          put(base, x, y, 2);
          continue;
        }
        const band = Math.floor((y - 27) / 12);
        const inBand = (y - 27) % 12;
        const isDarkBand = (band & 1) === 1;
        const u = (x - 70) / 16; // 0 left, 1 right

        if (isDarkBand) {
          // Red-equivalent rich dark cross-hatched woodcut band with cylindrical bright left glint
          let dens = 0.56 + u * 0.34;
          if (u < 0.24) dens = 0.14;
          else if (((x + y) % 4) === 0 && u > 0.35) dens += 0.22;
          put(base, x, y, bayer(x, y) < dens ? 2 : 1);
        } else {
          // Crisp snowy white painted band with delicate shaded right rim
          const dens = u > 0.74 ? 0.28 : (u > 0.58 ? 0.1 : 0);
          put(base, x, y, bayer(x, y) < dens ? 2 : 1);
        }

        // Sharp horizontal graduation tick marks along right face
        if (inBand === 0 && x >= 79) put(base, x, y, 2);
        if (inBand === 6 && x >= 82) put(base, x, y, 2);
        if (inBand === 3 && x >= 84) put(base, x, y, 2);
        if (inBand === 9 && x >= 84) put(base, x, y, 2);
      }
    }

    // 3. Plump grounded snowy mound at pole foot (cx=78, baseY=135, rx=52, ry=28)
    for (let y = 104; y <= 138; y++) {
      for (let x = 22; x <= 134; x++) {
        const dx = (x - 78) / 53;
        const topWave = Math.sin(dx * 3.1) * 2.5;
        const dy = (y - (132 + topWave)) / 27;
        const flatBase = y <= 135;
        const d = Math.hypot(dx, dy);
        if (flatBase && d <= 1) {
          if (d > 0.925 || y >= 133) {
            put(base, x, y, 2);
          } else {
            // Crisp clean bright sunlit snow dome with cool halftone shadow tucked along bottom & right slope
            let dens = 0.0;
            if (y > 125) dens = (y - 125) / 14 * 0.52;
            if (dx > 0.3 && dy > -0.65) dens += (dx - 0.3) * 0.58;
            // Subtle shadow ring right around pole insertion collar
            const collar = Math.hypot((x - 78) / 18, (y - 110) / 6.5);
            if (collar < 1 && y >= 108) dens += (1 - collar) * 0.45;
            // Delicate icy wind-drift line curving across left mound
            if (Math.abs((y - 118) + (x - 58) * 0.14) < 0.7 && x > 38 && x < 64) dens = 0.42;
            put(base, x, y, bayer(x, y) < dens ? 2 : 1);
          }
        }
      }
    }
    // Thin bright white highlight rim directly along pole base entry
    for (let x = 67; x <= 89; x++) {
      put(base, x, 108, 1);
      put(base, x, 109, 2);
    }
    // Crisp dark base contact shadow edge right below snow bank
    for (let x = 28; x <= 128; x++) {
      if (bayer(x, 136) < 0.55) put(base, x, 136, 2);
    }
  }

  bakePole();

  function drawFlake(cx, cy, r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    if (r < 2.2) {
      // Crisp tiny ink-rimmed snow dot
      put(buf, cx - 1, cy, 2);
      put(buf, cx + 1, cy, 2);
      put(buf, cx, cy - 1, 2);
      put(buf, cx, cy + 1, 2);
      put(buf, cx, cy, 1);
    } else {
      const k = Math.round(r);
      for (let i = -k - 1; i <= k + 1; i++) {
        put(buf, cx + i, cy - 1, 2);
        put(buf, cx + i, cy + 1, 2);
        put(buf, cx - 1, cy + i, 2);
        put(buf, cx + 1, cy + i, 2);
      }
      for (let i = -k; i <= k; i++) {
        put(buf, cx + i, cy, 1);
        put(buf, cx, cy + i, 1);
      }
    }
  }

  // Seamless falling snow specks drifting around pole
  const flakes = [
    { x: 34, y0: 22, sp: 1, ph: 0.4, r: 3.4 },
    { x: 118, y0: 14, sp: 1, ph: 2.1, r: 3.2 },
    { x: 52, y0: 66, sp: 1, ph: 3.8, r: 1.9 },
    { x: 109, y0: 78, sp: 1, ph: 1.2, r: 2.0 },
    { x: 40, y0: 94, sp: 1, ph: 5.0, r: 2.8 },
    { x: 124, y0: 54, sp: 1, ph: 0.9, r: 1.9 },
    { x: 60, y0: 36, sp: 1, ph: 4.3, r: 1.8 },
    { x: 100, y0: 20, sp: 1, ph: 2.9, r: 1.8 }
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const u = t / 48;
    buf.set(base);

    for (const f of flakes) {
      const y = 14 + ((f.y0 + u * 108 * f.sp) % 108);
      const x = f.x + Math.sin(u * Math.PI * 2 + f.ph) * 4.5;
      if (y < 118 && x > 14 && x < 142) drawFlake(x, y, f.r);
    }

    // Gentle snow glint sparkle near base drift
    const sp = Math.sin(clamp((t - 10) / 10, 0, 1) * Math.PI);
    if (sp > 0.25) drawFlake(51, 118, 4.5 * sp);
    const sp2 = Math.sin(clamp((t - 30) / 10, 0, 1) * Math.PI);
    if (sp2 > 0.25) drawFlake(104, 121, 4.2 * sp2);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return snow_depth_measure_pole_mono;
},
function(){
const paper_fastener_brads_mono = (() => {
  // 割りピンが詰まった小さな丸缶　12fps・27コマ
  const S = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(target, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    target[yi * S + xi] = v;
  }

  function stampPart(target, draw, edgeW = 3, innerWhiteRim = false) {
    const box = { x0: S, y0: S, x1: -1, y1: -1 };
    const pset = (x, y, v) => {
      const xi = Math.round(x), yi = Math.round(y);
      if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5 || !v) return;
      tmp[yi * S + xi] = v;
      if (xi < box.x0) box.x0 = xi;
      if (xi > box.x1) box.x1 = xi;
      if (yi < box.y0) box.y0 = yi;
      if (yi > box.y1) box.y1 = yi;
    };
    draw(pset);
    if (box.x1 < box.x0) return;
    const x0 = Math.max(3, box.x0 - edgeW);
    const y0 = Math.max(3, box.y0 - edgeW);
    const x1 = Math.min(S - 4, box.x1 + edgeW);
    const y1 = Math.min(S - 4, box.y1 + edgeW);
    const r2 = edgeW * edgeW + 0.5;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) {
          if (innerWhiteRim && (!tmp[idx - 1] || !tmp[idx + 1] || !tmp[idx - S] || !tmp[idx + S])) {
            target[idx] = 1;
          } else {
            target[idx] = tmp[idx];
          }
        } else {
          let hit = false;
          for (let dy = -edgeW; dy <= edgeW && !hit; dy++) {
            for (let dx = -edgeW; dx <= edgeW; dx++) {
              if (dx * dx + dy * dy <= r2 && tmp[(y + dy) * S + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) target[idx] = 2;
        }
      }
    }
    for (let y = box.y0; y <= box.y1; y++) tmp.fill(0, y * S + box.x0, y * S + box.x1 + 1);
  }

  function capsule(pset, x0, y0, x1, y1, r, shade) {
    const pad = Math.ceil(r) + 1;
    const vx = x1 - x0, vy = y1 - y0, len2 = vx * vx + vy * vy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - pad); y <= Math.ceil(Math.max(y0, y1) + pad); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - pad); x <= Math.ceil(Math.max(x0, x1) + pad); x++) {
        const t = clamp(((x - x0) * vx + (y - y0) * vy) / len2, 0, 1);
        const cx = x0 + vx * t, cy = y0 + vy * t;
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) pset(x, y, shade(x, y, t, (x - cx) / r, (y - cy) / r));
      }
    }
  }

  function bakeTinCan() {
    base.fill(0);

    const cx = 53, cy = 53, rx = 32, ry = 24;

    // 1. Soft shadow beneath shallow tin box
    for (let y = 78; y <= 92; y++) {
      for (let x = 18; x <= 88; x++) {
        const r = Math.pow((x - 53) / 33, 2) + Math.pow((y - 84) / 7, 2);
        if (r < 1 && bayer(x, y) < (1 - r) * 0.34) put(base, x, y, 2);
      }
    }

    // 2. Round shallow metal tin canister (upper-left)
    stampPart(base, (pset) => {
      // Lower brushed tin side cylinder wall
      for (let y = cy; y <= cy + ry + 13; y++) {
        for (let x = cx - rx; x <= cx + rx; x++) {
          const u = (x - cx) / rx;
          const v = (y - (cy + 13)) / ry;
          if (u * u + v * v <= 1 && y >= cy) {
            const dens = 0.22 + (u + 1) * 0.3 + ((x % 5 === 0) ? 0.14 : 0);
            pset(x, y, bayer(x, y) < dens ? 2 : 1);
          }
        }
      }
      // Top metal rim bezel collar
      for (let y = cy - ry; y <= cy + ry; y++) {
        for (let x = cx - rx; x <= cx + rx; x++) {
          const dOut = Math.hypot((x - cx) / rx, (y - cy) / ry);
          const dIn = Math.hypot((x - cx) / (rx - 6.5), (y - cy) / (ry - 5.2));
          if (dOut <= 1 && dIn >= 1) {
            // Crisp specular metal rim reflection upper-left
            const shine = x < cx + 6 && y < cy + 4;
            pset(x, y, shine ? 1 : (bayer(x, y) < 0.36 ? 2 : 1));
          } else if (dIn < 1) {
            // Dark recessed interior box cavity under clear lid
            pset(x, y, bayer(x, y) < 0.72 ? 2 : 1);
          }
        }
      }
    }, 3, false);

    // 3. Clustered tiny round golden-equivalent fasteners heaped inside tin cutout!
    const seeds = [
      [-14, -6], [-5, -10], [6, -9], [14, -4],
      [-16, 2], [-7, -2], [3, -1], [12, 3],
      [-10, 7], [0, 7], [9, 9], [-2, 12],
      [-13, -1], [7, -4], [-4, 4]
    ];
    for (const [ox, oy] of seeds) {
      const bx = cx + ox, by = cy + oy;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 3.6) {
            if (d > 2.4) put(base, bx + dx, by + dy, 2);
            else if (dx < 0 && dy < 0) put(base, bx + dx, by + dy, 1);
            else put(base, bx + dx, by + dy, bayer(Math.round(bx + dx), Math.round(by + dy)) < 0.38 ? 2 : 1);
          }
        }
      }
    }
    // Glossy diagonal glass sheen line across clear round lid cutout
    for (let i = -14; i <= 10; i++) {
      put(base, cx + i, cy - 6 - Math.round(i * 0.45), 1);
      put(base, cx + i, cy - 5 - Math.round(i * 0.45), 1);
    }
  }

  bakeTinCan();

  function drawBrad(hx, hy, angBase, spread) {
    // 1. Twin flat brass split prongs fanning symmetrically apart & snapping shut
    const legLen = 30;
    for (const side of [-1, 1]) {
      const a = angBase + side * spread;
      const ex = hx + Math.cos(a) * legLen;
      const ey = hy + Math.sin(a) * legLen;
      stampPart(buf, (pset) => {
        capsule(pset, hx + Math.cos(angBase) * 6, hy + Math.sin(angBase) * 6, ex, ey, 3.6, (x, y, t, nx, ny) => {
          const lum = clamp(0.65 - 0.3 * nx - 0.35 * ny, 0.1, 0.95);
          if (t < 0.72 && nx + ny < -0.15) return 1;
          return bayer(Math.round(x), Math.round(y)) < (1 - lum) * 0.72 ? 2 : 1;
        });
      }, 2, true);
    }

    // 2. Plump shiny domed round brass fastener head
    stampPart(buf, (pset) => {
      const r = 11.2;
      for (let dy = -12; dy <= 12; dy++) {
        for (let dx = -12; dx <= 12; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) {
            const nx = dx / r, ny = dy / r;
            const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
            const lum = clamp(0.14 + 0.88 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * z), 0, 1);
            // Crisp specular brass crescent upper-left
            if (Math.hypot(nx + 0.38, ny + 0.42) < 0.28) pset(hx + dx, hy + dy, 1);
            else pset(hx + dx, hy + dy, bayer(Math.round(hx + dx), Math.round(hy + dy)) < (1 - lum) * 0.8 ? 2 : 1);
          }
        }
      }
    }, 3, false);
  }

  function drawStar(cx, cy, r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 2);
      put(buf, cx + i, cy + 1, 2);
      put(buf, cx - 1, cy + i, 2);
      put(buf, cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      put(buf, cx + i, cy, 1);
      put(buf, cx, cy + i, 1);
    }
    put(buf, cx, cy, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 27) + 27) % 27;
    const ph = (t / 27) * Math.PI * 2;
    // Snappy open-and-close split leg motion
    const openAmt = Math.pow(0.5 - 0.5 * Math.cos(ph), 0.75);
    buf.set(base);

    // Subtle ground shadows below both foreground brads
    for (let y = 128; y <= 138; y++) {
      for (let x = 36; x <= 74; x++) {
        if (Math.pow((x - 55) / 18, 2) + Math.pow((y - 133) / 4.5, 2) < 1 && bayer(x, y) < 0.32) put(buf, x, y, 2);
      }
    }

    // Foreground vertical brad (bottom-left) gently spreading legs straight downward
    drawBrad(55, 96, Math.PI / 2, 0.14 + openAmt * 0.42);

    // Hero angled brad (right side) snapping twin legs clearly apart & wide open like wings!
    drawBrad(108, 63, 0.92, 0.24 + openAmt * 0.80);

    // Crisp action motion ticks around opening wings
    if (openAmt > 0.65) {
      put(buf, 134, 48, 2);
      put(buf, 136, 46, 2);
      put(buf, 138, 52, 2);
      put(buf, 102, 95, 2);
      put(buf, 100, 98, 2);
    }

    // Glossy brass twinkle star
    const sp1 = Math.sin(clamp((t - 4) / 8, 0, 1) * Math.PI);
    if (sp1 > 0.2) drawStar(101, 52, 5.5 * sp1);
    const sp2 = Math.sin(clamp((t - 15) / 8, 0, 1) * Math.PI);
    if (sp2 > 0.2) drawStar(44, 43, 5.0 * sp2);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_fastener_brads_mono;
},
function(){
const wooden_jar_opener_wrench_mono = (() => {
  // 固い瓶蓋を開ける木製オープナー　12fps・44コマ
  const S = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(S * S);
  const tmp = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(target, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    target[yi * S + xi] = v;
  }

  const OFFS = [null, [], [], []];
  for (let w = 1; w <= 3; w++) {
    const r2 = w * w + 0.5;
    for (let dy = -w; dy <= w; dy++) {
      for (let dx = -w; dx <= w; dx++) {
        if ((dx || dy) && dx * dx + dy * dy <= r2) OFFS[w].push(dy * S + dx);
      }
    }
  }
  function stampPart(draw, edgeW = 3) {
    const box = { x0: S, y0: S, x1: -1, y1: -1 };
    const pset = (x, y, v) => {
      const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
      if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5 || !v) return;
      tmp[yi * S + xi] = v;
      if (xi < box.x0) box.x0 = xi;
      if (xi > box.x1) box.x1 = xi;
      if (yi < box.y0) box.y0 = yi;
      if (yi > box.y1) box.y1 = yi;
    };
    draw(pset);
    if (box.x1 < box.x0) return;
    const x0 = box.x0 < 3 ? 3 : box.x0;
    const y0 = box.y0 < 3 ? 3 : box.y0;
    const x1 = box.x1 > S - 4 ? S - 4 : box.x1;
    const y1 = box.y1 > S - 4 ? S - 4 : box.y1;
    const offs = OFFS[edgeW] || OFFS[3];
    const oLen = offs.length;
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const idx = row + x;
        const v = tmp[idx];
        if (!v) continue;
        if (!tmp[idx - 1] || !tmp[idx + 1] || !tmp[idx - S] || !tmp[idx + S]) {
          for (let k = 0; k < oLen; k++) {
            const ni = idx + offs[k];
            if (!tmp[ni]) buf[ni] = 2;
          }
        }
        buf[idx] = v;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function capsule(pset, x0, y0, x1, y1, r0, r1, shade) {
    const pad = Math.ceil(Math.max(r0, r1)) + 2;
    const vx = x1 - x0, vy = y1 - y0, len2 = vx * vx + vy * vy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - pad); y <= Math.ceil(Math.max(y0, y1) + pad); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - pad); x <= Math.ceil(Math.max(x0, x1) + pad); x++) {
        const t = clamp(((x - x0) * vx + (y - y0) * vy) / len2, 0, 1);
        const cx = x0 + vx * t, cy = y0 + vy * t;
        const r = r0 + (r1 - r0) * t;
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d <= r) pset(x, y, shade(x, y, t, d / r, dx / r, dy / r));
      }
    }
  }

  function drawRotatedOpener(angle) {
    // Pivot comfortably near handle neck (59, 98) so tilting reads as firm twisting torque!
    const px = 59, py = 98;
    const c = Math.cos(angle), s = Math.sin(angle);
    const xf = (x, y) => {
      const dx = x - px, dy = y - py;
      return [px + dx * c - dy * s, py + dx * s + dy * c];
    };

    const tail = xf(30, 123);
    const neck = xf(64, 92);
    const leftTip = xf(85, 29);
    const rightTip = xf(124, 61);
    const leftInnerStart = xf(62, 85);
    const rightInnerStart = xf(72, 95);
    const leftInnerEnd = xf(86, 37);
    const rightInnerEnd = xf(117, 62);

    // 1. Thick rounded wooden thickness side extrusion offset down-right for crisp 3D depth!
    stampPart((pset) => {
      const shadeSide = (x, y) => (bayer(Math.round(x), Math.round(y)) < 0.78 ? 2 : 1);
      capsule(pset, tail[0] + 4, tail[1] + 5, neck[0] + 4, neck[1] + 5, 11.5, 13.5, shadeSide);
      capsule(pset, neck[0] - 2, neck[1] + 4, leftTip[0] + 4, leftTip[1] + 5, 10.5, 6.2, shadeSide);
      capsule(pset, neck[0] + 4, neck[1] + 6, rightTip[0] + 4, rightTip[1] + 5, 11.2, 6.5, shadeSide);
    }, 3);

    // 2. Main sunlit warm wood-grained V-handle top face
    stampPart((pset) => {
      const woodShade = (x, y, t, d, nx, ny) => {
        // Transform back to local handle coordinates for flowing wood grain curves
        const dx = x - px, dy = y - py;
        const lx = dx * c + dy * s;
        const ly = -dx * s + dy * c;
        const grain = Math.sin((lx + ly * 0.6) * 0.45 + Math.sin(ly * 0.14) * 1.4);
        let dens = 0.16 + Math.max(0, nx * 0.16 + ny * 0.18);
        if (grain > 0.62) dens += 0.34;
        if (d > 0.78 && (nx + ny < -0.2)) dens = 0.0; // crisp sunlit outer wood bevel rim!
        if (d > 0.85 && (nx + ny > 0.25)) dens += 0.36;
        return bayer(Math.round(x), Math.round(y)) < dens ? 2 : 1;
      };
      capsule(pset, tail[0], tail[1], neck[0], neck[1], 11.5, 14.0, woodShade);
      capsule(pset, neck[0] - 3, neck[1] - 3, leftTip[0], leftTip[1], 11.0, 6.2, woodShade);
      capsule(pset, neck[0] + 4, neck[1] + 3, rightTip[0], rightTip[1], 11.0, 6.2, woodShade);

      // Clean drilled hanging hole near tail end
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 4.3 && d >= 2.2) pset(tail[0] + dx, tail[1] + dy, 2);
          else if (d < 2.2) pset(tail[0] + dx, tail[1] + dy, 1);
        }
      }
      // Small brass pin rivet tucked near V-vertex throat
      const rv = xf(67, 94);
      pset(rv[0], rv[1], 2);
      pset(rv[0] + 1, rv[1], 2);
      pset(rv[0], rv[1] + 1, 2);
      pset(rv[0] - 1, rv[1] - 1, 1);
    }, 3);

    // 3. Embedded dark steel serrated gripping blades lining both inner edges of the V-notch!
    function drawBlade(p0, p1, inDir) {
      const vx = p1[0] - p0[0], vy = p1[1] - p0[1];
      const len = Math.hypot(vx, vy) || 1;
      const nx = -vy / len * inDir, ny = vx / len * inDir;
      const steps = 11;
      for (let i = 0; i <= Math.floor(len); i++) {
        const u = i / len;
        const bx = p0[0] + vx * u;
        const by = p0[1] + vy * u;
        // Metal mounting rail
        for (let k = -1; k <= 2; k++) {
          put(buf, bx + nx * k, by + ny * k, k === -1 ? 1 : 2);
        }
      }
      // Sharp alternating serrated metal saw teeth projecting cleanly into V gap!
      for (let j = 0; j < steps; j++) {
        const u = (j + 0.5) / steps;
        const tx = p0[0] + vx * u + nx * 4.2;
        const ty = p0[1] + vy * u + ny * 4.2;
        const b1x = p0[0] + vx * (u - 0.032) + nx * 1.2;
        const b1y = p0[1] + vy * (u - 0.032) + ny * 1.2;
        const b2x = p0[0] + vx * (u + 0.032) + nx * 1.2;
        const b2y = p0[1] + vy * (u + 0.032) + ny * 1.2;
        for (let w = 0; w <= 4; w++) {
          const f = w / 4;
          put(buf, b1x + (tx - b1x) * f, b1y + (ty - b1y) * f, 2);
          put(buf, b2x + (tx - b2x) * f, b2y + (ty - b2y) * f, 2);
        }
        // Bright sharp tooth edge glint
        put(buf, p0[0] + vx * u + nx * 2.4, p0[1] + vy * u + ny * 2.4, 1);
      }
    }
    drawBlade(leftInnerStart, leftInnerEnd, -1);
    drawBlade(rightInnerStart, rightInnerEnd, 1);

    // Subtle crisp torque motion arc lines curving outside top prongs
    if (Math.abs(angle) > 0.04) {
      const sign = angle > 0 ? 1 : -1;
      for (let i = 0; i < 8; i++) {
        const a = -2.2 + i * 0.08 + sign * 0.1;
        put(buf, px + Math.cos(a) * 82, py + Math.sin(a) * 82, 2);
      }
      for (let i = 0; i < 6; i++) {
        const a = -0.35 + i * 0.08 - sign * 0.1;
        put(buf, px + Math.cos(a) * 82, py + Math.sin(a) * 82, 2);
      }
    }
  }

  function drawStar(cx, cy, r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 2);
      put(buf, cx + i, cy + 1, 2);
      put(buf, cx - 1, cy + i, 2);
      put(buf, cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      put(buf, cx + i, cy, 1);
      put(buf, cx, cy + i, 1);
    }
    put(buf, cx, cy, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 44) + 44) % 44;
    const ph = (t / 44) * Math.PI * 2;
    buf.fill(0);

    // Subtle twisting rock back and forth as if gripping & turning a stubborn lid
    const tilt = Math.sin(ph) * 0.125;

    // Ground contact shadow ellipse underneath lower handle tip
    for (let y = 128; y <= 141; y++) {
      for (let x = 22; x <= 96; x++) {
        const r = Math.pow((x - 56) / 36, 2) + Math.pow((y - 134) / 5.5, 2);
        if (r < 1 && bayer(x, y) < (1 - r) * 0.25) put(buf, x, y, 2);
      }
    }

    drawRotatedOpener(tilt);

    // Crisp metallic glint star along saw-tooth blades
    const sp = Math.sin(clamp((t - 6) / 10, 0, 1) * Math.PI);
    if (sp > 0.2) drawStar(88, 56, 5.5 * sp);
    const sp2 = Math.sin(clamp((t - 26) / 10, 0, 1) * Math.PI);
    if (sp2 > 0.2) drawStar(105, 76, 5.0 * sp2);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_jar_opener_wrench_mono;
},
function(){
const offline_cache_cloud_ui_mono = (() => {
  // オフライン保存の雲チェックUI　12fps・48コマ
  const S = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint8Array(S * S);
  const cloudMask = new Uint8Array(S * S);
  const buf = new Uint8Array(S * S);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function put(target, x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    target[yi * S + xi] = v;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
  }

  // Signed-distance style plump cloud union matching 16bit exact proportions
  function cloudField(x, y) {
    const c1 = Math.hypot(x - 41, y - 82) - 26;
    const c2 = Math.hypot(x - 66, y - 59) - 31;
    const c3 = Math.hypot(x - 95, y - 66) - 24;
    const c4 = Math.hypot(x - 109, y - 84) - 22;
    // Flat bottom base connecting left puff to right puff
    const bdx = Math.max(0, 41 - x, x - 109);
    const bdy = Math.max(0, 72 - y, y - 106);
    const box = (bdx === 0 && bdy === 0) ? -Math.min(106 - y, y - 72, x - 41, 109 - x) : Math.hypot(bdx, bdy);
    return Math.min(c1, c2, c3, c4, box);
  }

  const badgeCx = 110, badgeCy = 102, badgeR = 29;

  function bakeUI() {
    base.fill(0);
    cloudMask.fill(0);

    // 1. Plump rounded cloud body with crisp 3.2px ink border, white inner rim & soft halftone belly
    for (let y = 20; y <= 116; y++) {
      for (let x = 10; x <= 140; x++) {
        const d = cloudField(x, y);
        if (d <= 0) {
          const depth = -d;
          if (depth < 3.1) {
            base[y * S + x] = 2; // bold rounded woodcut contour
          } else if (depth < 6.8 && y < 96) {
            base[y * S + x] = 1; // crisp luminous inner puff highlight rim
            cloudMask[y * S + x] = 1;
          } else {
            // Sky-blue-equivalent airy pale-to-mid woodcut halftone shading toward lower base
            let dens = 0.05 + clamp((y - 54) / 68, 0, 1) * 0.25;
            if (depth < 10 && y > 92) dens += 0.22; // shaded cloud underside
            // Crisp curved contour line tucked under puff seam
            if (Math.hypot(x - 66, y - 59) < 30 && Math.hypot(x - 66, y - 59) > 25 && y < 44) dens = 0.0;
            base[y * S + x] = bayer(x, y) < dens ? 2 : 1;
            cloudMask[y * S + x] = 1;
          }
        }
      }
    }

    // 2. Subtle drop shadow ellipse beneath cloud & badge
    for (let y = 128; y <= 140; y++) {
      for (let x = 26; x <= 134; x++) {
        const r = Math.pow((x - 78) / 50, 2) + Math.pow((y - 134) / 5.0, 2);
        if (r < 1 && bayer(x, y) < (1 - r) * 0.26) put(base, x, y, 2);
      }
    }

    // 3. Overlapping circular dark checkmark badge with wide pure-white protective halo!
    for (let y = badgeCy - badgeR - 6; y <= badgeCy + badgeR + 6; y++) {
      for (let x = badgeCx - badgeR - 6; x <= badgeCx + badgeR + 6; x++) {
        const d = Math.hypot(x - badgeCx, y - badgeCy);
        if (d <= badgeR + 4.5 && d > badgeR + 1.0) {
          // Bright crisp white halo separating dark badge cleanly off cloud!
          if (cloudField(x, y) <= 2 || base[y * S + x]) put(base, x, y, 1);
          cloudMask[y * S + x] = 0;
        } else if (d <= badgeR + 1.0) {
          cloudMask[y * S + x] = 0;
          if (d >= badgeR - 2.3) {
            put(base, x, y, 2); // crisp badge ink border
          } else {
            const nx = (x - badgeCx) / badgeR, ny = (y - badgeCy) / badgeR;
            const z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
            const lum = clamp(0.14 + 0.85 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * z), 0, 1);
            // Rich engraved dark emerald-equivalent halftone orb
            let dens = 0.28 + (1 - lum) * 0.66;
            // Bright glossy crescent highlight on upper-left rim
            if (d > badgeR - 6.2 && nx < -0.15 && ny < -0.15) dens = 0.0;
            put(base, x, y, bayer(x, y) < dens ? 2 : 1);
          }
        }
      }
    }

    // 4. Bold crisp pure-white checkmark centered inside badge (with tiny dark bevel under-edge)
    const c1 = [96, 102], c2 = [106, 113], c3 = [125, 92];
    for (let y = badgeCy - 20; y <= badgeCy + 20; y++) {
      for (let x = badgeCx - 20; x <= badgeCx + 20; x++) {
        const dc = Math.min(
          distSeg(x, y, c1[0], c1[1], c2[0], c2[1]),
          distSeg(x, y, c2[0], c2[1], c3[0], c3[1])
        );
        const dcShad = Math.min(
          distSeg(x, y - 2, c1[0], c1[1], c2[0], c2[1]),
          distSeg(x, y - 2, c2[0], c2[1], c3[0], c3[1])
        );
        if (dc <= 4.6) put(base, x, y, 1);
        else if (dc <= 6.2 || dcShad <= 5.0) put(base, x, y, 2);
      }
    }
  }

  bakeUI();

  function drawStar(cx, cy, r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 2);
      put(buf, cx + i, cy + 1, 2);
      put(buf, cx - 1, cy + i, 2);
      put(buf, cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      put(buf, cx + i, cy, 1);
      put(buf, cx, cy + i, 1);
    }
    put(buf, cx, cy, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    buf.set(base);

    // Smooth diagonal white glossy sheen band gliding left-to-right across cloud interior!
    const glide = (t / 40);
    if (glide <= 1.0) {
      const bandPos = 22 + glide * 116;
      for (let y = 26; y <= 106; y++) {
        for (let x = 14; x <= 132; x++) {
          if (!cloudMask[y * S + x]) continue;
          const diag = x + (y - 68) * 0.65;
          const dist = Math.abs(diag - bandPos);
          if (dist < 7.5 || (Math.abs(diag - (bandPos + 13)) < 3.0)) {
            buf[y * S + x] = 1;
          }
        }
      }
    }

    // Gentle UI confirmation sparkles popping along cloud peak & badge
    const sp1 = Math.sin(clamp((t - 8) / 10, 0, 1) * Math.PI);
    if (sp1 > 0.2) drawStar(61, 37, 6.5 * sp1);
    const sp2 = Math.sin(clamp((t - 26) / 10, 0, 1) * Math.PI);
    if (sp2 > 0.2) drawStar(132, 82, 6.0 * sp2);
    const sp3 = Math.sin(clamp((t - 34) / 10, 0, 1) * Math.PI);
    if (sp3 > 0.2) drawStar(27, 65, 5.0 * sp3);

    for (let i = 0; i < buf.length; i++) {
      const v = buf[i];
      out[i] = v === 2 ? INK : v === 1 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return offline_cache_cloud_ui_mono;
}
]);
