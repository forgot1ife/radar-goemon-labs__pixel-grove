window.pixelBatch("8921-16bit",[
function(){
const fx_fire_ring_16bit = (() => {
  const S = 68;
  const P = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: col("#2d111a"),
    D: col("#6e1624"),
    R: col("#b8222a"),
    S: col("#e84225"),
    O: col("#ff7b1e"),
    A: col("#ffad29"),
    Y: col("#ffdf4f"),
    W: col("#fff8c4")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    buf[y * S + x] = c;
  }

  function dot(cx, cy, r, c) {
    const r2 = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) put(x, y, c);
      }
    }
  }

  function outline() {
    const edge = [];
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) edge.push(i);
      }
    }
    for (let i = 0; i < edge.length; i++) buf[edge[i]] = C.K;
  }

  function spark(x, y, r, c1, c2) {
    x = Math.round(x);
    y = Math.round(y);
    if (r >= 2) {
      put(x - 1, y, c1); put(x + 1, y, c1); put(x, y - 1, c1); put(x, y + 1, c1);
      put(x, y, c2);
    } else if (r >= 1) {
      put(x, y, c2);
      put(x + 1, y, c1);
    }
  }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function ramp(v, x, y) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16 * 0.14;
    const t = v + b;
    if (t > 0.88) return C.W;
    if (t > 0.72) return C.Y;
    if (t > 0.54) return C.A;
    if (t > 0.36) return C.O;
    if (t > 0.20) return C.S;
    if (t > 0.08) return C.R;
    return C.D;
  }

  function render(f) {
    buf.fill(0);
    const phase = (f / P) * Math.PI * 2;
    const cx = 34;
    const cy = 35;

    // Swirling ring core using dense overlapping tongues and angular heat field
    for (let y = 5; y <= 62; y++) {
      for (let x = 5; x <= 62; x++) {
        const dx = (x - cx) / 1.05;
        const dy = (y - cy) / 0.92;
        const r = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);

        const swirl = a - phase * 2 + r * 0.08;
        const w1 = Math.sin(swirl * 6 + Math.sin(a * 3 + phase) * 0.8);
        const w2 = Math.cos(swirl * 9 - phase + r * 0.14);
        const outerR = 23.0 + Math.max(0, w1) * 4.2 + w2 * 1.4;
        const innerR = 11.2 - Math.sin(swirl * 6 + 1.1) * 1.8 + Math.cos(a * 4 - phase) * 0.9;

        if (r > outerR || r < innerR) continue;
        const band = (r - innerR) / (outerR - innerR);
        // Brightest slightly inside the ring core, fading outward into deep crimson tips
        const core = 1 - Math.abs(band - 0.36) * 1.75;
        const lick = (w1 * 0.22 + w2 * 0.12) * (1 - band * 0.4);
        const heat = core + lick + (1 - band) * 0.18;
        if (heat > 0.04) put(x, y, ramp(heat, x, y));
      }
    }

    // Eight sculpted flame tongues sweeping tangentially around the ring
    const count = 8;
    for (let i = 0; i < count; i++) {
      const baseA = (i / count) * Math.PI * 2 + phase;
      const sway = Math.sin(phase * 2 + i * 1.9) * 0.16;
      const steps = 11;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const ang = baseA + u * 0.72 + sway * u;
        const rad = 18.0 + u * 8.2 + Math.sin(u * Math.PI) * 1.2;
        const px = cx + Math.cos(ang) * rad * 1.03;
        const py = cy + Math.sin(ang) * rad * 0.92;
        const size = (1 - u * 0.78) * (i % 2 === 0 ? 4.3 : 3.4);
        if (size < 0.7) continue;
        const outerCol = u > 0.72 ? C.R : u > 0.45 ? C.S : C.O;
        dot(px, py, size, outerCol);
        if (size > 1.7) {
          const midCol = u > 0.5 ? C.O : u > 0.25 ? C.A : C.Y;
          dot(px - Math.cos(ang) * 0.5, py - Math.sin(ang) * 0.5, size * 0.68, midCol);
        }
        if (size > 2.6 && u < 0.38) {
          dot(px - Math.cos(ang) * 0.7, py - Math.sin(ang) * 0.7, size * 0.38, C.W);
        }
      }
    }

    // Subtle crisp inner hot arcs to reinforce spinning motion
    for (let k = 0; k < 4; k++) {
      const a0 = k * (Math.PI / 2) + phase;
      for (let j = 0; j < 10; j++) {
        const u = j / 9;
        const ang = a0 + u * 0.65;
        const rad = 15.2 + u * 2.2;
        const px = cx + Math.cos(ang) * rad * 1.03;
        const py = cy + Math.sin(ang) * rad * 0.92;
        put(px, py, u < 0.3 || u > 0.75 ? C.Y : C.W);
      }
    }

    // Inner hollow shade crescent so the donut reads with chunky volume
    for (let y = 20; y <= 50; y++) {
      for (let x = 18; x <= 50; x++) {
        const dx = (x - cx) / 1.05;
        const dy = (y - cy) / 0.92;
        const r = Math.hypot(dx, dy);
        if (r >= 9.0 && r < 11.4 && buf[y * S + x]) {
          put(x, y, r < 9.9 ? C.D : C.R);
        }
      }
    }

    // Popping embers drifting outward smoothly in the loop
    const embers = [
      { a: 0.35, o: 0.0, d0: 21, d1: 29 },
      { a: 1.25, o: 0.32, d0: 20, d1: 28 },
      { a: 2.15, o: 0.61, d0: 22, d1: 29 },
      { a: 2.95, o: 0.14, d0: 20, d1: 28 },
      { a: 3.78, o: 0.48, d0: 21, d1: 29 },
      { a: 4.65, o: 0.79, d0: 20, d1: 28 },
      { a: 5.42, o: 0.25, d0: 22, d1: 29 },
      { a: 0.85, o: 0.72, d0: 6, d1: 11 }
    ];
    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      const u = (f / P + e.o) % 1;
      const rad = e.d0 + (e.d1 - e.d0) * u;
      const ang = e.a + u * 0.75 + phase * 0.15;
      const px = cx + Math.cos(ang) * rad * 0.98;
      const py = cy + Math.sin(ang) * rad * 0.92;
      const r = u < 0.25 ? 1.5 : u < 0.7 ? 2.1 : 1.0;
      spark(px, py, r, i % 2 ? C.O : C.S, u < 0.55 ? C.W : C.Y);
    }

    outline();
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    render(f);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_fire_ring_16bit;
},
function(){
const fx_ice_shards_16bit = (() => {
  const S = 68;
  const P = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: col("#162547"),
    N: col("#1f4587"),
    B: col("#2d73bd"),
    C: col("#4fb3ea"),
    L: col("#8de0ff"),
    P: col("#cef5ff"),
    W: col("#ffffff"),
    G: col("#e3faff")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    buf[y * S + x] = c;
  }

  function tri(ax, ay, bx, by, cx, cy, c) {
    const minX = Math.max(3, Math.floor(Math.min(ax, bx, cx)));
    const maxX = Math.min(S - 4, Math.ceil(Math.max(ax, bx, cx)));
    const minY = Math.max(3, Math.floor(Math.min(ay, by, cy)));
    const maxY = Math.min(S - 4, Math.ceil(Math.max(ay, by, cy)));
    const denom = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(denom) < 0.001) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w1 = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / denom;
        const w2 = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / denom;
        const w3 = 1 - w1 - w2;
        if (w1 >= -0.02 && w2 >= -0.02 && w3 >= -0.02) put(x, y, c);
      }
    }
  }

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function outline() {
    const edge = [];
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) edge.push(i);
      }
    }
    for (let i = 0; i < edge.length; i++) buf[edge[i]] = C.K;
  }

  // Faceted diamond shard with crisp upper-left light and lower-right shadow
  function drawShard(cx, cy, ang, len, wid, tilt) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const tipX = cx + ca * len, tipY = cy + sa * len;
    const tailX = cx - ca * (len * 0.42), tailY = cy - sa * (len * 0.42);
    const side = len * 0.16;
    const lx = cx + nx * wid + ca * side, ly = cy + ny * wid + sa * side;
    const rx = cx - nx * wid + ca * side, ry = cy - ny * wid + sa * side;

    const litLeft = (nx * -0.55 + ny * -0.83) > 0;
    const cTipL = litLeft ? C.W : C.C;
    const cTipR = litLeft ? C.C : C.W;
    const cTailL = litLeft ? C.L : C.B;
    const cTailR = litLeft ? C.B : C.L;

    tri(tipX, tipY, lx, ly, cx, cy, tilt > 0 ? cTipL : C.P);
    tri(tipX, tipY, cx, cy, rx, ry, tilt > 0 ? cTipR : C.L);
    tri(tailX, tailY, cx, cy, lx, ly, cTailL);
    tri(tailX, tailY, rx, ry, cx, cy, cTailR);

    // Bright facet bevel edge
    if (len >= 6) {
      seg(tipX, tipY, cx, cy, C.W);
      seg(lx, ly, cx, cy, litLeft ? C.P : C.N);
      seg(rx, ry, cx, cy, litLeft ? C.N : C.P);
    }
    put(tipX, tipY, C.W);
  }

  // Ornate 6-point central ice crystal rosette
  function drawCoreCrystal(cx, cy, outerR, rot) {
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3;
      const ca = Math.cos(a), sa = Math.sin(a);
      const nx = -sa, ny = ca;
      const tx = cx + ca * outerR, ty = cy + sa * outerR;
      const lx = cx + nx * (outerR * 0.38) + ca * (outerR * 0.32);
      const ly = cy + ny * (outerR * 0.38) + sa * (outerR * 0.32);
      const rx = cx - nx * (outerR * 0.38) + ca * (outerR * 0.32);
      const ry = cy - ny * (outerR * 0.38) + sa * (outerR * 0.32);
      const lit = (nx * -0.5 + ny * -0.85) > -0.05;
      tri(cx, cy, lx, ly, tx, ty, lit ? C.P : C.C);
      tri(cx, cy, tx, ty, rx, ry, lit ? C.L : C.B);
      seg(cx, cy, tx, ty, C.W);
    }
    // Hex inner gem
    const ir = outerR * 0.42;
    for (let i = 0; i < 6; i++) {
      const a0 = rot + i * Math.PI / 3;
      const a1 = a0 + Math.PI / 3;
      const shade = i < 2 ? C.W : i === 2 || i === 5 ? C.P : i === 3 ? C.C : C.L;
      tri(
        cx, cy,
        cx + Math.cos(a0) * ir, cy + Math.sin(a0) * ir,
        cx + Math.cos(a1) * ir, cy + Math.sin(a1) * ir,
        shade
      );
    }
    put(cx, cy, C.W);
    put(cx - 1, cy - 1, C.W);
  }

  function sparkle(x, y, r) {
    x = Math.round(x);
    y = Math.round(y);
    if (r < 1) return;
    put(x, y, C.W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.P : C.W;
      put(x - k, y, c); put(x + k, y, c);
      put(x, y - k, c); put(x, y + k, c);
    }
    if (r >= 2) {
      put(x - 1, y - 1, C.L); put(x + 1, y - 1, C.L);
      put(x - 1, y + 1, C.C); put(x + 1, y + 1, C.C);
    }
  }

  function render(f) {
    buf.fill(0);
    const t = (f / P) * Math.PI * 2;
    const cx = 34, cy = 34;

    // Faint frost ring pulse accents connecting shards
    const ringR = 16.5 + Math.sin(t) * 1.4;
    for (let i = 0; i < 24; i++) {
      const a = t * 0.5 + (i / 24) * Math.PI * 2;
      if (i % 2 === 0) {
        put(cx + Math.cos(a) * ringR, cy + Math.sin(a) * ringR, i % 4 === 0 ? C.P : C.L);
      }
    }

    // 8 radiating faceted ice shards spiraling smoothly outward
    const shards = [
      { a: 0.0, phase: 0.0, base: 16, amp: 4.5, len: 9.5, w: 3.3 },
      { a: 0.78, phase: 0.5, base: 18, amp: 4.0, len: 7.4, w: 2.6 },
      { a: 1.57, phase: 0.15, base: 16, amp: 4.5, len: 9.2, w: 3.2 },
      { a: 2.35, phase: 0.65, base: 18, amp: 3.8, len: 7.2, w: 2.6 },
      { a: 3.14, phase: 0.3, base: 16, amp: 4.5, len: 9.5, w: 3.3 },
      { a: 3.92, phase: 0.8, base: 18, amp: 4.0, len: 7.4, w: 2.6 },
      { a: 4.71, phase: 0.45, base: 16, amp: 4.5, len: 9.2, w: 3.2 },
      { a: 5.5, phase: 0.9, base: 18, amp: 3.8, len: 7.2, w: 2.6 }
    ];
    for (let i = 0; i < shards.length; i++) {
      const s = shards[i];
      const u = Math.sin(t + s.phase * Math.PI * 2);
      const dist = s.base + u * s.amp * 0.75;
      const ang = s.a + t * 0.25;
      const sx = cx + Math.cos(ang) * dist;
      const sy = cy + Math.sin(ang) * dist;
      const scale = 0.88 + 0.16 * Math.cos(t + s.phase * Math.PI * 2);
      drawShard(sx, sy, ang + Math.sin(t + i) * 0.18, s.len * scale, s.w * scale, 1);
    }

    // Central rotating hex crystal
    const coreR = 11.2 + Math.sin(t * 2) * 1.1;
    drawCoreCrystal(cx, cy, coreR, t * 0.5 + Math.PI / 6);

    // Extra twinkling diamond dust sparkles around perimeter
    const glints = [
      { a: 0.38, r: 24, at: 0 },
      { a: 1.92, r: 23, at: 6 },
      { a: 3.5, r: 24, at: 12 },
      { a: 5.05, r: 23, at: 18 },
      { a: 1.18, r: 12, at: 4 },
      { a: 4.3, r: 12, at: 16 }
    ];
    for (let i = 0; i < glints.length; i++) {
      const g = glints[i];
      const dt = (f - g.at + P) % P;
      if (dt < 7) {
        const size = [0, 1, 2, 3, 2, 1, 0][dt];
        sparkle(cx + Math.cos(g.a + t * 0.25) * g.r, cy + Math.sin(g.a + t * 0.25) * g.r, size);
      }
    }

    outline();
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    render(f);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_ice_shards_16bit;
},
function(){
const fx_thunder_bolt_16bit = (() => {
  const S = 68;
  const P = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: col("#201438"),
    V: col("#463578"),
    B: col("#4bb6ff"),
    O: col("#f0821c"),
    G: col("#ffc429"),
    Y: col("#ffe84d"),
    L: col("#fff8a8"),
    W: col("#ffffff"),
    D: col("#393e66"),
    M: col("#5c6391"),
    S: col("#8992bf")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    buf[y * S + x] = c;
  }

  function dot(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }

  function thickLine(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      dot(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, r, c);
    }
  }

  function taperedBolt(pts, rStart, rEnd, c) {
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s], b = pts[s + 1];
      const u0 = s / (pts.length - 1);
      const u1 = (s + 1) / (pts.length - 1);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        const u = u0 + (u1 - u0) * k;
        const r = rStart + (rEnd - rStart) * u;
        dot(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, r, c);
      }
    }
  }

  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, c);
      }
    }
  }

  function outline() {
    const edge = [];
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) edge.push(i);
      }
    }
    for (let i = 0; i < edge.length; i++) buf[edge[i]] = C.K;
  }

  function render(f) {
    buf.fill(0);
    const t = (f / P) * Math.PI * 2;
    const jit = [0, 1, -1, 2, -1, 0, 1, -2, 0, 1, -1, 0, 2, -1, 0, -2, 1, 0, -1, 2, 0, -1, 1, 0][f];
    const jit2 = [-1, 0, 2, -1, 1, -1, 0, 1, -2, 0, 1, -1, 0, 2, -1, 1, 0, -2, 1, 0, -1, 1, 0, -1][f];
    const pulse = (f % 4 === 0 || f % 6 === 2) ? 1 : 0;

    // Compact origin discharge cloud puff at top
    const cloudY = 14;
    const puffs = [
      [25, cloudY + 2, 4.8], [32, cloudY, 5.6], [40, cloudY + 1, 5.2],
      [44, cloudY + 3, 4.0], [21, cloudY + 4, 3.8]
    ];
    for (const [px, py, r] of puffs) dot(px, py, r, C.D);
    for (const [px, py, r] of puffs) dot(px - 0.8, py - 1.0, r * 0.78, C.M);
    for (const [px, py, r] of puffs) dot(px - 1.2, py - 1.6, r * 0.48, C.S);
    // Illuminated underbelly where bolt leaves cloud
    dot(34, 17, 4.8, pulse ? C.Y : C.G);
    dot(34, 17, 2.9, C.W);

    // Impact shockwave burst at bottom (y=50)
    const ix = 34, iy = 50;
    const burst = 10.6 + Math.sin(t * 3) * 1.8 + pulse * 1.2;
    const spikePts = [];
    const spikes = 10;
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2 + (f % 3) * 0.08;
      const even = i % 2 === 0;
      const rad = even ? burst * (1.24 + (i % 4 === 0 ? 0.22 : 0)) : burst * 0.50;
      spikePts.push([ix + Math.cos(a) * rad * 1.32, iy + Math.sin(a) * rad * 0.44]);
    }
    poly(spikePts, pulse ? C.O : C.G);

    const innerPts = [];
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2 + (f % 3) * 0.08;
      const rad = (i % 2 === 0 ? burst * 0.88 : burst * 0.35);
      innerPts.push([ix + Math.cos(a) * rad * 1.22, iy + Math.sin(a) * rad * 0.38]);
    }
    poly(innerPts, C.Y);

    // Bright impact dome
    dot(ix, iy - 1, 4.8 + pulse * 0.6, C.L);
    dot(ix, iy - 1, 3.1, C.W);

    // Main zigzag lightning bolt from top cloud to impact point
    const mainPts = [
      [34, 16],
      [27 + jit, 24],
      [39 + jit2, 28],
      [28 - jit, 37],
      [40 + jit, 41],
      [33 + jit2, 49]
    ];

    // Electric glow aura edge (alternating vivid cyan and amber)
    const aura = pulse ? C.B : C.G;
    taperedBolt(mainPts, 5.0, 3.8, aura);
    taperedBolt(mainPts, 3.6, 2.7, C.Y);
    taperedBolt(mainPts, 2.2, 1.5, C.L);
    taperedBolt(mainPts, 1.2, 0.8, C.W);

    // Jagged secondary branches snapping around the bolt
    const b1 = f % 8 < 5;
    if (b1) {
      const leftBranch = [[29 + jit, 24], [20, 29 + jit2], [14, 34 - jit]];
      taperedBolt(leftBranch, 2.0, 0.8, C.B);
      taperedBolt(leftBranch, 1.1, 0.5, C.W);
    } else {
      const leftBranch2 = [[30 - jit, 36], [20, 41], [15, 47 + jit]];
      taperedBolt(leftBranch2, 1.9, 0.7, C.G);
      taperedBolt(leftBranch2, 1.0, 0.4, C.W);
    }

    const b2 = (f + 4) % 8 < 5;
    if (b2) {
      const rightBranch = [[38 + jit2, 27], [47, 31 + jit], [53, 37]];
      taperedBolt(rightBranch, 2.0, 0.8, C.B);
      taperedBolt(rightBranch, 1.1, 0.5, C.W);
    } else {
      const rightBranch2 = [[40 + jit, 41], [49, 44], [54, 49 - jit2]];
      taperedBolt(rightBranch2, 1.9, 0.7, C.G);
      taperedBolt(rightBranch2, 1.0, 0.4, C.W);
    }

    // Small crackling discharge arcs floating beside the shaft
    if (f % 3 !== 0) {
      thickLine(21 + jit, 20, 17, 23, 0.9, C.B);
      put(17, 23, C.W);
    }
    if ((f + 1) % 3 !== 0) {
      thickLine(46 + jit2, 21, 50, 18, 0.9, C.Y);
      put(50, 18, C.W);
    }

    // Bouncing electric impact sparks leaping up in smooth arcs
    const sparks = [
      { vx: -18, h: 15, o: 0.0 },
      { vx: -11, h: 19, o: 0.35 },
      { vx: 12, h: 18, o: 0.18 },
      { vx: 20, h: 14, o: 0.55 },
      { vx: -22, h: 11, o: 0.72 },
      { vx: 17, h: 12, o: 0.86 }
    ];
    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i];
      const u = (f / P + s.o) % 1;
      const sx = ix + s.vx * u;
      const sy = iy - Math.sin(u * Math.PI) * s.h - 2;
      const c = i % 2 === 0 ? C.W : C.Y;
      put(sx, sy, c);
      if (u < 0.7) {
        put(sx + 1, sy, i % 3 === 0 ? C.B : C.G);
        put(sx, sy - 1, c);
      }
    }

    // Re-emphasize top bolt entry glow
    put(34, 16, C.W);
    put(33, 16, C.L);
    put(35, 16, C.L);

    outline();
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    render(f);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_thunder_bolt_16bit;
},
function(){
const fx_wind_spiral_16bit = (() => {
  const S = 68;
  const P = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: col("#103b38"),
    D: col("#1d8a6f"),
    E: col("#34c493"),
    M: col("#73e8b8"),
    L: col("#bafad9"),
    W: col("#f5fffb"),
    G1: col("#26752a"),
    G2: col("#4eb83e"),
    G3: col("#94e657"),
    G4: col("#d4ff96")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    buf[y * S + x] = c;
  }

  function dot(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }

  function drawLeaf(cx, cy, ang, scale) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const L = 4.0 * scale;
    const W = 1.9 * scale;
    for (let u = -L; u <= L; u += 0.5) {
      const k = 1 - (u / L) * (u / L);
      const hw = Math.max(0, W * k);
      for (let v = -hw; v <= hw; v += 0.5) {
        const px = cx + ca * u + nx * v;
        const py = cy + sa * u + ny * v;
        let c = C.G2;
        if (Math.abs(v) < 0.45) c = u > 0 ? C.G1 : C.G4;
        else if (v < 0) c = u < 0 ? C.G4 : C.G3;
        else c = C.G1;
        put(px, py, c);
      }
    }
    put(cx - ca * (L + 0.8), cy - sa * (L + 0.8), C.G1);
  }

  function outline() {
    const edge = [];
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) edge.push(i);
      }
    }
    for (let i = 0; i < edge.length; i++) buf[edge[i]] = C.K;
  }

  // Graceful open helical wind ribbon (leaves airy transparent gaps between turns!)
  function drawRibbon(phase, angOffset, frontPass, radScale, thickScale) {
    const turns = 2.0;
    const steps = 190;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps; // 0 bottom -> 1 top
      const y = 54 - u * 36;
      const sway = Math.sin(u * 3.8 - phase) * 1.4 * u;
      const rad = (4.5 + Math.pow(u, 0.9) * 14.5) * radScale;
      const ang = u * Math.PI * 2 * turns - phase + angOffset;
      const s = Math.sin(ang);
      if ((s >= 0) !== frontPass) continue;

      const x = 34 + sway + Math.cos(ang) * rad;
      const taper = Math.sin(u * Math.PI);
      const halfH = (0.75 + taper * 1.6) * thickScale;

      if (frontPass) {
        dot(x, y + 0.4, halfH, C.D);
        dot(x, y, halfH * 0.85, C.E);
        dot(x - 0.3, y - 0.45, halfH * 0.65, C.M);
        dot(x - 0.4, y - 0.75, halfH * 0.44, C.L);
        if (halfH > 1.3 && (i % 7 < 4)) put(x - 0.4, y - 0.8, C.W);
      } else {
        dot(x, y + 0.3, halfH * 0.85, C.D);
        dot(x, y - 0.2, halfH * 0.65, C.E);
        if (i % 5 < 3) put(x, y - 0.6, C.M);
      }
    }
  }

  function render(f) {
    buf.fill(0);
    const phase = (f / P) * Math.PI * 2;

    // Back translucent-feeling airy ribbons
    drawRibbon(phase, 0, false, 1.0, 0.92);
    drawRibbon(phase, Math.PI, false, 0.82, 0.72);

    // Back orbiting leaves
    const leaves = [
      { o: 0.0, a: 0.3, sc: 0.95 },
      { o: 0.24, a: 2.0, sc: 0.85 },
      { o: 0.48, a: 3.6, sc: 1.0 },
      { o: 0.72, a: 5.1, sc: 0.88 }
    ];
    for (let i = 0; i < leaves.length; i++) {
      const lf = leaves[i];
      const u = (f / P + lf.o) % 1;
      const ang = u * Math.PI * 4 - phase + lf.a;
      if (Math.sin(ang) >= 0) continue;
      const rad = 6 + u * 14 + 2.5;
      drawLeaf(34 + Math.cos(ang) * rad, 52 - u * 33, ang + 0.5, lf.sc);
    }

    // Crisp front emerald & white wind ribbons
    drawRibbon(phase, 0, true, 1.0, 1.08);
    drawRibbon(phase, Math.PI, true, 0.84, 0.82);

    // Graceful sweeping wind-streak arcs peeling off top rim
    for (let k = 0; k < 2; k++) {
      const a0 = phase + k * Math.PI + 0.4;
      for (let j = 0; j < 14; j++) {
        const u = j / 13;
        const a = a0 + u * 1.15;
        const rad = 13 + u * 5.0;
        const px = 34 + Math.cos(a) * rad;
        const py = 18 + Math.sin(a) * 3.2 - u * 1.5;
        put(px, py, u < 0.6 ? C.W : C.L);
        if (u > 0.15 && u < 0.75) put(px, py + 1, C.M);
      }
    }

    // Crisp white motion highlights riding front spiral crests
    for (let j = 0; j < 4; j++) {
      const u = (f / P + j * 0.25) % 1;
      const y = 53 - u * 34;
      const ang = u * Math.PI * 4 - phase;
      if (Math.sin(ang) > 0.2) {
        const rad = 4.5 + Math.pow(u, 0.9) * 14.5;
        const px = 34 + Math.cos(ang) * rad;
        put(px, y - 1, C.W);
        put(px + 1, y - 1, C.W);
        put(px + 2, y - 1, C.L);
      }
    }

    // Foreground fluttering bright green leaves
    for (let i = 0; i < leaves.length; i++) {
      const lf = leaves[i];
      const u = (f / P + lf.o) % 1;
      const ang = u * Math.PI * 4 - phase + lf.a;
      if (Math.sin(ang) < 0) continue;
      const rad = 6 + u * 14 + 2.5;
      drawLeaf(34 + Math.cos(ang) * rad, 52 - u * 33, ang + 0.45, lf.sc);
    }

    outline();
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    render(f);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_wind_spiral_16bit;
},
function(){
const fx_dust_puff_16bit = (() => {
  const S = 68;
  const P = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: col("#342b3c"),
    D: col("#7a7391"),
    S: col("#a49fb8"),
    M: col("#cbcadb"),
    L: col("#eceef7"),
    W: col("#ffffff")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    buf[y * S + x] = c;
  }

  function puff(cx, cy, r) {
    if (r < 0.8) return;
    const r2 = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy > r2) continue;
        const u = dx / r, v = dy / r;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = -0.45 * u - 0.65 * v + 0.6 * z;
        let c = C.M;
        if (l > 0.72) c = C.W;
        else if (l > 0.42) c = C.L;
        else if (l > 0.08) c = C.M;
        else c = C.S;
        put(x, y, c);
      }
    }
  }

  function swirlLine(cx, cy, r, a0, dir) {
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const rad = r * (0.22 + u * 0.78);
      const a = a0 + dir * u * 3.8;
      put(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, u > 0.65 ? C.S : C.D);
    }
  }

  function outline() {
    const edge = [];
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) edge.push(i);
      }
    }
    for (let i = 0; i < edge.length; i++) buf[edge[i]] = C.K;
  }

  function render(f) {
    buf.fill(0);
    const t = (f / P) * Math.PI * 2;
    const cx = 34, cy = 36;

    // Flat shadow base skirt puff under the burst
    const puffs = [
      // Back & lower billowing puffs
      { a: Math.PI * 0.92, d0: 14, d1: 21, r0: 7.0, r1: 9.2, o: 0.05 },
      { a: Math.PI * 0.08, d0: 14, d1: 21, r0: 7.0, r1: 9.2, o: 0.55 },
      { a: Math.PI * 0.62, d0: 10, d1: 16, r0: 8.5, r1: 10.2, o: 0.28 },
      { a: Math.PI * 0.38, d0: 10, d1: 16, r0: 8.5, r1: 10.2, o: 0.78 },
      // Side expanding clouds
      { a: Math.PI * 1.18, d0: 12, d1: 20, r0: 7.5, r1: 10.0, o: 0.18 },
      { a: Math.PI * -0.18, d0: 12, d1: 20, r0: 7.5, r1: 10.0, o: 0.68 },
      // Upper crown plumes
      { a: Math.PI * 1.48, d0: 10, d1: 18, r0: 8.2, r1: 10.6, o: 0.42 },
      { a: Math.PI * 1.72, d0: 10, d1: 17, r0: 8.0, r1: 10.2, o: 0.9 }
    ];

    // Draw outer drifting mini puffs first
    for (let i = 0; i < 6; i++) {
      const u = (f / P + i * 0.165) % 1;
      const ang = i * 1.05 + 0.3;
      const rad = 18 + u * 8.5;
      const r = Math.sin(u * Math.PI) * 3.8 + 0.9;
      puff(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.82, r);
    }

    // Layered main lobes painted bottom-to-top for chunky overlapping billows
    const active = puffs.map((p, i) => {
      const k = 0.5 + 0.5 * Math.sin(t + p.o * Math.PI * 2);
      const dist = p.d0 + (p.d1 - p.d0) * k * 0.75;
      const r = p.r0 + (p.r1 - p.r0) * Math.sin(k * Math.PI * 0.85);
      const px = cx + Math.cos(p.a) * dist * 1.04;
      const py = cy + Math.sin(p.a) * dist * 0.78;
      return { px, py, r, i, k };
    });
    active.sort((a, b) => a.py - b.py);

    // Subtle dark base layer inside shadow overlap
    for (const m of active) {
      puff(m.px, m.py + 1.0, m.r * 0.97);
    }

    // Central billowing heart cloud
    const heartR = 12.2 + Math.sin(t * 2) * 1.6;
    puff(cx, cy - 1, heartR);
    puff(cx - 5, cy + 2, heartR * 0.75);
    puff(cx + 5, cy + 2, heartR * 0.75);

    // Re-paint crisp top highlight lobes & iconic cartoon curl creases
    for (let idx = 0; idx < active.length; idx++) {
      const m = active[idx];
      if (m.i >= 4) puff(m.px, m.py, m.r * 0.86);
    }

    // Crisp classic inner crease curls swirling gently
    swirlLine(cx - 12, cy - 1, 5.2, -t + 0.5, -1);
    swirlLine(cx + 12, cy, 5.2, t + 2.2, 1);
    swirlLine(cx, cy - 10, 4.8, t + 0.8, 1);
    swirlLine(cx - 1, cy + 7, 4.2, -t + 3.4, -1);

    // Flat crisp dusty underside accent along bottom
    for (let x = 18; x <= 50; x++) {
      for (let y = 45; y <= 53; y++) {
        if (buf[y * S + x] && Math.abs(x - 34) < 16) {
          if (buf[(y + 1) * S + x] === 0 || buf[(y + 2) * S + x] === 0) {
            put(x, y, C.S);
          }
        }
      }
    }

    // Crisp bright specks
    for (let i = 0; i < 4; i++) {
      const u = (f / P + i * 0.25) % 1;
      const a = i * 1.57 + 0.7 + t * 0.2;
      const rx = cx + Math.cos(a) * (17 + u * 8);
      const ry = cy + Math.sin(a) * (14 + u * 6);
      if (u < 0.75) put(rx, ry, C.W);
    }

    outline();
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    render(f);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_dust_puff_16bit;
},
function(){
const fx_hit_star_16bit = (() => {
  const S = 68;
  const P = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: col("#331222"),
    D: col("#b3222e"),
    R: col("#eb4326"),
    O: col("#ff7b1f"),
    G: col("#ffb929"),
    Y: col("#ffe84a"),
    L: col("#fff9b5"),
    W: col("#ffffff")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    buf[y * S + x] = c;
  }

  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, c);
      }
    }
  }

  function starPoly(cx, cy, count, rOutArr, rInArr, rot) {
    const pts = [];
    for (let i = 0; i < count; i++) {
      const a0 = rot + (i / count) * Math.PI * 2;
      const a1 = a0 + Math.PI / count;
      pts.push([cx + Math.cos(a0) * rOutArr[i % rOutArr.length], cy + Math.sin(a0) * rOutArr[i % rOutArr.length]]);
      pts.push([cx + Math.cos(a1) * rInArr[i % rInArr.length], cy + Math.sin(a1) * rInArr[i % rInArr.length]]);
    }
    return pts;
  }

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function outline() {
    const edge = [];
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) edge.push(i);
      }
    }
    for (let i = 0; i < edge.length; i++) buf[edge[i]] = C.K;
  }

  function render(f) {
    buf.fill(0);
    const t = (f / P) * Math.PI * 2;
    const cx = 34, cy = 34;
    const pulse = 0.80 + 0.12 * Math.sin(t * 2);
    const rot = Math.sin(t) * 0.14;

    // Subtle flying speed sparks around perimeter
    const sparks = [
      { a: 0.28, o: 0.0, len: 5 },
      { a: 0.92, o: 0.42, len: 4 },
      { a: 1.72, o: 0.18, len: 6 },
      { a: 2.38, o: 0.65, len: 4 },
      { a: 3.08, o: 0.3, len: 5 },
      { a: 3.82, o: 0.8, len: 4 },
      { a: 4.55, o: 0.52, len: 6 },
      { a: 5.38, o: 0.12, len: 5 }
    ];
    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i];
      const u = (f / P + s.o) % 1;
      const d0 = 14 + u * 7.5;
      const d1 = d0 + s.len * (1 - u * 0.45) * 0.85;
      const ca = Math.cos(s.a), sa = Math.sin(s.a);
      seg(cx + ca * d0, cy + sa * d0, cx + ca * d1, cy + sa * d1, i % 2 ? C.O : C.Y);
      put(cx + ca * d0, cy + sa * d0, C.W);
    }

    // Outer dynamic crimson-orange spiky burst
    const outR = [27, 19, 25, 21, 28, 18, 24, 20, 26, 19].map(v => v * pulse);
    const inR = [10, 9, 11, 9, 10, 9, 11, 9, 10, 9].map(v => v * pulse);
    poly(starPoly(cx, cy, 10, outR, inR, rot), C.D);

    // Inner bright scarlet/orange layer slightly smaller
    const outR2 = [25, 17, 23, 19, 26, 16, 22, 18, 24, 17].map(v => v * pulse);
    const inR2 = [9, 8, 10, 8, 9, 8, 10, 8, 9, 8].map(v => v * pulse);
    poly(starPoly(cx - 0.3, cy - 0.3, 10, outR2, inR2, rot), C.R);

    // Orange & golden sharp spikes
    const outR3 = [21, 14, 19, 16, 22, 13, 19, 15, 20, 14].map(v => v * pulse);
    const inR3 = [8, 7, 8, 7, 8, 7, 8, 7, 8, 7].map(v => v * pulse);
    poly(starPoly(cx, cy, 10, outR3, inR3, rot), C.O);

    const outR4 = [17, 11, 16, 13, 18, 11, 15, 12, 16, 11].map(v => v * pulse);
    const inR4 = [6.5, 6, 7, 6, 6.5, 6, 7, 6, 6.5, 6].map(v => v * pulse);
    poly(starPoly(cx, cy, 10, outR4, inR4, rot + 0.04), C.G);

    // Yellow sharp star
    const yOut = [14.5, 9.5, 14.0, 9.5, 14.5, 9.5, 14.0, 9.5].map(v => v * (0.94 + 0.1 * Math.cos(t * 2)));
    const yIn = [5.2, 5.2, 5.2, 5.2, 5.2, 5.2, 5.2, 5.2].map(v => v * pulse);
    poly(starPoly(cx, cy, 8, yOut, yIn, -rot * 0.5), C.Y);

    // Pure incandescent white 4-point primary cross star
    const wPulse = 0.92 + 0.14 * Math.sin(t * 2 + 0.8);
    const wLong = 13.0 * wPulse;
    const wDiag = 7.6 * wPulse;
    poly(starPoly(cx, cy, 8, [wLong, wDiag, wLong, wDiag, wLong, wDiag, wLong, wDiag], [3.6, 3.6, 3.6, 3.6, 3.6, 3.6, 3.6, 3.6], -rot * 0.4), C.L);
    poly(starPoly(cx, cy, 4, [wLong * 0.82, wLong * 0.82, wLong * 0.82, wLong * 0.82], [3.0, 3.0, 3.0, 3.0], -rot * 0.4), C.W);

    // Expanding broken shockwave ring accent
    const shockR = 12 + ((f % 12) / 12) * 11;
    if (shockR < 23) {
      for (let i = 0; i < 4; i++) {
        const a0 = i * (Math.PI / 2) + 0.35 + (f / P) * 0.6;
        for (let k = 0; k < 6; k++) {
          const a = a0 + k * 0.08;
          const px = cx + Math.cos(a) * shockR;
          const py = cy + Math.sin(a) * shockR;
          put(px, py, k === 0 || k === 5 ? C.Y : C.W);
        }
      }
    }

    outline();
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    render(f);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_hit_star_16bit;
},
function(){
const bld_cottage_straw_16bit = (() => {
  const S = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    // Thatch straw ramp
    T0: col("#4d2a16"),
    T1: col("#7a441d"),
    T2: col("#ab6824"),
    T3: col("#d49231"),
    T4: col("#f0bc4d"),
    T5: col("#ffe07d"),
    // Plaster wall
    P0: col("#ab9782"),
    P1: col("#cfc0ab"),
    P2: col("#ebe0cc"),
    P3: col("#fff7e8"),
    // Wood timber
    W0: col("#422316"),
    W1: col("#693923"),
    W2: col("#945534"),
    W3: col("#bd7748"),
    // Stone foundation & chimney
    S0: col("#4f4859"),
    S1: col("#736b7e"),
    S2: col("#9c95a6"),
    S3: col("#c5c0cf"),
    // Glass & sky sheen
    G0: col("#233b5c"),
    G1: col("#3d76ad"),
    G2: col("#7ec4f0"),
    G3: col("#dff6ff"),
    // Grass accents
    V0: col("#24592c"),
    V1: col("#3e8738"),
    V2: col("#70bd46"),
    // Smoke
    M0: col("#a49fb5"),
    M1: col("#d2d3e3"),
    M2: col("#f7f9ff"),
    Y: col("#ffdf66")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    buf[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }

  function dot(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }

  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, c);
      }
    }
  }

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function outline() {
    const edge = [];
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) edge.push(i);
      }
    }
    for (let i = 0; i < edge.length; i++) buf[edge[i]] = C.K;
  }

  function render(f) {
    buf.fill(0);

    // Rising cozy smoke puffs from stone chimney (behind ridge)
    const smokeStart = [19, 13];
    for (let k = 0; k < 4; k++) {
      const u = (f / P + k * 0.25) % 1;
      const sx = smokeStart[0] + u * 6.5 + Math.sin(u * Math.PI * 2 + k) * 1.6;
      const sy = smokeStart[1] - u * 9.0;
      const r = 1.6 + Math.sin(u * Math.PI) * 2.2;
      if (sy >= 5) {
        dot(sx, sy + 0.5, r, C.M0);
        dot(sx - 0.3, sy, r * 0.86, C.M1);
        dot(sx - 0.6, sy - 0.5, r * 0.56, C.M2);
      }
    }

    // Small stone chimney at left-rear of roof
    rect(16, 15, 7, 11, C.S1);
    rect(16, 15, 3, 11, C.S2);
    rect(21, 15, 2, 11, C.S0);
    rect(15, 14, 9, 2, C.S3);
    rect(15, 16, 9, 1, C.S0);
    put(18, 19, C.S0); put(20, 22, C.S0);

    // Walls: left shaded side wall (13..28) and front cream plaster wall (28..54)
    poly([[13, 35], [29, 35], [29, 55], [13, 55]], C.P1);
    rect(13, 35, 16, 2, C.P0); // eaves shadow
    rect(13, 35, 2, 20, C.P0);
    // Subtle plaster texture on side wall
    put(16, 49, C.P0); put(25, 48, C.P0); put(23, 52, C.P0);

    // Front gable wall
    poly([[28, 34], [54, 34], [54, 55], [28, 55]], C.P2);
    rect(29, 37, 24, 15, C.P3);
    rect(28, 34, 26, 3, C.P1); // under-eave shadow
    rect(28, 34, 2, 21, C.P1);
    // Corner plaster spots
    put(52, 41, C.P1); put(51, 50, C.P1); put(31, 46, C.P1);

    // Chunky timber framing posts
    rect(13, 35, 2, 20, C.W1);
    rect(28, 34, 2, 21, C.W2); rect(28, 34, 1, 21, C.W1);
    rect(52, 34, 2, 21, C.W2); rect(53, 34, 1, 21, C.W0);
    rect(13, 50, 41, 1, C.W1);

    // Stone cobblestone foundation course along base
    rect(12, 52, 43, 5, C.S1);
    rect(12, 52, 43, 1, C.S2);
    rect(12, 56, 43, 1, C.S0);
    for (let x = 14; x < 54; x += 6) {
      rect(x, 53, 4, 2, (x % 12 === 2) ? C.S2 : C.S3);
      rect(x + 4, 53, 1, 3, C.S0);
      if (x + 2 < 54) rect(x + 2, 55, 3, 1, C.S2);
    }

    // Side wall cute round pane casement
    dot(20.5, 43.5, 4.4, C.W1);
    dot(20.5, 43.5, 3.6, C.W2);
    dot(20.5, 43.5, 2.7, C.G0);
    dot(20.0, 43.0, 2.3, C.G1);
    put(19, 42, C.G2); put(20, 42, C.G3); put(19, 43, C.G2);
    // Warm candlelight twinkle softly inside
    if (Math.sin(f / P * Math.PI * 2) > -0.3) put(21, 44, C.Y);
    seg(18, 43, 23, 43, C.W1);
    seg(20, 41, 20, 46, C.W1);
    // Little wooden sill
    rect(16, 47, 9, 2, C.W2);
    rect(16, 48, 9, 1, C.W0);

    // Front arched wooden door
    rect(34, 41, 10, 14, C.W0);
    dot(38.5, 41.5, 4.9, C.W0);
    rect(35, 42, 8, 13, C.W2);
    dot(38.5, 42.0, 3.9, C.W2);
    // Door plank seams & light edge
    seg(37, 39, 37, 54, C.W1);
    seg(40, 39, 40, 54, C.W1);
    seg(35, 42, 35, 53, C.W3);
    // Iron hinge & brass doorknob
    rect(35, 44, 2, 1, C.S0);
    rect(35, 51, 2, 1, C.S0);
    put(41, 48, C.Y);
    put(42, 48, C.T1);
    // Stone doorstep
    rect(32, 55, 14, 3, C.S2);
    rect(33, 55, 12, 1, C.S3);
    rect(32, 57, 14, 1, C.S0);

    // Front round pane beside door
    dot(48, 44, 3.5, C.W1);
    dot(48, 44, 2.7, C.W3);
    dot(48, 44, 2.0, C.G1);
    put(47, 43, C.G3); put(48, 43, C.G2);
    seg(46, 44, 50, 44, C.W1);
    seg(48, 42, 48, 46, C.W1);

    // Little greenery tufts framing the foundation
    const bushes = [[11, 56], [14, 57], [53, 56], [56, 56]];
    for (const [bx, by] of bushes) {
      dot(bx, by, 2.8, C.V0);
      dot(bx - 0.5, by - 0.6, 2.0, C.V1);
      put(bx - 1, by - 1, C.V2);
    }

    // Thick golden thatched roof overhanging walls
    poly([[18, 19], [46, 19], [59, 36], [57, 39], [8, 39], [7, 35]], C.T2);
    // Upper sunlit golden thatch slope
    poly([[18, 19], [46, 19], [54, 29], [12, 29]], C.T3);
    poly([[19, 19], [45, 19], [49, 24], [15, 24]], C.T4);
    // Right/side darker thatch pitch
    poly([[46, 19], [59, 36], [57, 39], [44, 38], [39, 26]], C.T1);
    // Vertical straw grooves & layered bundle texture
    for (let x = 10; x <= 56; x += 3) {
      const topX = 18 + (x - 8) * 28 / 50;
      const lit = x < 42;
      seg(topX, 20, x, 37, lit ? C.T2 : C.T0);
      seg(topX + 1, 21, x + 1, 35, lit ? C.T4 : C.T2);
      if (lit && x % 6 === 1) seg(topX + 1, 21, x, 28, C.T5);
    }
    // Stepped thick straw tier ridge around middle of roof
    for (let x = 10; x <= 56; x++) {
      const dip = (x % 4 === 0 || x % 4 === 1) ? 1 : 0;
      put(x, 28 + dip, x < 43 ? C.T1 : C.T0);
      put(x, 29 + dip, x < 43 ? C.T2 : C.T1);
      put(x, 27 + dip, x < 40 ? C.T4 : C.T2);
    }
    // Scalloped drooping straw eaves along bottom rim
    for (let x = 8; x <= 58; x++) {
      const scallop = Math.round(Math.sin(x * 0.9) * 1.1);
      const ey = 37 + scallop;
      put(x, ey, x < 43 ? C.T1 : C.T0);
      put(x, ey + 1, C.T0);
      if (x % 3 === 0) put(x, ey - 1, x < 43 ? C.T4 : C.T2);
    }
    // Thick ridge cap logs & crisscross wooden ridge bindings
    rect(17, 17, 30, 3, C.T1);
    rect(17, 17, 30, 2, C.T3);
    rect(18, 17, 28, 1, C.T5);
    for (const bx of [21, 27, 33, 39, 43]) {
      seg(bx - 1, 16, bx + 2, 19, C.W1);
      seg(bx + 2, 16, bx - 1, 19, C.W2);
    }

    // Small glowing attic gable dormer peephole tucked near center front
    dot(34, 30, 4.0, C.T0);
    dot(34, 30, 3.0, C.W2);
    dot(34, 30, 2.0, C.G1);
    put(33, 29, C.G3);
    if (Math.cos(f / P * Math.PI * 2) > 0) put(34, 31, C.Y);

    outline();
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    render(f);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_cottage_straw_16bit;
},
function(){
const bld_brick_house_16bit = (() => {
  const S = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    // Brick walls
    B0: col("#5e2423"),
    B1: col("#8a342c"),
    B2: col("#b84b36"),
    B3: col("#d66847"),
    B4: col("#e68a63"),
    M: col("#c9ae97"),
    // Blue gable roof
    R0: col("#172545"),
    R1: col("#243d70"),
    R2: col("#365da1"),
    R3: col("#5485c9"),
    R4: col("#86b8f0"),
    // Stone quoins & base
    S0: col("#504c5c"),
    S1: col("#787387"),
    S2: col("#a4a0b3"),
    S3: col("#d4d1e0"),
    // Wood door & boxes
    W0: col("#3d2219"),
    W1: col("#693926"),
    W2: col("#945534"),
    W3: col("#bd7b4b"),
    // Warm lit panes
    L0: col("#9e4b1c"),
    L1: col("#e08b26"),
    L2: col("#ffca4a"),
    L3: col("#fff2a6"),
    // Flowers & foliage
    G0: col("#24592c"),
    G1: col("#3f8a39"),
    G2: col("#73c44b"),
    F1: col("#f04f6b"),
    F2: col("#ffda47"),
    F3: col("#ff94b8"),
    // Chimney smoke
    Q0: col("#a19eb5"),
    Q1: col("#d3d5e6"),
    Q2: col("#f7faff")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    buf[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }

  function dot(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }

  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, c);
      }
    }
  }

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function outline() {
    const edge = [];
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) edge.push(i);
      }
    }
    for (let i = 0; i < edge.length; i++) buf[edge[i]] = C.K;
  }

  function bricks(x0, y0, x1, y1, side) {
    for (let y = y0; y <= y1; y++) {
      const row = Math.floor((y - y0) / 3);
      const mortarY = ((y - y0) % 3) === 2;
      const offset = (row % 2) * 3;
      for (let x = x0; x <= x1; x++) {
        if (mortarY) { put(x, y, side ? C.B0 : C.B1); continue; }
        const mortarX = ((x - x0 + offset) % 6) === 5;
        if (mortarX) { put(x, y, side ? C.B0 : C.B1); continue; }
        const bId = Math.floor((x - x0 + offset) / 6) * 7 + row * 13;
        if (side) {
          put(x, y, bId % 3 === 0 ? C.B1 : C.B2);
        } else {
          put(x, y, bId % 5 === 0 ? C.B4 : bId % 2 === 0 ? C.B3 : C.B2);
        }
      }
    }
  }

  function litPane(x, y, w, h, warm) {
    rect(x - 1, y - 1, w + 2, h + 2, C.S3);
    rect(x - 1, y + h, w + 2, 1, C.S1);
    rect(x, y, w, h, C.L0);
    rect(x + 1, y + 1, w - 2, h - 2, warm ? C.L2 : C.L1);
    rect(x + 1, y + 1, Math.max(2, w - 4), Math.max(2, h - 4), warm ? C.L3 : C.L2);
    // Cross muntins
    seg(x + Math.floor(w / 2), y, x + Math.floor(w / 2), y + h - 1, C.W1);
    seg(x, y + Math.floor(h / 2), x + w - 1, y + Math.floor(h / 2), C.W1);
  }

  function flowerBox(x, y, w) {
    rect(x, y, w, 3, C.W2);
    rect(x, y + 2, w, 1, C.W0);
    rect(x, y - 1, w, 1, C.G1);
    for (let i = 0; i < w; i += 2) {
      put(x + i, y - 2, i % 4 === 0 ? C.G2 : C.G1);
      if (i > 0 && i < w - 1) {
        const fc = i % 6 === 2 ? C.F1 : i % 6 === 4 ? C.F2 : C.F3;
        put(x + i, y - 2, fc);
        put(x + i, y - 1, C.G0);
      }
    }
  }

  function render(f) {
    buf.fill(0);
    const t = (f / P) * Math.PI * 2;
    const glow = Math.sin(t * 2) > -0.1;

    // Chimney smoke drifting gently
    for (let k = 0; k < 4; k++) {
      const u = (f / P + k * 0.25) % 1;
      const sx = 46 + u * 5.0 + Math.sin(u * Math.PI * 2 + k) * 1.4;
      const sy = 13 - u * 8.0;
      const r = 1.5 + Math.sin(u * Math.PI) * 2.0;
      if (sy >= 5) {
        dot(sx, sy + 0.4, r, C.Q0);
        dot(sx - 0.3, sy, r * 0.85, C.Q1);
        dot(sx - 0.5, sy - 0.4, r * 0.52, C.Q2);
      }
    }

    // Brick chimney behind right slope
    rect(42, 13, 8, 13, C.B1);
    rect(42, 13, 4, 13, C.B2);
    rect(41, 12, 10, 2, C.S3);
    rect(41, 14, 10, 1, C.S0);
    for (let y = 16; y < 24; y += 3) rect(42, y, 8, 1, C.B0);

    // Side shaded brick wall (x=14..28) & front lit brick facade (x=28..53)
    bricks(14, 34, 27, 55, true);
    bricks(28, 34, 53, 55, false);
    // Triangular gable brick wall above front facade
    for (let y = 21; y <= 34; y++) {
      const half = Math.round((y - 20) * 13 / 14);
      const x0 = Math.max(28, 40 - half);
      const x1 = Math.min(53, 40 + half);
      for (let x = x0; x <= x1; x++) {
        const mortar = ((y - 21) % 3 === 2) || (((x + Math.floor(y / 3) * 3) % 6) === 5);
        put(x, y, mortar ? C.B1 : (x % 4 === 0 ? C.B3 : C.B2));
      }
    }

    // Under-eave dark shadow bands
    rect(14, 34, 14, 2, C.B0);
    rect(28, 34, 26, 2, C.B0);

    // Pale stone corner quoins on all three vertical corners
    for (let y = 34; y < 54; y += 4) {
      rect(13, y, 3, 3, C.S2); put(13, y, C.S3); rect(13, y + 3, 3, 1, C.S0);
      rect(27, y, 3, 3, C.S2); put(27, y, C.S3); rect(27, y + 3, 3, 1, C.S0);
      rect(52, y, 3, 3, C.S1); put(52, y, C.S2); rect(52, y + 3, 3, 1, C.S0);
    }

    // Solid stone foundation base
    rect(12, 54, 44, 4, C.S1);
    rect(12, 54, 44, 1, C.S3);
    rect(12, 57, 44, 1, C.S0);
    for (let x = 15; x < 54; x += 6) put(x, 55, C.S0);

    // Side wall warm lit pane + flower box
    litPane(18, 39, 6, 7, glow);
    flowerBox(17, 48, 8);

    // Front gable small round attic pane
    dot(40, 29, 3.0, C.S3);
    dot(40, 29, 2.0, glow ? C.L2 : C.L1);
    put(40, 29, C.L3);

    // Front paneled wooden door
    rect(32, 41, 9, 14, C.W0);
    rect(33, 42, 7, 13, C.W2);
    rect(34, 43, 5, 4, C.W1);
    rect(34, 49, 5, 4, C.W1);
    put(39, 48, C.L2);
    rect(31, 55, 11, 2, C.S2);
    rect(31, 55, 11, 1, C.S3);

    // Front right large pane + overflowing flower box
    litPane(44, 40, 6, 7, glow);
    flowerBox(43, 49, 8);

    // Steep blue tiled gable roof
    // Left roof slope (visible main roof surface)
    poly([[20, 17], [40, 17], [28, 35], [9, 35]], C.R2);
    poly([[20, 17], [40, 17], [34, 26], [14, 26]], C.R3);
    // Shingle tile pattern
    for (let y = 18; y < 35; y++) {
      const row = Math.floor((y - 18) / 3);
      const tProg = (y - 17) / 18;
      const lx = Math.round(20 - tProg * 11);
      const rx = Math.round(40 - tProg * 12);
      const seam = ((y - 18) % 3) === 2;
      for (let x = lx; x <= rx; x++) {
        if (seam) put(x, y, C.R1);
        else if ((x + row * 2) % 4 === 0) put(x, y, C.R1);
        else if (y < 23 && x % 2 === 0) put(x, y, C.R4);
      }
    }
    // Right gable overhang bargeboard facing viewer
    seg(40, 17, 56, 34, C.R0);
    seg(39, 17, 55, 34, C.R2);
    seg(38, 17, 54, 34, C.R3);
    seg(40, 16, 41, 16, C.R4);
    // Fill clean interior triangular gable tuck so roof meets facade flush
    seg(40, 19, 53, 33, C.R1);
    // Ridge beam
    rect(19, 16, 22, 2, C.R4);
    rect(19, 17, 22, 1, C.R1);
    // Bottom eave lip
    rect(9, 34, 20, 2, C.R0);
    rect(10, 34, 18, 1, C.R1);

    // Shrubs at corners
    for (const [bx, by] of [[11, 56], [56, 56]]) {
      dot(bx, by, 2.5, C.G0);
      dot(bx - 0.5, by - 0.5, 1.8, C.G1);
      put(bx - 1, by - 1, C.G2);
    }

    outline();
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    render(f);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_brick_house_16bit;
},
function(){
const bld_bakery_shop_16bit = (() => {
  const S = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    // Roof chocolate slate
    T0: col("#3d2224"),
    T1: col("#613734"),
    T2: col("#8a5144"),
    T3: col("#b06e58"),
    // Cream stucco wall
    W0: col("#b89c84"),
    W1: col("#d9c2aa"),
    W2: col("#f0dfcc"),
    W3: col("#fff6eb"),
    // Red & white awning
    A0: col("#8f1c2b"),
    A1: col("#c92a38"),
    A2: col("#f04d46"),
    C0: col("#d4c0ad"),
    C1: col("#fff5e8"),
    // Bread & croissant golds
    B0: col("#6e3616"),
    B1: col("#a6571f"),
    B2: col("#d9832b"),
    B3: col("#f7b848"),
    B4: col("#ffe082"),
    // Wood trim & door
    D0: col("#422316"),
    D1: col("#703e26"),
    D2: col("#9c5b36"),
    // Shop glass & interior glow
    G0: col("#2d3c57"),
    G1: col("#5e422e"),
    G2: col("#8f6239"),
    G3: col("#c9f0ff"),
    // Stone base
    S0: col("#544d5c"),
    S1: col("#827a8c"),
    S2: col("#b5afc0"),
    // Steam
    M0: col("#ada6bd"),
    M1: col("#dcdbea"),
    M2: col("#fafbff"),
    I: col("#3a3a4a")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    buf[y * S + x] = c;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }

  function dot(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }

  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, c);
      }
    }
  }

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function outline() {
    const edge = [];
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) edge.push(i);
      }
    }
    for (let i = 0; i < edge.length; i++) buf[edge[i]] = C.K;
  }

  function drawCroissant(cx, cy) {
    // Plump golden hanging croissant sign
    for (let dx = -4; dx <= 4; dx++) {
      const arch = -Math.round((1 - (dx * dx) / 18) * 1.8);
      const thick = Math.abs(dx) < 2 ? 2 : Math.abs(dx) < 4 ? 1 : 0;
      for (let dy = -thick; dy <= thick; dy++) {
        let c = C.B2;
        if (dy < 0) c = C.B4;
        else if (dy === 0) c = C.B3;
        else c = C.B1;
        if (Math.abs(dx) === 2) c = C.B0;
        put(cx + dx, cy + arch + dy, c);
      }
    }
  }

  function render(f) {
    buf.fill(0);
    const t = (f / P) * Math.PI * 2;
    const swing = Math.round(Math.sin(t) * 1.4);

    // Rising sweet baking steam puffs from stone chimney
    for (let k = 0; k < 4; k++) {
      const u = (f / P + k * 0.25) % 1;
      const sx = 24 + u * 5.2 + Math.sin(u * Math.PI * 2 + k) * 1.5;
      const sy = 14 - u * 8.5;
      const r = 1.6 + Math.sin(u * Math.PI) * 2.2;
      if (sy >= 5) {
        dot(sx, sy + 0.5, r, C.M0);
        dot(sx - 0.3, sy, r * 0.84, C.M1);
        dot(sx - 0.5, sy - 0.5, r * 0.5, C.M2);
      }
    }

    // Brick oven chimney
    rect(21, 14, 7, 11, C.T1);
    rect(21, 14, 3, 11, C.T2);
    rect(20, 13, 9, 2, C.S2);
    rect(20, 15, 9, 1, C.S0);

    // Main bakery building body (warm cream plaster)
    rect(16, 28, 37, 29, C.W1);
    rect(17, 28, 35, 29, C.W2);
    rect(18, 30, 32, 24, C.W3);
    rect(16, 28, 37, 2, C.W0);

    // Lower wainscot stone/wood trim
    rect(15, 53, 39, 4, C.S1);
    rect(15, 53, 39, 1, C.S2);
    rect(15, 56, 39, 1, C.S0);
    for (let x = 18; x < 52; x += 6) put(x, 54, C.S0);

    // Left vertical corner pilaster & right pilaster
    rect(16, 28, 2, 25, C.W0);
    rect(51, 28, 2, 25, C.W0);

    // Upper cute dormer roof gables / chocolate tiled roof
    poly([[12, 29], [57, 29], [51, 17], [18, 17]], C.T1);
    poly([[14, 28], [55, 28], [50, 18], [19, 18]], C.T2);
    for (let y = 18; y < 29; y++) {
      const seam = ((y - 18) % 3) === 2;
      const row = Math.floor((y - 18) / 3);
      for (let x = 13; x <= 56; x++) {
        const minX = 18 - (y - 17) * 0.5;
        const maxX = 51 + (y - 17) * 0.5;
        if (x < minX || x > maxX) continue;
        if (seam) put(x, y, C.T0);
        else if ((x + row * 2) % 4 === 0) put(x, y, C.T0);
        else if (y < 21) put(x, y, C.T3);
      }
    }
    rect(18, 16, 33, 2, C.T3);
    rect(12, 28, 45, 2, C.T0);

    // Big bakery display pane filled with golden bread loaves!
    rect(21, 39, 18, 13, C.D1);
    rect(22, 40, 16, 11, C.G1);
    rect(22, 40, 16, 4, C.G2);
    // Wooden shelves inside
    rect(22, 45, 16, 1, C.D0);
    rect(22, 50, 16, 1, C.D0);
    // Top shelf loaves (round boule & baguette)
    dot(25, 43.5, 2.0, C.B2); put(24, 42, C.B4);
    dot(30, 43.5, 2.0, C.B3); put(29, 42, C.B4); put(31, 44, C.B1);
    rect(33, 42, 4, 2, C.B2); put(34, 42, C.B4);
    // Bottom shelf pastries (croissant & cream buns)
    rect(23, 48, 4, 2, C.B3); put(24, 47, C.B4); put(25, 49, C.B1);
    dot(30, 48.5, 1.8, C.B2); put(29, 47, C.B4);
    dot(35, 48.5, 1.8, C.B3); put(34, 47, C.B4);
    // Crisp diagonal glass reflection streak
    seg(23, 49, 29, 41, C.G3);
    seg(34, 49, 37, 45, C.G3);
    // Sill under display
    rect(20, 51, 20, 2, C.D2);
    rect(20, 52, 20, 1, C.D0);

    // Paneled wooden bakery door with oval pane
    rect(41, 39, 9, 15, C.D0);
    rect(42, 40, 7, 14, C.D2);
    dot(45.5, 44.0, 2.2, C.G0);
    dot(45.5, 44.0, 1.5, C.B4);
    put(45, 43, C.G3);
    rect(43, 48, 5, 4, C.D1);
    put(47, 47, C.B4); // brass knob
    rect(40, 54, 11, 3, C.S2);
    rect(40, 54, 11, 1, C.W3);

    // Red & white striped curved awning projecting over storefront
    for (let x = 14; x <= 55; x++) {
      const stripe = Math.floor((x - 14) / 4) % 2 === 0;
      const colTop = stripe ? C.A2 : C.C1;
      const colMid = stripe ? C.A1 : C.C1;
      const colBot = stripe ? C.A0 : C.C0;
      for (let y = 30; y <= 38; y++) {
        if (y === 30) put(x, y, colTop);
        else if (y < 36) put(x, y, y < 34 ? colTop : colMid);
        else if (y === 36) put(x, y, colBot);
        else {
          // Scalloped hanging valance
          const drop = ((x - 14) % 4 === 1 || (x - 14) % 4 === 2) ? 1 : 0;
          if (y === 37 || (y === 38 && drop)) put(x, y, colBot);
        }
      }
    }
    // Thin dark crease between stripes near front bend
    for (let x = 14; x <= 55; x++) put(x, 35, (Math.floor((x - 14) / 4) % 2 === 0) ? C.A0 : C.C0);

    // Wrought-iron bracket on left wall holding swinging croissant sign!
    rect(6, 32, 10, 2, C.I);
    seg(12, 33, 16, 37, C.I);
    put(6, 31, C.B3);
    // Swinging chains & bright cream sign plaque + golden croissant
    const signX = 9 + swing;
    seg(8, 34, signX - 2, 38, C.I);
    seg(12, 34, signX + 2, 38, C.I);
    rect(signX - 5, 38, 11, 9, C.D1);
    rect(signX - 4, 39, 9, 7, C.W3);
    put(signX - 5, 38, C.D0); put(signX + 5, 38, C.D0);
    put(signX - 5, 46, C.D0); put(signX + 5, 46, C.D0);
    drawCroissant(signX, 42);

    outline();
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    render(f);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_bakery_shop_16bit;
},
function(){
const bld_stone_arch_bridge_16bit = (() => {
  const S = 68;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: col("#251728"),
    // Stone masonry ramp
    S0: col("#423f54"),
    S1: col("#66647d"),
    S2: col("#8e8da6"),
    S3: col("#b8b9cf"),
    S4: col("#dfe1f0"),
    // Warm sunlit capstone accent
    A0: col("#7a6b65"),
    A1: col("#a8988f"),
    A2: col("#d4c6bc"),
    // Moss & grass tufts
    M0: col("#23542d"),
    M1: col("#3d823b"),
    M2: col("#6ec24f"),
    F1: col("#ff82a8"),
    // River water ramp
    W0: col("#163f78"),
    W1: col("#2268b0"),
    W2: col("#3799d9"),
    W3: col("#70ccfa"),
    W4: col("#d9f6ff"),
    W5: col("#ffffff")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    buf[y * S + x] = c;
  }

  function dot(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }

  function outline() {
    const edge = [];
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) edge.push(i);
      }
    }
    for (let i = 0; i < edge.length; i++) buf[edge[i]] = C.K;
  }

  function render(f) {
    buf.fill(0);
    const t = (f / P) * Math.PI * 2;
    const shift = (f / P) * 24;

    // 1. Clear blue river band underneath and slightly flowing through arch
    for (let y = 41; y <= 57; y++) {
      const k = (y - 41) / 16;
      const halfW = 28 - Math.pow(Math.max(0, k - 0.55) / 0.45, 2) * 5;
      const lx = Math.round(34 - halfW);
      const rx = Math.round(34 + halfW);
      for (let x = lx; x <= rx; x++) {
        let c = y < 44 ? C.W1 : y < 49 ? C.W2 : y < 54 ? C.W1 : C.W0;
        // Soft arch shadow over the river center
        if (y < 46 && Math.abs(x - 34) < 12) c = C.W0;
        put(x, y, c);
      }
    }

    // Animated flowing current ripples & glistening sunlight glints
    for (let row = 0; row < 5; row++) {
      const wy = 45 + row * 2.5;
      for (let i = 0; i < 4; i++) {
        const wx = 12 + ((i * 15 + shift * (row % 2 ? 1.0 : 1.5) + row * 7) % 44);
        const len = 4 + (i % 2) * 2;
        for (let dx = 0; dx < len; dx++) {
          const px = Math.round(wx + dx);
          if (px >= 10 && px <= 57 && buf[Math.round(wy) * S + px]) {
            const c = (dx === 1 || dx === 2) && (row === 1 || row === 2) ? C.W4 : C.W3;
            put(px, wy, c);
          }
        }
      }
    }
    // Twinkling water sparkles
    const sparkles = [[25, 48, 0], [38, 50, 12], [31, 52, 24], [44, 49, 36]];
    for (const [sx, sy, at] of sparkles) {
      const dt = (f - at + P) % P;
      if (dt < 8) {
        const sxm = sx + Math.round(Math.sin(t) * 2);
        put(sxm, sy, C.W5);
        if (dt > 1 && dt < 6) {
          put(sxm - 1, sy, C.W4); put(sxm + 1, sy, C.W4);
        }
      }
    }

    // 2. Main stone humpback arch bridge body
    for (let x = 6; x <= 62; x++) {
      const u = (x - 34) / 28; // -1..1
      const topY = Math.round(21 + u * u * 13); // arched parapet top
      const botY = 47;
      for (let y = topY; y <= botY; y++) {
        // Semicircular arch opening under bridge center
        const adx = (x - 34) / 14.5;
        const ady = (y - 45) / 13.0;
        const dist = Math.hypot(adx, ady);
        if (y <= 45 && dist < 1.0) {
          // Dark underside soffit depth bevel along upper curve
          if (dist > 0.85 && y < 44) put(x, y, C.S0);
          continue;
        }
        if (y > 45 && Math.abs(x - 34) < 14) continue;

        // Parapet rounded capstone rail (top 4 px)
        if (y < topY + 4) {
          const joint = (x % 6 === 0);
          let c = y === topY ? C.S4 : y === topY + 1 ? C.A2 : y === topY + 2 ? C.A1 : C.S0;
          if (joint) c = C.S0;
          put(x, y, c);
          continue;
        }

        // Coping rim shadow under rail
        if (y === topY + 4) {
          put(x, y, C.S0);
          continue;
        }

        // Arch ring radial voussoir stones!
        if (dist >= 1.0 && dist <= 1.28 && y <= 46) {
          const ang = Math.atan2(ady, adx);
          const seam = Math.abs(Math.sin(ang * 9.5)) < 0.14;
          const idx = Math.floor((ang + Math.PI) * 9.5 / Math.PI);
          let c = idx % 2 === 0 ? C.S3 : C.S2;
          if (dist > 1.22 || seam) c = C.S0;
          else if (dist < 1.07 && y < 38) c = C.S4;
          put(x, y, c);
          continue;
        }

        // Rounded ashlar stone courses on piers & spandrels
        const row = Math.floor((y - 24) / 4);
        const offset = (row % 2) * 3;
        const mortH = ((y - 24) % 4) === 3;
        const mortV = ((x + offset) % 7) === 6;
        if (mortH || mortV) {
          put(x, y, C.S0);
        } else {
          const hash = (Math.floor((x + offset) / 7) * 11 + row * 7) & 3;
          let c = hash === 0 ? C.S3 : hash === 3 ? C.S1 : C.S2;
          if (y > 43) c = C.S1; // damp waterline darkening
          if (y > 45) c = C.S0;
          put(x, y, c);
        }
      }
    }

    // Small decorative stone bollards along ends & apex
    for (const bx of [8, 34, 60]) {
      const u = (bx - 34) / 28;
      const by = Math.round(21 + u * u * 13);
      for (let dy = -3; dy <= 1; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          let c = dy < -1 ? C.S4 : dy < 1 ? C.S2 : C.S1;
          if (dx === 2) c = C.S0;
          put(bx + dx, by + dy, c);
        }
      }
      dot(bx, by - 3.5, 1.4, C.S4);
    }

    // White gentle foam lapping around the two stone piers
    const foamBob = Math.round(Math.sin(t * 2) * 0.6);
    for (const px of [12, 50]) {
      for (let i = 0; i < 8; i++) {
        put(px + i, 46 + (i % 3 === 0 ? foamBob : 0), i % 2 === 0 ? C.W4 : C.W5);
      }
    }

    // Grassy/mossy bank tufts hugging bridge abutments
    const mossSpots = [[8, 43], [11, 45], [57, 43], [59, 45], [16, 39], [51, 38]];
    for (const [mx, my] of mossSpots) {
      dot(mx, my, 2.6, C.M0);
      dot(mx - 0.5, my - 0.6, 1.9, C.M1);
      put(mx - 1, my - 1, C.M2);
    }
    put(8, 42, C.F1);
    put(58, 44, C.F1);

    outline();
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    render(f);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_stone_arch_bridge_16bit;
}
]);
