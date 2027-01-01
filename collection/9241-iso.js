window.pixelBatch("9241-iso",[
function(){
const veh_propeller_biplane_iso = (() => {
  const S = 80, N = 24;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#21172b");
  const BLUE = ramp("#16396b", "#235da8", "#3b89db", "#6ec0fa", "#bce8ff");
  const WHITE = ramp("#697791", "#89a1bd", "#bfd1e3", "#eaf3fb", "#ffffff");
  const RED = ramp("#5c1322", "#7d1a2c", "#bd2c3e", "#f05456", "#ff998a");
  const GOLD = ramp("#5e2c0f", "#7a3c14", "#bd6820", "#f0a435", "#ffe075");
  const GLASS = ramp("#1a3452", "#2d618a", "#5cb0d9", "#9ce0fa", "#e6fbff");
  const STEEL = ramp("#3d475c", "#586680", "#697791", "#9fb0c7", "#d8e4f0");
  const TIRE = ramp("#161420", "#1e1b29", "#36334a", "#5a5875", "#8a90ab");
  const PROP = ramp("#36334a", "#5a5875", "#808ea6", "#b8c8db", "#e8f3ff");

  const LX = -0.30, LY = 0.50, LZ = 0.81;
  const tone = l => (l > 0.82 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.30 ? 1 : 0);

  let ox = 40, oy = 44;
  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y));
    const sy = Math.round(oy + (x + y) * 0.5 - z);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    const l = (nx * LX + ny * LY + nz * LZ) / nl;
    col[i] = r[tone(l)];
    dark[i] = r[0];
  }

  function isoBox(x0, x1, y0, y1, z0, z1, id, matFn) {
    const st = 0.45;
    for (let x = x0; x <= x1; x += st) {
      for (let y = y0; y <= y1; y += st) {
        put3(x, y, z1, matFn(x, y, z1, 0, 0, 1), 0, 0, 1, id);
      }
    }
    for (let x = x0; x <= x1; x += st) {
      for (let z = z0; z <= z1; z += st) {
        put3(x, y1, z, matFn(x, y1, z, 0, 1, 0), 0, 1, 0, id);
      }
    }
    for (let y = y0; y <= y1; y += st) {
      for (let z = z0; z <= z1; z += st) {
        put3(x1, y, z, matFn(x1, y, z, 1, 0, 0), 1, 0, 0, id);
      }
    }
  }

  function cylY(cx, cz, y0, y1, r0, r1, id, matFn) {
    for (let y = y0; y <= y1; y += 0.4) {
      const q = (y - y0) / (y1 - y0 || 1);
      const r = r0 + (r1 - r0) * q;
      const dr = (r1 - r0) / (y1 - y0 || 1);
      const n = Math.max(12, Math.ceil(r * 10));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const px = cx + ca * r, pz = cz + sa * r;
        put3(px, y, pz, matFn(px, y, pz, ca, -dr, sa), ca, -dr, sa, id);
      }
    }
    for (let rx = -r1; rx <= r1; rx += 0.4) {
      for (let rz = -r1; rz <= r1; rz += 0.4) {
        if (rx * rx + rz * rz <= r1 * r1) {
          put3(cx + rx, y1, cz + rz, matFn(cx + rx, y1, cz + rz, 0, 1, 0), 0, 1, 0, id);
        }
      }
    }
  }

  function sphere(cx, cy, cz, rx, ry, rz, id, matFn) {
    const nLat = Math.max(8, Math.ceil(Math.max(rx, rz) * 4));
    const nLon = Math.max(12, Math.ceil(Math.max(rx, ry) * 8));
    for (let i = 0; i <= nLat; i++) {
      const ph = -Math.PI / 2 + (i / nLat) * Math.PI;
      const cp = Math.cos(ph), sp = Math.sin(ph);
      for (let j = 0; j < nLon; j++) {
        const th = (j / nLon) * Math.PI * 2;
        const ct = Math.cos(th), st = Math.sin(th);
        const nx = cp * ct, ny = cp * st, nz = sp;
        put3(cx + rx * nx, cy + ry * ny, cz + rz * nz, matFn(nx, ny, nz), nx / rx, ny / ry, nz / rz, id);
      }
    }
  }

  function rod(ax, ay, az, bx, by, bz, r, id, mat) {
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    const steps = Math.max(4, Math.ceil(len * 2.5));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = ax + (bx - ax) * t, py = ay + (by - ay) * t, pz = az + (bz - az) * t;
      for (let ox0 = -r; ox0 <= r; ox0 += 0.4) {
        for (let oz0 = -r; oz0 <= r; oz0 += 0.4) {
          if (ox0 * ox0 + oz0 * oz0 <= r * r) {
            put3(px + ox0, py, pz + oz0, mat, ox0, 0.4, oz0, id);
          }
        }
      }
    }
  }

  function renderWing(x0, x1, y0, y1, zBase, thick, id, isUpper) {
    const st = 0.4;
    for (let x = x0; x <= x1; x += st) {
      const ax = Math.abs(x);
      const tipInset = ax > 19 ? (ax - 19) * 0.45 : 0;
      const ya = y0 + tipInset * 0.4, yb = y1 - tipInset * 0.4;
      for (let y = ya; y <= yb; y += st) {
        const u = (y - ya) / (yb - ya || 1);
        const camber = Math.sin(u * Math.PI) * 1.1;
        const zTop = zBase + thick + camber;
        let m = BLUE;
        if (isUpper) {
          if (ax > 11.5 && ax < 14.5) m = WHITE;
          else if (Math.abs(ax - 16.8) < 2.1 && Math.abs(y - (y0 + y1) * 0.5) < 2.1) {
            m = Math.hypot(ax - 16.8, y - (y0 + y1) * 0.5) < 1.1 ? RED : WHITE;
          } else if (u < 0.16 || u > 0.86) m = WHITE;
        } else {
          if (ax > 12.2 && ax < 14.2) m = WHITE;
        }
        put3(x, y, zTop, m, 0, (u - 0.5) * 0.55, 1, id);
        if (y + st > yb) {
          for (let z = zBase; z <= zTop; z += st) {
            put3(x, yb, z, ax > 11.5 && ax < 14.5 ? WHITE : BLUE, 0, 1, 0, id);
          }
        }
        if (x + st > x1) {
          for (let z = zBase; z <= zTop; z += st) {
            put3(x1, y, z, WHITE, 1, 0, 0, id);
          }
        }
      }
    }
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const bob = Math.sin(t * Math.PI * 2) * 2.2;
    const pitch = Math.sin(t * Math.PI * 2 + 0.5) * 0.5;
    ox = 41;
    oy = 44 + bob;

    // Trail slipstream puffs behind tail
    for (let k = 0; k < 2; k++) {
      const p = (t * 2 + k * 0.5) % 1;
      const sy = Math.round(16 + bob - p * 4);
      const sx = Math.round(57 + p * 7);
      const rr = p < 0.45 ? 2 : p < 0.8 ? 1 : 0;
      if (rr > 0) {
        for (let dy = -rr; dy <= rr; dy++) {
          for (let dx = -rr; dx <= rr; dx++) {
            if (dx * dx + dy * dy <= rr * rr + 0.5) {
              const px = sx + dx, py = sy + dy;
              if (px >= 2 && px < S - 2 && py >= 2 && py < S - 2) {
                const i = py * S + px;
                if (-50 > dep[i]) { dep[i] = -50; oid[i] = 90; col[i] = dy > 0 ? WHITE[2] : WHITE[4]; dark[i] = WHITE[1]; }
              }
            }
          }
        }
      }
    }

    // Horizontal stabilizer tailplane
    isoBox(-10, 10, -21, -15, 2.5 - pitch, 4.0 - pitch, 1, (x, y, z, nx, ny, nz) =>
      Math.abs(x) > 7.5 ? RED : nz > 0.5 && y < -19 ? WHITE : BLUE
    );

    // Vertical tail fin & rudder
    for (let y = -22; y <= -13; y += 0.4) {
      const q = (y + 22) / 9;
      const zHi = 4.0 + Math.sin(Math.min(1, q * 1.15) * Math.PI * 0.65) * 9.5 - pitch;
      for (let z = 3.2 - pitch; z <= zHi; z += 0.4) {
        const m = y < -19.2 ? RED : (y < -17.2 ? WHITE : BLUE);
        put3(-0.7, y, z, m, -1, 0, 0.2, 2);
        put3(0.7, y, z, m, 1, 0, 0.2, 2);
        if (z + 0.4 > zHi) put3(0, y, zHi, RED, 0, 0, 1, 2);
      }
    }
    // Tail wheel
    sphere(0, -19.5, -1.2 - pitch, 0.9, 1.8, 1.8, 3, () => TIRE);

    // Lower biplane wing
    renderWing(-22.5, 22.5, -3.5, 4.5, -2.5, 1.8, 4, false);

    // Fuselage body: tapered toward tail (-y), fuller at nose (+y)
    for (let y = -18; y <= 14.5; y += 0.35) {
      const q = (y + 18) / 32.5;
      const rx = 2.0 + Math.sin(Math.min(1, q * 1.2) * Math.PI * 0.55) * 3.4;
      const rz = 2.1 + Math.sin(Math.min(1, q * 1.15) * Math.PI * 0.55) * 3.2;
      const cz = 1.6 + (q - 0.5) * pitch * 1.2;
      const n = Math.max(16, Math.ceil(rx * 12));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        // Slightly flatten bottom & brighten top cowl
        const px = ca * rx, pz = cz + sa * rz;
        if (y > -5.5 && y < 1.5 && sa > 0.42 && Math.abs(ca) < 0.72) continue;
        let m = BLUE;
        if (y > 11.4) m = GOLD;
        else if (y > 9.4) m = RED;
        else if (sa > -0.25 && sa < 0.14 && y > -13) m = WHITE;
        else if (sa < -0.35) m = WHITE;
        put3(px, y, pz, m, ca, -0.08, sa, 5);
      }
    }

    // Cockpit interior + windscreen + aviator head bump
    cylY(0, 2.2, -5.2, 1.2, 2.6, 2.6, 6, () => TIRE);
    sphere(0, -1.8, 4.4, 1.9, 1.8, 1.9, 7, (nx, ny, nz) =>
      nz > 0.2 && ny > 0.15 ? GOLD : (ny > 0.45 ? WHITE : GOLD)
    );
    // Curved cyan windscreen
    for (let a = -0.95; a <= 0.95; a += 0.18) {
      for (let h = 0; h <= 2.4; h += 0.4) {
        const px = Math.sin(a) * 2.9, py = 0.8 + Math.cos(a) * 1.6 - h * 0.25, pz = 4.3 + h;
        put3(px, py, pz, h > 1.7 ? WHITE : GLASS, Math.sin(a), Math.cos(a), 0.6, 8);
      }
    }

    // Landing gear struts + chunky tires
    for (const side of [-1, 1]) {
      rod(side * 3.0, 4.0, -0.8, side * 5.8, 4.8, -7.8, 0.7, 9, STEEL);
      rod(side * 3.0, -1.0, -1.0, side * 5.8, 4.8, -7.8, 0.65, 9, STEEL);
      // Wheel
      for (let wx = -1.2; wx <= 1.2; wx += 0.4) {
        for (let a = 0; a < Math.PI * 2; a += 0.28) {
          const r = 3.2;
          const wy = 4.8 + Math.cos(a) * r;
          const wz = -8.0 + Math.sin(a) * r;
          const m = Math.abs(wx) > 0.8 ? TIRE : TIRE;
          put3(side * 6.4 + wx, wy, wz, m, wx, Math.cos(a), Math.sin(a), 10 + (side > 0 ? 1 : 0));
        }
        if (Math.abs(wx) > 0.9) {
          for (let ry = -1.5; ry <= 1.5; ry += 0.4) {
            for (let rz = -1.5; rz <= 1.5; rz += 0.4) {
              if (ry * ry + rz * rz <= 2.1) {
                put3(side * 6.4 + wx, 4.8 + ry, -8.0 + rz, STEEL, wx > 0 ? 1 : -1, 0, 0, 12 + (side > 0 ? 1 : 0));
              }
            }
          }
        }
      }
    }
    rod(-5.8, 4.8, -8.0, 5.8, 4.8, -8.0, 0.6, 9, STEEL);

    // Interplane struts connecting lower and upper wing
    for (const sx of [-14.5, -5.5, 5.5, 14.5]) {
      rod(sx, -1.0, -0.8, sx, 0.2, 10.6, 0.6, 14, STEEL);
      rod(sx, 3.0, -0.8, sx, 4.2, 10.6, 0.6, 14, STEEL);
    }

    // Upper biplane wing
    renderWing(-23.5, 23.5, -2.5, 6.0, 10.4, 2.0, 15, true);

    // Golden cowling front & spinner cone
    cylY(0, 1.8, 13.8, 15.6, 4.5, 3.2, 16, (x, y, z, nx, ny, nz) =>
      y > 14.8 ? GOLD : RED
    );
    cylY(0, 1.8, 15.6, 18.2, 2.2, 0.6, 17, () => GOLD);

    // Fast-spinning propeller blur disc + 2 sharp rotating blades
    const ang = t * Math.PI * 8;
    const py = 16.9;
    // Solid crisp motion-blur arcs (no alpha)
    for (let k = 0; k < 2; k++) {
      const a0 = ang + k * Math.PI;
      for (let d = 0.25; d <= 1.0; d += 0.25) {
        const aa = a0 - d * 0.72;
        for (let r = 3.2; r <= 9.6; r += 0.5) {
          const px = Math.cos(aa) * r;
          const pz = 1.8 + Math.sin(aa) * r;
          put3(px, py, pz, d < 0.55 ? PROP : WHITE, 0, 1, 0, 18, 0.2);
        }
      }
    }
    // Crisp dark/silver blades
    for (let r = -9.8; r <= 9.8; r += 0.35) {
      if (Math.abs(r) < 1.6) continue;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const px = ca * r, pz = 1.8 + sa * r;
      const m = Math.abs(r) > 7.8 ? RED : (r > 0 ? PROP : STEEL);
      for (let w = -0.7; w <= 0.7; w += 0.35) {
        put3(px - sa * w, py + 0.3, pz + ca * w, m, 0.1, 1, 0.1, 19, 0.5);
      }
    }

    // Interior crease darkening between distinct parts
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 4.5) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return veh_propeller_biplane_iso;
},
function(){
const veh_rescue_helicopter_iso = (() => {
  const S = 80, N = 24;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#231526");
  const RED = ramp("#631226", "#9e1c30", "#d9323d", "#ff6357", "#ffab91");
  const WHITE = ramp("#6e7f99", "#899cb8", "#bfd0e3", "#ebf3fa", "#ffffff");
  const GLASS = ramp("#173654", "#2b618c", "#57a8d6", "#a6e2fa", "#e6f9ff");
  const METAL = ramp("#2a3042", "#47516b", "#7483a1", "#b1c0d6", "#e3ecf5");
  const GOLD = ramp("#6e360f", "#994b14", "#de8b1d", "#ffd147", "#fff5ad");
  const BLUR = ramp("#5d7894", "#7c9cb8", "#a8c7e0", "#c2dcf0", "#ebf3fa");

  const LX = -0.28, LY = 0.52, LZ = 0.80;
  const tone = l => (l > 0.84 ? 4 : l > 0.50 ? 3 : l > 0.16 ? 2 : l > -0.30 ? 1 : 0);

  let ox = 39, oy = 46;
  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y));
    const sy = Math.round(oy + (x + y) * 0.5 - z);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  function capsule(ax, ay, az, bx, by, bz, r0, r1, id, matFn) {
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    const steps = Math.max(4, Math.ceil(len * 2.4));
    for (let i = 0; i <= steps; i++) {
      const q = i / steps;
      const cx = ax + (bx - ax) * q, cy = ay + (by - ay) * q, cz = az + (bz - az) * q;
      const r = r0 + (r1 - r0) * q;
      const n = Math.max(10, Math.ceil(r * 9));
      for (let j = 0; j < n; j++) {
        const a = (j / n) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        put3(cx + ca * r, cy, cz + sa * r, matFn(cx, cy, cz, ca, 0, sa, q), ca, 0.1, sa, id);
      }
    }
  }

  function rod(ax, ay, az, bx, by, bz, r, id, mat) {
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    const steps = Math.max(4, Math.ceil(len * 2.6));
    for (let i = 0; i <= steps; i++) {
      const q = i / steps;
      const cx = ax + (bx - ax) * q, cy = ay + (by - ay) * q, cz = az + (bz - az) * q;
      for (let u = -r; u <= r; u += 0.42) {
        for (let v = -r; v <= r; v += 0.42) {
          if (u * u + v * v <= r * r) {
            put3(cx + u, cy + v * 0.4, cz + v, mat, u, 0.5, v, id);
          }
        }
      }
    }
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const hover = Math.sin(t * Math.PI * 2) * 2.0;
    const beaconOn = Math.sin(t * Math.PI * 4) > 0.2;
    ox = 40;
    oy = 46 + hover;

    // Twin tubular landing skids + struts
    for (const s of [-1, 1]) {
      const sx = s * 6.8;
      for (let y = -6.5; y <= 13; y += 0.4) {
        const curve = y > 9.5 ? (y - 9.5) * (y - 9.5) * 0.22 : 0;
        const zz = -9.4 + curve;
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2;
          put3(sx + Math.cos(a) * 1.1, y, zz + Math.sin(a) * 1.1, y > 11.2 ? GOLD : METAL, Math.cos(a), 0, Math.sin(a), 1 + (s > 0 ? 1 : 0));
        }
      }
      rod(sx, -2.5, -8.8, s * 4.8, -2.5, -4.4, 0.8, 3, METAL);
      rod(sx, 7.0, -8.8, s * 4.8, 7.0, -4.4, 0.8, 3, METAL);
    }

    // Sleek tail boom tapering toward upper-right
    capsule(0, -4.5, 1.5, 0, -21.0, 5.0, 4.1, 1.8, 4, (x, y, z, nx, ny, nz) => {
      if (z > 4.0 && y < -12 && y > -15) return WHITE;
      if (nz > -0.22 && nz < 0.24) return WHITE;
      return RED;
    });

    // Horizontal stabilizer fins
    for (let x = -6.2; x <= 6.2; x += 0.42) {
      for (let y = -18.5; y <= -15.2; y += 0.42) {
        const m = Math.abs(x) > 4.6 ? WHITE : RED;
        put3(x, y, 5.0, m, 0, 0, 1, 5);
        put3(x, y, 4.3, m, 0, 0.4, -0.5, 5);
      }
    }

    // Vertical tail stabilizer fin
    for (let y = -23.8; y <= -18.0; y += 0.38) {
      const q = (y + 23.8) / 5.8;
      const zLo = 1.8 + q * 2.0;
      const zHi = 12.8 - (1 - q) * 1.6;
      for (let z = zLo; z <= zHi; z += 0.38) {
        const m = (z > 7.2 && z < 9.0) ? WHITE : RED;
        put3(-0.85, y, z, m, -1, 0, 0.2, 6);
        put3(0.85, y, z, m, 1, 0, 0.2, 6);
        if (z + 0.38 > zHi) put3(0, y, zHi, beaconOn ? GOLD : RED, 0, 0, 1, 6);
      }
    }

    // Spinning tail rotor mounted on side of fin
    const tang = t * Math.PI * 10;
    for (let r = -4.2; r <= 4.2; r += 0.36) {
      const py = -21.8 + Math.cos(tang) * r;
      const pz = 10.2 + Math.sin(tang) * r;
      const m = Math.abs(r) > 2.9 ? GOLD : METAL;
      put3(2.1, py, pz, m, 1, 0, 0, 7, 0.5);
      put3(2.1, py + 0.4, pz, BLUR, 1, 0, 0, 7, 0.4);
    }

    // Pulsing warning beacon light atop fin
    if (beaconOn) {
      for (let dx = -1.1; dx <= 1.1; dx += 0.45) {
        for (let dz = -1.1; dz <= 1.1; dz += 0.45) {
          if (dx * dx + dz * dz <= 1.3) put3(dx, -20.2, 13.2 + dz * 0.6, GOLD, dx, 0.4, 1, 8, 0.4);
        }
      }
    }

    // Rounded rescue cabin fuselage with cyan bubble canopy
    const nLat = 48, nLon = 72;
    for (let i = 0; i <= nLat; i++) {
      const ph = -Math.PI / 2 + (i / nLat) * Math.PI;
      const cp = Math.cos(ph), sp = Math.sin(ph);
      for (let j = 0; j < nLon; j++) {
        const th = (j / nLon) * Math.PI * 2;
        const ct = Math.cos(th), st = Math.sin(th);
        const rx = 7.4, ry = 12.2, rz = 7.0;
        const yMod = st < 0 ? st * 1.06 : st * 0.96;
        const zFlat = sp < -0.55 ? -0.55 + (sp + 0.55) * 0.45 : sp;
        const x = rx * cp * ct;
        const y = 2.6 + ry * cp * yMod;
        const z = 1.6 + rz * zFlat;

        let m = RED;
        let partId = 10;
        if (st > 0.34 && zFlat > -0.10 && zFlat < 0.70 && Math.abs(ct) < 0.90) {
          if (Math.abs(ct) < 0.08 && zFlat > 0.05) { m = RED; partId = 10; }
          else { m = GLASS; partId = 10; }
        } else if (ct > 0.78 && y > -1.8 && y < 3.6 && zFlat > 0.04 && zFlat < 0.58) {
          m = GLASS;
        } else if (ct < -0.78 && y > -1.8 && y < 3.6 && zFlat > 0.04 && zFlat < 0.58) {
          m = GLASS;
        } else if (zFlat < -0.22 && zFlat > -0.46) {
          m = WHITE;
        } else if (zFlat <= -0.46) {
          m = WHITE;
        }
        put3(x, y, z, m, cp * ct / rx, cp * st / ry, sp / rz, partId);
      }
    }

    // White circle + red cross rescue emblem on visible flank behind side pane
    for (let u = -2.0; u <= 2.0; u += 0.35) {
      for (let v = -2.0; v <= 2.0; v += 0.35) {
        if (u * u + v * v <= 4.0) {
          put3(7.4, -2.5 + u, 0.2 + v, WHITE, 1, 0, 0, 11, 0.35);
          put3(-7.4, -2.5 + u, 0.2 + v, WHITE, -1, 0, 0, 11, 0.35);
        }
      }
    }
    for (let u = -1.3; u <= 1.3; u += 0.35) {
      for (let v = -1.3; v <= 1.3; v += 0.35) {
        if (Math.abs(u) < 0.48 || Math.abs(v) < 0.48) {
          put3(7.6, -2.5 + u, 0.2 + v, RED, 1, 0, 0, 12, 0.55);
        }
      }
    }

    // Upper turbine housing cowling
    capsule(0, -5.0, 7.2, 0, 4.0, 7.2, 3.8, 3.5, 13, (x, y, z, nx, ny, nz) =>
      y < -3.8 ? METAL : (Math.abs(nx) < 0.3 && nz > 0.5 ? WHITE : RED)
    );

    // Nose chin searchlight
    for (let dx = -1.4; dx <= 1.4; dx += 0.4) {
      for (let dz = -1.4; dz <= 1.4; dz += 0.4) {
        if (dx * dx + dz * dz <= 1.9) {
          put3(dx, 13.5, -2.2 + dz, dz > -0.2 ? GOLD : METAL, dx, 1, dz, 14, 0.3);
        }
      }
    }

    // Main rotor mast & hub cap
    for (let z = 8.4; z <= 14.8; z += 0.4) {
      for (let a = 0; a < Math.PI * 2; a += 0.5) {
        put3(Math.cos(a) * 1.3, 0.8 + Math.sin(a) * 1.3, z, METAL, Math.cos(a), Math.sin(a), 0.2, 15);
      }
    }
    for (let dx = -2.4; dx <= 2.4; dx += 0.4) {
      for (let dy = -2.4; dy <= 2.4; dy += 0.4) {
        if (dx * dx + dy * dy <= 5.8) put3(dx, 0.8 + dy, 15.0, METAL, dx * 0.2, dy * 0.2, 1, 16);
      }
    }

    // Fast-spinning 4-blade overhead main rotor with solid streak arcs
    const ang = t * Math.PI * 4;
    const zR = 15.2;
    for (let b = 0; b < 4; b++) {
      const ba = ang + b * (Math.PI / 2);
      const ca = Math.cos(ba), sa = Math.sin(ba);
      for (let tr = 0.14; tr <= 0.44; tr += 0.14) {
        const ta = ba - tr;
        const tca = Math.cos(ta), tsa = Math.sin(ta);
        for (let r = 8.0; r <= 20.8; r += 0.8) {
          put3(tca * r, 0.8 + tsa * r, zR - 0.1, BLUR, 0, 0, 1, 17, 0.1);
        }
      }
      for (let r = 1.8; r <= 21.8; r += 0.4) {
        const m = r > 18.8 ? GOLD : (r > 16.5 ? WHITE : METAL);
        for (let w = -1.05; w <= 1.05; w += 0.4) {
          put3(ca * r - sa * w, 0.8 + sa * r + ca * w, zR + 0.1, m, -sa * 0.15, ca * 0.15, 1, 18 + b, 0.6);
        }
      }
    }

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 4.4) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return veh_rescue_helicopter_iso;
},
function(){
const veh_steam_train_red_iso = (() => {
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#1d1424");
  const IRON = ramp("#161522", "#201e30", "#34324d", "#525173", "#7b7ea3");
  const RED = ramp("#631226", "#a11f32", "#db393e", "#ff6c5c", "#ffb299");
  const GOLD = ramp("#5c310d", "#7a4211", "#c2761d", "#f0b530", "#ffe675");
  const STEEL = ramp("#424d63", "#6d7c96", "#a4b5cc", "#dce8f5", "#ffffff");
  const GLASS = ramp("#24425c", "#356185", "#447ba3", "#89d0f2", "#e0f8ff");
  const SMOKE = ramp("#7d8aa6", "#93a0ba", "#cdd7e8", "#eef4fc", "#ffffff");
  const WOOD = ramp("#2e1c14", "#472a1d", "#6e422b", "#99603e", "#c2865e");

  const LX = -0.30, LY = 0.52, LZ = 0.80;
  const tone = l => (l > 0.82 ? 4 : l > 0.48 ? 3 : l > 0.14 ? 2 : l > -0.30 ? 1 : 0);
  const ox = 40, oy = 52;
  const SC = 0.88;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y) * SC);
    const sy = Math.round(oy + ((x + y) * 0.5 - z) * SC);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  function box(x0, x1, y0, y1, z0, z1, id, matFn) {
    const st = 0.5;
    for (let x = x0; x <= x1; x += st)
      for (let y = y0; y <= y1; y += st)
        put3(x, y, z1, matFn(x, y, z1, 0, 0, 1), 0, 0, 1, id);
    for (let x = x0; x <= x1; x += st)
      for (let z = z0; z <= z1; z += st)
        put3(x, y1, z, matFn(x, y1, z, 0, 1, 0), 0, 1, 0, id);
    for (let y = y0; y <= y1; y += st)
      for (let z = z0; z <= z1; z += st)
        put3(x1, y, z, matFn(x1, y, z, 1, 0, 0), 1, 0, 0, id);
  }

  function cylY(cx, cz, y0, y1, r, id, matFn) {
    for (let y = y0; y <= y1; y += 0.45) {
      const n = Math.max(18, Math.ceil(r * 8));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        put3(cx + ca * r, y, cz + sa * r, matFn(ca, y, sa), ca, 0, sa, id);
      }
    }
    for (let dx = -r; dx <= r; dx += 0.48)
      for (let dz = -r; dz <= r; dz += 0.48)
        if (dx * dx + dz * dz <= r * r)
          put3(cx + dx, y1, cz + dz, matFn(dx / r, y1, dz / r, true), 0, 1, 0, id);
  }

  function cylZ(cx, cy, z0, z1, r0, r1, id, matFn) {
    for (let z = z0; z <= z1; z += 0.45) {
      const q = (z - z0) / (z1 - z0 || 1);
      const r = r0 + (r1 - r0) * q;
      const n = Math.max(14, Math.ceil(r * 8));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        put3(cx + ca * r, cy + sa * r, z, matFn(ca, sa, q), ca, sa, -0.35, id);
      }
    }
  }

  function drawWheel(wx, wy, wz, radius, ang, id) {
    for (let dx = -1.2; dx <= 1.2; dx += 0.45) {
      const faceOut = Math.abs(dx) > 0.75;
      for (let a = 0; a < Math.PI * 2; a += 0.24) {
        const ca = Math.cos(a), sa = Math.sin(a);
        const m = faceOut ? RED : STEEL;
        put3(wx + dx, wy + ca * radius, wz + sa * radius, m, dx > 0 ? 1 : -1, ca, sa, id);
        if (faceOut) {
          put3(wx + dx, wy + ca * (radius - 0.85), wz + sa * (radius - 0.85), RED, dx > 0 ? 1 : -1, 0, 0, id);
        }
      }
    }
    const face = wx > 0 ? 1.2 : -1.2;
    const nX = wx > 0 ? 1 : -1;
    for (let dy = -1.3; dy <= 1.3; dy += 0.45)
      for (let dz = -1.3; dz <= 1.3; dz += 0.45)
        if (dy * dy + dz * dz <= 1.7)
          put3(wx + face, wy + dy, wz + dz, dy * dy + dz * dz < 0.4 ? GOLD : STEEL, nX, 0, 0, id, 0.2);
    for (let s = 0; s < 6; s++) {
      const a = ang + (s * Math.PI) / 3;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let r = 1.0; r < radius - 0.6; r += 0.48) {
        put3(wx + face, wy + ca * r, wz + sa * r, RED, nX, 0, 0, id, 0.1);
      }
    }
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const ang = -t * Math.PI * 4;
    const chug = Math.abs(Math.sin(t * Math.PI * 4)) * 0.6;

    // Short wooden rail ties & steel rails
    for (let y = -18.5; y <= 19.5; y += 5.0) {
      box(-9.4, 9.4, y - 1.1, y + 1.1, -10.4, -9.0, 1, () => WOOD);
    }
    for (const rx of [-7.0, 7.0]) {
      box(rx - 0.7, rx + 0.7, -19.5, 20.5, -9.0, -7.7, 2, () => STEEL);
    }

    // Undercarriage chassis frame
    box(-6.8, 6.8, -17.0, 16.0, -4.4, -0.6 + chug, 3, (x, y, z) => z > -1.8 ? RED : IRON);

    // Three pairs of rotating red spoked wheels
    const wyList = [-11.2, -1.4, 8.0];
    for (let i = 0; i < 3; i++) {
      const rr = i === 2 ? 3.8 : 4.5;
      drawWheel(7.4, wyList[i], -7.7 + rr, rr, ang, 4 + i);
      drawWheel(-7.4, wyList[i], -7.7 + rr, rr, ang, 7 + i);
    }

    // Animated connecting piston rod
    const pinY = Math.cos(ang) * 2.0;
    const pinZ = Math.sin(ang) * 2.0;
    for (const side of [-1, 1]) {
      const rx = side * 8.9;
      for (let y = -11.2; y <= 8.0; y += 0.5) {
        for (let z = -0.6; z <= 0.6; z += 0.4) {
          put3(rx, y + pinY, -3.5 + pinZ + z, STEEL, side, 0, z, 10 + (side > 0 ? 1 : 0), 0.5);
        }
      }
      put3(rx + side * 0.2, 8.0 + pinY, -3.5 + pinZ, GOLD, side, 0, 0, 12, 0.7);
      put3(rx + side * 0.2, -1.4 + pinY, -3.5 + pinZ, GOLD, side, 0, 0, 12, 0.7);
    }

    // Front red buffer beam & cowcatcher bars
    box(-8.2, 8.2, 15.4, 17.6, -4.4, -0.2 + chug, 13, (x, y, z) =>
      Math.abs(x) > 5.4 && y > 17.0 ? GOLD : RED
    );
    for (let x = -7.0; x <= 7.0; x += 2.3) {
      for (let k = 0; k <= 9; k++) {
        const q = k / 9;
        const py = 17.2 + q * 3.8;
        const pz = -1.2 - q * 5.6;
        put3(x, py, pz, q > 0.7 ? IRON : RED, x * 0.08, 1, 0.4, 14);
        put3(x + 0.4, py, pz, q > 0.7 ? IRON : RED, x * 0.08, 1, 0.4, 14);
      }
    }

    // Running board ledge
    box(-8.4, 8.4, -5.2, 15.6, -0.8 + chug, 0.5 + chug, 15, (x) =>
      Math.abs(x) > 7.2 ? RED : IRON
    );

    // Cylindrical iron boiler barrel with brass bands
    cylY(0, 6.2 + chug, -5.0, 15.0, 6.5, 16, (ca, y, sa, isFront) => {
      if (isFront) return IRON;
      if (Math.abs(y - 10.4) < 0.8 || Math.abs(y - 3.6) < 0.8 || Math.abs(y + 2.5) < 0.8) return GOLD;
      return IRON;
    });

    // Brass headlamp housing
    cylY(0, 13.4 + chug, 12.0, 16.4, 2.2, 17, (ca, y, sa, isFront) =>
      isFront ? GOLD : (y > 15.4 ? GOLD : IRON)
    );

    // Golden rounded steam dome
    for (let ph = 0; ph <= Math.PI / 2; ph += 0.18) {
      const rr = Math.cos(ph) * 3.0;
      const zz = 11.8 + chug + Math.sin(ph) * 4.2;
      const n = Math.max(8, Math.ceil(rr * 8));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        put3(Math.cos(a) * rr, 2.0 + Math.sin(a) * rr, zz, GOLD, Math.cos(a) * Math.cos(ph), Math.sin(a) * Math.cos(ph), Math.sin(ph), 18);
      }
    }

    // Flared smokestack with brass crown
    cylZ(0, 11.2, 11.6 + chug, 21.0 + chug, 2.2, 3.6, 19, (ca, sa, q) =>
      q > 0.72 ? GOLD : IRON
    );
    for (let dx = -2.0; dx <= 2.0; dx += 0.48)
      for (let dy = -2.0; dy <= 2.0; dy += 0.48)
        if (dx * dx + dy * dy <= 4.0)
          put3(dx, 11.2 + dy, 21.0 + chug, IRON, 0, 0, 1, 20, -0.3);

    // Cozy red cab with glowing cyan side panes
    box(-7.8, 7.8, -17.0, -4.8, -0.2 + chug, 15.4 + chug, 21, (x, y, z, nx, ny) => {
      if (nx > 0.5 && z > 6.4 + chug && z < 12.2 + chug && y > -13.8 && y < -8.0) return GLASS;
      if (ny > 0.5 && z > 7.0 + chug && z < 12.0 + chug && Math.abs(x) > 1.8 && Math.abs(x) < 5.8) return GLASS;
      if (z > 13.4 + chug || (z > 4.8 + chug && z < 5.8 + chug)) return GOLD;
      return RED;
    });

    // Arched cab roof
    for (let x = -9.1; x <= 9.1; x += 0.48) {
      const arch = Math.cos((x / 9.1) * (Math.PI * 0.42)) * 2.6;
      for (let y = -18.4; y <= -3.5; y += 0.48) {
        put3(x, y, 15.6 + arch + chug, Math.abs(x) > 8.3 ? RED : IRON, x * 0.08, 0, 1, 22);
      }
    }

    // Crisp solid white billow puffs rising in screen space from smokestack
    for (let p = 0; p < 4; p++) {
      const q = (t + p * 0.25) % 1;
      const wx = Math.sin(q * Math.PI * 2 + p) * 1.4;
      const wy = 11.2 - q * 16.5;
      const wz = 22.8 + chug + q * 13.0;
      const cx0 = Math.round(ox + (wx - wy) * SC);
      const cy0 = Math.round(oy + ((wx + wy) * 0.5 - wz) * SC);
      const rr = Math.round((2.6 + Math.sin(q * Math.PI) * 2.8) * (1 - q * 0.22));
      if (rr >= 1) {
        const dP = wx + wy + wz + 1.0;
        for (let dy = -rr; dy <= rr; dy++) {
          for (let dx = -rr; dx <= rr; dx++) {
            if (dx * dx + dy * dy > rr * rr + 0.6) continue;
            const px = cx0 + dx, py = cy0 + dy;
            if (px < 2 || px > S - 3 || py < 2 || py > S - 3) continue;
            const i = py * S + px;
            if (dP <= dep[i]) continue;
            dep[i] = dP;
            oid[i] = 30;
            const u = (dx + dy * 1.1) / (rr * 1.6);
            col[i] = u < -0.15 ? SMOKE[4] : (u < 0.35 ? SMOKE[3] : SMOKE[2]);
            dark[i] = SMOKE[1];
          }
        }
      }
    }

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 4.4) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return veh_steam_train_red_iso;
},
function(){
const veh_rubber_raft_iso = (() => {
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#221826");
  const YELLOW = ramp("#8c440f", "#c97316", "#f0ad1c", "#ffda47", "#fff5a3");
  const WOOD = ramp("#422a0d", "#5c3d16", "#8c6125", "#bf8d3b", "#e3ba64");
  const RED = ramp("#5e170e", "#7d2116", "#c43d22", "#f77040", "#ffb085");
  const OAR = ramp("#163466", "#2459a8", "#4290e8", "#8fd0ff", "#dbf4ff");
  const WATER = ramp("#102c52", "#163d6e", "#2366a3", "#4399cf", "#8ad4ed");
  const FOAM = hex("#edfcff");
  const METAL = ramp("#2e3745", "#424d5c", "#7a8ba3", "#b2c3d9", "#dce8f5");

  const LX = -0.28, LY = 0.50, LZ = 0.82;
  const tone = l => (l > 0.86 ? 4 : l > 0.52 ? 3 : l > 0.16 ? 2 : l > -0.28 ? 1 : 0);
  const ox = 40, oy = 45;
  const SC = 0.86;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y) * SC);
    const sy = Math.round(oy + ((x + y) * 0.5 - z) * SC);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const bob = Math.sin(t * Math.PI * 2) * 1.4;
    const roll = Math.sin(t * Math.PI * 2 + 0.7) * 0.05;
    const rowAng = Math.sin(t * Math.PI * 2) * 0.42;
    const dip = Math.cos(t * Math.PI * 2) * 2.0;

    // Rich ocean-blue isometric water patch with crisp bright foam ripples
    const waterRx = 23.5, waterRy = 25.5;
    for (let x = -waterRx; x <= waterRx; x += 0.5) {
      for (let y = -waterRy; y <= waterRy; y += 0.5) {
        const er = (x * x) / (waterRx * waterRx) + (y * y) / (waterRy * waterRy);
        if (er > 1.0) continue;
        const dist = Math.hypot(x * 1.08, y * 0.92);
        const rip = Math.sin(dist * 0.85 - t * Math.PI * 4);
        const z = -2.2 + rip * 0.45;
        const sx = Math.round(ox + (x - y) * SC);
        const sy = Math.round(oy + ((x + y) * 0.5 - z) * SC);
        if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) continue;
        const i = sy * S + sx;
        const d = x + y + z;
        if (d <= dep[i]) continue;
        dep[i] = d;
        oid[i] = 1;
        if (er > 0.90 || (rip > 0.80 && dist > 13.5)) {
          col[i] = er > 0.92 ? FOAM : WATER[4];
        } else if (rip > 0.35) {
          col[i] = WATER[3];
        } else if (rip < -0.5) {
          col[i] = WATER[1];
        } else {
          col[i] = WATER[2];
        }
        dark[i] = WATER[0];
      }
    }

    const rpt = (x, y, z, m, nx, ny, nz, id, bias) => {
      put3(x, y, z + bob + x * roll, m, nx, ny, nz, id, bias);
    };

    // Chunky inflated yellow oval pontoon ring (seamless dense torus)
    const nU = 112, nV = 34;
    const rxM = 11.4, ryM = 17.0, rt = 4.4;
    for (let i = 0; i < nU; i++) {
      const u = (i / nU) * Math.PI * 2;
      const cu = Math.cos(u), su = Math.sin(u);
      const cx = cu * rxM, cy = su * ryM;
      let ox0 = cu / rxM, oy0 = su / ryM;
      const ol = Math.hypot(ox0, oy0) || 1;
      ox0 /= ol; oy0 /= ol;
      const seam = Math.abs(Math.sin(u * 2)) < 0.05;
      for (let j = 0; j < nV; j++) {
        const v = (j / nV) * Math.PI * 2;
        const cv = Math.cos(v), sv = Math.sin(v);
        const rad = seam ? rt * 0.91 : rt;
        const x = cx + ox0 * cv * rad;
        const y = cy + oy0 * cv * rad;
        const z = 1.6 + sv * rad * 0.92;
        if (z < -1.9) continue;
        let m = YELLOW;
        if (seam) m = RED;
        else if (cv > 0.72 && Math.abs(sv) < 0.28) m = RED;
        else if (Math.abs(su) > 0.93 && sv > 0.35) m = RED;
        rpt(x, y, z, m, ox0 * cv, oy0 * cv, sv, 2);
      }
    }

    // Slatted wooden inner floorboard deck
    for (let x = -7.8; x <= 7.8; x += 0.45) {
      for (let y = -13.2; y <= 13.2; y += 0.45) {
        if ((x * x) / (7.8 * 7.8) + (y * y) / (13.4 * 13.4) > 1.0) continue;
        const slat = Math.abs((y + 16) % 3.2) < 0.35;
        rpt(x, y, -0.3, WOOD, 0, slat ? -0.9 : 0, slat ? 0.4 : 1, 3);
      }
    }

    // Two inflated yellow cross bench seats
    for (const sy of [-5.2, 5.0]) {
      for (let x = -7.8; x <= 7.8; x += 0.4) {
        for (let y = sy - 2.1; y <= sy + 2.1; y += 0.4) {
          const dy = (y - sy) / 2.1;
          const arch = Math.sqrt(Math.max(0, 1 - dy * dy)) * 1.5;
          rpt(x, y, 2.2 + arch, Math.abs(dy) > 0.78 ? RED : YELLOW, 0, dy * 0.55, 1, 5);
        }
      }
    }

    // Two bold royal-blue paddles in metallic oarlocks
    for (const side of [-1, 1]) {
      const lx = side * 12.0, ly = 0.8, lz = 6.0;
      for (let a = 0; a < Math.PI * 2; a += 0.45) {
        for (let h = -0.8; h <= 0.8; h += 0.42) {
          rpt(lx + Math.cos(a) * 1.2, ly + Math.sin(a) * 1.2, lz + h, METAL, Math.cos(a), Math.sin(a), 0.3, 7, 0.4);
        }
      }
      const dirX = side * Math.cos(rowAng);
      const dirY = Math.sin(rowAng) * 0.82;
      for (let s = -8.5; s <= 15.8; s += 0.38) {
        const px = lx + dirX * s;
        const py = ly + dirY * s;
        const pz = lz - (s / 15.8) * (5.8 + dip * 0.45);
        if (s > 10.2) {
          const bw = 2.5 * Math.sin(((s - 10.2) / 5.6) * Math.PI * 0.8 + 0.28);
          for (let w = -bw; w <= bw; w += 0.38) {
            put3(px - dirY * w * side, py + dirX * w * side, pz + bob * 0.5, OAR, 0, 0.4, 1, 8 + (side > 0 ? 1 : 0), 0.6);
          }
        } else {
          for (let w = -0.78; w <= 0.78; w += 0.38) {
            put3(px, py + w, pz + bob * 0.5, s < -5.8 ? RED : OAR, 0, 0.3, 1, 8 + (side > 0 ? 1 : 0), 0.6);
          }
        }
      }
      if (dip > -0.1) {
        const tx = lx + dirX * 14.2, ty = ly + dirY * 14.2;
        for (let d = 0; d < 3; d++) {
          const a = d * 2.1 + t * 8;
          const spR = 1.6 + Math.abs(Math.sin(t * Math.PI * 2 + d)) * 2.2;
          put3(tx + Math.cos(a) * spR, ty + Math.sin(a) * spR, -1.2 + Math.max(0, dip * 0.5), [FOAM, FOAM, FOAM, FOAM, FOAM], -0.2, 0.4, 1, 10, 0.7);
        }
      }
    }

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 4.4) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return veh_rubber_raft_iso;
},
function(){
const veh_wooden_rowboat_iso = (() => {
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#24161e");
  const HULL = ramp("#381e18", "#5c3221", "#874d2c", "#b8723e", "#de9c5f");
  const PLANK = ramp("#47261f", "#693d1f", "#9e6233", "#d18f52", "#f2c280");
  const TRIM = ramp("#2b1817", "#47261f", "#693a29", "#9e6233", "#d18f52");
  const BRASS = ramp("#59370e", "#7d4f16", "#c98f24", "#f0b83e", "#ffd659");
  const LAKE = ramp("#102c3b", "#174054", "#246680", "#4296ab", "#82ced9");
  const FOAM = hex("#e6fcff");

  const LX = -0.30, LY = 0.50, LZ = 0.81;
  const tone = l => (l > 0.82 ? 4 : l > 0.48 ? 3 : l > 0.14 ? 2 : l > -0.30 ? 1 : 0);
  const ox = 40, oy = 45;
  const SC = 0.86;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y) * SC);
    const sy = Math.round(oy + ((x + y) * 0.5 - z) * SC);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  function halfWidthAt(y) {
    const u = Math.max(-1, Math.min(1, y / 20));
    if (u >= 0) return 10.8 * Math.pow(1 - u * u, 0.72);
    return 10.8 * Math.max(0.42, Math.pow(1 - u * u * 0.78, 0.65));
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const bob = Math.sin(t * Math.PI * 2) * 1.4;
    const pitch = Math.sin(t * Math.PI * 2 + 0.5) * 0.04;
    const rowAng = Math.sin(t * Math.PI * 2) * 0.44;
    const dip = Math.cos(t * Math.PI * 2) * 2.0;

    // Rich teal-blue lake water patch with crisp ripple rings
    const rxW = 24.0, ryW = 25.5;
    for (let x = -rxW; x <= rxW; x += 0.5) {
      for (let y = -ryW; y <= ryW; y += 0.5) {
        const er = (x * x) / (rxW * rxW) + (y * y) / (ryW * ryW);
        if (er > 1.0) continue;
        const dist = Math.hypot(x * 1.12, y * 0.88);
        const rip = Math.sin(dist * 0.8 - t * Math.PI * 4);
        const z = -2.2 + rip * 0.4;
        const sx = Math.round(ox + (x - y) * SC);
        const sy = Math.round(oy + ((x + y) * 0.5 - z) * SC);
        if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) continue;
        const i = sy * S + sx;
        const d = x + y + z;
        if (d <= dep[i]) continue;
        dep[i] = d;
        oid[i] = 1;
        if (er > 0.91 || (rip > 0.82 && dist > 13.0)) col[i] = er > 0.93 ? FOAM : LAKE[4];
        else if (rip > 0.35) col[i] = LAKE[3];
        else if (rip < -0.5) col[i] = LAKE[1];
        else col[i] = LAKE[2];
        dark[i] = LAKE[0];
      }
    }

    const bpt = (x, y, z, m, nx, ny, nz, id, bias) => {
      put3(x, y, z + bob + y * pitch, m, nx, ny, nz, id, bias);
    };

    // Clinker curved wooden hull planks (outer + inner + gunwale rim)
    for (let y = -19.5; y <= 20.0; y += 0.38) {
      const wTop = halfWidthAt(y);
      const lift = y > 11.5 ? (y - 11.5) * 0.28 : (y < -13.5 ? (-13.5 - y) * 0.2 : 0);
      for (let h = 0; h <= 1.0; h += 0.045) {
        const flare = 0.62 + h * 0.38;
        const xW = wTop * flare;
        const z = -1.6 + h * 7.4 + lift * (0.4 + h * 0.6);
        const plankLine = Math.abs((h * 4) % 1) < 0.13;
        const m = plankLine ? TRIM : HULL;
        bpt(xW, y, z, m, 0.9, y / 30, -0.15, 2);
        bpt(-xW, y, z, m, -0.9, y / 30, -0.15, 2);
        if (xW > 1.3) {
          bpt(xW - 1.2, y, z, m, -0.85, 0, 0.35, 3);
          bpt(-xW + 1.2, y, z, m, 0.85, 0, 0.35, 3);
        }
        if (h > 0.92) {
          for (let g = 0; g <= 1.35; g += 0.42) {
            bpt(xW - g, y, z + 0.3, TRIM, 0, 0, 1, 4);
            bpt(-xW + g, y, z + 0.3, TRIM, 0, 0, 1, 4);
          }
        }
      }
      if (y < -19.0) {
        for (let z = -1.0; z <= 7.0; z += 0.42) {
          const flare = 0.62 + ((z + 1.0) / 8.0) * 0.38;
          const xMax = wTop * flare;
          for (let x = -xMax; x <= xMax; x += 0.42) {
            bpt(x, y, z, Math.abs(z % 2.0) < 0.28 ? TRIM : HULL, 0, -1, 0, 2);
          }
        }
      }
      const floorW = Math.max(0, wTop * 0.62 - 0.4);
      for (let x = -floorW; x <= floorW; x += 0.45) {
        const seam = Math.abs((x + 12) % 2.4) < 0.25;
        bpt(x, y, -0.4, seam ? TRIM : HULL, 0, 0, 1, 5);
      }
    }

    // Two cozy light wooden bench seats across hull
    for (const sy of [-11.0, 1.4]) {
      const bw = halfWidthAt(sy) * 0.90;
      for (let x = -bw; x <= bw; x += 0.42) {
        for (let y = sy - 2.5; y <= sy + 2.5; y += 0.42) {
          const seam = Math.abs(y - sy) < 0.22;
          bpt(x, y, 4.3, seam ? TRIM : PLANK, 0, 0, 1, 6);
          if (y + 0.42 > sy + 2.5) bpt(x, y, 3.7, HULL, 0, 1, 0, 6);
        }
      }
    }
    // Bow deck plate + brass ring
    for (let y = 12.5; y <= 19.6; y += 0.42) {
      const bw = halfWidthAt(y) * 0.88;
      for (let x = -bw; x <= bw; x += 0.42) {
        bpt(x, y, 5.7 + (y - 12.5) * 0.24, PLANK, 0, 0, 1, 7);
      }
    }
    for (let a = 0; a < Math.PI * 2; a += 0.4) {
      bpt(Math.cos(a) * 1.4, 20.4, 6.0 + Math.sin(a) * 1.4, BRASS, Math.cos(a), 0.7, Math.sin(a), 8, 0.4);
    }

    // Wooden oars in brass oarlocks
    for (const side of [-1, 1]) {
      const lx = side * (halfWidthAt(1.0) - 0.3), ly = 1.0, lz = 6.4;
      for (let h = -0.7; h <= 1.1; h += 0.42) {
        bpt(lx, ly - 0.7, lz + h, BRASS, side, -0.3, 0.3, 9, 0.4);
        bpt(lx, ly + 0.7, lz + h, BRASS, side, 0.3, 0.3, 9, 0.4);
      }
      const dirX = side * Math.cos(rowAng);
      const dirY = Math.sin(rowAng) * 0.86;
      for (let s = -8.5; s <= 16.5; s += 0.38) {
        const px = lx + dirX * s;
        const py = ly + dirY * s;
        const pz = lz - (s / 16.5) * (6.6 + dip * 0.45);
        if (s > 10.6) {
          const bw = 2.4 * Math.sin(((s - 10.6) / 5.9) * Math.PI * 0.8 + 0.24);
          for (let w = -bw; w <= bw; w += 0.38) {
            put3(px - dirY * w * side, py + dirX * w * side, pz + bob * 0.5, PLANK, 0, 0.35, 1, 10 + (side > 0 ? 1 : 0), 0.6);
          }
        } else {
          for (let w = -0.76; w <= 0.76; w += 0.38) {
            put3(px, py + w, pz + bob * 0.5, s > -0.8 && s < 0.8 ? BRASS : PLANK, 0, 0.3, 1, 10 + (side > 0 ? 1 : 0), 0.6);
          }
        }
      }
      if (dip > -0.2) {
        const tx = lx + dirX * 14.4, ty = ly + dirY * 14.4;
        for (let a = 0; a < Math.PI * 2; a += 0.75) {
          const rr = 1.6 + Math.max(0, dip) * 1.0;
          put3(tx + Math.cos(a) * rr, ty + Math.sin(a) * rr, -1.4, [FOAM, FOAM, FOAM, FOAM, FOAM], -0.3, 0.5, 1, 12, 0.6);
        }
      }
    }

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 4.4) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return veh_wooden_rowboat_iso;
},
function(){
const veh_ufo_saucer_iso = (() => {
  const S = 80, N = 24;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#1f152e");
  const SILVER = ramp("#38425c", "#5c6b8a", "#8c9ebd", "#c2d1e6", "#eef5fc");
  const DOME = ramp("#1f4566", "#2f759e", "#59b5db", "#9ee6fa", "#e6fcff");
  const BEAM = ramp("#1e3859", "#446699", "#69b0db", "#82e0ff", "#d9fbff");
  const LAMPS = [
    ramp("#7a1b33", "#b82d4a", "#f04662", "#ff9ea8", "#ffffff"),
    ramp("#995c14", "#cc8c22", "#ffd43b", "#fff5ad", "#ffffff"),
    ramp("#1b6e4e", "#2ea36e", "#3ee089", "#a3ffca", "#ffffff"),
    ramp("#1b4f8c", "#2a80c9", "#38b6ff", "#a6e4ff", "#ffffff"),
    ramp("#6e247a", "#a33cb8", "#eb5cff", "#fcc2ff", "#ffffff")
  ];
  const LAMP_DIM = [hex("#7a1b33"), hex("#995c14"), hex("#1b6e4e"), hex("#1b4f8c"), hex("#6e247a")];

  const LX = -0.32, LY = 0.48, LZ = 0.81;
  const tone = l => (l > 0.82 ? 4 : l > 0.46 ? 3 : l > 0.14 ? 2 : l > -0.30 ? 1 : 0);
  let ox = 40, oy = 46;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y));
    const sy = Math.round(oy + (x + y) * 0.5 - z);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  function putSolid(x, y, z, c, dHex, id, bias) {
    const sx = Math.round(ox + (x - y));
    const sy = Math.round(oy + (x + y) * 0.5 - z);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    col[i] = c;
    dark[i] = dHex;
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const hover = Math.sin(t * Math.PI * 2) * 2.2;
    const wobble = Math.sin(t * Math.PI * 2 + 0.6) * 0.045;
    ox = 40;
    oy = 46 + hover;

    // Pulsing anti-gravity cyan rings below saucer
    for (let k = 0; k < 2; k++) {
      const p = (t * 2 + k * 0.5) % 1;
      const rz = -10.5 - p * 8.5;
      const rr = 8.6 - p * 3.2;
      if (rr > 3.5) {
        const n = 44;
        for (let i = 0; i < n; i++) {
          if (i % 3 === 2) continue;
          const a = (i / n) * Math.PI * 2;
          const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
          putSolid(px, py, rz, BEAM[p < 0.45 ? 4 : 3], BEAM[1], 90 + k, -2);
          putSolid(px * 0.96, py * 0.96, rz, BEAM[p < 0.45 ? 3 : 2], BEAM[1], 90 + k, -2);
        }
      }
    }

    const ufoPt = (x, y, z, m, nx, ny, nz, id, bias) => {
      put3(x, y, z + x * wobble, m, nx, ny, nz, id, bias);
    };

    // Main brushed-silver metallic saucer disc (sized neatly inside 86% occ)
    const maxR = 20.6;
    for (let r = 0.0; r <= maxR; r += 0.36) {
      const q = r / maxR;
      const zTop = Math.max(0.6, 5.0 * Math.pow(1 - q * q, 0.85) + (q > 0.72 && q < 0.88 ? 0.5 : 0));
      const zBot = -Math.max(0.5, 6.0 * Math.pow(1 - q * q, 0.92));
      const n = Math.max(8, Math.ceil(r * 7.5));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const x = ca * r, y = sa * r;
        const panel = (q > 0.5 && q < 0.88 && Math.abs(Math.sin(a * 4)) < 0.05) || (Math.abs(q - 0.64) < 0.025);
        ufoPt(x, y, zTop, SILVER, ca * q * 0.9, sa * q * 0.9, 1.0, 1);
        if (panel) {
          const sx = Math.round(ox + (x - y)), sy = Math.round(oy + (x + y) * 0.5 - (zTop + x * wobble));
          if (sx >= 2 && sx < S - 2 && sy >= 2 && sy < S - 2) col[sy * S + sx] = SILVER[1];
        }
        if (q > 0.36) {
          ufoPt(x, y, zBot, SILVER, ca * q * 0.8, sa * q * 0.8, -0.95, 3);
        }
      }
    }

    // Glowing cyan bottom thruster disc
    for (let r = 0; r <= 8.4; r += 0.38) {
      const n = Math.max(8, Math.ceil(r * 7));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (r > 5.6) ufoPt(x, y, -5.8, SILVER, Math.cos(a) * 0.3, Math.sin(a) * 0.3, -0.9, 4);
        else if (r > 2.8) putSolid(x, y, -6.1 + x * wobble, BEAM[4], BEAM[1], 5);
        else putSolid(x, y, -6.2 + x * wobble, BEAM[3], BEAM[0], 5);
      }
    }

    // Thick rim flange band around equator
    for (let i = 0; i < 110; i++) {
      const a = (i / 110) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let z = -1.5; z <= 1.7; z += 0.4) {
        const bulge = Math.cos((z / 1.9) * (Math.PI * 0.45)) * 1.0;
        const rr = maxR + bulge;
        ufoPt(ca * rr, sa * rr, z, SILVER, ca, sa, z * 0.35, 6);
      }
    }

    // 8 colorful running lights chasing sequentially around saucer rim
    const activePhase = t * 8;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.25;
      const lx = Math.cos(a) * (maxR - 0.5);
      const ly = Math.sin(a) * (maxR - 0.5);
      const lz = 1.5;
      const palIdx = k % LAMPS.length;
      const distPhase = Math.min(Math.abs(((activePhase - k) % 8 + 8) % 8), Math.abs(((k - activePhase) % 8 + 8) % 8));
      const bright = distPhase < 1.3 ? 1 : (distPhase < 2.2 ? 0.5 : 0);
      for (let u = -1.9; u <= 1.9; u += 0.4) {
        for (let v = -1.9; v <= 1.9; v += 0.4) {
          for (let w = -1.4; w <= 1.4; w += 0.55) {
            if (u * u + v * v + w * w <= 3.6) {
              const px = lx + u, py = ly + v, pz = lz + w + lx * wobble;
              if (bright >= 0.9) putSolid(px, py, pz, LAMPS[palIdx][u * u + v * v + w * w < 1.4 ? 4 : 3], LAMPS[palIdx][0], 10 + k, 0.7);
              else if (bright >= 0.4) putSolid(px, py, pz, LAMPS[palIdx][2], LAMPS[palIdx][0], 10 + k, 0.7);
              else putSolid(px, py, pz, LAMP_DIM[palIdx], OUT, 10 + k, 0.7);
            }
          }
        }
      }
    }

    // Metallic collar ring around cockpit dome
    for (let i = 0; i < 84; i++) {
      const a = (i / 84) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let z = 4.4; z <= 5.9; z += 0.4) {
        ufoPt(ca * 10.8, sa * 10.8, z, SILVER, ca, sa, 0.35, 20);
        ufoPt(ca * 10.0, sa * 10.0, z + 0.3, SILVER, ca * 0.5, sa * 0.5, 0.9, 20);
      }
    }

    // Glossy curved cyan cockpit dome with crisp curved upper-left reflections
    const dLat = 26, dLon = 68;
    for (let i = 0; i <= dLat; i++) {
      const ph = (i / dLat) * (Math.PI * 0.5);
      const cp = Math.cos(ph), sp = Math.sin(ph);
      for (let j = 0; j < dLon; j++) {
        const th = (j / dLon) * Math.PI * 2;
        const ct = Math.cos(th), st = Math.sin(th);
        const r = 9.8;
        const x = r * cp * ct, y = r * cp * st, z = 5.6 + 9.6 * sp;
        const gloss = (ct < -0.20 && st > 0.30 && sp > 0.30 && sp < 0.78) ||
                      (Math.abs(ct + 0.1) < 0.14 && st > 0.65 && sp > 0.60 && sp < 0.75);
        ufoPt(x, y, z, gloss ? [DOME[4], DOME[4], DOME[4], DOME[4], DOME[4]] : DOME, cp * ct, cp * st, sp, 22, 0.2);
      }
    }

    // Top antenna + cycling glowing orb
    for (let z = 15.0; z <= 18.4; z += 0.4) {
      ufoPt(0, 0, z, SILVER, 0, 0.5, 0.8, 23);
    }
    const topLamp = LAMPS[Math.floor(t * 5) % LAMPS.length];
    for (let u = -1.4; u <= 1.4; u += 0.45)
      for (let v = -1.4; v <= 1.4; v += 0.45)
        for (let w = -1.3; w <= 1.3; w += 0.5)
          if (u * u + v * v + w * w <= 2.1)
            putSolid(u, v, 19.0 + w, u + w < 0.4 ? topLamp[4] : topLamp[3], topLamp[0], 24, 0.5);

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 4.4) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return veh_ufo_saucer_iso;
},
function(){
const nat_palm_tree_iso = (() => {
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#211621");
  const TRUNK = ramp("#3b211a", "#633824", "#8c5431", "#bd7b48", "#dea46c");
  const NUT = ramp("#2b1714", "#4f2a1d", "#7a442b", "#a8653e", "#c98557");
  const LEAF = ramp("#16402a", "#246936", "#439c40", "#78cc4b", "#bef06e");
  const SAND = ramp("#7d5328", "#9e6b36", "#cf9b51", "#edd07b", "#fff0b3");
  const GRASS = ramp("#16402a", "#2d733c", "#439c40", "#5db349", "#9be06c");

  const LX = -0.32, LY = 0.48, LZ = 0.82;
  const tone = l => (l > 0.80 ? 4 : l > 0.44 ? 3 : l > 0.12 ? 2 : l > -0.30 ? 1 : 0);
  const ox = 40, oy = 56;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y));
    const sy = Math.round(oy + (x + y) * 0.5 - z);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const breeze = Math.sin(t * Math.PI * 2);

    // Compact sandy tropical mound base
    for (let x = -16.5; x <= 16.5; x += 0.45) {
      for (let y = -16.5; y <= 16.5; y += 0.45) {
        const d2 = x * x + y * y;
        if (d2 > 265) continue;
        const q = Math.sqrt(d2) / 16.3;
        const z = 3.6 * Math.cos(q * Math.PI * 0.5) - 2.6;
        put3(x, y, z, SAND, x * 0.08, y * 0.08, 1, 1);
      }
    }
    // Small grass tufts sprouting around base of trunk
    for (let g = 0; g < 6; g++) {
      const a = g * 1.05 + 0.3;
      const gx = -2.0 + Math.cos(a) * 5.8, gy = 1.5 + Math.sin(a) * 5.8;
      for (let k = 0; k < 3; k++) {
        const ba = a + (k - 1) * 0.45;
        for (let s = 0; s <= 4.5; s += 0.4) {
          const px = gx + Math.cos(ba) * s * 0.7;
          const py = gy + Math.sin(ba) * s * 0.7;
          const pz = 0.2 + s * 0.9 - s * s * 0.08;
          put3(px, py, pz, GRASS, Math.cos(ba), Math.sin(ba), 0.7, 2);
        }
      }
    }

    // Gracefully curving segmented brown palm trunk
    const crownX = 3.5 + breeze * 0.7;
    const crownY = -3.0 + Math.cos(t * Math.PI * 2) * 0.3;
    const crownZ = 33.5;
    for (let s = 0; s <= 1.0; s += 0.012) {
      const tx = -2.5 + Math.sin(s * Math.PI * 0.68) * 6.0 + s * s * (breeze * 0.7);
      const ty = 1.5 - s * 4.5 + s * s * Math.cos(t * Math.PI * 2) * 0.3;
      const tz = s * crownZ;
      const ridge = (Math.floor(s * 11) % 2 === 0 && (s * 11) % 1 > 0.72) ? 0.55 : 0;
      const r = (4.2 - s * 1.9) + ridge;
      const n = Math.max(12, Math.ceil(r * 8));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        put3(tx + ca * r, ty + sa * r, tz, TRUNK, ca, sa, ridge > 0 ? 0.35 : -0.1, 3);
      }
    }

    // Three glossy rounded coconuts huddled right beneath the palm fronds
    const nutAngles = [0.6, 2.2, 4.1];
    for (let i = 0; i < 3; i++) {
      const na = nutAngles[i];
      const cx = crownX + Math.cos(na) * 2.8;
      const cy = crownY + Math.sin(na) * 2.8;
      const cz = crownZ - 1.2 + (i === 1 ? -0.8 : 0.4);
      const nr = 2.6;
      for (let ph = -Math.PI / 2; ph <= Math.PI / 2; ph += 0.24) {
        const cp = Math.cos(ph), sp = Math.sin(ph);
        for (let th = 0; th < Math.PI * 2; th += 0.28) {
          const nx = cp * Math.cos(th), ny = cp * Math.sin(th), nz = sp;
          put3(cx + nx * nr, cy + ny * nr, cz + nz * nr, NUT, nx, ny, nz, 4 + i);
        }
      }
    }

    // 7 arching broad ribbed tropical palm fronds with notched drooping leaflets
    const frondCount = 7;
    for (let k = 0; k < frondCount; k++) {
      const baseA = (k / frondCount) * Math.PI * 2 + 0.18;
      const sway = Math.sin(t * Math.PI * 2 + k * 0.9) * 0.14 + breeze * 0.08;
      const a = baseA + sway * 0.4;
      const ca = Math.cos(a), sa = Math.sin(a);
      const px0 = -sa, py0 = ca;
      const len = (k % 2 === 0 ? 22.5 : 19.5);
      const rise = (k % 2 === 0 ? 11.0 : 14.5) + sway * 2.2;
      const droop = (k % 2 === 0 ? 20.5 : 16.5) - sway * 2.5;

      for (let s = 0; s <= 1.0; s += 0.02) {
        const r = s * len;
        const fx = crownX + ca * r;
        const fy = crownY + sa * r;
        const fz = crownZ + 1.5 + Math.sin(s * Math.PI * 0.72) * rise - Math.pow(s, 2.05) * droop;
        // Central bright spine rib
        put3(fx, fy, fz + 0.45, LEAF, ca * 0.2, sa * 0.2, 1.0, 10 + k, 0.2);
        // Serrated palm leaflet blades fanning out sideways & slightly downward
        const wMax = Math.sin(Math.pow(s, 0.72) * Math.PI) * 5.2;
        const notch = (Math.floor(s * 14) % 2 === 0 && s > 0.15 && s < 0.92) ? 0.52 : 1.0;
        const wLim = wMax * notch;
        for (let w = 0.35; w <= wLim; w += 0.4) {
          const drop = w * w * 0.085;
          put3(fx + px0 * w, fy + py0 * w, fz - drop, LEAF, px0 * 0.32, py0 * 0.32, 0.92, 10 + k);
          put3(fx - px0 * w, fy - py0 * w, fz - drop, LEAF, -px0 * 0.32, -py0 * 0.32, 0.92, 10 + k);
        }
      }
    }

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 4.4) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return nat_palm_tree_iso;
},
function(){
const nat_bamboo_stalks_iso = (() => {
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#18241d");
  const STALK = ramp("#163d28", "#236638", "#3c9647", "#70c95b", "#b8eb8a");
  const NODE = ramp("#3b421f", "#5c6334", "#98a350", "#c2cc74", "#eff5b8");
  const LEAF = ramp("#123626", "#1e5936", "#368a46", "#63bf54", "#a6e878");
  const MOUND = ramp("#16261a", "#223828", "#3c6b3a", "#6da352", "#9bd16f");
  const GLINT = hex("#f7fff0");

  const LX = -0.32, LY = 0.50, LZ = 0.80;
  const tone = l => (l > 0.80 ? 4 : l > 0.45 ? 3 : l > 0.14 ? 2 : l > -0.30 ? 1 : 0);
  const ox = 40, oy = 57;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y));
    const sy = Math.round(oy + (x + y) * 0.5 - z);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  function drawLeaf(bx, by, bz, ang, pitch, len, maxW, id) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const px = -sa, py = ca;
    for (let s = 0; s <= 1.0; s += 0.032) {
      const r = s * len;
      const droop = s * s * len * 0.28;
      const cx = bx + ca * r;
      const cy = by + sa * r;
      const cz = bz + r * pitch - droop;
      const w = maxW * Math.sin(Math.pow(s, 0.65) * Math.PI);
      for (let u = -w; u <= w; u += 0.36) {
        put3(cx + px * u, cy + py * u, cz - Math.abs(u) * 0.16, LEAF, px * u * 0.25, py * u * 0.25, 0.95, id);
      }
    }
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const breeze = Math.sin(t * Math.PI * 2);

    // Mossy forest floor earth mound
    for (let x = -16.5; x <= 16.5; x += 0.45) {
      for (let y = -16.5; y <= 16.5; y += 0.45) {
        const d2 = x * x + y * y;
        if (d2 > 255) continue;
        const q = Math.sqrt(d2) / 16.0;
        const z = 4.2 * Math.cos(q * Math.PI * 0.5) - 3.0;
        put3(x, y, z, MOUND, x * 0.08, y * 0.08, 1, 1);
      }
    }

    // Three staggered jade-green bamboo stalks with node rings & cut hollow tops
    const stalks = [
      { x: -6.8, y: -3.2, h: 42.5, r: 3.1, leanX: -0.06, leanY: 0.02, phase: 0.0, nodes: [10, 20, 30, 39] },
      { x: 1.5, y: 2.8, h: 35.0, r: 2.85, leanX: 0.04, leanY: 0.05, phase: 0.9, nodes: [9, 18, 27] },
      { x: 7.4, y: -5.4, h: 28.5, r: 2.6, leanX: 0.10, leanY: -0.02, phase: 1.7, nodes: [8, 16, 24] }
    ];

    stalks.forEach((st, idx) => {
      for (let z = 0; z <= st.h; z += 0.36) {
        const q = z / st.h;
        const sw = breeze * q * q * 1.1;
        const cx = st.x + z * st.leanX + sw;
        const cy = st.y + z * st.leanY + Math.cos(t * Math.PI * 2 + st.phase) * q * 0.4;
        let isNode = false;
        for (const nz of st.nodes) if (Math.abs(z - nz) < 0.85) isNode = true;
        const rr = st.r + (isNode ? 0.55 : 0);
        const n = Math.max(12, Math.ceil(rr * 8));
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          put3(cx + ca * rr, cy + sa * rr, z, isNode ? NODE : STALK, ca, sa, isNode ? 0.45 : -0.05, 10 + idx);
        }
        // Cut hollow bamboo rim at top
        if (z + 0.36 > st.h) {
          for (let dx = -rr; dx <= rr; dx += 0.38) {
            for (let dy = -rr; dy <= rr; dy += 0.38) {
              const d2 = dx * dx + dy * dy;
              if (d2 <= rr * rr) {
                put3(cx + dx, cy + dy, st.h + 0.15, d2 > rr * rr * 0.38 ? NODE : STALK, 0, 0, 1, 10 + idx);
              }
            }
          }
        }
      }

      // Fanning clusters of crisp bamboo leaves sprouting from upper nodes
      const nodeList = idx === 0 ? [20, 30, 39] : (idx === 1 ? [18, 27] : [16, 24]);
      nodeList.forEach((nz, ni) => {
        const q = nz / st.h;
        const sw = breeze * q * q * 1.1;
        const nx = st.x + nz * st.leanX + sw;
        const ny = st.y + nz * st.leanY;
        const leafSet = [
          { a: (idx * 1.9 + ni * 2.3 + 0.4), p: 0.38, l: 12.5, w: 2.3 },
          { a: (idx * 1.9 + ni * 2.3 + 1.0), p: 0.12, l: 11.2, w: 2.1 },
          { a: (idx * 1.9 + ni * 2.3 - 0.5), p: 0.25, l: 10.5, w: 2.0 },
          { a: (idx * 1.9 + ni * 2.3 + 2.8), p: 0.30, l: 12.0, w: 2.2 }
        ];
        leafSet.forEach((lf, li) => {
          const flutter = Math.sin(t * Math.PI * 2 + idx + ni * 1.1 + li * 0.8) * 0.14;
          drawLeaf(nx, ny, nz + 0.4, lf.a + flutter, lf.p + flutter * 0.35, lf.l, lf.w, 20 + idx * 10 + ni * 4 + li);
        });
      });
    });

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 4.4) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Subtle drifting sunlight spark glints
    const sp = (t * 2) % 1;
    if (sp < 0.45) {
      const gx = 28 + Math.round(sp * 10);
      const gy = 22 - Math.round(sp * 4);
      buf[gy * S + gx] = GLINT;
      if (sp > 0.12 && sp < 0.33) {
        buf[(gy - 1) * S + gx] = GLINT;
        buf[(gy + 1) * S + gx] = GLINT;
        buf[gy * S + gx - 1] = GLINT;
        buf[gy * S + gx + 1] = GLINT;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return nat_bamboo_stalks_iso;
},
function(){
const nat_weeping_willow_iso = (() => {
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#1d1a21");
  const TRUNK = ramp("#361f1a", "#593524", "#825132", "#b0764a", "#d4a272");
  const CROWN = ramp("#143b2f", "#205c43", "#378757", "#5cb564", "#93db74");
  const VINE = ramp("#1b5239", "#31824f", "#5cb564", "#93db74", "#cef59d");
  const TURF = ramp("#1c3f26", "#295c34", "#4c9142", "#88c758", "#b9e882");

  const LX = -0.32, LY = 0.48, LZ = 0.82;
  const tone = l => (l > 0.80 ? 4 : l > 0.45 ? 3 : l > 0.14 ? 2 : l > -0.30 ? 1 : 0);
  const ox = 40, oy = 56;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y));
    const sy = Math.round(oy + (x + y) * 0.5 - z);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const wind = t * Math.PI * 2;

    // Mossy turf mound base
    for (let x = -17.5; x <= 17.5; x += 0.45) {
      for (let y = -17.5; y <= 17.5; y += 0.45) {
        const d2 = x * x + y * y;
        if (d2 > 290) continue;
        const q = Math.sqrt(d2) / 17.0;
        const z = 3.2 * Math.cos(q * Math.PI * 0.5) - 2.6;
        put3(x, y, z, TURF, x * 0.08, y * 0.08, 1, 1);
      }
    }

    // Flared roots anchoring trunk
    for (let k = 0; k < 5; k++) {
      const a = k * 1.25 + 0.3;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let s = 0; s <= 1.0; s += 0.06) {
        const r = 2.6 + s * 6.4;
        const rz = (1 - s) * 5.2 - 0.8;
        const tr = 2.0 * (1 - s * 0.55);
        for (let u = 0; u < 8; u++) {
          const ua = (u / 8) * Math.PI * 2;
          put3(ca * r + Math.cos(ua) * tr * 0.6, sa * r + Math.sin(ua) * tr * 0.6, rz + Math.sin(ua) * tr * 0.6, TRUNK, ca, sa, 0.7, 2);
        }
      }
    }

    // Sturdy gnarled warm-brown willow trunk rising slightly curved
    for (let z = -0.5; z <= 25.5; z += 0.38) {
      const q = z / 25.5;
      const tx = Math.sin(q * Math.PI * 0.8) * 1.8;
      const ty = Math.cos(q * Math.PI * 0.6) * 0.9 - 0.5;
      const rr = 5.4 - Math.pow(q, 0.65) * 2.1;
      const n = Math.max(14, Math.ceil(rr * 8));
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const bark = Math.sin(a * 7 + z * 0.2) * 0.25;
        put3(tx + ca * (rr + bark), ty + sa * (rr + bark), z, TRUNK, ca, sa, 0.05, 3);
      }
    }

    // Rounded layered canopy dome puffs
    const domes = [
      [0, 0, 29.0, 15.2, 15.2, 10.2],
      [-7.5, 4.5, 26.8, 9.6, 9.6, 7.6],
      [7.8, 4.2, 27.0, 9.4, 9.4, 7.4],
      [-6.5, -7.2, 27.8, 9.2, 9.2, 7.2],
      [6.8, -6.5, 28.0, 9.2, 9.2, 7.2],
      [0.5, 0.5, 34.5, 11.4, 11.2, 7.6]
    ];
    domes.forEach((d, idx) => {
      const [cx, cy, cz, rx, ry, rz] = d;
      const sw = Math.sin(wind + idx * 0.5) * 0.5;
      for (let ph = -Math.PI * 0.15; ph <= Math.PI * 0.5; ph += 0.085) {
        const cp = Math.cos(ph), sp = Math.sin(ph);
        const n = Math.max(12, Math.ceil(rx * cp * 6.0));
        for (let j = 0; j < n; j++) {
          const th = (j / n) * Math.PI * 2;
          const ct = Math.cos(th), st = Math.sin(th);
          const puff = 1 + Math.sin(th * 6 + ph * 4) * 0.06;
          const px = cx + rx * cp * ct * puff + sw;
          const py = cy + ry * cp * st * puff;
          const pz = cz + rz * sp * puff;
          put3(px, py, pz, sp > 0.56 ? VINE : CROWN, cp * ct, cp * st, sp, 10);
        }
      }
    });

    // Long draping weeping willow vine curtains waving in gentle breeze
    const strands = 26;
    for (let k = 0; k < strands; k++) {
      const a = (k / strands) * Math.PI * 2;
      // Leave small opening at front-center so sturdy trunk peeks warmly through
      const frontGap = Math.abs(Math.sin(a - Math.PI * 0.25)) < 0.20 && Math.cos(a) > 0.3 && Math.sin(a) > 0.3;
      const rBase = (k % 2 === 0 ? 15.8 : 13.6);
      const bx = Math.cos(a) * rBase;
      const by = Math.sin(a) * rBase;
      const len = frontGap ? 11.5 : (17.5 + (k % 3) * 3.8);
      const zStart = 28.5 - (k % 2) * 1.4;
      const thick = k % 2 === 0 ? 1.15 : 0.85;

      for (let s = 0; s <= 1.0; s += 0.036) {
        const sw = Math.sin(wind + s * 2.8 + k * 0.55) * (s * s * 2.6 + 0.3);
        const cx = bx + sw + Math.cos(a) * (1 - s) * 1.2;
        const cy = by + sw * 0.5 + Math.sin(a) * (1 - s) * 1.2;
        const cz = zStart - s * len;
        if (cz < 1.5) continue;
        const w = thick * (1 - s * 0.45);
        const nz = 0.2 + (1 - s) * 0.5;
        for (let u = -w; u <= w; u += 0.42) {
          put3(cx + u, cy - u * 0.3, cz, s > 0.62 ? VINE : (s > 0.28 ? VINE : CROWN), Math.cos(a), Math.sin(a), nz, 20 + k);
        }
      }
    }

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 4.8) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return nat_weeping_willow_iso;
},
function(){
const nat_pink_rose_iso = (() => {
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(S * S);
  const dark = new Uint32Array(S * S);
  const oid = new Int16Array(S * S);
  const dep = new Float32Array(S * S);
  const buf = new Uint32Array(S * S);

  const hex = h => {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  };
  const ramp = (a, b, c, d, e) => [hex(a), hex(b), hex(c), hex(d), hex(e)];
  const OUT = hex("#291426");
  const PETAL = ramp("#6e1836", "#a82952", "#db4c78", "#f782a6", "#ffbed2");
  const PETAL_IN = ramp("#6e1836", "#b8305a", "#e65e8a", "#ff9fc0", "#ffe8f0");
  const STEM = ramp("#163d28", "#266939", "#429c49", "#78cc5a", "#bef08a");
  const DEW = ramp("#4da8cc", "#72c4e3", "#99e3fa", "#e6fcff", "#ffffff");
  const SPARK = hex("#ffe680");

  const LX = -0.32, LY = 0.50, LZ = 0.80;
  const tone = l => (l > 0.78 ? 4 : l > 0.44 ? 3 : l > 0.14 ? 2 : l > -0.28 ? 1 : 0);
  const ox = 40, oy = 56;
  const SC = 1.24;

  function put3(x, y, z, r, nx, ny, nz, id, bias) {
    const sx = Math.round(ox + (x - y) * SC);
    const sy = Math.round(oy + ((x + y) * 0.5 - z) * SC);
    if (sx < 2 || sx > S - 3 || sy < 2 || sy > S - 3) return;
    const d = x + y + z + (bias || 0);
    const i = sy * S + sx;
    if (d <= dep[i]) return;
    dep[i] = d;
    oid[i] = id;
    const nl = Math.hypot(nx, ny, nz) || 1;
    col[i] = r[tone((nx * LX + ny * LY + nz * LZ) / nl)];
    dark[i] = r[0];
  }

  function drawRoseLeaf(bx, by, bz, ang, len, maxW, pitch, id) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const px = -sa, py = ca;
    for (let s = 0; s <= 1.0; s += 0.03) {
      const r = s * len;
      const arch = Math.sin(s * Math.PI * 0.8) * 1.8 - s * s * 2.2;
      const cx = bx + ca * r;
      const cy = by + sa * r;
      const cz = bz + r * pitch + arch;
      const serr = 0.86 + 0.14 * Math.abs(Math.sin(s * 18));
      const w = maxW * Math.sin(Math.pow(s, 0.7) * Math.PI) * serr;
      for (let u = -w; u <= w; u += 0.36) {
        const vein = Math.abs(u) < 0.45 ? 0.25 : 0;
        put3(cx + px * u, cy + py * u, cz - Math.abs(u) * 0.18, STEM, px * u * 0.2, py * u * 0.2, 0.92 + vein, id);
      }
    }
  }

  function renderFrame(f) {
    col.fill(0); dark.fill(0); oid.fill(0); dep.fill(-1e9); buf.fill(0);
    const t = f / N;
    const sway = Math.sin(t * Math.PI * 2);

    // Gracefully curved dark-green rose stem with small thorns
    for (let s = 0; s <= 1.0; s += 0.015) {
      const x = -2.2 + Math.sin(s * Math.PI * 0.9) * 2.8 + s * s * sway * 1.3;
      const y = 2.0 - s * 2.2;
      const z = -2.5 + s * 24.5;
      const r = 1.65 - s * 0.2;
      const n = 10;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        put3(x + Math.cos(a) * r, y + Math.sin(a) * r, z, STEM, Math.cos(a), Math.sin(a), 0.1, 1);
      }
      // Small curved thorns
      if (Math.abs(s - 0.30) < 0.02 || Math.abs(s - 0.56) < 0.02) {
        const side = s < 0.4 ? -1 : 1;
        for (let k = 0; k <= 2.2; k += 0.4) {
          put3(x + side * (r + k), y + k * 0.3, z - k * 0.25, STEM, side, 0.3, 0.6, 2);
        }
      }
    }

    // Two lush serrated green rose leaves fanning left & right
    drawRoseLeaf(0.4, 1.0, 9.5, 2.2 + sway * 0.08, 15.5, 5.2, 0.25, 3);
    drawRoseLeaf(0.0, 0.5, 13.0, -0.5 + sway * 0.06, 14.5, 4.8, 0.28, 4);
    drawRoseLeaf(-0.8, 1.4, 5.2, 0.75 + sway * 0.06, 11.5, 4.0, 0.18, 5);

    // Rose flower head center (slightly tilted forward toward viewer)
    const hx = 0.6 + sway * 1.3;
    const hy = -0.2;
    const hz = 25.5;
    const tilt = 0.36; // slight forward tilt toward camera

    const rotPt = (lx, ly, lz) => {
      const yr = ly * Math.cos(tilt) - lz * Math.sin(tilt);
      const zr = ly * Math.sin(tilt) + lz * Math.cos(tilt);
      return [hx + lx, hy + yr, hz + zr];
    };

    // Green calyx sepals cradling rose bloom underneath
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + 0.3;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let s = 0; s <= 1.0; s += 0.05) {
        const r = 2.6 + s * 9.5;
        const z = -4.2 + s * 3.0 - s * s * 3.5;
        const w = 2.6 * (1 - s * 0.8);
        for (let u = -w; u <= w; u += 0.4) {
          const p = rotPt(ca * r - sa * u, sa * r + ca * u, z);
          put3(p[0], p[1], p[2], STEM, ca, sa, -0.2, 6 + k);
        }
      }
    }

    // Green bulb receptacle under calyx
    for (let ph = -Math.PI * 0.48; ph <= 0.1; ph += 0.2) {
      const cp = Math.cos(ph), sp = Math.sin(ph);
      for (let th = 0; th < Math.PI * 2; th += 0.3) {
        const p = rotPt(cp * Math.cos(th) * 4.5, cp * Math.sin(th) * 4.5, -3.5 + sp * 4.0);
        put3(p[0], p[1], p[2], STEM, cp * Math.cos(th), cp * Math.sin(th), sp, 11);
      }
    }

    // Multi-layered spiraling 3D cupped pink rose petals (outer -> mid -> tight core)
    const layers = [
      { n: 6, r0: 6.2, r1: 14.4, h0: -3.2, h1: 7.4, span: 1.38, curl: 3.4, off: 0.2, pal: PETAL },
      { n: 5, r0: 4.0, r1: 10.6, h0: -1.6, h1: 9.2, span: 1.48, curl: 2.0, off: 0.85, pal: PETAL },
      { n: 4, r0: 2.1, r1: 6.8, h0: -0.2, h1: 10.2, span: 1.65, curl: 0.9, off: 1.5, pal: PETAL_IN },
      { n: 3, r0: 0.8, r1: 3.6, h0: 1.2, h1: 9.6, span: 1.9, curl: 0.2, off: 2.1, pal: PETAL_IN }
    ];
    let pid = 20;
    layers.forEach((L, li) => {
      for (let k = 0; k < L.n; k++) {
        pid++;
        const aC = L.off + (k / L.n) * Math.PI * 2;
        for (let v = 0; v <= 1.0; v += 0.042) {
          const rad = L.r0 + (L.r1 - L.r0) * Math.sin(v * Math.PI * 0.65) + Math.pow(v, 3.0) * L.curl;
          const z = L.h0 + (L.h1 - L.h0) * Math.pow(v, 0.85) - (li === 0 ? Math.pow(v, 3.2) * 2.2 : 0);
          const halfSpan = L.span * Math.sin(Math.pow(v, 0.55) * Math.PI * 0.92) * 0.55;
          for (let u = -1; u <= 1; u += 0.09) {
            const a = aC + u * halfSpan;
            const cup = (1 - u * u) * 0.5;
            const rr = rad + (li === 0 ? 0.5 : 0.3) * u * u;
            const ca = Math.cos(a), sa = Math.sin(a);
            const p = rotPt(ca * rr, sa * rr, z + cup * 0.9);
            const isRim = v > 0.88;
            const nx = ca * (v > 0.65 ? 0.9 : 0.7), ny = sa * (v > 0.65 ? 0.9 : 0.7), nz = isRim ? 1.0 : 0.45;
            put3(p[0], p[1], p[2], isRim ? PETAL_IN : L.pal, nx, ny, nz, pid);
          }
        }
      }
    });

    // Morning dew droplet resting on front sunlit outer petal
    const dp = rotPt(-7.5, 9.5, 3.8);
    for (let u = -1.5; u <= 1.5; u += 0.4) {
      for (let v = -1.5; v <= 1.5; v += 0.4) {
        if (u * u + v * v <= 2.3) {
          put3(dp[0] + u, dp[1] + v, dp[2] + (u < -0.2 ? 0.8 : 0.4), DEW, u - 0.5, v + 0.5, 1.0, 60, 1.2);
        }
      }
    }

    // Interior crease darkening
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        const o0 = oid[i], d0 = dep[i];
        for (const off of [-1, 1, -S, S]) {
          const j = i + off;
          if (col[j] && oid[j] !== o0 && dep[j] > d0 + 3.2) {
            c = dark[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Twinkling dewdrop sparkle
    const tw = (t * 2) % 1;
    if (tw < 0.36) {
      const sx = Math.round(ox + (dp[0] - dp[1]) * SC) - 1;
      const sy = Math.round(oy + ((dp[0] + dp[1]) * 0.5 - dp[2]) * SC) - 1;
      if (sx >= 3 && sx < S - 3 && sy >= 3 && sy < S - 3) {
        const r = tw < 0.18 ? 2 : 1;
        for (let k = -r; k <= r; k++) {
          buf[sy * S + (sx + k)] = k === 0 ? DEW[4] : SPARK;
          buf[(sy + k) * S + sx] = k === 0 ? DEW[4] : SPARK;
        }
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return nat_pink_rose_iso;
}
]);
