window.pixelBatch("9051-iso",[
function(){
const mat_magic_dust_pile_iso = (() => {
  // 光る魔力の粉　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const pid = new Int16Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = c32("#201533");
  const CLOTH = [c32("#9990b8"), c32("#c2bad9"), c32("#e0daf2"), c32("#f3f0fc"), c32("#ffffff")];
  const TRIM = [c32("#3c4080"), c32("#646abf")];
  const DUST = [c32("#262266"), c32("#384ec9"), c32("#6442de"), c32("#9e4be8"), c32("#d964f5"), c32("#5ce6ff")];
  const W = c32("#ffffff");
  const CY = c32("#99f2ff");
  const PK = c32("#ff9ef5");

  const OX = 40, OY = 50;
  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function put(x, y, d, v, id) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; col[i] = v; pid[i] = id; }
  }

  function starBuf(x, y, r, tint) {
    if (r <= 0) return;
    const px = Math.round(x), py = Math.round(y);
    if (px < 4 || py < 4 || px >= S - 4 || py >= S - 4) return;
    buf[py * S + px] = W;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tint : W;
      if (px - k >= 4) buf[py * S + px - k] = c;
      if (px + k < S - 4) buf[py * S + px + k] = c;
      if (py - k >= 4) buf[(py - k) * S + px] = c;
      if (py + k < S - 4) buf[(py + k) * S + px] = c;
    }
  }

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9); pid.fill(0);
    const t = (f / N) * Math.PI * 2;

    // 1. Folded white diamond cloth resting flat on ground plane (z=0) with ruffled edges
    const H = 16.8;
    for (let y = -H; y <= H; y += 0.5) {
      for (let x = -H; x <= H; x += 0.5) {
        const edge = Math.max(Math.abs(x), Math.abs(y));
        const r = Math.hypot(x, y);
        const ang = Math.atan2(y, x);
        const z = 0.8 + Math.pow(edge / H, 2) * (1.0 + 0.7 * Math.sin(ang * 4));
        const [sx, sy] = iso(x, y, z);
        let idx = 3.2 - x / H * 0.65 + y / H * 0.55 + Math.sin(ang * 6) * 0.14;
        if (r < 13.0) idx -= 1.1;
        let c = CLOTH[Math.max(0, Math.min(4, Math.floor(idx)))];
        if (edge > H - 1.9 && ((Math.round(x * 2) + Math.round(y * 2)) % 3 === 0)) c = TRIM[1];
        else if (edge > H - 0.9) c = TRIM[0];
        if (Math.abs(Math.abs(x) - Math.abs(y)) < 0.65 && r > 10.5 && r < 20) c = CLOTH[1];
        put(sx, sy, x + y + z, c, 1);
      }
    }
    for (let u = -H; u <= H; u += 0.5) {
      for (let dz = 0; dz <= 1.5; dz += 0.5) {
        const [lx, ly] = iso(u, H, dz - 0.75);
        put(lx, ly, u + H + dz - 0.75, dz < 0.55 ? CLOTH[0] : CLOTH[1], 1);
        const [rx, ry] = iso(H, u, dz - 0.75);
        put(rx, ry, H + u + dz - 0.75, dz < 0.55 ? TRIM[0] : CLOTH[0], 1);
      }
    }

    // 2. Shimmering conical mound of blue-violet magic dust rising in 3D center
    const maxZ = 22.8, baseR = 13.0;
    for (let z = 0.8; z <= maxZ; z += 0.55) {
      const v = z / maxZ;
      const rBase = Math.max(0.4, baseR * Math.pow(1 - v, 0.90));
      const aSteps = Math.max(10, Math.ceil(rBase * 10));
      for (let ai = 0; ai < aSteps; ai++) {
        const a = (ai / aSteps) * Math.PI * 2;
        const ridge = 1 + 0.08 * Math.sin(a * 5 + v * 3.8);
        const r = rBase * ridge;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (x + y < -r * 0.25 && z < maxZ - 3) continue;
        const [sx, sy] = iso(x, y, z);
        const g = (Math.round(x * 41) + Math.round(y * 73) + Math.round(z * 19)) & 31;
        const wave = Math.sin(a * 2.5 + v * 6.5 - t * 2);
        let idx = 2.4 - Math.cos(a) * 1.1 + Math.sin(a) * 0.9 + v * 1.4 + wave * 0.55;
        if (g === 2 || g === 17) idx += 1.4;
        if (g === 7 || g === 25) idx -= 1.0;
        let c = DUST[Math.max(0, Math.min(5, Math.floor(idx)))];
        const tw = (Math.round(x * 19) + Math.round(y * 37) + Math.round(z * 13) + f * 3 + 999) % 37;
        if (tw === 0) c = W;
        else if (tw === 1) c = CY;
        else if (tw === 2 && v > 0.2) c = PK;
        put(sx, sy, x + y + z + 0.4, c, 2);
      }
    }

    // Scattered sparkling grains spilled around the white cloth
    const specks = [
      [-13, 10, 2], [-10, 13, 4], [-4, 15, 5], [8, 14, 3], [12, 10, 1],
      [14, 3, 4], [2, 15, 5], [7, 11, 2], [-14, 2, 3], [11, -6, 5]
    ];
    for (const [gx, gy, ci] of specks) {
      const [sx, sy] = iso(gx, gy, 1.3);
      const lit = ((f + Math.abs(gx) + Math.abs(gy)) % 16 < 3) ? W : DUST[ci];
      put(sx, sy, gx + gy + 2.2, lit, 2);
    }

    // Dark outline & crisp base seam separating pile and cloth
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && pid[j] !== pid[i] && dep[j] > dep[i] + 3.2) { c = OUT; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // Floating rising star motes above the magic dust mound
    const motes = [
      { bx: 0, by: 0, bz: 29, off: 0, col: CY, big: true },
      { bx: -9, by: 5, bz: 21, off: 9, col: PK, big: false },
      { bx: 9, by: -4, bz: 22, off: 18, col: CY, big: false },
      { bx: -4, by: -5, bz: 25, off: 26, col: PK, big: true },
      { bx: 5, by: 6, bz: 23, off: 34, col: CY, big: false },
      { bx: -12, by: 8, bz: 16, off: 41, col: PK, big: false }
    ];
    for (const m of motes) {
      const p = (f + m.off) % N;
      if (p < 30) {
        const u = p / 30;
        const [mx, my] = iso(m.bx + Math.sin(u * Math.PI * 2 + m.off) * 2.5, m.by, m.bz + u * 16);
        if (m.big && u > 0.15 && u < 0.72) starBuf(mx, my, u > 0.3 && u < 0.55 ? 2 : 1, m.col);
        else {
          const px = Math.round(mx), py = Math.round(my);
          if (px >= 3 && py >= 3 && px < S - 3 && py < S - 3) buf[py * S + px] = u < 0.5 ? W : m.col;
        }
      }
    }
    const pTop = f % 24;
    if (pTop < 8) {
      const [tx, ty] = iso(0, 0, maxZ + 1);
      starBuf(tx, ty, [0, 1, 2, 3, 2, 2, 1, 0][pTop], CY);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mat_magic_dust_pile_iso;
},
function(){
const inst_soprano_ukulele_iso = (() => {
  // ソプラノウクレレ　12fps・36コマ（2:1アイソメ立体）
  const S = 80, N = 36;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const pid = new Int16Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = c32("#261518");
  const MAH = [c32("#4d1c16"), c32("#7a311e"), c32("#ad4e2a"), c32("#d6743c"), c32("#f0a25e"), c32("#ffd494")];
  const SIDE = [c32("#3b1512"), c32("#5e2418"), c32("#853620")];
  const NECK = [c32("#361d17"), c32("#573024"), c32("#7d4834")];
  const HOLE = c32("#1c0d10");
  const ROS = c32("#f5e4be");
  const TEAL = c32("#4cc2b8");
  const PEG = [c32("#b8c2d4"), c32("#e6edf7"), c32("#ffffff")];
  const STR = [c32("#fff6e0"), c32("#ffd985")];
  const W = c32("#ffffff");
  const YL = c32("#ffe96b");

  // Local ukulele coordinates: u = axis (body -26..+10, neck +8..+28, headstock +28..+37), v = width, h = thickness
  // Positioned diagonally in 3D iso space: body at lower-left (+y,-x), headstock rising upper-right (+x,-y)
  const OX = 40, OY = 46;
  const PITCH = 0.42, CP = Math.cos(PITCH), SP = Math.sin(PITCH);
  const YAW = -0.785, CY = Math.cos(YAW), SY = Math.sin(YAW);

  function toIso(u, v, h) {
    // Rotate in (u, h) pitch so headstock elevates nicely in Z, then map onto 2:1 iso X-Y
    const lu = u * CP - h * SP;
    const z = u * SP + h * CP;
    const x = lu * CY - v * SY;
    const y = lu * SY + v * CY;
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function put(x, y, d, v, id) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; col[i] = v; pid[i] = id; }
  }

  function inBody(u, v) {
    const lo = ((u + 13.0) / 12.2) ** 2 + (v / 11.8) ** 2;
    const hi = ((u - 0.5) / 8.5) ** 2 + (v / 8.6) ** 2;
    return lo <= 1 || hi <= 1 || (u > -13 && u < 0.5 && Math.abs(v) < 7.1);
  }

  function star(x, y, r, tint) {
    if (r <= 0) return;
    const px = Math.round(x), py = Math.round(y);
    if (px < 3 || py < 3 || px >= S - 3 || py >= S - 3) return;
    buf[py * S + px] = W;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tint : W;
      if (px - k >= 3) buf[py * S + px - k] = c;
      if (px + k < S - 3) buf[py * S + px + k] = c;
      if (py - k >= 3) buf[(py - k) * S + px] = c;
      if (py + k < S - 3) buf[(py + k) * S + px] = c;
    }
  }

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9); pid.fill(0);

    // 1. 3D Mahogany soundbox body with thickness h = -6.8..0
    for (let u = -25.5; u <= 9.2; u += 0.5) {
      for (let v = -12.5; v <= 12.5; v += 0.5) {
        if (!inBody(u, v)) continue;
        const rim = !inBody(u + 0.6, v) || !inBody(u - 0.6, v) || !inBody(u, v + 0.6) || !inBody(u, v - 0.6);
        if (rim) {
          for (let h = -6.8; h <= 0; h += 0.7) {
            const [sx, sy, d] = toIso(u, v, h);
            put(sx, sy, d, SIDE[v > 2 ? 0 : (h > -2.5 ? 2 : 1)], 1);
          }
        }
        // Top soundboard plate
        const [sx, sy, d] = toIso(u, v, 0);
        let c;
        const dh = Math.hypot(u + 5.2, v);
        if (dh < 4.0) c = HOLE;
        else if (dh < 5.0) c = ((Math.round(u + v) & 1) === 0) ? ROS : TEAL;
        else if (u >= -18.5 && u <= -15.8 && Math.abs(v) < 5.0) {
          c = (Math.abs(u + 17.0) < 0.45 && Math.abs(v) < 3.6) ? W : (u > -16.8 ? NECK[2] : NECK[0]);
        } else {
          const grain = Math.sin(v * 2.0 + u * 0.14) > 0.72 ? -0.35 : 0;
          let lit = 3.2 - v * 0.12 + (u + 12) * 0.03 + grain;
          if (Math.hypot(u + 13, v) > 10.6 && u < -6) lit += 0.55;
          if (v < -8.0 && u > -20 && u < -12) lit = 5;
          c = MAH[Math.max(0, Math.min(5, Math.floor(lit)))];
        }
        put(sx, sy, d + 0.1, c, 1);
      }
    }

    // 2. Slim raised walnut neck + fret wires + pearl dots + crown headstock
    for (let u = 7.5; u <= 27.0; u += 0.5) {
      const hw = 2.6 + (27 - u) * 0.02;
      for (let v = -hw; v <= hw; v += 0.5) {
        const edge = Math.abs(v) > hw - 0.55;
        if (edge) {
          for (let h = -2.2; h <= 0.7; h += 0.7) {
            const [sx, sy, d] = toIso(u, v, h);
            put(sx, sy, d, NECK[0], 2);
          }
        }
        const [sx, sy, d] = toIso(u, v, 0.8);
        let c = v < -0.5 ? NECK[2] : (v < 1.1 ? NECK[1] : NECK[0]);
        if (Math.abs(u - Math.round(u / 3.8) * 3.8) < 0.25) c = PEG[0];
        if (u > 26.2) c = W;
        if (Math.abs(v) < 0.6 && (Math.abs(u - 13.5) < 0.6 || Math.abs(u - 21.0) < 0.6)) c = W;
        put(sx, sy, d + 0.2, c, 2);
      }
    }

    // Crown headstock
    for (let u = 26.8; u <= 33.8; u += 0.5) {
      const tH = (u - 26.8) / 7.0;
      const hw = 3.0 + Math.sin(tH * Math.PI * 0.85) * 1.8;
      for (let v = -hw; v <= hw; v += 0.5) {
        for (let h = -1.6; h <= 0.7; h += 0.7) {
          const [sx, sy, d] = toIso(u, v, h);
          put(sx, sy, d, h > 0.2 ? (v < 0 ? MAH[3] : MAH[1]) : SIDE[0], 3);
        }
      }
    }

    // 4 white 3D tuning pegs projecting cleanly from both sides of headstock
    for (const [pu, pv] of [[28.8, -6.2], [32.2, -6.3], [28.8, 6.2], [32.2, 6.3]]) {
      const [sx0, sy0, d0] = toIso(pu, pv * 0.65, 0.0);
      put(sx0, sy0, d0 + 0.5, PEG[0], 4);
      const [sx, sy, d] = toIso(pu, pv, 0.2);
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        if (Math.abs(ox) + Math.abs(oy) > 1) continue;
        put(sx + ox, sy + oy, d + 0.8, oy < 0 ? PEG[2] : (ox < 0 ? PEG[1] : PEG[0]), 4);
      }
    }

    // Dark outer outline & crisp inner neck seam
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && pid[j] !== pid[i] && dep[j] > dep[i] + 2.6) { c = OUT; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // 4 animated vibrating strings stretched taut from saddle to nut!
    const vOff = [-2.0, -0.65, 0.65, 2.0];
    for (let s = 0; s < 4; s++) {
      const pluck = (f + s * 9) % N;
      const amp = pluck < 10 ? Math.sin(pluck * 2.2) * (1 - pluck / 10) * 1.15 : 0;
      for (let u = -17.0; u <= 26.8; u += 0.5) {
        const env = Math.sin(((u + 17.0) / 43.8) * Math.PI);
        const [sx, sy] = toIso(u, vOff[s] + amp * env, 1.3);
        const px = Math.round(sx), py = Math.round(sy);
        if (px >= 3 && py >= 3 && px < S - 3 && py < S - 3) {
          buf[py * S + px] = pluck < 5 ? W : STR[s % 2];
        }
      }
    }

    // Bouncing tropical sparkles near soundhole
    const p1 = (f + 4) % N;
    if (p1 < 9) star(18, 28, [0, 1, 2, 3, 2, 2, 1, 1, 0][p1], YL);
    const p2 = (f + 22) % N;
    if (p2 < 9) star(55, 58, [0, 1, 2, 2, 3, 2, 1, 1, 0][p2], TEAL);
    const p3 = (f + 13) % N;
    if (p3 < 7) star(30, 22 + Math.round(Math.sin((f / N) * Math.PI * 2) * 1.5), [0, 1, 2, 2, 1, 0, 0][p3], YL);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return inst_soprano_ukulele_iso;
},
function(){
const inst_classic_guitar_iso = (() => {
  // クラシックギター　12fps・36コマ（2:1アイソメ立体）
  const S = 80, N = 36;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const pid = new Int16Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = c32("#241515");
  const SPRUCE = [c32("#6b3012"), c32("#964718"), c32("#bd6620"), c32("#de892c"), c32("#f2b349"), c32("#ffdc94")];
  const MAH = [c32("#3b1714"), c32("#63291b"), c32("#8f3f24")];
  const ROSE = [c32("#2b1714"), c32("#47261f"), c32("#693a2e")];
  const BIND = c32("#d4a76e");
  const HOLE = c32("#170b0d");
  const ROS_A = c32("#fff0cc");
  const ROS_B = c32("#b84b28");
  const GOLD = [c32("#b87c1e"), c32("#ebba3d"), c32("#fff099")];
  const STR_B = c32("#d9aa66");
  const STR_T = c32("#c9d2e3");
  const FRET = c32("#9ba8bd");
  const W = c32("#ffffff");
  const RING = c32("#ffea8c");

  // Opposite diagonal from ukulele: body lower-right, slotted headstock upper-left!
  const OX = 42, OY = 46;
  const PITCH = 0.36, CP = Math.cos(PITCH), SP = Math.sin(PITCH);
  const YAW = 2.356, CY = Math.cos(YAW), SY = Math.sin(YAW);

  function toIso(u, v, h) {
    const lu = u * CP - h * SP;
    const z = u * SP + h * CP;
    const x = lu * CY - v * SY;
    const y = lu * SY + v * CY;
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function put(x, y, d, v, id) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; col[i] = v; pid[i] = id; }
  }

  function inBody(u, v) {
    const lo = ((u + 11.8) / 11.2) ** 2 + (v / 12.2) ** 2;
    const hi = ((u - 1.8) / 8.2) ** 2 + (v / 9.4) ** 2;
    return lo <= 1 || hi <= 1 || (u > -11.8 && u < 1.8 && Math.abs(v) < 6.4);
  }

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9); pid.fill(0);
    const t = (f / N) * Math.PI * 2;

    // 1. Concert hourglass spruce body with deep mahogany side walls
    for (let u = -25.5; u <= 11.5; u += 0.45) {
      for (let v = -14.2; v <= 14.2; v += 0.45) {
        if (!inBody(u, v)) continue;
        const rim = !inBody(u + 0.55, v) || !inBody(u - 0.55, v) || !inBody(u, v + 0.55) || !inBody(u, v - 0.55);
        if (rim) {
          for (let h = -8.0; h <= 0; h += 0.65) {
            const [sx, sy, d] = toIso(u, v, h);
            put(sx, sy, d, MAH[v < 0 ? (h > -2.5 ? 2 : 1) : 0], 1);
          }
        }
        const [sx, sy, d] = toIso(u, v, 0);
        let c;
        const dh = Math.hypot(u + 4.8, v);
        if (rim) c = BIND;
        else if (dh < 4.2) c = HOLE;
        else if (dh < 5.0) c = ROSE[0];
        else if (dh < 6.1) {
          const pat = Math.floor((Math.atan2(v, u + 4.8) + Math.PI) * 6);
          c = (pat & 1) ? ROS_A : ROS_B;
        } else if (u >= -19.5 && u <= -16.2 && Math.abs(v) < 6.2) {
          c = (Math.abs(u + 17.8) < 0.45 && Math.abs(v) < 4.8) ? W : (u > -17.2 ? ROSE[2] : ROSE[0]);
        } else {
          const grain = Math.sin(v * 2.1) > 0.65 ? -0.45 : 0;
          let lit = 2.4 + v * 0.065 + (u + 8) * 0.02 + grain;
          if (v > 9.5 && u > -18 && u < -10) lit = 5;
          c = SPRUCE[Math.max(0, Math.min(5, Math.floor(lit)))];
        }
        put(sx, sy, d + 0.1, c, 1);
      }
    }

    // 2. Wide classical rosewood fretboard + nickel frets + white nut
    for (let u = 8.5; u <= 26.2; u += 0.45) {
      const hw = 2.9;
      for (let v = -hw; v <= hw; v += 0.45) {
        if (Math.abs(v) > hw - 0.5) {
          for (let h = -2.4; h <= 0.7; h += 0.7) {
            const [sx, sy, d] = toIso(u, v, h);
            put(sx, sy, d, ROSE[0], 2);
          }
        }
        const [sx, sy, d] = toIso(u, v, 0.8);
        let c = v > 0.5 ? ROSE[2] : (v > -1.2 ? ROSE[1] : ROSE[0]);
        if (Math.abs(u - Math.round(u / 3.8) * 3.8) < 0.22) c = FRET;
        if (u > 25.5) c = W;
        put(sx, sy, d + 0.2, c, 2);
      }
    }

    // 3. Flat classical slotted headstock + 6 gold tuning knobs
    for (let u = 26.2; u <= 33.4; u += 0.45) {
      for (let v = -3.9; v <= 3.9; v += 0.45) {
        const slot = u > 27.8 && u < 31.8 && (Math.abs(v - 1.7) < 0.6 || Math.abs(v + 1.7) < 0.6);
        for (let h = -1.6; h <= 0.7; h += 0.7) {
          const [sx, sy, d] = toIso(u, v, h);
          put(sx, sy, d, slot ? HOLE : (h > 0.2 ? (v > 0 ? MAH[2] : MAH[0]) : ROSE[0]), 3);
        }
      }
    }
    for (const u of [27.8, 29.8, 31.8]) {
      for (const sgn of [-1, 1]) {
        const [sx, sy, d] = toIso(u, sgn * 5.2, 0.2);
        put(sx, sy, d + 0.4, GOLD[2], 4);
        put(sx + 1, sy, d + 0.35, GOLD[1], 4);
        put(sx, sy + 1, d + 0.35, GOLD[0], 4);
      }
    }

    // Dark outer outline & internal crease
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && pid[j] !== pid[i] && dep[j] > dep[i] + 2.6) { c = OUT; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // 6 vibrating strings over body & fretboard
    for (let s = 0; s < 6; s++) {
      const vb = -2.4 + s * 0.96;
      const pluck = (f + s * 6) % N;
      const disp = pluck < 9 ? Math.sin(pluck * 2.1) * (1 - pluck / 9) * 0.9 : 0;
      if (s % 2 === 1 && pluck >= 3) continue;
      for (let u = -17.8; u <= 25.6; u += 0.5) {
        const env = Math.sin(((u + 17.8) / 43.4) * Math.PI);
        const overHole = Math.hypot(u + 4.8, vb) < 3.9;
        if (overHole && s === 1) continue;
        const [sx, sy] = toIso(u, vb + disp * env, 1.4);
        const px = Math.round(sx), py = Math.round(sy);
        if (px >= 3 && py >= 3 && px < S - 3 && py < S - 3) {
          buf[py * S + px] = pluck < 2 ? W : (overHole ? c32("#a68c72") : (s < 3 ? STR_B : STR_T));
        }
      }
    }

    // Expanding sound-ripple shimmer ring above soundhole
    const rp = f % N;
    if (rp < 16) {
      const rad = 6 + rp * 0.55;
      const [hx, hy] = toIso(-4.8, 0, 1.6);
      for (let a = 0; a < 8; a++) {
        if ((a + rp) % 2 === 0 && rp < 13) {
          const ang = a * (Math.PI / 4) + t * 0.5;
          const px = Math.round(hx + Math.cos(ang) * rad);
          const py = Math.round(hy + Math.sin(ang) * rad * 0.58);
          if (px >= 3 && py >= 3 && px < S - 3 && py < S - 3) buf[py * S + px] = rp < 7 ? W : RING;
        }
      }
    }
    const p1 = (f + 8) % N;
    if (p1 < 9) {
      const r = [0, 1, 2, 3, 2, 2, 1, 1, 0][p1];
      buf[26 * S + 61] = W;
      for (let k = 1; k <= r; k++) {
        const c1 = k === r ? RING : W;
        buf[26 * S + 61 - k] = c1; buf[26 * S + 61 + k] = c1;
        buf[(26 - k) * S + 61] = c1; buf[(26 + k) * S + 61] = c1;
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return inst_classic_guitar_iso;
},
function(){
const inst_silver_flute_iso = (() => {
  // 銀のフルート　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const pid = new Int16Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = c32("#1f2238");
  const SIL = [c32("#424d66"), c32("#697894"), c32("#95a6c2"), c32("#c2d0e6"), c32("#e6effa"), c32("#ffffff")];
  const GOLD = [c32("#8f601d"), c32("#d49e39"), c32("#ffe385")];
  const BORE = c32("#171b2e");
  const W = c32("#ffffff");
  const ICE = c32("#c7f0ff");

  // 3D flute diagonal rising from lower-left foot joint to upper-right headjoint crown
  const OX = 40, OY = 40;
  const PITCH = 0.68, CP = Math.cos(PITCH), SP = Math.sin(PITCH);
  const YAW = -0.785, CY = Math.cos(YAW), SY = Math.sin(YAW);

  function toIso(u, v, h) {
    const lu = u * CP - h * SP;
    const z = u * SP + h * CP;
    const x = lu * CY - v * SY;
    const y = lu * SY + v * CY;
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function put(x, y, d, v, id) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; col[i] = v; pid[i] = id; }
  }

  function star(x, y, r) {
    if (r <= 0) return;
    const px = Math.round(x), py = Math.round(y);
    if (px < 3 || py < 3 || px >= S - 3 || py >= S - 3) return;
    buf[py * S + px] = W;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? ICE : W;
      if (px - k >= 3) buf[py * S + px - k] = c;
      if (px + k < S - 3) buf[py * S + px + k] = c;
      if (py - k >= 3) buf[(py - k) * S + px] = c;
      if (py + k < S - 3) buf[(py + k) * S + px] = c;
    }
  }

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9); pid.fill(0);
    const sweep = -28 + (f % N) * 1.2;

    // 1. Sleek main 3D cylindrical silver tube (-24.5..+24.5) + joint rings
    for (let u = -24.5; u <= 24.5; u += 0.4) {
      const joint = Math.abs(u + 13) < 1.2 || Math.abs(u - 8.5) < 1.2 || Math.abs(u - 23.6) < 1.1;
      const r = joint ? 5.1 : (u > 22.4 ? 4.6 : 4.3);
      for (let ai = 0; ai < 44; ai++) {
        const a = (ai / 44) * Math.PI * 2;
        const v = Math.cos(a) * r, h = Math.sin(a) * r;
        const [sx, sy, d] = toIso(u, v, h);
        let lit = 3.0 + Math.sin(a) * 2.0 - Math.cos(a) * 0.9;
        if (Math.sin(a) < -0.68) lit = 1.6;
        if (Math.abs(u - sweep) < 3.4) lit += 2.2;
        else if (Math.abs(u - sweep) < 6.4) lit += 1.0;
        if (joint && Math.abs(u + 13) > 0.65 && Math.abs(u - 8.5) > 0.65) lit -= 0.7;
        put(sx, sy, d, SIL[Math.max(0, Math.min(5, Math.floor(lit)))], 1);
      }
    }
    // Crown cork cap at upper-right headjoint
    for (let r = 0; r <= 2.5; r += 0.6) {
      for (let ai = 0; ai < 18; ai++) {
        const a = (ai / 18) * Math.PI * 2;
        const [sx, sy, d] = toIso(25.6, Math.cos(a) * r, Math.sin(a) * r);
        put(sx, sy, d, Math.sin(a) > 0 ? SIL[4] : SIL[1], 1);
      }
    }
    // Dark open bore cavity at lower-left foot joint
    for (let r = 0; r <= 2.7; r += 0.5) {
      for (let ai = 0; ai < 20; ai++) {
        const a = (ai / 20) * Math.PI * 2;
        const [sx, sy, d] = toIso(-24.7, Math.cos(a) * r, Math.sin(a) * r);
        put(sx, sy, d + 0.2, BORE, 1);
      }
    }

    // 2. Oval raised embouchure lip plate + blow hole on headjoint
    for (let du = -4.2; du <= 4.2; du += 0.4) {
      for (let dv = -2.6; dv <= 2.6; dv += 0.4) {
        const dd = (du / 4.0) ** 2 + (dv / 2.4) ** 2;
        if (dd > 1) continue;
        const [sx, sy, d] = toIso(16.0 + du, dv, 4.9);
        const c = dd < 0.26 ? BORE : (Math.abs(16.0 + du - sweep) < 4.2 ? SIL[5] : (dv < 0 ? SIL[4] : SIL[2]));
        put(sx, sy, d + 0.4, c, 2);
      }
    }

    // 3. Long upper parallel keywork hinge rod + golden pivot pin posts
    for (let u = -21.0; u <= 7.5; u += 0.45) {
      const [sx, sy, d] = toIso(u, -5.0, 2.2);
      put(sx, sy, d + 0.5, Math.abs(u - sweep) < 4 ? W : SIL[3], 3);
      put(sx, sy + 1, d + 0.4, SIL[0], 3);
    }

    // 8 raised circular silver cup keys along body & foot joints
    const keys = [-20.2, -16.4, -9.5, -6, -2.5, 1, 4.5, 7.6];
    for (let i = 0; i < keys.length; i++) {
      const ku = keys[i], kr = i < 2 ? 2.5 : 2.3;
      for (let du = -kr; du <= kr; du += 0.4) {
        for (let dv = -kr; dv <= kr; dv += 0.4) {
          const dd = Math.hypot(du, dv) / kr;
          if (dd > 1) continue;
          const [sx, sy, d] = toIso(ku + du, -0.5 + dv, 4.7);
          let idx;
          if (dd > 0.78) idx = dv < 0 ? 3 : 0;
          else if (Math.abs(ku - sweep) < 4.2) idx = 5;
          else idx = du - dv < 0 ? 4 : 2;
          put(sx, sy, d + 0.6, SIL[idx], 4);
        }
      }
      if (i % 2 === 0) {
        const [gx, gy, gd] = toIso(ku, -5.1, 2.6);
        put(gx, gy, gd + 0.7, Math.abs(ku - sweep) < 4 ? W : GOLD[2], 4);
      }
    }
    // Pinky spatula key on foot joint
    for (let u = -21; u <= -17.5; u += 0.45) {
      const [sx, sy, d] = toIso(u, 4.6, 1.8);
      put(sx, sy, d + 0.5, SIL[3], 4);
    }

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) { buf[i] = col[i]; continue; }
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // Crisp metallic chime sparkle stars tracking the travelling sheen
    const s1 = (f + 4) % N;
    if (s1 < 10) star(55, 24, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][s1]);
    const s2 = (f + 24) % N;
    if (s2 < 10) star(27, 49, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][s2]);
    const s3 = (f + 36) % N;
    if (s3 < 8) star(41, 31, [0, 1, 2, 2, 1, 1, 0, 0][s3]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return inst_silver_flute_iso;
},
function(){
const inst_alto_sax_iso = (() => {
  // アルトサックス　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const pid = new Int16Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = c32("#2b1714");
  const GOLD = [c32("#6e390e"), c32("#a85d17"), c32("#d98b1e"), c32("#f5bd33"), c32("#ffe36e"), c32("#fffbe0")];
  const BELL_IN = [c32("#33170b"), c32("#5e2c11"), c32("#8c4516")];
  const MP = [c32("#1f1e30"), c32("#383a54"), c32("#5a6080")];
  const PEARL = [c32("#a8cce0"), c32("#e6f7ff"), c32("#ffffff")];
  const W = c32("#ffffff");
  const YL = c32("#fff285");

  const OX = 38, OY = 65;
  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function put(x, y, d, v, id) {
    const xi = (x + 0.5) | 0, yi = (y + 0.5) | 0;
    if (xi < 4 || yi < 4 || xi > S - 5 || yi > S - 5) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; col[i] = v; pid[i] = id; }
  }

  // Fast analytic ray-sphere stamp along swept 3D tube spine (10x faster than voxel loops!)
  function stampBall(cx, cy, cz, r, tg, sheen, isDark, id) {
    const bx = OX + (cx - cy), by = OY + (cx + cy) * 0.5 - cz;
    const rr = r * 1.415 + 1, ry = r * 1.225 + 1;
    const xa = Math.max(4, Math.floor(bx - rr)), xb = Math.min(S - 5, Math.ceil(bx + rr));
    const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(S - 5, Math.ceil(by + ry));
    const invR2 = 1 / (r * r), A = 3 * invR2;
    const boost = Math.abs(tg - sheen) < 0.14 ? 1.9 : 0;
    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.5 - OY;
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX;
        const ox = sy + sx * 0.5 - cx;
        const oy = sy - sx * 0.5 - cy;
        const oz = -cz;
        const B = (ox + oy + oz) * invR2;
        const C = (ox * ox + oy * oy + oz * oz) * invR2 - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = ox + cx + oy + cy + 3 * s;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const nx = (ox + s) / r, ny = (oy + s) / r, nz = (oz + s) / r;
        dep[i] = dv;
        pid[i] = id;
        if (isDark) {
          col[i] = MP[(ny + nz - nx > 0.4) ? 2 : (nx > 0.35 ? 0 : 1)];
        } else {
          const lit = 3.0 - nx * 1.15 + ny * 0.85 + nz * 1.25 + boost;
          col[i] = GOLD[Math.max(0, Math.min(5, Math.floor(lit)))];
        }
      }
    }
  }

  function sweepTube(pts, rads, sheen, isDark, id) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const r0 = rads[i], r1 = rads[i + 1];
      const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const segs = Math.max(4, Math.ceil(dist * 0.72));
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        stampBall(
          a[0] + (b[0] - a[0]) * u,
          a[1] + (b[1] - a[1]) * u,
          a[2] + (b[2] - a[2]) * u,
          r0 + (r1 - r0) * u,
          (i + u) / (pts.length - 1),
          sheen, isDark, id
        );
      }
    }
  }

  function star(x, y, r) {
    if (r <= 0) return;
    const px = Math.round(x), py = Math.round(y);
    if (px < 4 || py < 4 || px >= S - 4 || py >= S - 4) return;
    buf[py * S + px] = W;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? YL : W;
      if (px - k >= 4) buf[py * S + px - k] = c;
      if (px + k < S - 4) buf[py * S + px + k] = c;
      if (py - k >= 4) buf[(py - k) * S + px] = c;
      if (py + k < S - 4) buf[(py + k) * S + px] = c;
    }
  }

  const bodyPts = [
    [-8, 6, 47], [-7, 5, 33], [-5, 3, 19], [-2, 2, 10],
    [3, 0, 6], [9, -2, 8], [13, -4, 15], [13, -4, 25], [14, -4, 36]
  ];
  const bodyRad = [3.1, 3.8, 4.5, 5.0, 5.3, 5.4, 5.8, 7.1, 9.6];
  const neckPts = [[-8, 6, 47], [-9, 7, 53], [-15, 10, 54], [-19, 12, 51]];

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9); pid.fill(0);
    const sheen = (f % N) / N;

    sweepTube(bodyPts, bodyRad, sheen, false, 1);
    sweepTube(neckPts, [2.9, 2.5, 2.2, 2.0], (sheen + 0.5) % 1, false, 2);
    sweepTube([[-19, 12, 51], [-23, 14, 49]], [2.1, 1.7], 0, true, 3);
    for (let ai = 0; ai < 24; ai++) {
      const a = (ai / 24) * Math.PI * 2;
      const [sx, sy] = iso(-18.5, 11.8 + Math.cos(a) * 2.4, 51.2 + Math.sin(a) * 2.4);
      put(sx, sy, 48, Math.sin(a) > 0 ? GOLD[4] : GOLD[1], 2);
    }

    // Flared brass bell opening rim & deep warm shadowed inner cone cavity
    const bx = 14, by = -4, bz = 38.6;
    for (let iy = -10.8; iy <= 10.8; iy += 0.45) {
      for (let ix = -10.8; ix <= 10.8; ix += 0.45) {
        const d = Math.hypot(ix, iy) / 10.4;
        if (d > 1.0) continue;
        const [sx, sy] = iso(bx + ix, by + iy, bz + (ix + iy) * 0.16);
        let c;
        if (d > 0.72) c = (iy - ix > -1) ? (Math.abs(sheen - 0.85) < 0.14 ? W : GOLD[4]) : GOLD[2];
        else c = d < 0.42 ? BELL_IN[0] : (iy < 0 ? BELL_IN[1] : BELL_IN[2]);
        put(sx, sy, bx + ix + by + iy + bz + 16.0, c, 1);
      }
    }

    // Brace bar & octave rod
    for (let u = 0; u <= 1; u += 0.08) {
      const [sx, sy] = iso(-2 + u * 12, 2 - u * 5, 22);
      put(sx, sy, 23, GOLD[2], 4);
      put(sx, sy + 1, 22.5, GOLD[0], 4);
    }
    for (let z = 14; z <= 45; z += 0.7) {
      const [sx, sy] = iso(-10.5 + (45 - z) * 0.1, 8.2, z);
      put(sx, sy, z + 4, GOLD[1], 4);
    }

    // Pearl finger key touches
    for (const [kx, ky, kz] of [
      [-9, 9.2, 40], [-8, 9.0, 34], [-7, 8.5, 28], [-6, 7.6, 21], [-5, 7.0, 15], [1, 5.2, 9]
    ]) {
      const [sx, sy] = iso(kx, ky, kz);
      const px = Math.round(sx), py = Math.round(sy);
      put(px, py, kx + ky + kz + 6, PEARL[2], 5);
      put(px + 1, py, kx + ky + kz + 5.9, PEARL[1], 5);
      put(px, py + 1, kx + ky + kz + 5.9, PEARL[1], 5);
      put(px + 1, py + 1, kx + ky + kz + 5.8, PEARL[0], 5);
    }
    for (const [gx, gy, gz] of [[10, 2.0, 8], [16, -0.5, 14], [15.5, -1.0, 22]]) {
      const [sx, sy] = iso(gx, gy, gz);
      put(sx, sy, gx + gy + gz + 5, GOLD[4], 5);
      put(sx + 1, sy, gx + gy + gz + 4.9, GOLD[1], 5);
      put(sx, sy + 1, gx + gy + gz + 4.9, GOLD[0], 5);
    }

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        buf[i] = col[i];
      }
    }

    for (const m of [{ ox: -3, off: 0, s: 1.8 }, { ox: 3, off: 16, s: -1.4 }, { ox: 0, off: 32, s: 1.2 }]) {
      const p = (f + m.off) % N;
      if (p < 28) {
        const u = p / 28;
        const [mx, my] = iso(bx + m.ox + Math.sin(u * Math.PI * 2) * m.s, by, bz + 4 + u * 14);
        if (u > 0.2 && u < 0.72) star(mx, my, 1);
        else {
          const px = Math.round(mx), py = Math.round(my);
          if (px >= 4 && py >= 4 && px < S - 4 && py < S - 4) buf[py * S + px] = YL;
        }
      }
    }
    const s1 = (f + 10) % N;
    if (s1 < 9) star(47, 23, [0, 1, 2, 3, 2, 2, 1, 1, 0][s1]);
    const s2 = (f + 34) % N;
    if (s2 < 8) star(45, 63, [0, 1, 2, 2, 1, 1, 0, 0][s2]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return inst_alto_sax_iso;
},
function(){
const inst_drum_stick_snare_iso = (() => {
  // 小太鼓とバチ　12fps・32コマ（2:1アイソメ立体）
  const S = 80, N = 32;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const pid = new Int16Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = c32("#261522");
  const RED = [c32("#591020"), c32("#94192a"), c32("#cc2b38"), c32("#ed5353"), c32("#ff8e80")];
  const CHROME = [c32("#3e4861"), c32("#6e7e99"), c32("#a6b5cc"), c32("#dce6f5"), c32("#ffffff")];
  const HEAD = [c32("#b8b4cc"), c32("#d8d6e8"), c32("#f0eff7"), c32("#ffffff")];
  const STICK = [c32("#784824"), c32("#b0743a"), c32("#de9e54"), c32("#f7ce88")];
  const W = c32("#ffffff");
  const SPARK = c32("#ffec75");

  const OX = 40, OY = 56;
  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function put(x, y, d, v, id) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; col[i] = v; pid[i] = id; }
  }

  function drawStick3D(p0, p1, id) {
    const steps = 44;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const cx = p0[0] + (p1[0] - p0[0]) * u;
      const cy = p0[1] + (p1[1] - p0[1]) * u;
      const cz = p0[2] + (p1[2] - p0[2]) * u;
      const r = u < 0.08 ? 2.2 : (u < 0.25 ? 1.3 + (u - 0.08) * 3 : 1.7 + u * 0.5);
      for (let dz = -2; dz <= 2; dz += 0.7) {
        for (let dy = -2; dy <= 2; dy += 0.7) {
          for (let dx = -2; dx <= 2; dx += 0.7) {
            if (dx * dx + dy * dy + dz * dz > r * r) continue;
            const [sx, sy] = iso(cx + dx, cy + dy, cz + dz);
            const idx = (dz + dy - dx > 0.6) ? 3 : (dz > -0.4 ? 2 : (u < 0.07 ? 0 : 1));
            put(sx, sy, cx + dx + cy + dy + cz + dz + 20, STICK[idx], id);
          }
        }
      }
    }
  }

  function liftOf(p) {
    if (p < 3) return 0;
    if (p < 14) return Math.sin(((p - 3) / 11) * Math.PI) * 14;
    return Math.sin(((p - 14) / 18) * Math.PI) * 7;
  }

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9); pid.fill(0);
    const pL = f % N;
    const pR = (f + 16) % N;
    const lLift = liftOf(pL);
    const rLift = liftOf(pR);
    const dip = (pL < 3 || pR < 3) ? 1 : 0;

    const R = 19.2, H = 19.4 - dip;
    const aSteps = 128;

    // 1. Vibrant cherry-red cylindrical marching shell + top/bottom chrome counter-hoops
    for (let z = 0; z <= H + 2.5; z += 0.55) {
      const hoop = z < 3.2 || z > H - 0.6;
      const r = hoop ? R + 1.0 : R;
      for (let ai = 0; ai < aSteps; ai++) {
        const a = (ai / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const x = ca * r, y = sa * r;
        if (x + y < -r * 0.14 && z < H) continue;
        const [sx, sy] = iso(x, y, z);
        const l = (-0.45 * ca + 0.55 * sa + 0.72) / 1.45;
        let c;
        if (hoop) {
          c = CHROME[Math.max(0, Math.min(4, Math.floor(l * 4.5 + (z > H + 1 ? 0.6 : 0))))];
        } else {
          let ri = l * 4.2;
          if (z > H - 2.6) ri -= 0.8;
          if (x - y < -10 && x - y > -16 && z > 4 && z < H - 3) ri += 0.8;
          c = RED[Math.max(0, Math.min(4, Math.floor(ri)))];
        }
        put(sx, sy, x + y + z, c, hoop ? 2 : 1);
      }
    }

    // 2. Vertical chrome tension rods & center lug casings evenly around perimeter
    const lugN = 8;
    for (let i = 0; i < lugN; i++) {
      const a = (i / lugN) * Math.PI * 2 + 0.25;
      const ca = Math.cos(a), sa = Math.sin(a);
      if (ca + sa < -0.1) continue;
      const rr = R + 1.4;
      for (let z = 3.0; z <= H - 0.5; z += 0.6) {
        const [sx, sy] = iso(ca * rr, sa * rr, z);
        const isLug = Math.abs(z - H * 0.5) < 2.2;
        const rodC = (ca - sa < 0.2) ? CHROME[3] : CHROME[2];
        put(sx, sy, ca * rr + sa * rr + z + 0.8, isLug ? (z > H * 0.5 ? W : CHROME[3]) : rodC, 3);
        if (isLug) {
          put(sx - 1, sy, ca * rr + sa * rr + z + 0.7, CHROME[2], 3);
          put(sx + 1, sy, ca * rr + sa * rr + z + 0.7, CHROME[0], 3);
        } else {
          put(sx + 1, sy, ca * rr + sa * rr + z + 0.7, CHROME[0], 3);
        }
      }
    }

    // 3. Taut cream-white circular drumhead on top (+z = H + 1.0)
    for (let iy = -R; iy <= R; iy += 0.55) {
      for (let ix = -R; ix <= R; ix += 0.55) {
        const d = Math.hypot(ix, iy) / (R - 0.8);
        if (d > 1) continue;
        const [sx, sy] = iso(ix, iy, H + 1.0);
        let hi = (d < 0.2 && dip) ? 1 : (iy - ix > 3 ? 3 : (d > 0.74 ? 1 : 2));
        put(sx, sy, ix + iy + H + 1.0, HEAD[hi], 4);
      }
    }

    // 4. Two crossed 3D maple drumsticks arcing overhead and tapping drumhead alternately
    drawStick3D([-2.5, 2.5, H + 2.2 + lLift * 0.72], [-17, 12, H + 15.5 + lLift * 0.16], 5);
    drawStick3D([2.5, -2.5, H + 2.2 + rLift * 0.72], [17, -12, H + 15.5 + rLift * 0.16], 6);

    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && pid[j] !== pid[i] && dep[j] > dep[i] + 3.2) { c = OUT; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // Expanding impact ripples & sparks when struck!
    function ripple(p, rx0, ry0) {
      const [cx, cy] = iso(rx0, ry0, H + 1.5);
      if (p < 7) {
        const rad = 3.0 + p * 1.5;
        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2;
          const px = Math.round(cx + Math.cos(ang) * rad);
          const py = Math.round(cy + Math.sin(ang) * rad * 0.5);
          if (px >= 3 && py >= 3 && px < S - 3 && py < S - 3) buf[py * S + px] = p < 3 ? SPARK : CHROME[2];
        }
      }
      if (p < 5) {
        const len = 3 + p;
        for (const [dx, dy, c] of [[-len, -Math.round(len * 0.7), SPARK], [len, -Math.round(len * 0.7), SPARK], [0, -len, W]]) {
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          if (px >= 3 && py >= 3 && px < S - 3 && py < S - 3) buf[py * S + px] = c;
        }
      }
    }
    ripple(pL, -3, 3);
    ripple(pR, 3, -3);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return inst_drum_stick_snare_iso;
},
function(){
const inst_electric_keyboard_iso = (() => {
  // 電子キーボード　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const pid = new Int16Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = c32("#171526");
  const BODY = [c32("#1c2033"), c32("#2c334d"), c32("#414a69"), c32("#5f6d94"), c32("#8898bf")];
  const GRILL = c32("#141726");
  const LCD = [c32("#102c40"), c32("#1b5270"), c32("#42ccf5"), c32("#a6f2ff")];
  const WHITE = [c32("#9aa6c2"), c32("#ced7e8"), c32("#eef3fa"), c32("#ffffff")];
  const BLACK = [c32("#141624"), c32("#292e45"), c32("#4d5678")];
  const LED_OFF = [c32("#5c242e"), c32("#69521e"), c32("#23543a"), c32("#214a66"), c32("#4b2863")];
  const LED_ON = [c32("#ff5964"), c32("#ffe04a"), c32("#4ef08c"), c32("#4ae0ff"), c32("#d578ff")];
  const W = c32("#ffffff");

  const OX = 40, OY = 49;
  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function put(x, y, d, v, id) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; col[i] = v; pid[i] = id; }
  }

  function box(x0, y0, z0, x1, y1, z1, topFn, leftFn, rightFn, id) {
    // Left-front (+y = y1)
    for (let z = z0; z <= z1; z += 0.5) for (let x = x0; x <= x1; x += 0.5) {
      const [sx, sy] = iso(x, y1, z);
      put(sx, sy, x + y1 + z, leftFn(x, z), id);
    }
    // Right-front (+x = x1)
    for (let z = z0; z <= z1; z += 0.5) for (let y = y0; y <= y1; y += 0.5) {
      const [sx, sy] = iso(x1, y, z);
      put(sx, sy, x1 + y + z, rightFn(y, z), id);
    }
    // Top (+z = z1)
    for (let y = y0; y <= y1; y += 0.5) for (let x = x0; x <= x1; x += 0.5) {
      const [sx, sy] = iso(x, y, z1);
      put(sx, sy, x + y + z1 + 0.08, topFn(x, y), id);
    }
  }

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9); pid.fill(0);

    const activeLed = Math.floor((f / N) * 10) % 5;
    const numW = 13;
    const wavePos = ((f % N) / N) * (numW + 2) - 1;

    // 1. Sleek lower synthesizer chassis base (length along X = -22..+22, depth Y = -9.6..+9.6)
    box(-22, -9.6, 0, 22, 9.6, 5.5,
      () => BODY[1],
      (x, z) => z > 4.7 ? BODY[2] : (z < 1.1 ? BODY[0] : (x < -19 ? BODY[3] : BODY[1])),
      (y, z) => z > 4.7 ? BODY[1] : BODY[0],
      1);

    // 2. Raised rear upper control deck (Y = -9.6..+0.5, Z = 5.3..10.2)
    box(-22, -9.6, 5.3, 22, 0.5, 10.2,
      (x, y) => {
        if (x < -20.6 || y < -8.5) return BODY[4];
        if (x > 20.6) return BODY[0];
        if ((x >= -19.2 && x <= -11.4) || (x >= 11.4 && x <= 19.2)) {
          if (y >= -7.8 && y <= -1.8) {
            return ((Math.round(x) % 2 === 0) && (Math.round(y) % 2 === 0)) ? GRILL : BODY[2];
          }
        }
        if (x >= -7.4 && x <= 7.4 && y >= -7.6 && y <= -3.2) {
          if (x < -6.6 || x > 6.6 || y < -6.8 || y > -3.9) return LCD[0];
          const bi = Math.floor((x + 6.4) / 1.1);
          const h = 0.7 + (Math.sin(f * 0.35 + bi * 0.8) * 0.5 + 0.5) * 2.0;
          return (-3.9 - y < h) ? ((-3.9 - y > h - 0.65) ? LCD[3] : LCD[2]) : LCD[0];
        }
        if (y >= -2.2 && y <= -0.7) {
          const idx = Math.floor((x + 9.0) / 3.6);
          const localX = (x + 9.0) - idx * 3.6;
          if (idx >= 0 && idx < 5 && localX >= 0.6 && localX <= 2.6) {
            const on = idx === activeLed || (idx === (activeLed + 4) % 5 && f % 4 < 2);
            return on ? (localX > 1.1 && localX < 2.1 ? W : LED_ON[idx]) : LED_OFF[idx];
          }
        }
        return x < 0 ? BODY[2] : BODY[1];
      },
      (x, z) => z > 9.4 ? BODY[3] : BODY[1],
      (y, z) => z > 9.4 ? BODY[1] : BODY[0],
      2);

    // 3. 13 crisp white keys in 3D physically depressing in a smooth travelling wave!
    const kw = 3.1;
    const xStart = -20.1;
    for (let i = 0; i < numW; i++) {
      const kx0 = xStart + i * kw;
      const kx1 = kx0 + kw - 0.42;
      const dist = Math.abs(i - wavePos);
      const press = dist < 1.1 ? 2 : (dist < 1.9 ? 1 : 0);
      const topZ = 6.9 - press * 0.8;
      box(kx0, 0.5, 4.7, kx1, 9.1, topZ,
        (x, y) => {
          if (press === 2 && y > 6.8) return LED_ON[activeLed];
          if (y > 8.2) return press ? WHITE[1] : W;
          if (press === 2) return y < 2.6 ? WHITE[0] : WHITE[1];
          return press === 1 ? WHITE[2] : (y < 2.0 ? WHITE[1] : WHITE[3]);
        },
        (x, z) => z < 5.4 ? WHITE[0] : WHITE[1],
        () => WHITE[0],
        10 + i);
    }

    // 4. Authentic 2-3-2-3 pattern raised black sharps/flats keys!
    const blacks = [0, 1, 3, 4, 5, 7, 8, 10, 11];
    for (let bi = 0; bi < blacks.length; bi++) {
      const s = blacks[bi];
      const bx0 = xStart + (s + 1) * kw - 1.1;
      const bx1 = bx0 + 1.8;
      const pressB = Math.abs(s + 0.5 - wavePos) < 0.8 ? 1 : 0;
      box(bx0, 0.5, 6.5, bx1, 5.4, 8.8 - pressB * 0.75,
        (x, y) => y > 4.6 ? BLACK[2] : (x < bx0 + 0.6 ? BLACK[2] : BLACK[1]),
        () => BLACK[0],
        () => BLACK[0],
        30 + bi);
    }

    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && pid[j] !== pid[i] && dep[j] > dep[i] + 3.0) { c = OUT; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // Floating active color note spark dancing above keyboard
    if (f % 6 < 4) {
      const nx = xStart + Math.max(2, Math.min(40, wavePos * kw));
      const [sx, sy] = iso(nx, -3, 17 + ((f % 8) < 4 ? 0 : 1));
      const px = Math.round(sx), py = Math.round(sy);
      if (px >= 4 && py >= 4 && px < S - 4 && py < S - 4) {
        buf[py * S + px] = LED_ON[activeLed];
        buf[py * S + px - 1] = W;
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return inst_electric_keyboard_iso;
},
function(){
const inst_hand_tambourine_iso = (() => {
  // 赤いタンバリン　12fps・24コマ（2:1アイソメ立体）
  const S = 80, N = 24;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const pid = new Int16Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = c32("#291420");
  const RED = [c32("#5c1022"), c32("#961c32"), c32("#cf2e44"), c32("#f25a63"), c32("#ff9b96")];
  const PARCH = [c32("#b5a699"), c32("#d4c6b6"), c32("#ede3d5"), c32("#fcf6eb"), c32("#ffffff")];
  const SIL = [c32("#434e69"), c32("#7d8ea8"), c32("#c2d1e6"), c32("#f0f6ff"), c32("#ffffff")];
  const W = c32("#ffffff");
  const GOLD = c32("#ffe66b");

  const OX = 40, OY = 49;
  const shakeTable = [
    -2.2, 2.4, -1.9, 1.3, -0.5, 0, 0, 0,
     0,   0,   0,   0,  -2.2, 2.1, -1.4, 0.8,
     0,   0,   0,   0,   0,   0,   0,   0
  ];

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9); pid.fill(0);
    const sxShift = shakeTable[f];
    const shaking = Math.abs(sxShift) > 0.5;
    const tilt = 0.24 + sxShift * 0.028;
    const ct = Math.cos(tilt), st = Math.sin(tilt);

    function toIso(x, y, z) {
      // Slight expressive tilt so parchment head & side jingles both gleam clearly
      const rx = x * ct - z * st;
      const rz = x * st + z * ct;
      return [OX + sxShift + (rx - y), OY + (rx + y) * 0.5 - rz, rx + y + rz];
    }

    function put(x, y, d, v, id) {
      const xi = Math.round(x), yi = Math.round(y);
      if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
      const i = yi * S + xi;
      if (d >= dep[i]) { dep[i] = d; col[i] = v; pid[i] = id; }
    }

    const R = 20.6, H = 9.2;
    const jAngles = [-0.25, 0.42, 1.52, 2.15, -2.55, -1.42];

    // 1. Thick cherry-red wooden circular frame hoop + thumb grip cutout
    for (let z = 0; z <= H; z += 0.55) {
      for (let ai = 0; ai < 140; ai++) {
        const a = (ai / 140) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const x = ca * R, y = sa * R;
        if (x + y < -R * 0.12 && z < H - 0.8) continue;
        // Thumb grip cutout slot centered on front-facing rim (a ~ 0.9)
        if (Math.abs(a - 0.88) < 0.22 && z > 2.4 && z < 7.0) continue;
        // Slot recess cutouts where double silver jingles sit
        let inSlot = false;
        for (const ja of jAngles) {
          let da = a - ja;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          if (Math.abs(da) < 0.14 && z > 2.4 && z < 7.2) { inSlot = true; break; }
        }
        const [sx, sy, d] = toIso(x, y, z);
        let ri = 2.6 - ca * 0.9 + sa * 1.1 - (1 - z / H) * 0.9;
        if (inSlot) ri = 0;
        put(sx, sy, d, RED[Math.max(0, Math.min(4, Math.floor(ri)))], 1);
      }
    }

    // 2. Top red hoop lip ring & taut cream parchment drumhead
    for (let iy = -R; iy <= R; iy += 0.5) {
      for (let ix = -R; ix <= R; ix += 0.5) {
        const rd = Math.hypot(ix, iy) / R;
        if (rd > 1.0) continue;
        const [sx, sy, d] = toIso(ix, iy, H);
        let c;
        if (rd > 0.78) {
          let ri = 3.1 - ix / R * 1.1 + iy / R * 0.9;
          if (rd < 0.84) ri -= 1.0;
          if (ix < -10 && iy > 0 && rd > 0.85 && rd < 0.93) ri = 4;
          c = RED[Math.max(0, Math.min(4, Math.floor(ri)))];
        } else {
          let pi = 2.9 - ix / R * 0.7 + iy / R * 0.6;
          if (rd > 0.67) pi -= 0.8;
          if (shaking && ((Math.round(ix + iy) + f) % 5 === 0) && rd < 0.5) pi += 0.8;
          c = PARCH[Math.max(0, Math.min(4, Math.floor(pi)))];
        }
        put(sx, sy, d + 0.1, c, 2);
      }
    }

    // 3. 6 double-stacked concave silver jingle (zil) pairs gleaming in slots!
    for (let i = 0; i < jAngles.length; i++) {
      const ja = jAngles[i];
      const cx = Math.cos(ja) * (R + 0.4), cy = Math.sin(ja) * (R + 0.4);
      const tx = -Math.sin(ja), ty = Math.cos(ja);
      const flash = shaking && ((f + i) % 2 === 0);
      for (const zOff of [3.5, 5.7]) {
        for (let du = -3.8; du <= 3.8; du += 0.6) {
          for (let dz = -0.9; dz <= 0.9; dz += 0.6) {
            const [sx, sy, d] = toIso(cx + tx * du, cy + ty * du, zOff + dz);
            const si = flash ? (Math.abs(du) < 2.0 ? 4 : 3) : (dz > 0 ? 4 : (du < 0 ? 3 : 1));
            put(sx, sy, d + 1.4, SIL[si], 3);
          }
        }
      }
      const [rx, ry, rd] = toIso(cx, cy, 4.6);
      put(rx, ry, rd + 1.8, SIL[0], 3);
    }

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) { buf[i] = col[i]; continue; }
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // Lively golden shimmer arcs on shake beats
    if (shaking) {
      for (const sgn of [-1, 1]) {
        const ax = Math.round(OX + sxShift + sgn * 31);
        const ay = Math.round(OY - 9 + (f % 3));
        buf[(ay - 5) * S + ax] = GOLD;
        buf[(ay - 2) * S + ax + sgn * 2] = W;
        buf[(ay + 2) * S + ax + sgn * 2] = W;
        buf[(ay + 5) * S + ax] = GOLD;
      }
    }
    const sp = f % N;
    if (sp < 7) {
      const r = [0, 1, 2, 2, 1, 1, 0][sp];
      const gx = 19, gy = 25;
      buf[gy * S + gx] = W;
      for (let k = 1; k <= r; k++) {
        buf[gy * S + gx - k] = GOLD; buf[gy * S + gx + k] = GOLD;
        buf[(gy - k) * S + gx] = GOLD; buf[(gy + k) * S + gx] = GOLD;
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return inst_hand_tambourine_iso;
},
function(){
const inst_wood_xylophone_iso = (() => {
  // 卓上木琴　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);
  const pid = new Int16Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = c32("#261520");
  const WOOD = [c32("#402116"), c32("#6e3a22"), c32("#9e5a34"), c32("#c9804c")];
  const PIN = [c32("#543d22"), c32("#c4973d"), c32("#fff09e")];
  const SHAFT = [c32("#8c5c30"), c32("#c48b4e"), c32("#ebbd7a")];
  const BALL = [c32("#7a1524"), c32("#bd2634"), c32("#f04d4f"), c32("#ff9b8f")];
  const W = c32("#ffffff");

  const BARS = [
    [c32("#991c2b"), c32("#e03c44"), c32("#ff8078")],
    [c32("#a64416"), c32("#f07824"), c32("#ffb85c")],
    [c32("#a87b16"), c32("#f2c229"), c32("#fff078")],
    [c32("#26753b"), c32("#48bd5c"), c32("#9cf089")],
    [c32("#186b73"), c32("#2eb8b8"), c32("#8cf0e8")],
    [c32("#1e468f"), c32("#387ef0"), c32("#8ac4ff")],
    [c32("#3b308c"), c32("#6d5ce8"), c32("#b2a6ff")],
    [c32("#7d2478"), c32("#c94cc4"), c32("#ffa6f2")]
  ];

  const OX = 40, OY = 49;
  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function put(x, y, d, v, id) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    const i = yi * S + xi;
    if (d >= dep[i]) { dep[i] = d; col[i] = v; pid[i] = id; }
  }

  function box(x0, y0, z0, x1, y1, z1, topFn, leftFn, rightFn, id) {
    for (let z = z0; z <= z1; z += 0.5) for (let x = x0; x <= x1; x += 0.5) {
      const [sx, sy] = iso(x, y1, z);
      put(sx, sy, x + y1 + z, leftFn(x, z), id);
    }
    for (let z = z0; z <= z1; z += 0.5) for (let y = y0; y <= y1; y += 0.5) {
      const [sx, sy] = iso(x1, y, z);
      put(sx, sy, x1 + y + z, rightFn(y, z), id);
    }
    for (let y = y0; y <= y1; y += 0.5) for (let x = x0; x <= x1; x += 0.5) {
      const [sx, sy] = iso(x, y, z1);
      put(sx, sy, x + y + z1 + 0.08, topFn(x, y), id);
    }
  }

  function drawMallet(head, back, id) {
    const n = 28;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const cx = head[0] + (back[0] - head[0]) * u;
      const cy = head[1] + (back[1] - head[1]) * u;
      const cz = head[2] + (back[2] - head[2]) * u;
      for (let dz = -1; dz <= 1; dz += 0.7) for (let dx = -1; dx <= 1; dx += 0.7) {
        if (dx * dx + dz * dz > 1.3) continue;
        const [sx, sy] = iso(cx + dx, cy, cz + dz);
        put(sx, sy, cx + dx + cy + cz + dz + 20, dz > 0 ? SHAFT[2] : SHAFT[0], id);
      }
    }
    for (let dz = -3.4; dz <= 3.4; dz += 0.65) for (let dy = -3.4; dy <= 3.4; dy += 0.65) for (let dx = -3.4; dx <= 3.4; dx += 0.65) {
      const d = Math.hypot(dx, dy, dz);
      if (d > 3.2) continue;
      const [sx, sy] = iso(head[0] + dx, head[1] + dy, head[2] + dz);
      const idx = (d > 1.6 && dy - dx > 1 && dz > 1.2) ? 3 : (dz > 0.6 ? 2 : (dz > -1.0 ? 1 : 0));
      put(sx, sy, head[0] + dx + head[1] + dy + head[2] + dz + 21, BALL[idx], id);
    }
  }

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9); pid.fill(0);

    const beatOrder = [0, 2, 4, 6, 7, 5, 3, 1];
    const beatIdx = Math.floor(f / 6);
    const sub = f % 6;
    const activeBar = beatOrder[beatIdx];
    const nextBar = beatOrder[(beatIdx + 1) % 8];

    // 1. Trapezoid wooden resonator box (taller/wider back-left X=-23, shorter/narrower front-right X=+23)
    const xL = -22.5, xR = 22.5;
    // Four stubby corner feet
    for (const [fx, fw] of [[-21, 13], [17.5, 9]]) {
      box(fx, -fw, 0, fx + 3.8, -fw + 3.6, 3.2, () => WOOD[2], () => WOOD[1], () => WOOD[0], 1);
      box(fx, fw - 3.6, 0, fx + 3.8, fw, 3.2, () => WOOD[2], () => WOOD[1], () => WOOD[0], 1);
    }
    // Resonator sloped wood sides
    for (let x = xL + 1.5; x <= xR - 1.5; x += 0.5) {
      const u = (x - (xL + 1.5)) / (xR - xL - 3.0);
      const hw = 12.6 - u * 4.2;
      const topZ = 11.4;
      for (let z = 3.0; z <= topZ; z += 0.55) {
        const [lx, ly] = iso(x, hw, z);
        put(lx, ly, x + hw + z, z > topZ - 1.5 ? WOOD[3] : (z < 4.5 ? WOOD[0] : WOOD[1]), 2);
      }
      if (x > xR - 0.8) {
        for (let y = -hw; y <= hw; y += 0.5) for (let z = 3.0; z <= topZ; z += 0.55) {
          const [rx, ry] = iso(xR, y, z);
          put(rx, ry, xR + y + z, z > topZ - 1.5 ? WOOD[2] : WOOD[0], 2);
        }
      }
      for (let y = -hw; y <= hw; y += 0.6) {
        const [tx, ty] = iso(x, y, topZ - 0.4);
        put(tx, ty, x + y + topZ - 0.4, Math.abs(y) > hw - 1.6 ? WOOD[3] : WOOD[0], 2);
      }
    }

    // 2. 8 graduated rainbow wooden resonator bars + mounting pins
    const barPos = [];
    for (let i = 0; i < 8; i++) {
      const bx0 = -19.2 + i * 4.9;
      const bx1 = bx0 + 3.6;
      const u = i / 7;
      const hw = 13.5 - u * 4.5;
      const hit = (i === activeBar && sub < 2) ? -0.9 : 0;
      const flash = (i === activeBar && sub < 3);
      const pal = BARS[i];
      barPos.push([(bx0 + bx1) * 0.5, 0, 13.6 + hit]);

      box(bx0, -hw, 11.3 + hit, bx1, hw, 13.6 + hit,
        (x, y) => {
          if (flash) return (x < bx0 + 1.4 || Math.abs(y) < 3) ? W : pal[2];
          if (Math.abs(x - (bx0 + 1.9)) < 0.7 && (Math.abs(y - (hw - 2.6)) < 0.7 || Math.abs(y + (hw - 2.6)) < 0.7)) {
            return PIN[2];
          }
          if (x < bx0 + 0.9 || y < -hw + 0.9) return pal[2];
          return pal[1];
        },
        () => pal[0],
        () => pal[0],
        10 + i);
    }

    // 3. Alternating red-ball wooden mallets arcing cheerfully above the bars
    const leftTurn = (beatIdx % 2) === 0;
    const arcT = Math.sin((sub / 6) * Math.PI);
    const a = barPos[activeBar];
    const n = barPos[nextBar];

    const lH = leftTurn ? [a[0], a[1], a[2] + 3.0 + arcT * 9] : [n[0] - 4, n[1] - 2, n[2] + 13 - arcT * 4];
    const rH = !leftTurn ? [a[0], a[1], a[2] + 3.0 + arcT * 9] : [n[0] + 4, n[1] + 2, n[2] + 13 - arcT * 4];

    drawMallet(lH, [lH[0] - 9, lH[1] + 6, lH[2] + 9], 30);
    drawMallet(rH, [rH[0] + 9, rH[1] - 6, rH[2] + 9], 31);

    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && pid[j] !== pid[i] && dep[j] > dep[i] + 3.0) { c = OUT; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // Color-matched note sparks popping upward from struck bar
    if (sub < 5) {
      const [sx, sy] = iso(a[0], a[1], a[2] + 5 + sub * 2.4);
      const px = Math.round(sx), py = Math.round(sy);
      const sc = BARS[activeBar][2];
      if (px >= 5 && py >= 5 && px < S - 5 && py < S - 5) {
        buf[py * S + px] = sub < 2 ? W : sc;
        buf[(py + 2) * S + Math.round(px - sub * 1.4 - 2)] = sc;
        buf[(py + 2) * S + Math.round(px + sub * 1.4 + 2)] = sc;
        if (sub < 3) { buf[py * S + px - 1] = W; buf[py * S + px + 1] = W; }
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return inst_wood_xylophone_iso;
},
function(){
const sport_dodgeball_red_iso = (() => {
  // 赤いドッジボール　12fps・36コマ（2:1アイソメ立体）
  const S = 80, N = 36;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const col = new Uint32Array(S * S);
  const dep = new Float32Array(S * S);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0;
  }

  const OUT = c32("#2b111e");
  const RED = [c32("#5c1026"), c32("#8f1830"), c32("#c92638"), c32("#eb464c"), c32("#ff7c73"), c32("#ffc2b8")];
  const SEAM = [c32("#b8b4cc"), c32("#e6e4f2"), c32("#ffffff")];
  const SHD = c32("#4a3b59");
  const W = c32("#ffffff");
  const TICK = c32("#ffe894");

  const OX = 40, OY = 60;
  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }

  function render(f) {
    buf.fill(0); col.fill(0); dep.fill(-1e9);
    const u = ((f % N) / N + 0.28) % 1;
    const bounce = 4 * u * (1 - u);
    const squash = u < 0.09 ? 1 - u / 0.09 : (u > 0.91 ? (u - 0.91) / 0.09 : 0);
    const stretch = (u > 0.09 && u < 0.25) ? Math.sin(((u - 0.09) / 0.16) * Math.PI) :
                    (u > 0.75 && u < 0.91) ? Math.sin(((u - 0.75) / 0.16) * Math.PI) : 0;

    const baseR = 20.2;
    const rXY = baseR * (1 + squash * 0.10 - stretch * 0.05);
    const rZ = baseR * (1 - squash * 0.12 + stretch * 0.07);
    const centerZ = rZ + bounce * 7.5;

    // 1. Screen-space stippled isometric ellipse shadow on z=0 floor plane
    const shR = 16.0 - bounce * 4.8 + squash * 2.5;
    for (let py = OY - 12; py <= OY + 14; py++) {
      const sy = py + 0.5 - OY;
      for (let px = OX - 24; px <= OX + 24; px++) {
        const sx = px + 0.5 - OX;
        const ix = sy + sx * 0.5;
        const iy = sy - sx * 0.5;
        if (Math.hypot(ix, iy) > shR) continue;
        if (((px + py) & 1) === 0 || bounce < 0.42) buf[py * S + px] = SHD;
      }
    }

    // 2. Ray-sphere analytic intersection in true 2:1 isometric coordinates along ray (1, 1, 1)
    const spin = u * Math.PI * 2;
    const cs = Math.cos(spin), ss = Math.sin(spin);
    const tilt = 0.38, ct = Math.cos(tilt), st = Math.sin(tilt);

    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const sx = (x + 0.5 - OX);
        const sy = (y + 0.5 - OY);
        // Ray origin at z=0
        const ox = sy + sx * 0.5;
        const oy = sy - sx * 0.5;
        const oz = -centerZ;
        // Scale by ellipsoid radii
        const ex = ox / rXY, ey = oy / rXY, ez = oz / rZ;
        const dx = 1 / rXY, dy = 1 / rXY, dz = 1 / rZ;
        const A = dx * dx + dy * dy + dz * dz;
        const B = ex * dx + ey * dy + ez * dz;
        const C = ex * ex + ey * ey + ez * ez - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const nx0 = (ex + s * dx) / rXY;
        const ny0 = (ey + s * dy) / rXY;
        const nz0 = (ez + s * dz) / rZ;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;

        // Rotate normal for 3D spinning white rubber panel seams!
        const ax = nx * ct - nz * st;
        const az = nx * st + nz * ct;
        const ry2 = ny * cs - az * ss;
        const rz2 = ny * ss + az * cs;
        const rx2 = ax;

        const seamA = Math.abs(ry2) < 0.052;
        const seamB = Math.abs(rx2) < 0.052;
        const seamC = Math.abs(rz2) < 0.052;
        const groove = Math.abs(ry2) < 0.082 || Math.abs(rx2) < 0.082 || Math.abs(rz2) < 0.082;

        // Top-left-front glossy directional lighting in iso space
        const light = 0.40 - 0.42 * nx + 0.48 * ny + 0.65 * nz;
        let c;
        if (seamA || seamB || seamC) {
          const stitch = (Math.floor((rx2 + ry2 + rz2) * 16) & 1) === 0;
          const si = light > 0.68 ? 2 : (light > 0.40 ? (stitch ? 2 : 1) : 0);
          c = SEAM[si];
        } else if (groove) {
          c = light > 0.45 ? RED[1] : RED[0];
        } else {
          const peb = ((x * 5 + y * 9) % 7 === 0) ? -0.07 : (((x * 11 + y * 3) % 13 === 0) ? 0.05 : 0);
          const spec = (nx + 0.42) ** 2 + (ny - 0.40) ** 2 + (nz - 0.72) ** 2;
          if (spec < 0.045) c = W;
          else if (spec < 0.13) c = RED[5];
          else c = RED[Math.max(0, Math.min(4, Math.floor((light + peb) * 4.4)))];
        }
        col[y * S + x] = c;
      }
    }

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) { buf[i] = col[i]; continue; }
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // Impact rebound puffs & mid-air speed ticks
    const [cx, cy] = iso(0, 0, centerZ);
    if (u < 0.14 || u > 0.88) {
      const sp = u < 0.14 ? Math.round(u * 40) : Math.round((1 - u) * 35);
      for (const sgn of [-1, 1]) {
        const px = Math.round(OX + sgn * (24 + sp));
        const py = Math.round(OY - 3 - sp * 0.4);
        if (px >= 3 && py >= 3 && px < S - 3 && py < S - 3) {
          buf[py * S + px] = W;
          buf[(OY - 1) * S + Math.min(S - 4, Math.max(3, px + sgn * 2))] = TICK;
        }
      }
    }
    if (stretch > 0.35) {
      for (const dx of [-21, 21]) {
        for (let k = 0; k < 5; k++) {
          const px = Math.round(cx + dx), py = Math.round(cy + 10 + k);
          if (px >= 3 && py >= 3 && px < S - 3 && py < S - 3) buf[py * S + px] = k < 2 ? W : TICK;
        }
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return sport_dodgeball_red_iso;
}
]);
