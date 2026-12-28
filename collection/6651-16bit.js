window.pixelBatch("6651-16bit",[
function(){
const compass_quest_marker_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const isLE = (() => {
    const b = new ArrayBuffer(4);
    new Uint32Array(b)[0] = 0x11223344;
    return new Uint8Array(b)[0] === 0x44;
  })();
  const pal = {};
  function C(hex) {
    let v = pal[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    v = isLE ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;
    pal[hex] = v;
    return v;
  }

  const K = C("#251728");
  const K_GOLD = C("#4f280e");
  const W = C("#ffffff");
  const GOLD = ["#6b3510", "#a65c14", "#d99220", "#f7c942", "#ffe985", "#fffad1"].map(C);
  const BLUE = ["#12214a", "#1a3773", "#2655a3", "#3e7cd1", "#68b0f0", "#a8dcff"].map(C);
  const RUBY = ["#6b162c", "#ba2746", "#f2556e", "#ffbec8"].map(C);
  const ROSE = C("#9cd4ff");
  const GOLD_HI = C("#fff39e");

  const base = new Uint32Array(S * S);
  const tmp1 = new Uint32Array(S * S);
  const post = [];
  const ringPts = [];
  let g = base;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) g[iy * S + ix] = c;
  }
  function part(buf, fn, line) {
    const prev = g;
    buf.fill(0);
    g = buf;
    fn();
    g = prev;
    for (let y = 3; y <= S - 4; y++) {
      const row = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = row + x;
        if (!buf[i] && line && prev[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (buf[i]) prev[i] = buf[i];
  }
  function poly(pts, fn) {
    let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01, xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) {
          const c = fn(x, y);
          if (c) px(x, y, c);
        }
      }
    }
  }
  function star(x, y, r, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (r < 0) return;
    post.push([ix, iy, W]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? (c || GOLD_HI) : W;
      post.push([ix - k, iy, col], [ix + k, iy, col], [ix, iy - k, col], [ix, iy + k, col]);
    }
  }
  function flush() {
    u32.fill(0);
    for (let y = 2; y <= S - 3; y++) {
      const row = y * S;
      for (let x = 2; x <= S - 3; x++) {
        const i = row + x;
        if (base[i]) {
          u32[i] = base[i];
        } else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) {
          u32[i] = K;
        }
      }
    }
    for (let i = 0; i < ringPts.length; i++) {
      const p = ringPts[i];
      if (p[0] >= 2 && p[1] >= 2 && p[0] <= S - 3 && p[1] <= S - 3 && !u32[p[1] * S + p[0]]) {
        u32[p[1] * S + p[0]] = p[2];
      }
    }
    for (let i = 0; i < post.length; i++) {
      const q = post[i];
      if (q[0] >= 2 && q[1] >= 2 && q[0] <= S - 3 && q[1] <= S - 3) u32[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function easeArrowAngle(f) {
    // 0..22: smooth playful spin & decelerate into target NE (-0.72 rad)
    // 22..38: crisp springy settle & lock glow pointing right at quest target
    // 38..48: anticipate & sweep cleanly back into full circle
    const target = -0.74;
    if (f < 22) {
      const u = f / 22;
      const e = 1 - Math.pow(1 - u, 3);
      return target - Math.PI * 2 * (1 - e);
    } else if (f < 38) {
      const u = (f - 22) / 16;
      return target + Math.sin(u * Math.PI * 2.5) * 0.14 * (1 - u);
    } else {
      const u = (f - 38) / 10;
      const e = u * u * 0.25;
      return target - e * 0.9;
    }
  }

  function scene(f) {
    const t = f * Math.PI * 2 / 48;
    const cx = 34, cy = 34;
    const bobY = Math.sin(t) * 1.1;
    const cyB = cy + bobY;
    const sheenPos = ((f % 48) / 48) * 56 - 28;
    const lockGlow = f >= 20 && f <= 40 ? Math.sin(((f - 20) / 20) * Math.PI) : 0;

    // Outer ornate cardinal gold compass points (N, E, S, W)
    const cardinals = [0, Math.PI / 2, Math.PI, Math.PI * 1.5];
    for (const a of cardinals) {
      const ca = Math.cos(a), sa = Math.sin(a);
      const pts = [
        [cx + ca * 26.5, cyB + sa * 26.5],
        [cx + ca * 19 - sa * 4.5, cyB + sa * 19 + ca * 4.5],
        [cx + ca * 19 + sa * 4.5, cyB + sa * 19 - ca * 4.5]
      ];
      poly(pts, (x, y) => {
        const l = -0.5 * ((x - cx) / 26) - 0.6 * ((y - cyB) / 26);
        return GOLD[Math.max(1, Math.min(5, Math.floor((l + 0.6) / 1.2 * 6)))];
      });
    }

    // Main circular gold bezel + deep royal blue enameled compass disc
    for (let y = Math.floor(cyB - 23); y <= Math.ceil(cyB + 23); y++) {
      for (let x = Math.floor(cx - 23); x <= Math.ceil(cx + 23); x++) {
        const dx = x - cx, dy = y - cyB;
        const r = Math.hypot(dx, dy);
        if (r > 22.4) continue;
        const nx = dx / 22.4, ny = dy / 22.4;
        if (r >= 17.5) {
          // Carved beveled gold outer bezel ring
          const ringT = (r - 17.5) / 4.9;
          const ridge = 1 - Math.abs(ringT - 0.52) * 1.8;
          let l = -0.48 * nx - 0.58 * ny + 0.48 * ridge;
          if (lockGlow > 0.2 && r > 19) l += lockGlow * 0.28;
          px(x, y, GOLD[Math.max(0, Math.min(5, Math.floor((l + 0.45) / 1.28 * 6)))]);
        } else if (r >= 16.0) {
          px(x, y, K_GOLD);
        } else {
          // Enamel royal blue radial disc
          const nz = Math.sqrt(Math.max(0, 1 - (r / 16) * (r / 16) * 0.65));
          let l = -0.42 * nx - 0.5 * ny + 0.55 * nz;
          // Diagonal glass sheen gliding across dial
          const sh = Math.abs((dx + dy * 0.8) - sheenPos);
          if (sh < 3.6) l += (1 - sh / 3.6) * 0.45;
          let idx = Math.floor((l + 0.35) / 1.22 * BLUE.length);
          // Subtle compass rose cross rays etched in the blue enamel
          const ang = Math.atan2(dy, dx);
          const star8 = Math.pow(Math.abs(Math.cos(ang * 2)), 6) * 13.5 + Math.pow(Math.abs(Math.cos(ang * 2 + Math.PI / 2)), 10) * 9;
          if (r < star8 && r > 3.5 && (Math.abs(dx) < 1.2 || Math.abs(dy) < 1.2 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 1.1)) {
            px(x, y, ROSE);
            continue;
          }
          // Subtle inner degree tick ring
          if (r > 13.6 && r < 15.2 && Math.abs(Math.sin(ang * 6)) < 0.22) {
            px(x, y, GOLD[3]);
            continue;
          }
          px(x, y, BLUE[Math.max(0, Math.min(5, idx))]);
        }
      }
    }

    // 4 tiny corner jewel studs on the gold bezel diagonals
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4;
      const jx = cx + Math.cos(a) * 19.9;
      const jy = cyB + Math.sin(a) * 19.9;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= 1) {
            px(jx + dx, jy + dy, (dx <= 0 && dy <= 0) ? RUBY[3] : (dx === 1 && dy === 1) ? RUBY[0] : RUBY[1]);
          }
        }
      }
    }

    // Spinning gleaming golden quest arrow pointer hovering sharply over the dial!
    const ang = f >= 20 && f <= 26 ? -0.74 + Math.sin(((f - 20) / 6) * Math.PI) * 0.16 : easeArrowAngle(f);
    // Use smooth continuous spin on 0..47:
    const smoothAng = f < 22
      ? -0.74 - Math.PI * 2 * Math.pow(1 - f / 22, 2.4)
      : f < 38
        ? -0.74 + Math.sin((f - 22) * 0.55) * 0.16 * (1 - (f - 22) / 16)
        : -0.74 - ((f - 38) / 10) * 0.22;
    const useAng = (f < 22 || f >= 38) ? smoothAng : smoothAng;
    const ca = Math.cos(useAng), sa = Math.sin(useAng);
    const rot = (u, v) => [cx + u * ca - v * sa, cyB + u * sa + v * ca];

    // Subtle dark drop shadow cast by the elevated arrow onto the blue dial
    const sPts = [rot(17.5, 0), rot(1, -7.8), rot(4, -2.6), rot(-13.5, -2.6), rot(-9.5, 0), rot(-13.5, 2.6), rot(4, 2.6), rot(1, 7.8)];
    poly(sPts.map(p => [p[0] + 1.4, p[1] + 2.0]), () => BLUE[0]);

    // Bold faceted golden quest arrow
    part(tmp1, () => {
      const aPts = [
        rot(18.5, 0),
        rot(1.5, -8.4),
        rot(4.2, -3.2),
        rot(-14.5, -3.2),
        rot(-9.8, 0),
        rot(-14.5, 3.2),
        rot(4.2, 3.2),
        rot(1.5, 8.4)
      ];
      poly(aPts, (x, y) => {
        // Transform back to local arrow coords for razor-sharp beveled top/bottom gold halves!
        const dx = x - cx, dy = y - cyB;
        const lv = -dx * sa + dy * ca;
        const lu = dx * ca + dy * sa;
        if (Math.abs(lv) < 0.7 && lu > -8) return W;
        if (lv < 0) {
          return lu > 10 ? GOLD[5] : lu > 0 ? GOLD[4] : GOLD[3];
        } else {
          return lu > 10 ? GOLD[3] : lu > 0 ? GOLD[2] : GOLD[1];
        }
      });
      // Center jeweled pivot boss holding the needle
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = dx * dx + dy * dy;
          if (d <= 8.5) {
            px(cx + dx, cyB + dy, d < 2 ? W : (dx + dy < 0 ? GOLD[4] : GOLD[1]));
          }
        }
      }
    }, K_GOLD);

    // Lock-on quest beacon pulse ring expanding outward when arrow locks onto NE
    if (f >= 21 && f <= 41) {
      const ph = (f - 21) / 20;
      const rr = 19 + ph * 9.5;
      const tipX = cx + ca * 18.5, tipY = cyB + sa * 18.5;
      for (let i = 0; i < 20; i++) {
        if (i % 2 === 1 && ph > 0.5) continue;
        const a = (i / 20) * Math.PI * 2;
        ringPts.push([Math.round(tipX + Math.cos(a) * (4 + ph * 6)), Math.round(tipY + Math.sin(a) * (4 + ph * 6)), ph < 0.45 ? W : GOLD[4]]);
      }
      if (rr <= 27) {
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2;
          if (i % 2 === 0) ringPts.push([Math.round(cx + Math.cos(a) * rr), Math.round(cyB + Math.sin(a) * rr), GOLD[4]]);
        }
      }
    }

    // Crisp quest twinkle sparks on the arrow tip & rim
    const tw1 = (f - 20 + 48) % 48;
    if (tw1 < 12) star(cx + ca * 19, cyB + sa * 19, [0, 1, 2, 3, 3, 2, 2, 1, 1, 0, 0, 0][tw1], GOLD_HI);
    const tw2 = (f + 4) % 48;
    if (tw2 < 10) star(cx - 16, cyB - 14, [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][tw2], C("#a8e6ff"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    post.length = 0;
    ringPts.length = 0;
    g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return compass_quest_marker_16bit;
},
function(){
const wooden_cable_gondola_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const isLE = (() => {
    const b = new ArrayBuffer(4);
    new Uint32Array(b)[0] = 0x11223344;
    return new Uint8Array(b)[0] === 0x44;
  })();
  const pal = {};
  function C(hex) {
    let v = pal[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    v = isLE ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;
    pal[hex] = v;
    return v;
  }

  const K = C("#251728");
  const K_RED = C("#4a111a");
  const W = C("#ffffff");
  const RED = ["#59121f", "#941d2c", "#cc3538", "#eb5d4e", "#ff917a"].map(C);
  const CRM = ["#a89a88", "#cfc3af", "#eae0ce", "#fffaf0"].map(C);
  const GOLD = ["#704012", "#bd7d24", "#edc047", "#fff2a8"].map(C);
  const STEEL = ["#2b3145", "#485370", "#7282a3", "#a4b5d1", "#dce6f5"].map(C);
  const GLASS = ["#1f4173", "#2e65ad", "#5199e0", "#8cd0ff", "#dff4ff"].map(C);
  const WOOD = ["#4a2618", "#784023", "#a86136", "#cf8752"].map(C);

  const base = new Uint32Array(S * S);
  const tmp1 = new Uint32Array(S * S);
  const post = [];
  let g = base;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) g[iy * S + ix] = c;
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.48 * ex - 0.8 * ey) / (w || 1);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.9) / 1.8 * ramp.length)))]);
      }
    }
  }
  function rrect(cx, cy, hw, hh, rad, fn) {
    for (let y = Math.floor(cy - hh); y <= Math.ceil(cy + hh); y++) {
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const dx = Math.max(0, Math.abs(x - cx) - (hw - rad));
        const dy = Math.max(0, Math.abs(y - cy) - (hh - rad));
        if (dx * dx + dy * dy <= rad * rad) {
          const c = fn(x, y, x - cx, y - cy);
          if (c) px(x, y, c);
        }
      }
    }
  }
  function part(buf, fn, line) {
    const prev = g;
    buf.fill(0);
    g = buf;
    fn();
    g = prev;
    for (let y = 3; y <= S - 4; y++) {
      const row = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = row + x;
        if (!buf[i] && line && prev[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (buf[i]) prev[i] = buf[i];
  }
  function flush() {
    u32.fill(0);
    for (let y = 2; y <= S - 3; y++) {
      const row = y * S;
      for (let x = 2; x <= S - 3; x++) {
        const i = row + x;
        if (base[i]) {
          u32[i] = base[i];
        } else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) {
          u32[i] = K;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const q = post[i];
      if (q[0] >= 2 && q[1] >= 2 && q[0] <= S - 3 && q[1] <= S - 3) u32[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * Math.PI * 2 / 48;
    // Gently ascending diagonal alpine steel cable (kept inside 78-84% union occ)
    const cableY = (x) => 22.0 - (x - 9) * 0.17;
    for (let x = 9; x <= 59; x++) {
      const y = cableY(x);
      // Animated braided steel highlight tick gliding along the cable
      const isStrand = ((Math.floor(x - f * 0.8) % 6) + 6) % 6 < 2;
      px(x, y - 1, isStrand ? STEEL[3] : STEEL[2]);
      px(x, y, STEEL[1]);
      px(x, y + 1, STEEL[0]);
    }
    for (const [ex, ey] of [[9, cableY(9)], [59, cableY(59)]]) {
      px(ex, ey - 1, STEEL[2]); px(ex, ey, STEEL[0]);
    }

    // Gondola carriage glides smoothly left-to-right along cable
    const pivX = 34 + Math.sin(t) * 6.0;
    const pivY = cableY(pivX);
    // Gentle pendulum sway lag opposing acceleration
    const swing = Math.cos(t) * 0.085;
    const ca = Math.cos(swing), sa = Math.sin(swing);
    const toCab = (u, v) => [pivX + u * ca - v * sa, pivY + u * sa + v * ca];

    // Pulley trolley clamp & twin spinning groove wheels on cable
    part(tmp1, () => {
      for (const wx of [-5.5, 5.5]) {
        const wy = cableY(pivX + wx) - 1.5;
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 <= 9.5) {
              const ang = Math.atan2(dy, dx) + t * 2;
              const spoke = d2 > 2 && d2 < 7 && Math.abs(Math.sin(ang * 2)) < 0.3;
              px(pivX + wx + dx, wy + dy, spoke ? STEEL[0] : (dx + dy < 0 ? STEEL[4] : STEEL[2]));
            }
          }
        }
        px(pivX + wx, wy, GOLD[2]);
      }
      // Horizontal carriage bar connecting wheels
      cap(pivX - 6.5, cableY(pivX - 6) - 2, pivX + 6.5, cableY(pivX + 6) - 2, 1.8, 1.8, STEEL);
      // Curved steel hanger arm dipping down to the cabin roof
      const [h1x, h1y] = toCab(0, 10.5);
      cap(pivX, pivY - 1, h1x, h1y, 2.0, 2.0, STEEL);
      cap(pivX - 3, pivY + 1, pivX + 3, pivY + 1, 1.6, 1.6, GOLD);
    }, K);

    // Cabin body drawn in local swinging coordinates
    const sheenPos = ((f % 48) / 48) * 38 - 19;
    part(tmp1, () => {
      // Roof rack wooden slats & iron rail
      const [r0x, r0y] = toCab(-12, 11);
      const [r1x, r1y] = toCab(12, 11);
      cap(r0x, r0y, r1x, r1y, 1.5, 1.5, WOOD);

      // Gondola boxy cabin hull (rounded corners!)
      for (let v = 12; v <= 41; v += 0.45) {
        for (let u = -16.5; u <= 16.5; u += 0.45) {
          const cu = Math.max(0, Math.abs(u) - 12.2);
          const cv = v < 16 ? 16 - v : v > 37 ? v - 37 : 0;
          if (cu * cu + cv * cv > 18) continue;
          const [wx, wy] = toCab(u, v);

          if (v < 15.2) {
            // Curved crimson roof cap
            const shade = u < -6 ? 4 : u < 4 ? 3 : u < 11 ? 2 : 1;
            px(wx, wy, v < 13.4 ? RED[Math.min(4, shade + 0)] : RED[Math.max(0, shade - 1)]);
          } else if (v >= 28.0 && v < 29.8) {
            // Warm golden waist pin-stripe band
            px(wx, wy, u < 0 ? GOLD[3] : u < 9 ? GOLD[2] : GOLD[1]);
          } else if (v >= 29.8) {
            // Vibrant crimson lower body panels with wood trim edge
            let idx = u < -7 ? 3 : u < 5 ? 2 : 1;
            if (v > 38.2) idx = Math.max(0, idx - 1);
            // Center vertical door panel recess & wooden bottom bumper
            if (Math.abs(u) < 0.75) { px(wx, wy, K_RED); continue; }
            if (Math.abs(u) > 13.2 && v < 36) idx = Math.max(0, idx - 1);
            if (v > 39.2) { px(wx, wy, u < 0 ? STEEL[3] : STEEL[1]); continue; }
            // Cute little horizontal accent molding on lower panel
            if (Math.abs(v - 34.5) < 0.65 && Math.abs(u) > 2.5 && Math.abs(u) < 12.5) {
              px(wx, wy, RED[u < 0 ? 4 : 3]);
              continue;
            }
            px(wx, wy, RED[idx]);
          } else {
            // Warm cream upper cabin glass frame
            const shade = u < -8 ? 3 : u < 6 ? 2 : 1;
            // Three large panoramic sky-blue alpine glass panes
            const inW1 = u > -13.2 && u < -5.2 && v > 17.6 && v < 26.2;
            const inW2 = u > -3.4 && u < 3.4 && v > 17.6 && v < 26.2;
            const inW3 = u > 5.2 && u < 13.2 && v > 17.6 && v < 26.2;
            if (inW1 || inW2 || inW3) {
              // Beveled inner glass gasket
              const isEdge = (inW1 && (u < -12.4 || v < 18.4)) || (inW2 && (u < -2.6 || v < 18.4)) || (inW3 && (u < 6.0 || v < 18.4));
              if (isEdge) { px(wx, wy, GLASS[0]); continue; }
              // Scrolling crisp diagonal sunlight reflection across panes
              const gl = Math.abs((u + v * 0.75 - 16) - sheenPos);
              if (gl < 1.8) { px(wx, wy, W); continue; }
              if (gl < 3.2) { px(wx, wy, GLASS[4]); continue; }
              const gIdx = v < 20.5 ? 3 : v < 23.2 ? 2 : 1;
              px(wx, wy, GLASS[gIdx]);
            } else {
              px(wx, wy, CRM[shade]);
            }
          }
        }
      }
      // Wooden ski-rack rail trim + tiny brass door handle
      const [hLx, hLy] = toCab(1.8, 30.8);
      px(hLx, hLy, GOLD[3]); px(hLx, hLy + 1, GOLD[2]);
      // Side corner mini alpine lamp!
      const [lx, ly] = toCab(-15.2, 29.0);
      px(lx, ly, GOLD[3]); px(lx - 1, ly, W);
      const [rx, ry] = toCab(15.2, 29.0);
      px(rx, ry, GOLD[2]);
      // Roof bracket steel plate fastening hanger arm
      const [b0x, b0y] = toCab(-5, 11.4);
      const [b1x, b1y] = toCab(5, 11.4);
      cap(b0x, b0y, b1x, b1y, 1.8, 1.8, STEEL);
    }, K);

    // Subtle crisp breeze motion streaks trailing behind the moving gondola
    const dir = Math.cos(t) >= 0 ? -1 : 1;
    const speed = Math.abs(Math.cos(t));
    if (speed > 0.25) {
      const len = Math.round(2 + speed * 3);
      const baseX = pivX + dir * 18;
      for (let k = 0; k < len; k++) {
        const bx = Math.round(baseX + dir * k);
        if ((k + f) % 2 === 0 && bx >= 9 && bx <= 59) {
          post.push([bx, Math.round(pivY + 23), W]);
          if (k < len - 1) post.push([bx, Math.round(pivY + 31), GLASS[4]]);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    post.length = 0;
    g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_cable_gondola_16bit;
},
function(){
const brick_bakery_oven_hut_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const isLE = (() => {
    const b = new ArrayBuffer(4);
    new Uint32Array(b)[0] = 0x11223344;
    return new Uint8Array(b)[0] === 0x44;
  })();
  const pal = {};
  function C(hex) {
    let v = pal[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    v = isLE ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;
    pal[hex] = v;
    return v;
  }

  const K = C("#251728");
  const K_BRK = C("#471a16");
  const W = C("#ffffff");
  const BRK = ["#521b18", "#852a22", "#b8432d", "#dc6a42", "#f29664"].map(C);
  const MORT = C("#5a3b3b");
  const STONE = ["#3b364a", "#5f5870", "#898099", "#b8b0c4", "#e3dce8"].map(C);
  const MOSS = ["#295428", "#488538", "#7db84e"].map(C);
  const FIRE = ["#6e1414", "#b82a1a", "#ed621c", "#ffa624", "#ffe666", "#fffbe0"].map(C);
  const WOOD = ["#4a2515", "#7a3f1f", "#ad6332", "#db9154"].map(C);
  const BREAD = ["#8c4514", "#c77424", "#f0ae4a", "#ffe69e"].map(C);
  const SM_HI = C("#ffffff");
  const SM_IN = C("#e0e4f5");
  const SM_E = C("#8b85a8");

  const base = new Uint32Array(S * S);
  const tmp1 = new Uint32Array(S * S);
  const mist = [];
  const post = [];
  let g = base;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) g[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.4) / 1.38 * ramp.length)))]);
      }
    }
  }
  function part(buf, fn, line) {
    const prev = g;
    buf.fill(0);
    g = buf;
    fn();
    g = prev;
    for (let y = 3; y <= S - 4; y++) {
      const row = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = row + x;
        if (!buf[i] && line && prev[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (buf[i]) prev[i] = buf[i];
  }
  function smokePuff(cx, cy, r, col) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (dx * dx + dy * dy <= r * r) {
          mist.push([Math.round(cx + dx), Math.round(cy + dy), dy < -r * 0.1 || dx < -r * 0.15 ? SM_HI : col]);
        }
      }
    }
  }
  function flush() {
    u32.fill(0);
    for (let y = 2; y <= S - 3; y++) {
      const row = y * S;
      for (let x = 2; x <= S - 3; x++) {
        const i = row + x;
        if (base[i]) {
          u32[i] = base[i];
        } else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) {
          u32[i] = K;
        }
      }
    }
    for (let i = 0; i < mist.length; i++) {
      const m = mist[i];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + dx, y = m[1] + dy;
        if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3 && !u32[y * S + x]) u32[y * S + x] = SM_E;
      }
    }
    for (let i = 0; i < mist.length; i++) {
      const m = mist[i];
      if (m[0] >= 2 && m[1] >= 2 && m[0] <= S - 3 && m[1] <= S - 3) u32[m[1] * S + m[0]] = m[2];
    }
    for (let i = 0; i < post.length; i++) {
      const q = post[i];
      if (q[0] >= 2 && q[1] >= 2 && q[0] <= S - 3 && q[1] <= S - 3) u32[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * Math.PI * 2 / 48;
    const flick = Math.sin(t * 6) * 0.5 + Math.cos(t * 10) * 0.5;
    const cx = 34;

    // Charming round white smoke puffs bobbing out of the chimney top
    for (let i = 0; i < 4; i++) {
      const ph = ((f + i * 12) % 48) / 48;
      const sx = 20 + Math.sin(ph * Math.PI * 2 + i * 1.1) * 3.0 + ph * 4.5;
      const sy = 20.5 - ph * 14.0;
      const sr = (2.6 + ph * 2.4) * (ph > 0.78 ? (1 - ph) / 0.22 * 1.15 : 1);
      if (sr >= 0.9 && sy >= 6) {
        smokePuff(sx, sy, sr, ph < 0.45 ? SM_HI : SM_IN);
      }
    }

    // Brick chimney rising from upper-left roof slope
    part(tmp1, () => {
      for (let y = 19; y <= 34; y++) {
        for (let x = 15; x <= 25; x++) {
          const row = Math.floor((y - 19) / 3);
          const ox = (row % 2) * 3;
          const isMortar = (y - 19) % 3 === 0 || (x + ox) % 6 === 0;
          if (isMortar) { px(x, y, MORT); continue; }
          const idx = x < 18 ? 3 : x < 22 ? 2 : 1;
          px(x, y, BRK[idx]);
        }
      }
      // Stone chimney crown rim
      for (let y = 18; y <= 20; y++) {
        for (let x = 13; x <= 27; x++) {
          px(x, y, y === 18 ? (x < 21 ? STONE[4] : STONE[3]) : STONE[x < 21 ? 2 : 1]);
        }
      }
    }, K);

    // Main cozy domed red-brick bakery oven hut
    part(tmp1, () => {
      for (let y = 21; y <= 53; y++) {
        for (let x = 11; x <= 57; x++) {
          let inside = false;
          if (y >= 36) {
            // Slightly tapered sturdy cottage lower walls
            const halfW = 20 + (y - 36) * 0.14;
            if (Math.abs(x - cx) <= halfW) inside = true;
          } else {
            // Classic Ghibli domed brick kiln roof!
            const u = (x - cx) / 21.8;
            const v = (y - 39.5) / 18.0;
            if (u * u + v * v <= 1.0) inside = true;
          }
          if (!inside) continue;

          // Staggered horizontal brick courses across the dome & wall
          const courseH = 4;
          const row = Math.floor((y - 21) / courseH);
          const off = (row % 2) * 4;
          const mortar = (y - 21) % courseH === 0 || (x + off) % 8 === 0;
          if (mortar) {
            px(x, y, MORT);
            continue;
          }
          // Brick tonal variation + directional sunlit warmth + firelight bounce
          const bId = ((row * 7 + Math.floor((x + off) / 8) * 13) % 5 + 5) % 5;
          const nx = (x - cx) / 22;
          const ny = (y - 38) / 20;
          let lum = -0.5 * nx - 0.55 * ny + (bId - 2) * 0.08 + 0.52;
          // Warm fire glow tinting the bricks near the oven mouth
          const dMouth = Math.hypot(x - cx, y - 47);
          if (dMouth < 16) lum += (1 - dMouth / 16) * (0.28 + flick * 0.08);
          px(x, y, BRK[Math.max(0, Math.min(4, Math.floor(lum * 4.5)))]);
        }
      }
      // Subtle warm cream flour/sun highlight patch on top-left brick dome
      for (let a = 3.55; a <= 4.35; a += 0.12) {
        const hx = cx + Math.cos(a) * 16.5;
        const hy = 39 + Math.sin(a) * 14.5;
        px(hx, hy, BRK[4]);
      }
    }, K_BRK);

    // Cobblestone foundation base plinth + tiny green moss tufts
    part(tmp1, () => {
      for (let y = 52; y <= 59; y++) {
        for (let x = 9; x <= 59; x++) {
          if (y === 59 && (x < 11 || x > 57)) continue;
          const isGap = (y === 55 && x % 9 === 0) || (y > 55 && (x + 4) % 9 === 0);
          if (isGap) { px(x, y, STONE[0]); continue; }
          const l = -0.35 * ((x - cx) / 25) + (y === 52 ? 0.45 : y === 58 ? -0.35 : 0.1);
          px(x, y, STONE[Math.max(0, Math.min(4, Math.floor((l + 0.45) * 4.2)))]);
        }
      }
      // Cute green moss tufts hugging the stone base corners
      ell(13, 53.5, 3.2, 1.8, MOSS);
      ell(55, 54.0, 2.8, 1.6, MOSS);
      ell(19, 57.5, 2.0, 1.2, MOSS);
    }, K);

    // Semicircular keystone stone arch mouth + warm roaring bakery fire inside!
    part(tmp1, () => {
      const mY = 53;
      for (let y = 33; y <= mY; y++) {
        for (let x = cx - 14; x <= cx + 14; x++) {
          const dx = x - cx, dy = y - 45;
          const rArch = y < 45 ? Math.hypot(dx, dy) : Math.abs(dx);
          if (rArch <= 13.0 && rArch >= 9.0) {
            // Individual radial stone voussoir joints
            const ang = y < 45 ? Math.atan2(dy, dx) : (dx < 0 ? 3 : 0);
            const joint = y < 45 ? Math.abs(Math.sin(ang * 4.5)) < 0.12 : (y === 47 || y === 50);
            if (joint) { px(x, y, STONE[0]); continue; }
            const dFire = Math.max(0, 1 - (rArch - 9.0) / 4.0);
            const shade = y < 38 ? 4 : dFire > 0.55 ? 3 : dx > 0 ? 1 : 2;
            px(x, y, STONE[shade]);
          } else if (rArch < 9.0) {
            // Deep kiln hearth glowing intensely warm orange-gold inside
            const fNorm = 1 - Math.hypot(dx * 0.9, (y - 49.5) * 0.85) / 11;
            let lum = fNorm + flick * 0.1;
            // Leaping dancing flame tongues!
            const flameH = 44 - Math.sin(t * 6 + dx * 0.7) * 2.4 - Math.abs(dx) * 0.55;
            if (y > flameH && Math.abs(dx) < 6.8) lum += 0.45;
            if (y > flameH + 2.5 && Math.abs(dx) < 4.2) lum += 0.35;
            px(x, y, FIRE[Math.max(0, Math.min(5, Math.floor(lum * 5.2)))]);
          }
        }
      }
      // Small wooden firewood logs glowing inside base of oven mouth
      for (let x = cx - 5; x <= cx + 5; x++) {
        px(x, 51, x % 3 === 0 ? FIRE[4] : WOOD[0]);
        px(x, 52, WOOD[1]);
      }
    }, K);

    // Cute side wooden shelf holding a crusty golden bread loaf!
    part(tmp1, () => {
      // Shelf plank
      for (let x = 48; x <= 56; x++) {
        px(x, 45, WOOD[3]);
        px(x, 46, WOOD[1]);
      }
      // Small golden scored baguette / cob loaf
      ell(52, 43, 3.8, 2.2, BREAD);
      px(50, 42, BREAD[3]); px(53, 42, BREAD[3]);
      px(51, 43, BREAD[0]); px(54, 43, BREAD[0]);
    }, K);

    // Warm floating ember sparks drifting slightly out of the oven arch
    const e1 = f % 24;
    if (e1 < 18) post.push([Math.round(cx - 2 + Math.sin(e1 * 0.5) * 3), Math.round(47 - e1 * 0.55), e1 < 9 ? FIRE[5] : FIRE[3]]);
    const e2 = (f + 12) % 24;
    if (e2 < 18) post.push([Math.round(cx + 3 - Math.cos(e2 * 0.5) * 2.5), Math.round(48 - e2 * 0.5), e2 < 9 ? FIRE[4] : FIRE[2]]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    mist.length = 0;
    post.length = 0;
    g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return brick_bakery_oven_hut_16bit;
},
function(){
const emerald_buckler_shield_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const isLE = (() => {
    const b = new ArrayBuffer(4);
    new Uint32Array(b)[0] = 0x11223344;
    return new Uint8Array(b)[0] === 0x44;
  })();
  const pal = {};
  function C(hex) {
    let v = pal[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    v = isLE ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;
    pal[hex] = v;
    return v;
  }

  const K = C("#251728");
  const K_STEEL = C("#2a2f47");
  const W = C("#ffffff");
  const STEEL = ["#32384f", "#535f7d", "#7e90b0", "#b2c2db", "#e2ecfa", "#ffffff"].map(C);
  const GOLD = ["#663612", "#a8661d", "#e3a634", "#ffde6e", "#fff7bd"].map(C);
  const GEM = ["#0b3827", "#146642", "#229e63", "#4cd488", "#92f2b8", "#dcffea"].map(C);
  const WARD_HI = C("#c2ffdb");
  const WARD_E = C("#32a86e");

  const base = new Uint32Array(S * S);
  const tmp1 = new Uint32Array(S * S);
  const post = [];
  const wardPts = [];
  let g = base;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) g[iy * S + ix] = c;
  }
  function part(buf, fn, line) {
    const prev = g;
    buf.fill(0);
    g = buf;
    fn();
    g = prev;
    for (let y = 3; y <= S - 4; y++) {
      const row = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = row + x;
        if (!buf[i] && line && prev[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (buf[i]) prev[i] = buf[i];
  }
  function star(x, y, r, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (r < 0) return;
    post.push([ix, iy, W]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? (c || WARD_HI) : W;
      post.push([ix - k, iy, col], [ix + k, iy, col], [ix, iy - k, col], [ix, iy + k, col]);
    }
  }
  function flush() {
    u32.fill(0);
    for (let y = 2; y <= S - 3; y++) {
      const row = y * S;
      for (let x = 2; x <= S - 3; x++) {
        const i = row + x;
        if (base[i]) {
          u32[i] = base[i];
        } else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) {
          u32[i] = K;
        }
      }
    }
    for (let i = 0; i < wardPts.length; i++) {
      const p = wardPts[i];
      if (p[0] >= 2 && p[1] >= 2 && p[0] <= S - 3 && p[1] <= S - 3 && !u32[p[1] * S + p[0]]) u32[p[1] * S + p[0]] = p[2];
    }
    for (let i = 0; i < post.length; i++) {
      const q = post[i];
      if (q[0] >= 2 && q[1] >= 2 && q[0] <= S - 3 && q[1] <= S - 3) u32[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * Math.PI * 2 / 48;
    // Dynamic heroic diagonal guard brace + gentle float
    const cx = 33 + Math.sin(t) * 1.1;
    const cy = 34 + Math.cos(t) * 1.5;
    const tilt = -0.26 + Math.sin(t) * 0.05;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    // Perspective squash makes the round buckler read heroically in 3/4 view!
    const rx = 20.0, ry = 23.2;
    const sweep = ((f % 48) / 48) * 66 - 33;
    const wardPulse = 0.5 + 0.5 * Math.sin(t * 2);

    // 3D beveled metallic rim depth on the lower-right side
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry + 4); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx + 5); x++) {
        const dx = x - (cx + 3.2), dy = y - (cy + 2.4);
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1.0) {
          const l = -0.3 * u - 0.6 * v;
          px(x, y, STEEL[l > 0.2 ? 2 : l > -0.2 ? 1 : 0]);
        }
      }
    }

    // Main front brushed-steel domed buckler face
    part(tmp1, () => {
      for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          const dx = x - cx, dy = y - cy;
          const u = (dx * ca + dy * sa) / rx;
          const v = (-dx * sa + dy * ca) / ry;
          const r2 = u * u + v * v;
          if (r2 > 1.0) continue;
          const r = Math.sqrt(r2);
          const sweepDist = Math.abs((dx + dy * 0.8) - sweep);
          const sheenBoost = sweepDist < 4.5 ? (1 - sweepDist / 4.5) * 0.55 : 0;

          if (r >= 0.78) {
            // Chunky raised silver steel border rim
            const ridge = 1 - Math.abs((r - 0.89) / 0.11);
            const l = -0.45 * u - 0.55 * v + 0.4 * ridge + sheenBoost;
            if (sweepDist < 2.2) {
              px(x, y, WARD_HI);
            } else {
              px(x, y, STEEL[Math.max(1, Math.min(5, Math.floor((l + 0.42) / 1.32 * 6)))]);
            }
          } else if (r >= 0.72) {
            // Thin recessed engraving groove separating rim & inner plate
            px(x, y, K_STEEL);
          } else {
            // Slightly domed inner steel plate with radial cross-bar ribs & emerald ward bounce
            const nz = Math.sqrt(Math.max(0, 1 - r2 * 0.85));
            let l = -0.4 * u - 0.5 * v + 0.65 * nz + sheenBoost * 0.8;
            // Raised embossed diagonal/cardinal cross ribs
            const ang = Math.atan2(v, u);
            const onRib = Math.abs(Math.sin(ang * 2)) < 0.12 && r > 0.34;
            if (onRib) l += 0.25;
            // Faint emerald light cast onto steel around the central jewel!
            if (r < 0.46) {
              const gMix = (1 - r / 0.46) * (0.45 + wardPulse * 0.3);
              if (gMix > 0.42 && !onRib) { px(x, y, GEM[3]); continue; }
            }
            if (sweepDist < 2.6) px(x, y, WARD_HI);
            else px(x, y, STEEL[Math.max(0, Math.min(5, Math.floor((l + 0.38) / 1.35 * 6)))]);
          }
        }
      }

      // 8 crisp silver/gold perimeter shield rivets around the rim
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.1;
        const ru = Math.cos(a) * rx * 0.885;
        const rv = Math.sin(a) * ry * 0.885;
        const rxW = cx + ru * ca - rv * sa;
        const ryW = cy + ru * sa + rv * ca;
        px(rxW, ryW, GOLD[3]);
        px(rxW + 1, ryW, GOLD[1]);
        px(rxW, ryW + 1, GOLD[0]);
      }
    }, K);

    // Ornate raised gold-bezel center mount holding a brilliant emerald gem!
    part(tmp1, () => {
      for (let y = Math.floor(cy - 10); y <= Math.ceil(cy + 10); y++) {
        for (let x = Math.floor(cx - 10); x <= Math.ceil(cx + 10); x++) {
          const dx = x - cx, dy = y - cy;
          const u = (dx * ca + dy * sa);
          const v = (-dx * sa + dy * ca);
          // Octagonal faceted bezel shape
          const oct = Math.max(Math.abs(u) * 1.05, Math.abs(v) * 0.96, (Math.abs(u) + Math.abs(v)) * 0.72);
          if (oct <= 8.6 && oct >= 6.4) {
            const l = -0.45 * (u / 8.5) - 0.55 * (v / 8.5);
            px(x, y, GOLD[Math.max(0, Math.min(4, Math.floor((l + 0.6) / 1.2 * 5)))]);
          } else if (oct < 6.4) {
            // Crisp jewel table facets!
            let idx = 2;
            if (oct < 2.8) idx = 4 + (u + v < 0 ? 1 : 0);
            else if (u < -0.5 && v < -0.5) idx = 5;
            else if (u < 0.5 && v < 1.5) idx = 3;
            else if (u > 1.5 && v > 1.5) idx = 1;
            else idx = 2;
            // Bright shimmering flash wave right across the emerald
            const sd = Math.abs((dx + dy * 0.8) - sweep);
            if (sd < 3.0) idx = Math.min(5, idx + 2);
            px(x, y, GEM[idx]);
          }
        }
      }
      // Sharp white sparkle pin on the gem's top-left crown facet
      px(cx - 2, cy - 2, W);
      px(cx - 1, cy - 2, GEM[5]);
    }, K);

    // Sleek smooth pale-green magical defense aura crescents sweeping cleanly around the rim
    for (let s = 0; s < 2; s++) {
      const ph = ((f + s * 24) % 48) / 48;
      const baseA = s === 0 ? Math.PI * 0.78 + ph * 0.16 : -Math.PI * 0.22 + ph * 0.16;
      const rad = 23.0 + Math.sin(ph * Math.PI) * 3.0;
      for (let k = -24; k <= 24; k++) {
        const u = k / 24;
        const a = baseA + u * 0.62;
        const ax = Math.round(cx + Math.cos(a) * rad);
        const ay = Math.round(cy + Math.sin(a) * (rad * 1.04));
        const col = Math.abs(u) < 0.35 ? W : Math.abs(u) < 0.72 ? WARD_HI : WARD_E;
        wardPts.push([ax, ay, col]);
        if (Math.abs(u) < 0.52) {
          const bx = Math.round(cx + Math.cos(a) * (rad + 1));
          const by = Math.round(cy + Math.sin(a) * ((rad + 1) * 1.04));
          wardPts.push([bx, by, Math.abs(u) < 0.25 ? WARD_HI : WARD_E]);
        }
      }
    }

    // Crisp emerald/white star sparkles popping near the shield crest
    const tw1 = f % 48;
    if (tw1 < 12) star(cx - 13, cy - 15, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0, 0, 0][tw1], WARD_HI);
    const tw2 = (f + 22) % 48;
    if (tw2 < 12) star(cx + 15, cy + 12, [0, 1, 2, 2, 3, 2, 1, 1, 0, 0, 0, 0][tw2], WARD_HI);
    const tw3 = (f + 10) % 48;
    if (tw3 < 10) star(cx, cy - 1, [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][tw3], W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    post.length = 0;
    wardPts.length = 0;
    g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return emerald_buckler_shield_16bit;
},
function(){
const dewdrop_fern_fiddlehead_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const isLE = (() => {
    const b = new ArrayBuffer(4);
    new Uint32Array(b)[0] = 0x11223344;
    return new Uint8Array(b)[0] === 0x44;
  })();
  const pal = {};
  function C(hex) {
    let v = pal[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    v = isLE ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;
    pal[hex] = v;
    return v;
  }

  const K = C("#251728");
  const K_GRN = C("#16381f");
  const W = C("#ffffff");
  const FERN = ["#1b4724", "#2e7330", "#51a83c", "#86d44c", "#bdf26a", "#e8ffa8"].map(C);
  const FUZZ = ["#5c3718", "#945f2c", "#cc964e"].map(C);
  const SOIL = ["#3b231b", "#5c3829", "#85553b"].map(C);
  const MOSS = ["#245227", "#3f8034", "#6db546", "#9fe067"].map(C);
  const DROP = ["#2b6ea8", "#4da3e0", "#91d6ff", "#d4f2ff", "#ffffff"].map(C);
  const GOLD = C("#fff399");

  const base = new Uint32Array(S * S);
  const tmp1 = new Uint32Array(S * S);
  const post = [];
  let g = base;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) g[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.42) / 1.4 * ramp.length)))]);
      }
    }
  }
  function part(buf, fn, line) {
    const prev = g;
    buf.fill(0);
    g = buf;
    fn();
    g = prev;
    for (let y = 3; y <= S - 4; y++) {
      const row = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = row + x;
        if (!buf[i] && line && prev[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (buf[i]) prev[i] = buf[i];
  }
  function star(x, y, r, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (r < 0) return;
    post.push([ix, iy, W]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? (c || GOLD) : W;
      post.push([ix - k, iy, col], [ix + k, iy, col], [ix, iy - k, col], [ix, iy + k, col]);
    }
  }
  function flush() {
    u32.fill(0);
    for (let y = 2; y <= S - 3; y++) {
      const row = y * S;
      for (let x = 2; x <= S - 3; x++) {
        const i = row + x;
        if (base[i]) {
          u32[i] = base[i];
        } else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) {
          u32[i] = K;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const q = post[i];
      if (q[0] >= 2 && q[1] >= 2 && q[0] <= S - 3 && q[1] <= S - 3) u32[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * Math.PI * 2 / 48;
    // Gentle spring breathing: stem stretches upward and coils open/closed slightly!
    const stretch = Math.sin(t) * 2.2;
    const sway = Math.cos(t) * 2.0;

    // Small warm mossy soil mound anchoring the sprout
    part(tmp1, () => {
      for (let y = 52; y <= 60; y++) {
        for (let x = 18; x <= 48; x++) {
          const u = (x - 33) / 14.5;
          const v = (y - 59) / 7.2;
          if (u * u + v * v > 1.0) continue;
          const isMossTop = y < 54.5 + Math.sin(x * 0.7) * 1.1;
          if (isMossTop) {
            const idx = x < 28 ? 3 : x < 37 ? 2 : 1;
            px(x, y, MOSS[idx]);
          } else {
            const idx = y > 58 ? 0 : (x + y) % 5 === 0 ? 2 : 1;
            px(x, y, SOIL[idx]);
          }
        }
      }
      // Small adorable sprouting base fern side-leaflets hugging the stem
      for (let side of [-1, 1]) {
        for (let k = 0; k <= 10; k++) {
          const u = k / 10;
          const lx = 31 + side * (2 + u * 11.5);
          const ly = 53 - Math.sin(u * Math.PI) * 5.8 - u * 1.8 + stretch * 0.15;
          const rw = 2.6 * Math.sin(u * Math.PI * 0.85 + 0.25);
          for (let dy = -Math.ceil(rw); dy <= Math.ceil(rw); dy++) {
            for (let dx = -Math.ceil(rw); dx <= Math.ceil(rw); dx++) {
              if (dx * dx + dy * dy <= rw * rw) {
                px(lx + dx, ly + dy, FERN[dy < 0 ? 4 : dy < 1 ? 3 : 1]);
              }
            }
          }
        }
      }
    }, K_GRN);

    // Tall lush curved fiddlehead stem rising into a classic spiral coil!
    const headX = 33 + sway * 1.1;
    const headY = 24.5 - stretch;

    // 1) Rising curved stem from mound up to spiral entry point
    part(tmp1, () => {
      for (let i = 0; i <= 40; i++) {
        const s = i / 40;
        const sx = 30.5 - Math.sin(s * Math.PI) * 9.5 + s * (headX - 30.5 - 12.8);
        const sy = 53 - s * (53 - headY);
        const rad = 4.0 * (1 - s * 0.12);
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > rad * rad) continue;
            const z = Math.sqrt(Math.max(0, 1 - d2 / (rad * rad)));
            const l = -0.52 * (dx / rad) - 0.5 * (dy / rad) + 0.65 * z;
            let idx = Math.floor((l + 0.42) / 1.4 * FERN.length);
            if (s < 0.28 && (i + dx) % 5 === 0 && dy > -1) {
              px(sx + dx, sy + dy, FUZZ[dx < 0 ? 2 : 1]);
              continue;
            }
            px(sx + dx, sy + dy, FERN[Math.max(0, Math.min(5, idx))]);
          }
        }
      }
    }, K_GRN);

    // 2) Iconic crisp spiral fiddlehead coil (layered back-to-center with crisp dark groove!)
    const uncoil = stretch * 0.08;
    const maxA = Math.PI * 3.85 - uncoil * 1.4;
    for (let i = 0; i <= 105; i++) {
      const s = i / 105;
      const a = Math.PI - s * maxA;
      const radSp = 15.2 * Math.pow(1 - s * 0.85, 1.08);
      const px0 = headX + Math.cos(a) * radSp;
      const py0 = headY + Math.sin(a) * radSp * 0.94;
      const rTube = 3.9 * (1 - s * 0.56) + Math.sin(s * Math.PI * 16) * 0.28;
      for (let dy = -Math.ceil(rTube); dy <= Math.ceil(rTube); dy++) {
        for (let dx = -Math.ceil(rTube); dx <= Math.ceil(rTube); dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > rTube * rTube) continue;
          const z = Math.sqrt(Math.max(0, 1 - d2 / (rTube * rTube)));
          const l = -0.48 * (dx / rTube) - 0.58 * (dy / rTube) + 0.65 * z;
          let idx = Math.floor((l + 0.4) / 1.38 * FERN.length) + (s > 0.68 ? 1 : 0);
          // Crisp dark green spiral edge groove clearly separating each coil ring
          if (d2 > (rTube - 1.05) * (rTube - 1.05) && s > 0.16 && (dx * Math.cos(a) + dy * Math.sin(a)) > 0) idx = 0;
          if (s > 0.12 && s < 0.72 && i % 13 === 0 && Math.hypot(dx, dy) < rTube * 0.65) {
            px(px0 + dx, py0 + dy, FUZZ[2]);
            continue;
          }
          px(px0 + dx, py0 + dy, FERN[Math.max(0, Math.min(5, idx))]);
        }
      }
    }

    // Track bottom outer edge of coil arch for hanging crystal morning dewdrop
    const dewAnchorX = headX + 15.2;
    const dewAnchorY = headY + 4.8;
    const dewWob = Math.sin(t * 2) * 0.9;
    const dewStretch = 1 + Math.max(0, Math.sin(t)) * 0.14;

    // Tiny glossy crystal morning dewdrop hanging delicately from the fiddlehead!
    part(tmp1, () => {
      for (let dy = -2; dy <= 7; dy++) {
        const s = (dy + 2) / 9;
        const wMax = s < 0.35 ? 1.0 + s * 6.5 : 3.7 * Math.sin(((s - 0.15) / 0.85) * Math.PI);
        if (wMax <= 0.3) continue;
        for (let dx = -Math.ceil(wMax); dx <= Math.ceil(wMax); dx++) {
          const rx = dx / wMax;
          if (Math.abs(rx) > 1) continue;
          const l = -0.45 * rx - 0.35 * (s - 0.5);
          const idx = s > 0.72 && dx > -1 && dx < 2 ? 4 : Math.max(0, Math.min(3, Math.floor((l + 0.55) * 3.8)));
          px(dewAnchorX + dx + dewWob * s, dewAnchorY + dy * dewStretch, DROP[idx]);
        }
      }
      // Crisp bright specular reflection dot on dewdrop!
      px(dewAnchorX - 1 + dewWob * 0.4, dewAnchorY + 2.2, W);
    }, DROP[0]);

    // Sparkle glint popping cleanly off the morning dewdrop + floating spring pollen mote
    const tw1 = (f + 6) % 48;
    if (tw1 < 12) star(dewAnchorX + 1, dewAnchorY + 3, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0, 0, 0][tw1], C("#b8f0ff"));
    const tw2 = (f + 28) % 48;
    if (tw2 < 10) star(headX - 8, headY - 12, [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][tw2], GOLD);
    // Gentle spring pollen motes drifting smoothly upward
    for (let k = 0; k < 2; k++) {
      const ph = ((f + k * 24) % 48) / 48;
      const mx = Math.round((k ? 18 : 49) + Math.sin(ph * Math.PI * 2 + k) * 3.2);
      const my = Math.round(48 - ph * 34);
      if (my >= 6) post.push([mx, my, k ? GOLD : FERN[5]]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    post.length = 0;
    g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return dewdrop_fern_fiddlehead_16bit;
},
function(){
const star_gazer_astronomer_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const isLE = (() => {
    const b = new ArrayBuffer(4);
    new Uint32Array(b)[0] = 0x11223344;
    return new Uint8Array(b)[0] === 0x44;
  })();
  const pal = {};
  function C(hex) {
    let v = pal[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    v = isLE ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;
    pal[hex] = v;
    return v;
  }

  const K = C("#251728");
  const K_SKIN = C("#5c2e28");
  const K_BRASS = C("#4a2510");
  const W = C("#ffffff");
  const NAVY = ["#141936", "#202b5c", "#344487", "#5064b0", "#768cd4"].map(C);
  const GOLD = ["#703c10", "#b8741e", "#f0b93c", "#ffe77a", "#fffad4"].map(C);
  const SKIN = ["#b36b54", "#de9978", "#f7c2a1", "#ffe2cc"].map(C);
  const HAIR = ["#381c18", "#5c2e21", "#8a4a30", "#bd724a"].map(C);
  const BOOT = ["#26141a", "#4a2824", "#734232"].map(C);
  const SCARF = ["#b09d8d", "#dfd2c3", "#fffaf0"].map(C);
  const LENS = ["#3368a8", "#7ec4f7", "#d9f4ff"].map(C);
  const BLUSH = C("#f28b88");

  const base = new Uint32Array(S * S);
  const tmp1 = new Uint32Array(S * S);
  const post = [];
  let g = base;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) g[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.42) / 1.4 * ramp.length)))]);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.5 * ex - 0.8 * ey) / (w || 1);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.9) / 1.8 * ramp.length)))]);
      }
    }
  }
  function part(buf, fn, line) {
    const prev = g;
    buf.fill(0);
    g = buf;
    fn();
    g = prev;
    for (let y = 3; y <= S - 4; y++) {
      const row = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = row + x;
        if (!buf[i] && line && prev[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (buf[i]) prev[i] = buf[i];
  }
  function star(x, y, r, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (r < 0) return;
    post.push([ix, iy, W]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? (c || GOLD[3]) : W;
      post.push([ix - k, iy, col], [ix + k, iy, col], [ix, iy - k, col], [ix, iy + k, col]);
    }
  }
  function flush() {
    u32.fill(0);
    for (let y = 2; y <= S - 3; y++) {
      const row = y * S;
      for (let x = 2; x <= S - 3; x++) {
        const i = row + x;
        if (base[i]) {
          u32[i] = base[i];
        } else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) {
          u32[i] = K;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const q = post[i];
      if (q[0] >= 2 && q[1] >= 2 && q[0] <= S - 3 && q[1] <= S - 3) u32[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * Math.PI * 2 / 48;
    const bobY = Math.round(Math.sin(t * 2) * 1.1);
    const scanAng = -0.52 + Math.sin(t) * 0.1;
    const cx = 27, by = 59;

    // 1) Sturdy cute rounded leather boots
    part(tmp1, () => {
      ell(cx - 5.5, by - 2.2, 4.4, 3.0, BOOT);
      ell(cx + 5.5, by - 2.2, 4.6, 3.0, BOOT);
      px(cx - 7, by - 3, BOOT[2]);
      px(cx + 4, by - 3, BOOT[2]);
    }, K);

    // 2) Flowing navy star-patterned scholar cloak!
    part(tmp1, () => {
      for (let y = 39 + bobY; y <= 55; y++) {
        const s = (y - (39 + bobY)) / (55 - (39 + bobY));
        const halfW = 8.2 + s * 6.8;
        const flareX = Math.sin(t * 2) * 0.6 * s;
        for (let x = Math.floor(cx - halfW + flareX); x <= Math.ceil(cx + halfW + flareX); x++) {
          const nx = (x - (cx + flareX)) / halfW;
          let idx = nx < -0.45 ? 3 : nx < 0.15 ? 2 : nx < 0.6 ? 1 : 0;
          // Fold vertical shadows in cloak
          if (Math.abs(nx + 0.25) < 0.1 || Math.abs(nx - 0.35) < 0.1) idx = Math.max(0, idx - 1);
          // Gold embroidered hem trim along bottom!
          if (y >= 53) {
            px(x, y, GOLD[nx < 0 ? 3 : 2]);
            continue;
          }
          // Tiny gold starry patterns across the cloak fabric!
          px(x, y, NAVY[idx]);
        }
      }
      // Sparkling tiny stars stitched into the indigo cloak
      const cloakStars = [[cx - 7, 46 + bobY, 0], [cx + 4, 45 + bobY, 16], [cx - 2, 50 + bobY, 32], [cx + 9, 50 + bobY, 8]];
      for (const [sx, sy, ph] of cloakStars) {
        const bright = ((f + ph) % 48) < 16;
        px(sx, sy, bright ? GOLD[4] : GOLD[2]);
      }
      // Cozy cream scarf collar hugging the neck
      ell(cx, 40.5 + bobY, 8.6, 3.0, SCARF);
      // Golden star clasp at chest
      px(cx + 2, 41 + bobY, GOLD[3]); px(cx + 3, 41 + bobY, GOLD[4]);
    }, K);

    // 3) Adorable big chibi head facing 3/4 right + fluffy chestnut hair
    const hy = 31 + bobY;
    part(tmp1, () => {
      // Back fluffy hair tuft
      ell(cx - 2.5, hy, 10.6, 9.6, HAIR);
      // Warm peach face
      ell(cx + 2.0, hy + 1.0, 8.6, 7.6, SKIN);
      // Bangs framing forehead
      ell(cx - 3.5, hy - 3.2, 6.2, 4.4, HAIR);
      ell(cx + 3.5, hy - 4.4, 5.2, 3.0, HAIR);
      // Cute side cheek blush & tiny eager smile
      px(cx + 0, hy + 3.8, BLUSH); px(cx + 1, hy + 3.8, BLUSH);
      px(cx + 4, hy + 5.0, K_SKIN); px(cx + 5, hy + 4.6, K_SKIN);
      // Expressive clear dark eye peeking warmly through the round spectacles
      px(cx + 4, hy + 0.4, K); px(cx + 4, hy + 1.4, K); px(cx + 3, hy + 0.4, K); px(cx + 3, hy + 1.4, K);
      px(cx + 3, hy + 0.4, W);
    }, K_SKIN);

    // 4) Iconic oversized round gold-rimmed astronomer spectacles!
    part(tmp1, () => {
      const gx = cx + 4.0, gy = hy + 0.8;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d >= 2.2 && d <= 3.3) px(gx + dx, gy + dy, dx + dy < 0 ? GOLD[3] : GOLD[1]);
        }
      }
      // Spectacle bridge toward ear
      px(gx - 4, gy, GOLD[2]); px(gx - 5, gy, GOLD[1]);
      // Subtle lens gleam
      if ((f % 48) < 18) px(gx - 1, gy - 1, W);
    }, K_BRASS);

    // 5) Jaunty navy scholar pointed star-gazer hat with gold crescent band!
    part(tmp1, () => {
      // Wide brim angled cutely
      for (let x = cx - 14; x <= cx + 13; x++) {
        const dy = Math.round((x - cx) * 0.08 + Math.sin((x - cx) * 0.16) * 1.1);
        for (let t0 = -1; t0 <= 1; t0++) {
          px(x, hy - 5.5 + dy + t0, t0 < 0 ? NAVY[3] : t0 === 0 ? NAVY[2] : NAVY[0]);
        }
      }
      // Tilted cozy pointed hat crown curving softly backward-left
      for (let k = 0; k <= 12; k++) {
        const s = k / 12;
        const hx = cx - 0.5 - s * 10.5 + Math.sin(s * Math.PI) * 1.5;
        const hcy = hy - 7.5 - s * 8.0;
        const rad = 8.4 * (1 - s * 0.84);
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
            if (dx * dx + dy * dy <= rad * rad) {
              const idx = dx < -rad * 0.25 ? 4 : dx < rad * 0.25 ? 2 : 1;
              px(hx + dx, hcy + dy, NAVY[idx]);
            }
          }
        }
      }
      // Gold trim hatband & crescent moon emblem
      for (let x = cx - 7; x <= cx + 7; x++) {
        px(x, hy - 7.0, GOLD[x < cx ? 3 : 2]);
      }
      px(cx + 2, hy - 9.5, GOLD[4]); px(cx + 3, hy - 8.5, GOLD[3]); px(cx + 2, hy - 7.5, GOLD[3]);
    }, K);

    // 6) Sleek tapered brass spyglass telescope held up-right toward the stars!
    const tx0 = cx + 8, ty0 = hy + 3;
    const ca = Math.cos(scanAng), sa = Math.sin(scanAng);
    const tx1 = tx0 + ca * 22.5, ty1 = ty0 + sa * 22.5;
    part(tmp1, () => {
      // Telescoping 3-tier brass cylinder tubes
      cap(tx0, ty0, tx0 + ca * 7, ty0 + sa * 7, 1.8, 2.2, GOLD);
      cap(tx0 + ca * 7, ty0 + sa * 7, tx0 + ca * 15, ty0 + sa * 15, 2.5, 3.0, GOLD);
      cap(tx0 + ca * 15, ty0 + sa * 15, tx1, ty1, 3.4, 4.0, GOLD);
      // Sky-blue coated glass objective lens at tip!
      ell(tx1, ty1, 2.4, 3.2, LENS);
      px(tx1 - 1, ty1 - 1, W);
    }, K_BRASS);

    // Cozy scholar gloved hand gripping the brass spyglass mid-tube
    part(tmp1, () => {
      ell(tx0 + ca * 8, ty0 + sa * 8 + 1.8, 3.1, 2.7, SKIN);
      // Navy sleeve cuff connecting cloak shoulder to hand
      cap(cx + 5, 43 + bobY, tx0 + ca * 6, ty0 + sa * 6 + 3, 3.2, 2.8, NAVY);
    }, K);

    // 7) Radiant floating golden star overhead twinkling gently in the night sky!
    const starX = 43 + Math.sin(t) * 1.4;
    const starY = 12.5 + Math.cos(t * 2) * 1.6;
    const starPulse = 4.6 + Math.sin(t * 2) * 0.9;
    part(tmp1, () => {
      for (let dy = -Math.ceil(starPulse + 1); dy <= Math.ceil(starPulse + 1); dy++) {
        for (let dx = -Math.ceil(starPulse + 1); dx <= Math.ceil(starPulse + 1); dx++) {
          const d4 = Math.abs(dx) * Math.abs(dy);
          const dist = Math.abs(dx) + Math.abs(dy);
          if (dist <= starPulse && (Math.abs(dx) <= 1.6 || Math.abs(dy) <= 1.6 || dist <= 2.9)) {
            px(starX + dx, starY + dy, dist < 1.8 ? W : (dx + dy < 0 ? GOLD[4] : GOLD[2]));
          } else if (d4 < 1 && dist <= starPulse + 1.4) {
            px(starX + dx, starY + dy, GOLD[3]);
          }
        }
      }
    }, K_BRASS);

    // Subtle twinkling celestial starlight motes around the overhead star & lens
    const tw1 = f % 48;
    if (tw1 < 12) star(tx1 + 3, ty1 - 3, [0, 1, 2, 2, 1, 1, 0, 0, 0, 0, 0, 0][tw1], C("#b8f0ff"));
    const tw2 = (f + 22) % 48;
    if (tw2 < 10) star(starX - 9, starY + 4, [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][tw2], GOLD[4]);
    const tw3 = (f + 36) % 48;
    if (tw3 < 10) star(starX + 9, starY + 3, [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][tw3], GOLD[3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    post.length = 0;
    g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return star_gazer_astronomer_16bit;
},
function(){
const upload_cloud_arrow_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const isLE = (() => {
    const b = new ArrayBuffer(4);
    new Uint32Array(b)[0] = 0x11223344;
    return new Uint8Array(b)[0] === 0x44;
  })();
  const pal = {};
  function C(hex) {
    let v = pal[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    v = isLE ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;
    pal[hex] = v;
    return v;
  }

  const K = C("#1d2647");
  const K_ARR = C("#274073");
  const W = C("#ffffff");
  const CLOUD = ["#20498a", "#2f6ec4", "#4d9ae8", "#85c8ff", "#c7ebff", "#f2fbff"].map(C);
  const ARR = ["#bfd7f5", "#e2f0ff", "#ffffff"].map(C);
  const HALO_HI = C("#fff3a3");
  const HALO_C = C("#ffd452");
  const HALO_E = C("#9e6014");

  const base = new Uint32Array(S * S);
  const tmp1 = new Uint32Array(S * S);
  const post = [];
  const ringPts = [];
  let g = base;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) g[iy * S + ix] = c;
  }
  function part(buf, fn, line) {
    const prev = g;
    buf.fill(0);
    g = buf;
    fn();
    g = prev;
    for (let y = 3; y <= S - 4; y++) {
      const row = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = row + x;
        if (!buf[i] && line && prev[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (buf[i]) prev[i] = buf[i];
  }
  function star(x, y, r, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (r < 0) return;
    post.push([ix, iy, W]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? (c || HALO_HI) : W;
      post.push([ix - k, iy, col], [ix + k, iy, col], [ix, iy - k, col], [ix, iy + k, col]);
    }
  }
  function flush() {
    u32.fill(0);
    for (let y = 2; y <= S - 3; y++) {
      const row = y * S;
      for (let x = 2; x <= S - 3; x++) {
        const i = row + x;
        if (base[i]) {
          u32[i] = base[i];
        } else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) {
          u32[i] = K;
        }
      }
    }
    for (let i = 0; i < ringPts.length; i++) {
      const p = ringPts[i];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = p[0] + dx, y = p[1] + dy;
        if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3 && !u32[y * S + x]) u32[y * S + x] = HALO_E;
      }
    }
    for (let i = 0; i < ringPts.length; i++) {
      const p = ringPts[i];
      if (p[0] >= 2 && p[1] >= 2 && p[0] <= S - 3 && p[1] <= S - 3) u32[p[1] * S + p[0]] = p[2];
    }
    for (let i = 0; i < post.length; i++) {
      const q = post[i];
      if (q[0] >= 2 && q[1] >= 2 && q[0] <= S - 3 && q[1] <= S - 3) u32[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * Math.PI * 2 / 48;
    // Upload animation cycle:
    // 0..22: white arrow rises briskly from below into cloud center
    // 22..38: cloud puffs cheerfully upward & golden completion ring bursts!
    // 38..48: arrow smoothly drifts down / resets subtly
    let arrY, squashX = 1, squashY = 1, cloudOffY = 0;
    if (f < 22) {
      const u = f / 22;
      const e = 1 - Math.pow(1 - u, 3);
      arrY = 44 - e * 11.5;
      cloudOffY = Math.sin(t) * 1.2;
    } else if (f < 36) {
      const u = (f - 22) / 14;
      const bounce = Math.sin(u * Math.PI);
      arrY = 32.5 - bounce * 2.2;
      cloudOffY = -bounce * 2.6;
      squashX = 1 + bounce * 0.06;
      squashY = 1 - bounce * 0.05;
    } else {
      const u = (f - 36) / 12;
      const e = u * u * (3 - 2 * u);
      arrY = 32.5 + e * 11.5;
      cloudOffY = Math.sin(t) * 1.2;
    }

    const cx = 34, cy = 33 + cloudOffY;
    const puffs = [
      [-13.5, 4.5, 10.5],
      [-5.5, -5.5, 12.2],
      [7.5, -3.5, 10.6],
      [14.2, 4.8, 9.8],
      [0.0, 5.2, 10.0]
    ];

    // Plump multi-puff glossy sky-blue cloud with soft pillow shading!
    part(tmp1, () => {
      for (let y = Math.floor(cy - 20); y <= Math.ceil(cy + 16); y++) {
        for (let x = Math.floor(cx - 26); x <= Math.ceil(cx + 26); x++) {
          const lx = (x - cx) / squashX;
          const ly = (y - cy) / squashY;
          let maxZ = -1;
          // Check union of rounded cloud puffs + flat cozy base bar
          for (const [px0, py0, r] of puffs) {
            const dx = lx - px0, dy = ly - py0;
            const d2 = (dx * dx + dy * dy) / (r * r);
            if (d2 <= 1) {
              const z = Math.sqrt(1 - d2);
              if (z > maxZ) maxZ = z;
            }
          }
          // Smooth bottom pill base
          if (Math.abs(lx) <= 15.5 && ly >= 2 && ly <= 13.8) {
            const z = Math.sqrt(Math.max(0, 1 - Math.pow((ly - 7.8) / 6.5, 2)));
            if (z > maxZ) maxZ = z;
          }
          if (maxZ < 0) continue;

          // Rich directional sky shading (bright top-left puff highlights, cool deep cobalt bottom belly)
          const ny = ly / 16.0;
          const nx = lx / 24.0;
          let lum = -0.35 * nx - 0.62 * ny + 0.58 * maxZ;
          // Completion flash softly brightens the cloud top when upload finishes!
          if (f >= 21 && f <= 35) {
            const flash = Math.sin(((f - 21) / 14) * Math.PI);
            lum += flash * 0.22;
          }
          const idx = Math.max(0, Math.min(CLOUD.length - 1, Math.floor((lum + 0.35) / 1.32 * CLOUD.length)));
          px(x, y, CLOUD[idx]);
        }
      }
      // Subtle glossy white rim highlights crowning the top puffs!
      for (const [px0, py0, r] of [puffs[0], puffs[1], puffs[2]]) {
        for (let a = 3.6; a <= 4.6; a += 0.14) {
          px(cx + (px0 + Math.cos(a) * (r - 2.6)) * squashX, cy + (py0 + Math.sin(a) * (r - 2.6)) * squashY, W);
        }
      }
    }, K);

    // Subtle crisp lower upload progress base bar anchoring the rising arrow!
    part(tmp1, () => {
      for (let y = 52; y <= 55; y++) {
        for (let x = 20; x <= 48; x++) {
          const isProg = f >= 21 && f <= 37;
          const fillW = f < 22 ? 20 + (f / 22) * 28 : 48;
          px(x, y, x <= fillW ? (isProg ? HALO_C : (y === 52 ? CLOUD[4] : CLOUD[2])) : CLOUD[0]);
        }
      }
    }, K);

    // Bold crisp white upward upload arrow gliding smoothly into the cloud!
    const aTip = arrY - 10;
    part(tmp1, () => {
      // Arrowhead triangle
      for (let dy = 0; dy <= 10; dy++) {
        const hw = Math.round(dy * 0.92);
        for (let dx = -hw; dx <= hw; dx++) {
          const y = aTip + dy;
          if (y > 53) continue;
          const idx = dx < -2 || dy < 4 ? 2 : dx > hw - 2 ? 0 : 1;
          px(cx + dx, y, ARR[idx]);
        }
      }
      // Chunky sturdy vertical arrow shaft
      for (let dy = 10; dy <= 21; dy++) {
        const y = aTip + dy;
        if (y > 51) continue;
        for (let dx = -4; dx <= 4; dx++) {
          px(cx + dx, y, dx < -1 ? ARR[2] : dx > 2 ? ARR[0] : ARR[1]);
        }
      }
    }, K_ARR);

    // Completion golden halo ring expanding cleanly above the cloud crown!
    if (f >= 20 && f <= 40) {
      const ph = (f - 20) / 20;
      const rr = 6 + ph * 12;
      const hcy = cy - 11 - ph * 2;
      for (let i = 0; i < 24; i++) {
        if (ph > 0.6 && i % 2 === 1) continue;
        const a = (i / 24) * Math.PI * 2;
        const hx = Math.round(cx + Math.cos(a) * rr * 1.15);
        const hy = Math.round(hcy + Math.sin(a) * rr * 0.68);
        if (hx >= 4 && hy >= 4 && hx <= S - 5 && hy <= S - 5) {
          ringPts.push([hx, hy, ph < 0.45 ? W : HALO_C]);
        }
      }
    }

    // Sparkles popping around cloud crown during upload completion + gentle ambient drift
    const tw1 = (f - 20 + 48) % 48;
    if (tw1 < 12) star(cx - 14, cy - 15, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0, 0, 0][tw1], HALO_HI);
    const tw2 = (f - 24 + 48) % 48;
    if (tw2 < 12) star(cx + 15, cy - 13, [0, 1, 2, 2, 3, 2, 1, 1, 0, 0, 0, 0][tw2], HALO_HI);
    const tw3 = (f + 2) % 48;
    if (tw3 < 10) star(cx + 21, cy + 12, [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][tw3], C("#a8e6ff"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    post.length = 0;
    ringPts.length = 0;
    g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return upload_cloud_arrow_16bit;
},
function(){
const otter_floating_clam_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const isLE = (() => {
    const b = new ArrayBuffer(4);
    new Uint32Array(b)[0] = 0x11223344;
    return new Uint8Array(b)[0] === 0x44;
  })();
  const pal = {};
  function C(hex) {
    let v = pal[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    v = isLE ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;
    pal[hex] = v;
    return v;
  }

  const K = C("#251728");
  const K_FUR = C("#3b1e16");
  const W = C("#ffffff");
  const FUR = ["#3f2118", "#6b3d28", "#9c6240", "#c98c61", "#e6b48c"].map(C);
  const CREAM = ["#b5987d", "#dbc2a4", "#f2e0c7", "#fff7eb"].map(C);
  const SHELL = ["#7d4a5c", "#b57282", "#e09eae", "#ffc7d1", "#fff0f2"].map(C);
  const STONE = ["#3e4052", "#696d82", "#9ba0b5", "#d2d6e6"].map(C);
  const SEA = ["#154175", "#1f61a8", "#358cd1", "#6cc0f2", "#bdeaff", "#f5fbff"].map(C);
  const BLUSH = C("#f08a92");
  const GOLD = C("#ffe86b");

  const base = new Uint32Array(S * S);
  const tmp1 = new Uint32Array(S * S);
  const post = [];
  let g = base;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) g[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.42) / 1.4 * ramp.length)))]);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey > w * w) continue;
        const l = (-0.48 * ex - 0.8 * ey) / (w || 1);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.9) / 1.8 * ramp.length)))]);
      }
    }
  }
  function part(buf, fn, line) {
    const prev = g;
    buf.fill(0);
    g = buf;
    fn();
    g = prev;
    for (let y = 3; y <= S - 4; y++) {
      const row = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = row + x;
        if (!buf[i] && line && prev[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (buf[i]) prev[i] = buf[i];
  }
  function flush() {
    u32.fill(0);
    for (let y = 2; y <= S - 3; y++) {
      const row = y * S;
      for (let x = 2; x <= S - 3; x++) {
        const i = row + x;
        if (base[i]) {
          u32[i] = base[i];
        } else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) {
          u32[i] = K;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const q = post[i];
      if (q[0] >= 2 && q[1] >= 2 && q[0] <= S - 3 && q[1] <= S - 3) u32[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * Math.PI * 2 / 48;
    // Happy gentle ocean bobbing
    const bobY = Math.sin(t * 2) * 1.6;
    // Twice per loop the otter raises the pebble and taps the clam shell: kon-kon!
    const tapCycle = f % 24;
    let armLift = 3.5, clink = 0, happySquint = false;
    if (tapCycle < 8) {
      armLift = 3.5 + Math.sin((tapCycle / 8) * Math.PI * 0.5) * 6.5;
    } else if (tapCycle < 12) {
      const u = (tapCycle - 8) / 4;
      armLift = 10.0 * (1 - u * u);
    } else if (tapCycle < 15) {
      clink = 1;
      happySquint = true;
      armLift = Math.sin(((tapCycle - 12) / 3) * Math.PI) * 3.0;
    } else {
      armLift = ((tapCycle - 15) / 9) * 3.5;
    }

    const oy = 40.5 + bobY;

    // 1) Back blue water oval strip behind the floating otter
    for (let y = 39; y <= 57; y++) {
      for (let x = 7; x <= 61; x++) {
        const u = (x - 34) / 26.8;
        const v = (y - 49.0) / 8.8;
        const waveTop = 41.5 + Math.sin(x * 0.25 + t * 2) * 1.4;
        if (y < waveTop || u * u + v * v > 1.0) continue;
        const idx = y < 44 ? 3 : y < 49 ? 2 : y < 53 ? 1 : 0;
        px(x, y, SEA[idx]);
      }
    }

    // 2) Fluffy curved brown otter tail & back flippers peeking above the water!
    part(tmp1, () => {
      cap(10, oy - 3, 21, oy + 2, 3.0, 4.8, FUR);
      ell(17.5, oy - 4, 3.0, 4.2, FUR);
      ell(21.0, oy - 2, 2.8, 3.8, FUR);
    }, K_FUR);

    // 3) Plump floating otter torso & fluffy cream belly!
    part(tmp1, () => {
      ell(31.5, oy + 1.5, 13.5, 8.2, FUR);
      ell(31.5, oy - 0.8, 10.6, 6.2, CREAM);
    }, K_FUR);

    // 4) Ridged pearl-pink scallop clam shell resting right on the otter's belly!
    const clX = 30.5, clY = oy - 5.2 + clink * 0.9;
    part(tmp1, () => {
      for (let dy = -6; dy <= 5; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const u = dx / 6.8, v = (dy + 1) / 5.4;
          const r2 = u * u + v * v;
          // Scalloped fluted outer rim!
          const ang = Math.atan2(v, u);
          const flute = Math.sin(ang * 5) * 0.08;
          if (r2 > 1 + flute) continue;
          const ridge = Math.sin(ang * 7) > 0.3 ? 1 : Math.sin(ang * 7) < -0.45 ? -1 : 0;
          const idx = dy < -2 ? 3 + (ridge > 0 ? 1 : 0) : dy < 2 ? 2 + ridge : 1;
          px(clX + dx, clY + dy, SHELL[Math.max(0, Math.min(4, idx))]);
        }
      }
      // Hinge base bump
      px(clX, clY + 4, SHELL[0]); px(clX - 1, clY + 4, SHELL[1]); px(clX + 1, clY + 4, SHELL[1]);
    }, SHELL[0]);

    // 5) Cute tapping otter paw raising a smooth rounded pebble stone above the shell!
    const pawX = 33.5, pawY = oy - 7.5 - armLift;
    part(tmp1, () => {
      // Forearm stretching smoothly up from shoulder toward clam
      cap(39, oy - 2, pawX + 2.5, pawY + 2, 3.0, 2.5, FUR);
      // Rounded grey tapping pebble held in the paw!
      ell(pawX - 1.5, pawY - 1.2, 3.6, 3.0, STONE);
      px(pawX - 2.5, pawY - 2.2, W);
      // Cute dark brown little fingers clutching the stone
      ell(pawX + 1.8, pawY + 0.5, 2.6, 2.3, FUR);
    }, K_FUR);

    // 6) Adorable big round sea-otter head resting happily above the right waterline!
    const hx = 47.0, hy = oy - 4.0 + (happySquint ? 0.8 : 0);
    part(tmp1, () => {
      // Cute small round ears
      ell(hx - 6.0, hy - 8.2, 2.8, 2.8, FUR);
      ell(hx + 6.5, hy - 6.8, 2.8, 2.8, FUR);
      px(hx - 6.0, hy - 8.2, CREAM[1]);
      px(hx + 6.5, hy - 6.8, CREAM[1]);
      // Soft round chocolate head
      ell(hx, hy, 10.2, 9.2, FUR);
      // Creamy rounded otter face mask
      ell(hx + 0.8, hy + 1.4, 7.6, 6.2, CREAM);
      // Cute big dark button nose
      ell(hx + 1.2, hy - 0.5, 2.0, 1.4, K);
      px(hx + 0.6, hy - 1.0, W);
      // Happy rosy cheeks
      px(hx - 4.0, hy + 2.5, BLUSH); px(hx - 3.0, hy + 2.5, BLUSH);
      px(hx + 5.2, hy + 2.5, BLUSH); px(hx + 6.2, hy + 2.5, BLUSH);
      // Little smiling mouth & crisp whiskers
      px(hx + 0.2, hy + 2.2, K_FUR); px(hx + 2.2, hy + 2.2, K_FUR); px(hx + 1.2, hy + 2.8, K_FUR);
      px(hx - 6.5, hy + 1.2, CREAM[0]); px(hx - 7.5, hy + 1.8, CREAM[0]);
      px(hx + 7.5, hy + 1.2, CREAM[0]); px(hx + 8.5, hy + 1.8, CREAM[0]);
      // Expressive eyes (turn into cheerful ^ ^ happy squints on the kon-kon tap!)
      if (happySquint) {
        px(hx - 3.5, hy - 2.2, K); px(hx - 2.5, hy - 3.0, K); px(hx - 1.5, hy - 2.2, K);
        px(hx + 3.5, hy - 2.2, K); px(hx + 4.5, hy - 3.0, K); px(hx + 5.5, hy - 2.2, K);
      } else {
        ell(hx - 2.5, hy - 2.5, 1.4, 1.8, K);
        ell(hx + 4.5, hy - 2.5, 1.4, 1.8, K);
        px(hx - 3.0, hy - 3.2, W); px(hx + 4.0, hy - 3.2, W);
      }
    }, K_FUR);

    // 7) Foreground lapping bright blue ocean wave crests & white foam curls overlapping bottom edge!
    for (let x = 8; x <= 60; x++) {
      const wY = 47.0 + Math.sin(x * 0.24 - t * 2.0) * 1.6;
      const foam = Math.abs(Math.sin(x * 0.28 + t)) > 0.68;
      for (let y = Math.round(wY); y <= 57; y++) {
        const u = (x - 34) / 26.2;
        const v = (y - 49.0) / 8.8;
        if (u * u + v * v > 1.0) continue;
        if (y === Math.round(wY)) {
          px(x, y, foam ? W : SEA[4]);
        } else if (y === Math.round(wY) + 1) {
          px(x, y, SEA[3]);
        } else if (y === Math.round(wY) + 4 && (x + Math.floor(f / 3)) % 7 < 3) {
          px(x, y, SEA[3]);
        } else {
          px(x, y, y > 53 ? SEA[0] : SEA[1]);
        }
      }
    }

    // Crisp golden "kon!" clink impact sparks bursting right off the clam shell on every tap!
    if (tapCycle >= 11 && tapCycle <= 16) {
      const d = (tapCycle - 11) * 1.3 + 2.5;
      const sy = clY - 4;
      post.push([Math.round(clX - d), Math.round(sy - d * 0.6), GOLD]);
      post.push([Math.round(clX - d - 1), Math.round(sy - d * 0.6), W]);
      post.push([Math.round(clX), Math.round(sy - d), W]);
      post.push([Math.round(clX + 1), Math.round(sy - d - 1), GOLD]);
      post.push([Math.round(clX - d * 0.5), Math.round(sy - d * 1.1), GOLD]);
    }
    // Tiny sparkling sunlight twinkle dancing on the water
    const tw = (f + 10) % 24;
    if (tw < 8) {
      const wx = 18 + (f > 23 ? 28 : 0);
      post.push([wx, 52, W], [wx - 1, 52, SEA[4]], [wx + 1, 52, SEA[4]]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    post.length = 0;
    g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return otter_floating_clam_16bit;
},
function(){
const steaming_pork_bun_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const isLE = (() => {
    const b = new ArrayBuffer(4);
    new Uint32Array(b)[0] = 0x11223344;
    return new Uint8Array(b)[0] === 0x44;
  })();
  const pal = {};
  function C(hex) {
    let v = pal[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    v = isLE ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;
    pal[hex] = v;
    return v;
  }

  const K = C("#251728");
  const K_BUN = C("#5c5473");
  const W = C("#ffffff");
  const BUN = ["#8c85a8", "#b9b4cf", "#dcdae8", "#f2f2fa", "#ffffff"].map(C);
  const PAPER = ["#a89378", "#d4bf9f", "#f0e1c6", "#fff7e8"].map(C);
  const PORK = ["#4f1814", "#8a2b1c", "#c95326", "#f28c38", "#ffd47d"].map(C);
  const SM_HI = C("#ffffff");
  const SM_IN = C("#e3e8ff");
  const SM_E = C("#8e8ab0");

  const base = new Uint32Array(S * S);
  const tmp1 = new Uint32Array(S * S);
  const mist = [];
  const post = [];
  let g = base;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) g[iy * S + ix] = c;
  }
  function part(buf, fn, line) {
    const prev = g;
    buf.fill(0);
    g = buf;
    fn();
    g = prev;
    for (let y = 3; y <= S - 4; y++) {
      const row = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = row + x;
        if (!buf[i] && line && prev[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (buf[i]) prev[i] = buf[i];
  }
  function steamPuff(cx, cy, r, col) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (dx * dx + dy * dy <= r * r) {
          mist.push([Math.round(cx + dx), Math.round(cy + dy), dy < -r * 0.1 || dx < -r * 0.1 ? SM_HI : col]);
        }
      }
    }
  }
  function flush() {
    u32.fill(0);
    for (let y = 2; y <= S - 3; y++) {
      const row = y * S;
      for (let x = 2; x <= S - 3; x++) {
        const i = row + x;
        if (base[i]) {
          u32[i] = base[i];
        } else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) {
          u32[i] = K;
        }
      }
    }
    for (let i = 0; i < mist.length; i++) {
      const m = mist[i];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + dx, y = m[1] + dy;
        if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3 && !u32[y * S + x]) u32[y * S + x] = SM_E;
      }
    }
    for (let i = 0; i < mist.length; i++) {
      const m = mist[i];
      if (m[0] >= 2 && m[1] >= 2 && m[0] <= S - 3 && m[1] <= S - 3) u32[m[1] * S + m[0]] = m[2];
    }
    for (let i = 0; i < post.length; i++) {
      const q = post[i];
      if (q[0] >= 2 && q[1] >= 2 && q[0] <= S - 3 && q[1] <= S - 3) u32[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * Math.PI * 2 / 48;
    // Soft mochi-like warm squash-and-stretch breathing!
    const bounce = Math.sin(t * 2);
    const rx = 21.5 + bounce * 1.4;
    const ry = 16.5 - bounce * 1.3;
    const cx = 34;
    const baseLineY = 51.5;
    const cy = baseLineY - ry * 0.66;

    // 1) Neat folded cream parchment steamer paper sheet underneath the bun
    part(tmp1, () => {
      for (let y = 46; y <= 59; y++) {
        for (let x = 10; x <= 58; x++) {
          const u = (x - cx) / 23.0;
          const v = (y - 52.8) / 6.2;
          const d = u * u + v * v;
          if (d > 1.0) continue;
          // Scalloped paper crinkle trim around the outer edge
          const ang = Math.atan2(v, u);
          const crinkle = Math.sin(ang * 14) > 0.45 ? 1 : 0;
          if (d > 0.78 && crinkle) px(x, y, PAPER[0]);
          else px(x, y, y < 51 ? PAPER[3] : y < 54 ? PAPER[2] : (x + y) % 2 === 0 ? PAPER[1] : PAPER[0]);
        }
      }
    }, K);

    // 2) Giant fluffy plump white nikuman dough with radial twisted spiral pleats!
    part(tmp1, () => {
      for (let y = Math.floor(cy - ry - 3); y <= Math.ceil(baseLineY + 2); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          const dx = x - cx;
          const dy = y - cy;
          const u = dx / rx;
          const v = dy / ry;
          let r2 = u * u + v * v;
          if (y > baseLineY - 2) {
            // Soft flattened pillowy bun bottom resting firmly on parchment
            const tFlat = (y - (baseLineY - 2)) / 4.2;
            if (tFlat > 1) continue;
            if (Math.abs(u) > 0.94 - tFlat * 0.14) continue;
            r2 = Math.min(r2, 0.92);
          }
          // Cute scalloped pinched dome outline around upper half
          const ang = Math.atan2(dy - (-ry * 0.6), dx);
          const pinchBump = (y < cy - 3 && r2 > 0.65) ? Math.sin(Math.atan2(v + 0.25, u) * 7) * 0.06 : 0;
          if (r2 > 1.0 + pinchBump) continue;

          // Spiral pleated ridges radiating cleanly out from the top cracked crown!
          const tx = dx;
          const ty = y - (cy - ry * 0.56);
          const distCrown = Math.hypot(tx * 0.92, ty * 1.35);
          const swirlAng = Math.atan2(ty * 1.4, tx) + distCrown * 0.095;
          const pleatWave = Math.sin(swirlAng * 7);
          const isCrease = pleatWave < -0.74 && distCrown > 4.2 && distCrown < 19.5 && y < baseLineY - 5;

          const z = Math.sqrt(Math.max(0, 1 - r2));
          let lum = -0.38 * u - 0.58 * v + 0.68 * z + (pleatWave * 0.14 * (y < cy + 4 ? 1 : 0.2));
          if (isCrease) {
            px(x, y, distCrown < 10 ? BUN[0] : BUN[1]);
            continue;
          }
          // Soft bottom contact shadow hugging the paper
          if (y > baseLineY - 2) lum -= 0.28;
          const idx = Math.max(0, Math.min(4, Math.floor((lum + 0.35) / 1.3 * 5)));
          px(x, y, BUN[idx]);
        }
      }

      // Glossy bright plump highlight cushions on upper-left dough billows
      for (let k = 0; k < 5; k++) {
        px(cx - 10 + k, cy - 6, W);
        px(cx - 9 + k, cy - 5, W);
      }
      px(cx - 14, cy - 1, W); px(cx - 13, cy - 1, W);
    }, K_BUN);

    // 3) Tasty cracked top crown revealing juicy steaming reddish-brown pork filling!
    const crY = cy - ry * 0.62;
    part(tmp1, () => {
      for (let dy = -3.0; dy <= 4.0; dy++) {
        for (let dx = -7.2; dx <= 7.2; dx++) {
          const u = dx / (6.6 + bounce * 0.5);
          const v = (dy - 0.1) / 3.4;
          if (u * u + v * v > 1.0) continue;
          const chunk = ((Math.round(dx) * 3 + Math.round(dy) * 7) % 5 + 5) % 5;
          let idx = chunk === 0 ? 4 : chunk === 1 ? 3 : chunk === 2 ? 2 : chunk === 3 ? 1 : 0;
          if (dy > 1.5) idx = Math.max(0, idx - 1);
          px(cx + dx, crY + dy, PORK[idx]);
        }
      }
      // Tiny white glistening sauce reflection dots on savory filling
      px(cx - 2, crY, PORK[4]); px(cx + 2, crY + 1, PORK[4]);
    }, K_BUN);
    // Soft plump split dough petal lips cupping the front rim of the filling crack!
    part(tmp1, () => {
      for (let dx = -9; dx <= 9; dx++) {
        if (Math.abs(dx) < 3) continue;
        const lift = Math.sin((Math.abs(dx) - 3) / 6 * Math.PI) * 1.4;
        px(cx + dx, crY + 2.8 - lift * 0.6, W);
        px(cx + dx, crY + 3.8 - lift * 0.6, BUN[3]);
      }
    }, K_BUN);

    // 4) Fluffy billowing hot steam clouds rising steadily out of the cracked peak!
    for (let i = 0; i < 6; i++) {
      const ph = ((f + i * 8) % 48) / 48;
      const side = (i % 2 === 0 ? -1 : 1) * 2.2;
      const sx = cx + side * ph + Math.sin(ph * Math.PI * 2 + i * 1.1) * 3.8;
      const sy = crY - 3.5 - ph * 16.5;
      const sr = (2.4 + ph * 2.2) * (ph > 0.78 ? (1 - ph) / 0.22 * 1.1 : 1);
      if (sr >= 0.8 && sy >= 6) {
        steamPuff(sx, sy, sr, ph < 0.45 ? SM_HI : SM_IN);
      }
    }
    // Delicate sparkle twinkle near warm freshly steamed bun
    const tw = (f + 12) % 48;
    if (tw < 10) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][tw];
      post.push([cx + 18, Math.round(cy - 8), W]);
      if (r >= 1) post.push([cx + 17, Math.round(cy - 8), PORK[4]], [cx + 19, Math.round(cy - 8), PORK[4]], [cx + 18, Math.round(cy - 9), PORK[4]], [cx + 18, Math.round(cy - 7), PORK[4]]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    mist.length = 0;
    post.length = 0;
    g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return steaming_pork_bun_16bit;
},
function(){
const flexed_bicep_spark_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const u32 = new Uint32Array(img.data.buffer);
  const isLE = (() => {
    const b = new ArrayBuffer(4);
    new Uint32Array(b)[0] = 0x11223344;
    return new Uint8Array(b)[0] === 0x44;
  })();
  const pal = {};
  function C(hex) {
    let v = pal[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    v = isLE ? ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0 : ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0;
    pal[hex] = v;
    return v;
  }

  const K = C("#251728");
  const K_SKIN = C("#4d1e1b");
  const W = C("#ffffff");
  const SKIN = ["#6e3128", "#a8543c", "#d67d54", "#f2ad7c", "#ffd7a8", "#ffefd1"].map(C);
  const BAND_R = ["#691420", "#ad2232", "#de4044", "#f57069"].map(C);
  const BAND_W = ["#b8b2c4", "#e3e0eb", "#ffffff"].map(C);
  const GOLD = ["#8c4b10", "#e39a1e", "#ffd447", "#fff7a8"].map(C);

  const base = new Uint32Array(S * S);
  const tmp1 = new Uint32Array(S * S);
  const post = [];
  let g = base;

  function px(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 3 && iy >= 3 && ix <= S - 4 && iy <= S - 4) g[iy * S + ix] = c;
  }
  function ell(cx, cy, rx, ry, ramp, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx;
        const v = (-(x - cx) * sa + (y - cy) * ca) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const l = -0.42 * u - 0.58 * v + 0.65 * Math.sqrt(1 - d);
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.42) / 1.4 * ramp.length)))]);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 > w * w) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2 / (w * w)));
        const l = (-0.42 * ex - 0.65 * ey) / (w || 1) + 0.45 * z;
        px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.72) / 1.7 * ramp.length)))]);
      }
    }
  }
  function part(buf, fn, line) {
    const prev = g;
    buf.fill(0);
    g = buf;
    fn();
    g = prev;
    for (let y = 3; y <= S - 4; y++) {
      const row = y * S;
      for (let x = 3; x <= S - 4; x++) {
        const i = row + x;
        if (!buf[i] && line && prev[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          prev[i] = line;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (buf[i]) prev[i] = buf[i];
  }
  function star(x, y, r, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (r < 0) return;
    post.push([ix, iy, W]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? (c || GOLD[2]) : W;
      post.push([ix - k, iy, col], [ix + k, iy, col], [ix, iy - k, col], [ix, iy + k, col]);
    }
  }
  function flush() {
    u32.fill(0);
    for (let y = 2; y <= S - 3; y++) {
      const row = y * S;
      for (let x = 2; x <= S - 3; x++) {
        const i = row + x;
        if (base[i]) {
          u32[i] = base[i];
        } else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) {
          u32[i] = K;
        }
      }
    }
    for (let i = 0; i < post.length; i++) {
      const q = post[i];
      if (q[0] >= 2 && q[1] >= 2 && q[0] <= S - 3 && q[1] <= S - 3) u32[q[1] * S + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const t = f * Math.PI * 2 / 48;
    // Dynamic pumping flex cycle: curls in hard, bicep swells boldly & bursts stars!
    const flex = 0.5 + 0.5 * Math.sin(t * 2);
    const flexEase = flex * flex * (3 - 2 * flex);
    const swell = flexEase * 4.2 + Math.sin(t) * 0.6;
    const fistPullX = -flexEase * 3.8 + Math.cos(t) * 0.5;
    const fistPullY = flexEase * 1.4;

    const biX = 28.8;
    const biY = 39.2 - swell * 0.65;
    const biRx = 11.8 + swell * 0.3;
    const biRy = 9.2 + swell * 1.0;

    // 1) Continuous sculpted upper arm, rounded shoulder & seamlessly blended proud bicep!
    part(tmp1, () => {
      // Rounded sturdy shoulder base
      ell(17, 46, 8.8, 9.2, SKIN);
      // Lower horizontal arm connecting shoulder to solid rounded elbow
      cap(16, 46.5, 45, 48.0, 8.8, 7.6, SKIN);
      // Swelling bicep muscle blended smoothly into the upper arm (no hard cutout line!)
      ell(biX, biY, biRx, biRy, SKIN, -0.1);
      // Warm bottom tricep shadow contour
      for (let x = 18; x <= 44; x++) px(x, 53.5, SKIN[0]);
      // Crisp glossy bright sheen arc hugging the peaking muscle crest!
      for (let a = 3.55; a <= 4.55; a += 0.08) {
        const hx = biX + Math.cos(a) * (biRx - 3.0);
        const hy = biY + Math.sin(a) * (biRy - 2.4);
        px(hx, hy, flexEase > 0.4 ? W : SKIN[5]);
        if (flexEase > 0.25) px(hx, hy + 1, SKIN[5]);
      }
      // Subtle flexing inner-elbow tendon contour tick (softened instead of a full circle!)
      for (let k = 0; k < 5; k++) {
        px(biX + 8.0 - k * 0.4, biY + 3.0 + k * 0.9, SKIN[1]);
      }
      // Crisp red athletic short-sleeve cuff anchoring left shoulder!
      for (let y = 37; y <= 55; y++) {
        for (let x = 9; x <= 14; x++) {
          if (y < 41 && x < 10) continue;
          if (y > 52 && x < 10) continue;
          const idx = y < 42 ? 3 : y < 48 ? 2 : y < 52 ? 1 : 0;
          px(x, y, BAND_R[idx]);
        }
      }
    }, K_SKIN);

    // 2) Sturdy forearm curving steeply up from elbow to flexing wrist!
    const elX = 46, elY = 47.5;
    const wrX = 46.5 + fistPullX;
    const wrY = 26.5 + fistPullY;
    part(tmp1, () => {
      cap(elX, elY, wrX, wrY, 8.2, 5.8, SKIN);
      // Bold athletic red-and-white striped sweatband wrapping the wrist!
      for (let dy = -3; dy <= 3; dy++) {
        const isStripe = Math.abs(dy) <= 1;
        for (let dx = -7; dx <= 7; dx++) {
          const rx = wrX + dx + dy * 0.15;
          const ry = wrY + dy;
          if (isStripe) {
            px(rx, ry, dx < -1 ? BAND_W[2] : dx > 3 ? BAND_W[0] : BAND_W[1]);
          } else {
            px(rx, ry, dx < -2 ? BAND_R[3] : dx < 2 ? BAND_R[2] : BAND_R[1]);
          }
        }
      }
    }, K_SKIN);

    // Elbow crease line where forearm & bicep press firmly together
    for (let k = 0; k <= 5; k++) {
      px(elX - 6 - k * 0.5, elY - 6 + k * 0.5, K_SKIN);
    }

    // 3) Iconic chunky curled clenched fist facing left!
    const fx = wrX - 2.0, fy = wrY - 8.5;
    part(tmp1, () => {
      ell(fx, fy, 7.8, 6.8, SKIN);
      for (let i = 0; i < 3; i++) {
        const ky = fy - 3.6 + i * 3.1;
        ell(fx - 3.4, ky, 3.8, 2.0, SKIN);
        if (i < 2) {
          px(fx - 5.2, ky + 1.6, K_SKIN); px(fx - 4.0, ky + 1.6, K_SKIN); px(fx - 2.8, ky + 1.6, K_SKIN);
        }
      }
      ell(fx + 1.2, fy + 2.5, 4.4, 2.7, SKIN, -0.35);
      px(fx - 2.5, fy + 0.8, K_SKIN); px(fx - 1.5, fy + 1.0, K_SKIN);
      px(fx + 3, fy - 4.5, SKIN[5]); px(fx + 2, fy - 4.5, SKIN[5]);
    }, K_SKIN);

    // 4) Crisp radial golden power lines & 48-frame staggered sparkling golden flex stars!
    const peakY = biY - biRy - 2.5;
    if (flexEase > 0.3) {
      const len = Math.round(3 + flexEase * 4.5);
      for (let i = 0; i < len; i++) {
        post.push([Math.round(biX - 10 - i * 0.9), Math.round(peakY - 2 - i * 0.8), i % 2 ? W : GOLD[2]]);
        post.push([Math.round(biX), Math.round(peakY - 4 - i * 1.1), i % 2 ? W : GOLD[3]]);
        post.push([Math.round(biX + 10 + i * 0.8), Math.round(peakY - 1 - i * 0.8), i % 2 ? W : GOLD[2]]);
      }
    }

    // Staggered 48-frame sparkle sequence so every frame is genuinely distinct
    const tw1 = f % 48;
    if (tw1 < 16) {
      star(biX - 9, peakY - 5, [0, 1, 2, 3, 3, 3, 2, 2, 1, 1, 1, 0, 0, 0, 0, 0][tw1], GOLD[2]);
    }
    const tw2 = (f + 16) % 48;
    if (tw2 < 16) {
      star(biX + 8, peakY - 6, [0, 1, 2, 3, 3, 2, 2, 2, 1, 1, 0, 0, 0, 0, 0, 0][tw2], GOLD[3]);
    }
    const tw3 = (f + 32) % 48;
    if (tw3 < 14) {
      star(fx + 10, fy - 4, [0, 1, 2, 2, 2, 1, 1, 1, 0, 0, 0, 0, 0, 0][tw3], GOLD[2]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    post.length = 0;
    g = base;
    scene(f);
    flush();
    return canvas;
  };
})();
return flexed_bicep_spark_16bit;
}
]);
