window.pixelBatch("8871-16bit",[
function(){
const equip_leather_armor_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#211419"),
    L0: c32("#361a14"),
    L1: c32("#5c2d1d"),
    L2: c32("#8c4a27"),
    L3: c32("#bd6f3a"),
    L4: c32("#e39d5f"),
    D0: c32("#291410"),
    D1: c32("#4a2519"),
    D2: c32("#733b22"),
    D3: c32("#9c5832"),
    St: c32("#c9a071"),
    Tu0: c32("#242929"),
    Tu1: c32("#3d4a45"),
    Tu2: c32("#5c6e62"),
    B0: c32("#593212"),
    B1: c32("#9e631c"),
    B2: c32("#de9f33"),
    B3: c32("#fad264"),
    B4: c32("#fff6b8"),
    W: c32("#ffffff")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tmp[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function buckle(bx, by, w, h, shine) {
    for (let dy = -h; dy <= h; dy++) {
      for (let dx = -w; dx <= w; dx++) {
        const edge = Math.abs(dx) >= w - 1 || Math.abs(dy) >= h - 1;
        if (!edge) {
          put(bx + dx, by + dy, C.D0);
          continue;
        }
        const l = -0.5 * (dx / w) - 0.6 * (dy / h);
        let c = C.B1;
        if (shine > 0 && Math.abs(dx + dy) < 2) c = C.B4;
        else if (l > 0.35) c = C.B3;
        else if (l > -0.1) c = C.B2;
        else if (l < -0.5) c = C.B0;
        put(bx + dx, by + dy, c);
      }
    }
    // Buckle tongue prong
    put(bx, by, shine > 0 ? C.W : C.B2);
    put(bx + 1, by, C.B1);
  }

  function glint(cx, cy, r) {
    if (r < 0) return;
    const ix = Math.round(cx);
    const iy = Math.round(cy);
    const set = (x, y, c) => {
      if (x > 3 && y > 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
    };
    set(ix, iy, C.W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.B3 : C.W;
      set(ix - k, iy, c);
      set(ix + k, iy, c);
      set(ix, iy - k, c);
      set(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    // Gentle rhythmic breathing rise/fall
    const bob = Math.round(Math.sin(ph) * 1.6);
    const cx = 34;
    const cy = 34 + bob;

    // 1. Dark inner collar / back lining depth
    for (let dy = -22; dy <= -14; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        if ((dx * dx) / 144 + ((dy + 16) * (dy + 16)) / 36 <= 1) {
          put(cx + dx, cy + dy, dy < -18 ? C.Tu0 : C.Tu1);
        }
      }
    }
    // Dark armholes shadow back
    for (const s of [-1, 1]) {
      for (let dy = -12; dy <= -2; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (dx * dx + dy * dy <= 26) {
            put(cx + s * 17 + dx, cy + dy, C.Tu0);
          }
        }
      }
    }
    flush(C.K);

    // 2. Lower leather fauld skirt flaps (segmented leather plates)
    for (let dy = 11; dy <= 22; dy++) {
      const t = (dy - 11) / 11;
      const hw = 14.5 + t * 5.2;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        const flapGap = (Math.abs(Math.abs(dx) - 6.5) < 0.75) || (Math.abs(dx) < 0.65 && dy > 14);
        const dropCurve = Math.round(Math.cos(u * Math.PI * 0.5) * 2.2);
        if (dy > 20 + dropCurve) continue;
        let l = -0.45 * u - 0.35 * t + 0.45;
        if (dy < 13) l -= 0.16; // drop shadow beneath waist belt
        let c = C.D2;
        if (flapGap) c = C.K;
        else if (l > 0.62) c = C.L4;
        else if (l > 0.36) c = C.L3;
        else if (l > 0.12) c = C.L2;
        else if (l < -0.08) c = C.D0;
        else if (l < 0.05) c = C.D1;
        // Stitching dash lines along flap bottom
        if (!flapGap && dy === 18 + Math.round(dropCurve * 0.7) && Math.abs(dx) % 2 === 0) {
          c = C.St;
        }
        put(cx + dx, cy + dy, c);
      }
    }
    flush(C.K);

    // 3. Main shaped tanned leather cuirass torso
    for (let dy = -19; dy <= 13; dy++) {
      const t = (dy + 19) / 32; // 0 = collar, 1 = waist
      let hw;
      if (t < 0.25) hw = 14.5 + (t / 0.25) * 4.5;
      else if (t < 0.5) hw = 19.0 - ((t - 0.25) / 0.25) * 3.5;
      else hw = 15.5 - ((t - 0.5) / 0.5) * 1.0;

      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        // Curved neck scoop cutout
        if (dy < -13 && Math.abs(dx) < 8.5 - (dy + 19) * 0.4) continue;
        // Side curved armhole cutout
        if (dy < -3 && dy > -14 && Math.abs(dx) > hw - 1.5 - Math.sin(((dy + 14) / 11) * Math.PI) * 2.0) continue;

        const u = dx / hw;
        const z = Math.sqrt(Math.max(0, 1 - u * u * 0.72));
        let l = -0.35 * u - 0.38 * (t - 0.3) + 0.62 * z;
        // Layered overlapping chest panel seam arcs
        const panel1 = Math.abs(dy + 4 - Math.abs(dx) * 0.25);
        const panel2 = Math.abs(dy - 3 - Math.abs(dx) * 0.2);
        if (panel1 < 0.85 || panel2 < 0.85) l -= 0.24;
        else if (panel1 < 1.8 && dy < -4 + Math.abs(dx) * 0.25) l += 0.14;
        // Center seam rib
        if (Math.abs(dx) < 1.2 && dy > -14) l += dx < 0 ? 0.1 : -0.18;

        let c = C.L1;
        if (l > 0.78) c = C.L4;
        else if (l > 0.54) c = C.L3;
        else if (l > 0.28) c = C.L2;
        else if (l < 0.04) c = C.L0;

        // Subtle stitch details framing torso edges
        if (Math.abs(u) > 0.76 && Math.abs(u) < 0.86 && (dy & 1) === 0 && dy > -10) {
          c = C.St;
        }
        // Decorative leather V-lacing collar trim
        if (dy > -15 && dy < -6 && Math.abs(dx) < 2.2) {
          c = (dy % 2 === 0) ? C.St : C.D0;
        }
        put(cx + dx, cy + dy, c);
      }
    }

    // Crossed chest belt strap & waist belt
    const sh1 = f >= 6 && f <= 16 ? 1 : 0;
    const sh2 = f >= 24 && f <= 36 ? 1 : 0;
    for (let dx = -15; dx <= 15; dx++) {
      // Thick leather waist belt
      for (let dy = 8; dy <= 12; dy++) {
        let c = C.D2;
        if (dy === 8) c = C.D3;
        else if (dy === 12) c = C.D0;
        else if (dx > 5) c = C.D1;
        put(cx + dx, cy + dy, c);
      }
    }
    // Diagonal chest strap from left shoulder to right waist
    for (let i = -14; i <= 11; i++) {
      const sy = i - 1;
      const sx = -9 + (i + 14) * 0.72;
      for (let k = -2; k <= 2; k++) {
        put(cx + sx + k, cy + sy, k < -1 ? C.D3 : k > 1 ? C.D0 : C.D1);
      }
    }
    // Brass buckles on chest & waist
    buckle(cx - 2, cy + 10, 4, 3, sh1);
    buckle(cx - 5, cy - 8, 3, 2, sh2);
    flush(C.K);

    // 4. Layered rounded shoulder pauldrons with brass studs
    for (const side of [-1, 1]) {
      const px = cx + side * 16.5;
      const py = cy - 12.5;
      for (let dy = -7; dy <= 8; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const d2 = (dx * dx) / 64 + (dy * dy) / 56;
          if (d2 > 1.0) continue;
          const u = dx / 8;
          const v = dy / 7.5;
          const z = Math.sqrt(Math.max(0, 1 - d2));
          let l = -0.35 * (u + side * 0.25) - 0.5 * v + 0.65 * z;
          // Overlapping tiered ridges across shoulder guard
          if (Math.abs(dy - 1) < 0.85 || Math.abs(dy + 3) < 0.85) l -= 0.2;
          let c = C.L1;
          if (l > 0.76) c = C.L4;
          else if (l > 0.52) c = C.L3;
          else if (l > 0.26) c = C.L2;
          else if (l < 0.05) c = C.L0;
          put(px + dx, py + dy, c);
        }
      }
      // Small gleaming brass rivets along pauldron edge
      put(px - side * 1, py - 3, C.B3);
      put(px + side * 2, py + 1, C.B2);
      put(px + side * 4, py + 4, C.B1);
    }
    flush(C.K);

    // 5. Crisp gleaming sparkles on brass buckles
    const t1 = (f + 4) % 48;
    const t2 = (f + 26) % 48;
    if (t1 < 8) glint(cx - 4, cy + 9, [0, 1, 2, 3, 2, 2, 1, 0][t1]);
    if (t2 < 8) glint(cx - 6, cy - 9, [0, 1, 2, 2, 1, 1, 0, 0][t2]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_leather_armor_16bit;
},
function(){
const equip_steel_helm_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#1b1724"),
    S0: c32("#263145"),
    S1: c32("#455673"),
    S2: c32("#7084a3"),
    S3: c32("#a3b7d4"),
    S4: c32("#d7e5f7"),
    S5: c32("#ffffff"),
    G0: c32("#5e3c1b"),
    G1: c32("#996726"),
    G2: c32("#d69f3c"),
    G3: c32("#f7d574"),
    In0: c32("#120f1a"),
    In1: c32("#262133"),
    In2: c32("#3d364d"),
    Sv0: c32("#5b6980"),
    Sv1: c32("#9fb1c9"),
    Sv2: c32("#e8f2ff")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tmp[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    const bob = Math.round(Math.sin(ph) * 1.2);
    const cx = 34;
    const cy = 34 + bob;
    // White metallic highlight sweeps smoothly across rounded dome left-to-right
    const sheenX = f < 32 ? -24 + (f / 32) * 48 : -99;

    // 1. Hollow dark helmet interior visible inside lower face/neck opening
    for (let dy = 0; dy <= 19; dy++) {
      for (let dx = -17; dx <= 17; dx++) {
        if ((dx * dx) / 290 + ((dy - 2) * (dy - 2)) / 270 <= 1.0) {
          let c = C.In0;
          if (dy > 11 && dx > -8 && dx < 12) c = C.In1;
          if (dy > 14 && dx > 0 && dx < 10) c = C.In2;
          put(cx + dx, cy + dy, c);
        }
      }
    }
    flush(C.K);

    // 2. Back neck guard / flared steel rim sweeping down behind cheeks
    for (let dy = -3; dy <= 21; dy++) {
      const t = (dy + 3) / 24;
      const hw = 18.5 + t * 5.2;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        // Carve face opening slightly left of center for 3/4 heroic view
        const faceCut = dx > -13.5 && dx < 9.5 && dy > 2.5 - Math.abs(dx + 2) * 0.14;
        if (faceCut && dy < 23) continue;
        // Cheek guard tapers forward gently
        if (dy > 17 && dx < -4) continue;
        const bottomCurve = 19.5 + Math.cos((dx / hw) * 1.4) * 2.0;
        if (dy > bottomCurve) continue;

        const u = dx / hw;
        const z = Math.sqrt(Math.max(0, 1 - u * u * 0.8));
        let l = -0.45 * u - 0.35 * t + 0.65 * z;
        let c = C.S1;
        if (l > 0.72) c = C.S4;
        else if (l > 0.48) c = C.S3;
        else if (l > 0.22) c = C.S2;
        else if (l < 0.0) c = C.S0;
        // Silver bottom trim border along cheek & neck flare
        if (dy >= bottomCurve - 2.2) {
          c = u < 0 ? C.Sv2 : u < 0.5 ? C.Sv1 : C.Sv0;
        }
        // Moving white sheen
        if (Math.abs(dx - sheenX + dy * 0.45) < 2.2 && dy < 15) c = C.S4;
        put(cx + dx, cy + dy, c);
      }
    }
    flush(C.K);

    // 3. Domed rounded soldier's steel crown (bowl)
    for (let dy = -23; dy <= 5; dy++) {
      for (let dx = -21; dx <= 21; dx++) {
        const u = dx / 19.8;
        const v = (dy + 2) / 23.0;
        // Slightly pointed classic steel dome
        const taper = v < 0 ? 1 + v * 0.08 : 1;
        if ((u * u) / (taper * taper) + v * v > 1.0) continue;
        // Curved brow edge sitting over face opening
        const browY = 1.5 + (dx + 2) * 0.05 + Math.cos((dx + 2) / 21 * Math.PI * 0.5) * 1.8;
        if (dy > browY) continue;

        const z = Math.sqrt(Math.max(0, 1 - u * u * 0.9 - v * v * 0.9));
        let l = -0.42 * u - 0.55 * v + 0.72 * z;
        // Central subtle crown ridge catching light
        if (Math.abs(dx + 2) < 1.8 && dy < -2) l += dx + 2 < 0 ? 0.22 : -0.14;

        let c = C.S0;
        if (l > 0.85) c = C.S5;
        else if (l > 0.65) c = C.S4;
        else if (l > 0.4) c = C.S3;
        else if (l > 0.16) c = C.S2;
        else if (l > -0.06) c = C.S1;

        // Smooth diagonal white highlight band gliding across steel bowl
        const dSheen = Math.abs(dx - sheenX + dy * 0.55);
        if (dSheen < 3.4) c = C.S4;
        if (dSheen < 1.7) c = C.S5;

        // Silver/steel ornate brow trim band right above visor edge
        if (dy > browY - 3.6) {
          c = u < -0.3 ? C.Sv2 : u < 0.35 ? C.Sv1 : C.Sv0;
          if (dy > browY - 1.2) c = C.S0;
        }
        put(cx + dx, cy + dy, c);
      }
    }

    // Small raised crown reinforcement strap + brass crest finial knob
    for (let dy = -21; dy <= 0; dy++) {
      const rx = -2 + Math.round((dy + 10) * 0.06);
      put(cx + rx - 1, cy + dy, C.S4);
      put(cx + rx, cy + dy, C.S3);
      put(cx + rx + 1, cy + dy, C.S1);
    }
    // Cute round top finial button
    for (let dy = -26; dy <= -21; dy++) {
      for (let dx = -5; dx <= 1; dx++) {
        const d = (dx + 2) * (dx + 2) + (dy + 23.5) * (dy + 23.5);
        if (d > 6.5) continue;
        put(cx + dx, cy + dy, dx + 2 < 0 && dy + 23.5 < 0 ? C.G3 : d < 3 ? C.G2 : C.G0);
      }
    }

    // Gleaming brow rivets along silver band
    for (const rx of [-15, -9, 6, 13]) {
      const ry = Math.round(cy - 1 + (rx + 2) * 0.05 + Math.cos((rx + 2) / 21 * Math.PI * 0.5) * 1.8 - 2);
      put(cx + rx, ry, rx < 0 ? C.S5 : C.Sv2);
      put(cx + rx + 1, ry, C.S0);
    }
    flush(C.K);

    // 4. Prominent solid steel nasal guard (nose-guard bar) extending down over opening
    const nx = cx - 2;
    for (let dy = 0; dy <= 16; dy++) {
      const hw = dy < 3 ? 3.8 : dy > 13 ? 2.4 : 2.8;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        let c = C.S2;
        if (u < -0.35) c = C.S4;
        else if (u < 0.1) c = C.S3;
        else if (u > 0.5) c = C.S0;
        else c = C.S1;
        // Subtle brass rivet at nasal bridge top
        if (dy === 1 && Math.abs(dx) <= 1) c = dx < 0 ? C.G3 : C.G1;
        // Highlight sliding onto nose bar
        if (Math.abs(nx - cx + dx - sheenX + dy * 0.55) < 2.2) c = C.S5;
        put(nx + dx, cy + dy, c);
      }
    }
    flush(C.K);

    // 5. Crisp sparkle peaking off crown highlight
    if (f >= 10 && f <= 17) {
      const sz = [0, 1, 2, 3, 2, 1, 1, 0][f - 10];
      const sx = cx - 9;
      const sy = cy - 15;
      const set = (x, y, c) => {
        if (x > 3 && y > 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
      };
      set(sx, sy, C.S5);
      for (let k = 1; k <= sz; k++) {
        set(sx - k, sy, k === sz ? C.S3 : C.S5);
        set(sx + k, sy, k === sz ? C.S3 : C.S5);
        set(sx, sy - k, k === sz ? C.S3 : C.S5);
        set(sx, sy + k, k === sz ? C.S3 : C.S5);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_steel_helm_16bit;
},
function(){
const equip_mage_hat_blue_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#15142b"),
    B0: c32("#141a42"),
    B1: c32("#1f2e6e"),
    B2: c32("#2f4ba3"),
    B3: c32("#4d73cf"),
    B4: c32("#7ea6f2"),
    B5: c32("#bad4ff"),
    In0: c32("#0c0f26"),
    In1: c32("#171f47"),
    G0: c32("#704114"),
    G1: c32("#b5761e"),
    G2: c32("#ebae34"),
    G3: c32("#ffdc6b"),
    G4: c32("#fff7bf"),
    W: c32("#ffffff")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tmp[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function star5(cx, cy, r, glow) {
    for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
      for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
        const ang = Math.atan2(dy, dx) + Math.PI * 0.5;
        const d = Math.hypot(dx, dy);
        // 5-pointed star polar envelope
        const sector = ((ang % (Math.PI * 0.4)) + Math.PI * 0.4) % (Math.PI * 0.4);
        const tri = Math.abs(sector - Math.PI * 0.2) / (Math.PI * 0.2);
        const bound = r * (0.48 + tri * 0.54);
        if (d <= bound) {
          let c = C.G2;
          if (glow > 0.65 && d < r * 0.65) c = C.G4;
          else if (dx < 0 && dy < 0) c = C.G3;
          else if (dx > 1 || dy > 1.5) c = C.G1;
          if (d < 1.2 && glow > 0.35) c = C.W;
          put(cx + dx, cy + dy, c);
        }
      }
    }
  }

  function glint(cx, cy, r) {
    if (r < 0) return;
    const ix = Math.round(cx);
    const iy = Math.round(cy);
    const set = (x, y, c) => {
      if (x > 3 && y > 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
    };
    set(ix, iy, C.W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.G3 : C.W;
      set(ix - k, iy, c);
      set(ix + k, iy, c);
      set(ix, iy - k, c);
      set(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    const sway = Math.sin(ph) * 3.8;
    const bob = Math.round(Math.sin(ph * 2) * 0.9);
    const glow = 0.5 + 0.5 * Math.sin(ph * 2 + 0.5);
    const cx = 33;
    const brimY = 46 + bob;

    // 1. Wide undulating cloth brim (back underside visible slightly)
    const brimRx = 26.5;
    const brimRy = 10.5;
    // Slight dark underside lip peeking below front curve
    for (let dy = -Math.ceil(brimRy); dy <= Math.ceil(brimRy + 2); dy++) {
      for (let dx = -Math.ceil(brimRx); dx <= Math.ceil(brimRx); dx++) {
        const u = dx / brimRx;
        const wave = Math.sin(u * 2.5 - 0.3) * 1.4;
        const v = (dy - wave) / brimRy;
        if (u * u + v * v > 1.0) continue;
        // Dark inside hollow head hole at back
        if (u * u + (v + 0.15) * (v + 0.15) < 0.25 && dy > 2) {
          put(cx + dx, brimY + dy, C.In0);
          continue;
        }
        const edge = u * u + v * v > 0.8;
        let l = -0.42 * u - 0.48 * v + 0.35;
        // Fabric ripple waves along brim
        l += Math.cos(u * 5.0 + 0.4) * 0.08;
        let c = C.B1;
        if (l > 0.58) c = C.B4;
        else if (l > 0.34) c = C.B3;
        else if (l > 0.1) c = C.B2;
        else if (l < -0.14) c = C.B0;
        // Front edge highlight catch vs shadowed far-right edge
        if (edge && v > 0.2 && u < 0.3) c = C.B3;
        if (edge && v > 0.35 && u > 0.4) c = C.B0;
        if (dy > brimRy - 1.4 + wave) c = C.In1;
        put(cx + dx, brimY + dy, c);
      }
    }
    // Delicate gold embroidery stitch trim lining outer brim edge
    for (let a = 0; a < 90; a++) {
      const ang = (a / 90) * Math.PI * 2;
      const dx = Math.cos(ang) * (brimRx - 2.6);
      const u = dx / brimRx;
      const wave = Math.sin(u * 2.5 - 0.3) * 1.4;
      const dy = Math.sin(ang) * (brimRy - 1.9) + wave;
      if (dy > -3.5) {
        put(cx + dx, brimY + dy, a % 3 === 0 ? C.G3 : C.G2);
      }
    }
    flush(C.K);

    // 2. Curved drooping pointed wizard hat cone bending toward right & swaying softly
    const coneH = 35;
    for (let j = 0; j <= coneH; j += 0.45) {
      const t = j / coneH; // 0 = brim base, 1 = floppy tip
      const hw = 16.5 * Math.pow(1 - t, 0.92) + (t < 0.2 ? (0.2 - t) * 4.5 : 0);
      // Natural whimsical bend to the right starting halfway up
      const bendX = Math.pow(t, 2.05) * (20.5 + sway);
      const bendY = -t * coneH + Math.pow(Math.max(0, t - 0.55) / 0.45, 2.0) * (10.5 + sway * 0.4);
      const scx = cx - 2 + bendX;
      const scy = brimY + 1 + bendY;
      // Soft cloth crease fold around mid-cone
      const crease = Math.abs(t - 0.46) < 0.055 || Math.abs(t - 0.72) < 0.045;
      for (let w = -hw; w <= hw; w += 0.45) {
        const u = w / (hw || 1);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        let l = -0.42 * u + 0.55 * z + t * 0.14;
        if (crease) l -= 0.2;
        if (Math.abs(u - 0.25) < 0.12 && t > 0.2 && t < 0.78) l -= 0.08;
        let c = C.B1;
        if (l > 0.76) c = C.B5;
        else if (l > 0.56) c = C.B4;
        else if (l > 0.34) c = C.B3;
        else if (l > 0.14) c = C.B2;
        else if (l < 0.02) c = C.B0;
        // Golden band wrapped neatly around base of cone (t between 0.07 and 0.23)
        if (t >= 0.07 && t <= 0.22) {
          let gl = -0.45 * u + 0.5 * z;
          if (t < 0.1 || t > 0.19) gl -= 0.18;
          c = gl > 0.65 ? C.G4 : gl > 0.35 ? C.G3 : gl > 0.1 ? C.G2 : gl > -0.1 ? C.G1 : C.G0;
        }
        put(scx + w, scy + u * u * 1.4, c);
      }
    }
    // Tiny curved tip rounding out cleanly
    const tipX = cx - 2 + 20.5 + sway;
    const tipY = brimY + 1 - coneH + 10.5 + sway * 0.4;
    put(tipX, tipY, C.B3);
    put(tipX + 1, tipY + 1, C.B2);
    flush(C.K);

    // 3. Prominent golden 5-point star buckle on front of hatband
    const stX = cx - 1;
    const stY = brimY - 4;
    star5(stX, stY, 5.8, glow);
    flush(C.K);

    // 4. Shimmering sparkles around star buckle & bent tip
    const sp1 = (f + 2) % 24;
    if (sp1 < 7) glint(stX + 2, stY - 2, [0, 1, 2, 3, 2, 1, 0][sp1]);
    const sp2 = (f + 14) % 48;
    if (sp2 < 6) glint(tipX - 2, tipY - 3, [0, 1, 2, 2, 1, 0][sp2]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_mage_hat_blue_16bit;
},
function(){
const equip_travel_boots_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#22151a"),
    L0: c32("#381c14"),
    L1: c32("#5e301d"),
    L2: c32("#8f4c29"),
    L3: c32("#bf713d"),
    L4: c32("#e3a064"),
    Cf0: c32("#5e3a20"),
    Cf1: c32("#946033"),
    Cf2: c32("#c48b4e"),
    Cf3: c32("#e6ba7a"),
    Sl0: c32("#1d1314"),
    Sl1: c32("#362422"),
    Sl2: c32("#573e36"),
    In0: c32("#1a0e10"),
    In1: c32("#2e1a18"),
    B0: c32("#6b4016"),
    B1: c32("#b87c24"),
    B2: c32("#f0be4a"),
    B3: c32("#fff0a8"),
    St: c32("#d9b382")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tmp[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function drawBoot(ox, oy, darker, glintPhase) {
    tmp.fill(0);
    // Darker back boot slightly recessed tones
    const l0 = darker ? C.L0 : C.L0;
    const l1 = darker ? C.L0 : C.L1;
    const l2 = darker ? C.L1 : C.L2;
    const l3 = darker ? C.L2 : C.L3;
    const l4 = darker ? C.L3 : C.L4;

    // 1. Dark ankle opening inside folded cuff
    for (let dy = -19; dy <= -15; dy++) {
      for (let dx = -10; dx <= 4; dx++) {
        if (((dx + 3) * (dx + 3)) / 49 + ((dy + 17) * (dy + 17)) / 5.5 <= 1.0) {
          put(ox + dx, oy + dy, dy < -17 ? C.In0 : C.In1);
        }
      }
    }

    // 2. Vertical boot shaft (from cuff y=-12 down to ankle y=8)
    for (let dy = -12; dy <= 10; dy++) {
      const t = (dy + 12) / 22;
      const lx = -10.5 + t * 1.2;
      const rx = 4.2 + t * 1.4;
      for (let dx = Math.floor(lx); dx <= Math.ceil(rx); dx++) {
        const u = ((dx - lx) / (rx - lx)) * 2 - 1;
        let lum = -0.45 * u + 0.35;
        // Soft leather ankle crease folds
        if (dy > 1 && dy < 7 && Math.abs(Math.sin(dy * 1.15)) < 0.35) lum -= 0.22;
        if (dy < -8) lum -= 0.18; // shadow under cuff overhang
        let c = l2;
        if (lum > 0.6) c = l4;
        else if (lum > 0.32) c = l3;
        else if (lum < 0.02) c = l0;
        else if (lum < 0.2) c = l1;
        put(ox + dx, oy + dy, c);
      }
    }

    // 3. Sturdy rounded front toe box facing right
    for (let dy = 2; dy <= 15; dy++) {
      const t = (dy - 2) / 13;
      const tx = 13.5 - Math.pow(Math.max(0, 0.35 - t) / 0.35, 1.5) * 6.0;
      for (let dx = -9.5; dx <= tx; dx++) {
        const toeCurve = (dx - 9.0) * (dx - 9.0) / 30 + (dy - 11.0) * (dy - 11.0) / 24;
        if (dx > 8.5 && dy < 11.5 && toeCurve > 1.1) continue;
        if (dx > 12.2 && dy > 13.5) continue;
        const u = (dx + 9.5) / 23.0;
        const v = (dy - 2) / 13.0;
        let lum = 0.55 - v * 0.45 + (u > 0.25 && u < 0.78 ? 0.28 : -0.1);
        // Leather toe-cap seam line
        if (dx > 4 && dx < 12 && Math.abs(dx - 5.5 - (dy - 8) * 0.35) < 0.85) lum -= 0.3;
        let c = l2;
        if (lum > 0.68) c = l4;
        else if (lum > 0.42) c = l3;
        else if (lum < 0.12) c = l0;
        else if (lum < 0.28) c = l1;
        // Crisp rounded highlight on vamp / toe cap
        if (dx >= 7 && dx <= 10 && dy >= 6 && dy <= 8 && !darker) c = l4;
        // Stitched toe welt accent
        if (dy === 13 && dx > -8 && dx < 12 && (Math.round(dx) & 1) === 0) c = C.St;
        put(ox + dx, oy + dy, c);
      }
    }

    // 4. Chunky treaded sole with separate heel block
    for (let dx = -10; dx <= 14; dx++) {
      const inArch = dx > -2 && dx < 2;
      const yTop = 14;
      const yBot = inArch ? 16.5 : dx <= -2 ? 19 : 18.2;
      for (let dy = yTop; dy <= yBot; dy++) {
        let c = C.Sl1;
        if (dy === yTop) c = C.Sl2;
        else if (dy >= yBot - 1) c = C.Sl0;
        // Subtle tread notch
        if (dy === 18 && dx > 3 && dx < 12 && dx % 3 === 0) continue;
        put(ox + dx, oy + dy, c);
      }
    }

    // 5. Leather ankle strap + gleaming brass buckle
    for (let dx = -10; dx <= 6; dx++) {
      put(ox + dx, oy + 2, C.L1);
      put(ox + dx, oy + 3, dx < 1 ? C.L2 : C.L0);
      put(ox + dx, oy + 4, C.L0);
    }
    const bx = ox + 1;
    const by = oy + 3;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 || Math.abs(dy) === 2) {
          let c = C.B1;
          if (glintPhase > 0) c = C.B3;
          else if (dx < 0 || dy < 0) c = C.B2;
          else if (dx > 1 || dy > 1) c = C.B0;
          put(bx + dx, by + dy, c);
        } else {
          put(bx + dx, by + dy, C.L0);
        }
      }
    }
    put(bx, by, glintPhase > 0 ? C.B3 : C.B2);

    // 6. Folded-down tan suede cuff collar wrapping around boot top
    for (let dy = -16; dy <= -8; dy++) {
      const wave = Math.sin((dy + 12) * 0.4) * 0.5;
      for (let dx = -12; dx <= 6; dx++) {
        const u = (dx + 3) / 9;
        // Slight front dip in cuff line
        const yBot = -9 + Math.cos(u * Math.PI * 0.5) * 1.4;
        const yTop = -16.5 + Math.cos(u * Math.PI * 0.5) * 1.2;
        if (dy < yTop || dy > yBot) continue;
        let lum = -0.45 * u + 0.35 - (dy + 13) * 0.06;
        if (dy >= yBot - 1.0) lum -= 0.28;
        let c = darker ? C.Cf1 : C.Cf2;
        if (lum > 0.58) c = darker ? C.Cf2 : C.Cf3;
        else if (lum < 0.02) c = C.Cf0;
        else if (lum < 0.25) c = C.Cf1;
        // Vertical stitch accents
        if (Math.abs(dy - (yBot - 2)) < 0.8 && (Math.round(dx) & 1) === 0) c = C.St;
        put(ox + dx + wave * 0.3, oy + dy, c);
      }
    }

    flush(C.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    // Cute lively alternating bouncy step motion
    const b1 = Math.max(0, Math.sin(ph * 2)) * 4.0;
    const b2 = Math.max(0, Math.sin(ph * 2 + Math.PI)) * 4.0;

    // Back boot (slightly right & higher)
    drawBoot(42, 34 - b2, true, f >= 28 && f <= 34 ? 1 : 0);
    // Front boot (slightly left & lower)
    drawBoot(25, 39 - b1, false, f >= 6 && f <= 12 ? 1 : 0);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_travel_boots_16bit;
},
function(){
const equip_silver_ring_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#1e1a2e"),
    Sv0: c32("#36425c"),
    Sv1: c32("#5f708f"),
    Sv2: c32("#92a5c4"),
    Sv3: c32("#cad7eb"),
    Sv4: c32("#f0f6ff"),
    Sv5: c32("#ffffff"),
    G0: c32("#0c3875"),
    G1: c32("#1868ba"),
    G2: c32("#36a6f0"),
    G3: c32("#80daff"),
    G4: c32("#c9f5ff"),
    In0: c32("#252d42"),
    Gd: c32("#e6eefc")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tmp[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function sparkle(cx, cy, r, tint) {
    if (r < 0) return;
    const ix = Math.round(cx);
    const iy = Math.round(cy);
    const set = (x, y, c) => {
      if (x > 3 && y > 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
    };
    set(ix, iy, C.Sv5);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tint : C.Sv5;
      set(ix - k, iy, c);
      set(ix + k, iy, c);
      set(ix, iy - k, c);
      set(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    const bob = Math.round(Math.sin(ph) * 1.4);
    const cx = 34;
    const cy = 38 + bob;
    // Traveling band gleam angle (first half highlights band, second half highlights gem)
    const bandAng = f < 24 ? (f / 24) * Math.PI * 2 : -99;

    // 1. Thick extruded 3/4 tilted silver ring band (slightly thicker at bottom)
    const outRx = 22.0;
    const outRy = 18.2;
    const inRx = 14.5;
    const inRy = 11.2;

    // Back inner silver thickness visible through top-half interior
    for (let dy = -Math.ceil(outRy); dy <= Math.ceil(outRy); dy++) {
      for (let dx = -Math.ceil(outRx); dx <= Math.ceil(outRx); dx++) {
        const dOut = (dx * dx) / (outRx * outRx) + ((dy + 1.5) * (dy + 1.5)) / (outRy * outRy);
        const dIn = (dx * dx) / (inRx * inRx) + ((dy + 1.5) * (dy + 1.5)) / (inRy * inRy);
        if (dOut <= 1.0 && dIn >= 1.0 && dy < 4) {
          const u = dx / outRx;
          put(cx + dx, cy + dy, u < -0.25 ? C.Sv2 : u < 0.35 ? C.Sv1 : C.Sv0);
        }
      }
    }

    // Front thick polished silver band
    for (let dy = -Math.ceil(outRy + 2); dy <= Math.ceil(outRy + 4); dy++) {
      for (let dx = -Math.ceil(outRx + 1); dx <= Math.ceil(outRx + 1); dx++) {
        const extraThick = Math.max(0, dy / outRy) * 2.8;
        const dOut = (dx * dx) / ((outRx + 0.5) * (outRx + 0.5)) + ((dy - extraThick * 0.5) * (dy - extraThick * 0.5)) / ((outRy + extraThick) * (outRy + extraThick));
        const dIn = (dx * dx) / (inRx * inRx) + ((dy + 1.8) * (dy + 1.8)) / (inRy * inRy);
        if (dOut > 1.0 || dIn < 1.0) continue;

        const u = dx / outRx;
        const v = dy / outRy;
        const ang = Math.atan2(v, u);
        // Rounded metallic cross-section shading
        const radial = (Math.sqrt(dOut) - Math.sqrt(dIn) * 0.65) / 0.4;
        let l = -0.45 * u - 0.55 * v + Math.sin(Math.min(1, Math.max(0, radial)) * Math.PI) * 0.42 + 0.1;
        // Bottom curved face catches warm reflected floor glint
        if (dy > 11 && u > -0.4 && u < 0.35 && dOut > 0.72) l += 0.28;
        // Dark inside rim contrast
        if (dIn < 1.18 && dy < 0) l -= 0.25;
        if (dIn < 1.18 && dy > 2) l += 0.22;

        // Animated silver sheen traveling smoothly around ring
        if (bandAng > -50) {
          const da = Math.abs(Math.atan2(Math.sin(ang - bandAng), Math.cos(ang - bandAng)));
          if (da < 0.45) l += 0.42 * (1 - da / 0.45);
        }

        let c = C.Sv0;
        if (l > 0.85) c = C.Sv5;
        else if (l > 0.6) c = C.Sv4;
        else if (l > 0.34) c = C.Sv3;
        else if (l > 0.08) c = C.Sv2;
        else if (l > -0.18) c = C.Sv1;

        put(cx + dx, cy + dy, c);
      }
    }
    // Lower side thickness rim
    for (let dx = -17; dx <= 17; dx++) {
      const y = Math.round(cy + Math.sqrt(Math.max(0, 1 - (dx * dx) / 484)) * 20.8);
      if (Math.abs(dx) < 16) put(cx + dx, y, dx < -2 ? C.Sv1 : C.In0);
    }
    flush(C.K);

    // 2. Ornate raised silver cathedral setting & shoulders cradling the gem
    const gx = cx;
    const gy = cy - 16;
    for (let dy = -2; dy <= 9; dy++) {
      const hw = dy < 3 ? 7.6 : 7.6 - (dy - 3) * 0.52;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw) continue;
        const u = dx / hw;
        let c = u < -0.3 ? C.Sv4 : u < 0.2 ? C.Sv2 : C.Sv0;
        if (dy > 5) c = u < 0 ? C.Sv3 : C.Sv1;
        put(gx + dx, gy + dy, c);
      }
    }
    flush(C.K);

    // 3. Small faceted sky-blue / aquamarine cushion-diamond gemstone
    const gemPulse = f >= 22 && f < 46 ? 0.5 + 0.5 * Math.sin(((f - 22) / 24) * Math.PI) : 0;
    const gR = 7.4;
    for (let dy = -8; dy <= 7; dy++) {
      for (let dx = -8; dx <= 8; dx++) {
        const adx = Math.abs(dx);
        const ady = Math.abs(dy);
        if (adx + ady > 10.2 || adx > gR || ady > gR - 0.4) continue;

        const u = dx / gR;
        const v = dy / gR;
        const table = adx <= 3.2 && ady <= 2.8;
        let c = C.G1;
        if (table) {
          c = v < -0.1 ? (gemPulse > 0.55 ? C.Sv5 : C.G4) : u < 0 ? C.G3 : C.G2;
          if (dx >= -2 && dx <= -1 && dy >= -2 && dy <= -1) c = C.Sv5;
        } else {
          const ang = Math.atan2(v, u);
          if (ang < -Math.PI * 0.55 && ang > -Math.PI * 0.95) c = C.G4;
          else if (ang < -0.1 && ang >= -Math.PI * 0.55) c = gemPulse > 0.45 ? C.G4 : C.G3;
          else if (ang >= -0.1 && ang < 1.1) c = C.G2;
          else if (ang >= 1.1 && ang < 2.2) c = C.G1;
          else if (ang >= 2.2 || ang <= -Math.PI * 0.95) c = C.G2;
          if (adx + ady > 8.8 && (dx < 0 || dy > 0)) c = dy > 1.5 ? C.G0 : C.G3;
          if (dx < -3 && dy > 2) c = C.G0;
          if (dx > 3.5 && dy > 1) c = C.G0;
        }
        if (gemPulse > 0.72 && Math.abs(dx + dy) < 2 && dy < 0) c = C.Sv5;
        put(gx + dx, gy + dy, c);
      }
    }
    // Four polished silver corner prongs gripping the gemstone
    for (const [px, py] of [[-5, -5], [5, -5], [-5, 4], [5, 4]]) {
      put(gx + px, gy + py, px < 0 ? C.Sv5 : C.Sv3);
      put(gx + px + (px < 0 ? 1 : -1), gy + py, C.Sv2);
    }
    flush(C.K);

    // 4. Alternating sparkles: silver band flash (f=8..15), then blue gem flash (f=30..39)
    if (f >= 6 && f < 16) {
      const sz = [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][f - 6];
      sparkle(cx - 17, cy + 7, sz, C.Sv3);
    }
    if (f >= 28 && f < 39) {
      const sz = [0, 1, 3, 4, 5, 4, 3, 2, 1, 1, 0][f - 28];
      sparkle(gx - 3, gy - 4, sz, C.G3);
    }
    if (f >= 40 && f < 46) {
      sparkle(cx + 15, cy + 10, [0, 1, 2, 2, 1, 0][f - 40], C.Sv3);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_silver_ring_16bit;
},
function(){
const equip_hero_cape_red_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#261019"),
    R0: c32("#420d1a"),
    R1: c32("#731424"),
    R2: c32("#ad2030"),
    R3: c32("#de3a3e"),
    R4: c32("#f76a5e"),
    R5: c32("#ffa08c"),
    In0: c32("#2e0914"),
    In1: c32("#541022"),
    G0: c32("#663c12"),
    G1: c32("#a86b1c"),
    G2: c32("#e0a634"),
    G3: c32("#fad464"),
    G4: c32("#fff5b8"),
    W: c32("#ffffff")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tmp[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    const cx = 31;
    const topY = 14;
    const botY = 56;
    const H = botY - topY;

    // 1. Dark shadowed inner lining peeking slightly on left & right behind main billowing cape
    for (let dy = 0; dy <= H + 3; dy++) {
      const t = dy / H;
      const wind = Math.pow(t, 1.35) * (7.0 + Math.sin(ph - t * 2.4) * 5.2);
      const lx = cx - 10.5 - t * 7.5 + wind * 0.45;
      const rx = cx + 11.5 + t * 11.5 + wind * 0.9;
      for (let x = Math.floor(lx); x <= Math.ceil(rx); x++) {
        const u = (x - lx) / (rx - lx || 1);
        const hemWave = Math.sin(u * Math.PI * 3.0 - ph * 1.0 + 0.8) * 2.2 * Math.min(1, t * 2);
        if (dy > H - 1 + hemWave + 2.0) continue;
        // Exposed inner reverse edge gets darker crimson & gold lining
        if (t > 0.72 || u < 0.08 || u > 0.92) {
          put(x, topY + dy, (dy > H - 3 + hemWave + 2.0) ? C.G1 : C.In0);
        } else {
          put(x, topY + dy, C.In1);
        }
      }
    }
    flush(C.K);

    // 2. Main hero crimson cape billowing rightward with rich sculpted cloth folds
    for (let dy = 0; dy <= H + 2; dy += 0.45) {
      const t = dy / H;
      const windPush = Math.pow(t, 1.25) * (7.5 + Math.sin(ph - t * 2.8) * 5.8);
      const leftFlare = cx - 12.0 - Math.pow(t, 0.95) * 9.0 + windPush * 0.35;
      const rightFlare = cx + 11.5 + Math.pow(t, 0.9) * 12.5 + windPush * 0.85;
      const span = rightFlare - leftFlare;

      for (let x = Math.floor(leftFlare); x <= Math.ceil(rightFlare); x += 0.45) {
        const u = (x - leftFlare) / (span || 1);
        // Dramatic flowing sinusoidal bottom hem wave
        const hem = Math.sin(u * Math.PI * 2.5 - ph * 1.0) * 3.0 * Math.pow(t, 1.1) + Math.sin(u * Math.PI * 4.5 + ph * 1.0) * 1.0 * t;
        const maxDy = H - 2.2 + hem;
        if (dy > maxDy) continue;

        // Vertical velvet fold ridges rippling gracefully with the wind
        const foldPhase = u * Math.PI * 3.2 - ph * 1.0 * (0.4 + t * 0.6) - t * 1.4;
        const fold = Math.sin(foldPhase);
        const foldSlope = Math.cos(foldPhase);

        // Lighting: upper-left key light + strong fold contrast
        let l = 0.36 - u * 0.28 - t * 0.14 + fold * 0.3 + foldSlope * 0.18;
        // Shadow tuck directly below collar fold
        if (t < 0.14) l -= (0.14 - t) * 1.6;
        // Rim warmth on bright fold crests
        if (fold > 0.72 && u < 0.75) l += 0.12;

        let c = C.R1;
        if (l > 0.78) c = C.R5;
        else if (l > 0.56) c = C.R4;
        else if (l > 0.34) c = C.R3;
        else if (l > 0.12) c = C.R2;
        else if (l < -0.05) c = C.R0;

        // Rich golden trim border running along left edge, right edge, & undulating hem!
        const distHem = maxDy - dy;
        const onSide = u < 0.065 || u > 0.935;
        if (distHem < 3.6 || (onSide && t > 0.12)) {
          let gl = 0.35 + fold * 0.38 - u * 0.2;
          if (distHem < 1.1 || distHem > 2.8) gl -= 0.15;
          c = gl > 0.68 ? C.G4 : gl > 0.42 ? C.G3 : gl > 0.18 ? C.G2 : gl > -0.04 ? C.G1 : C.G0;
        }
        put(x, topY + dy, c);
      }
    }
    flush(C.K);

    // 3. Folded crimson shoulder mantle / high draped collar
    for (let dy = -5; dy <= 5; dy++) {
      const hw = 14.5 + (dy + 5) * 0.4;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        const droop = Math.cos(u * Math.PI * 0.5) * 2.4;
        if (dy > 2.8 + droop) continue;
        // Curved neck dip in middle
        if (dy < -1.5 + Math.cos(u * Math.PI * 0.6) * 2.2) continue;
        const l = -0.35 * u - (dy + 3) * 0.08 + 0.45;
        let c = C.R2;
        if (l > 0.65) c = C.R4;
        else if (l > 0.35) c = C.R3;
        else if (l < 0.06) c = C.R0;
        else if (l < 0.22) c = C.R1;
        // Gold top collar piping
        if (dy > 1.8 + droop) c = u < 0 ? C.G3 : C.G1;
        put(cx + dx, topY + dy, c);
      }
    }
    flush(C.K);

    // 4. Curved golden chain linking two round jeweled shoulder clasps
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = cx - 10 + t * 20;
      const y = topY + 2 + Math.sin(t * Math.PI) * 5.2;
      put(x, y, i % 3 === 0 ? C.G4 : i % 3 === 1 ? C.G2 : C.G1);
      put(x, y + 1, C.G0);
    }
    const claspGlint = f >= 12 && f <= 20;
    for (const sx of [-11, 11]) {
      const bx = cx + sx;
      const by = topY + 2;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > 14) continue;
          let c = C.G2;
          if (d2 > 9) c = dx < 0 && dy < 0 ? C.G3 : C.G0;
          else if (claspGlint && sx < 0) c = dx < 1 && dy < 1 ? C.W : C.G4;
          else if (dx < 0 && dy < 0) c = C.G4;
          else if (dx > 1 || dy > 1) c = C.G1;
          else c = C.G3;
          put(bx + dx, by + dy, c);
        }
      }
    }
    flush(C.K);

    // 5. Crisp gleam sparkle on left golden clasp
    if (f >= 10 && f < 18) {
      const sz = [0, 1, 2, 3, 2, 1, 1, 0][f - 10];
      const sx = cx - 12;
      const sy = topY + 1;
      const set = (x, y, c) => {
        if (x > 3 && y > 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
      };
      set(sx, sy, C.W);
      for (let k = 1; k <= sz; k++) {
        set(sx - k, sy, k === sz ? C.G3 : C.W);
        set(sx + k, sy, k === sz ? C.G3 : C.W);
        set(sx, sy - k, k === sz ? C.G3 : C.W);
        set(sx, sy + k, k === sz ? C.G3 : C.W);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return equip_hero_cape_red_16bit;
},
function(){
const tool_red_potion_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#231426"),
    Ck0: c32("#4d2817"),
    Ck1: c32("#804926"),
    Ck2: c32("#b5733c"),
    Ck3: c32("#dead6b"),
    Tw0: c32("#593a22"),
    Tw1: c32("#9c6d41"),
    Tw2: c32("#d6a870"),
    Gl0: c32("#536785"),
    Gl1: c32("#8ba3c4"),
    Gl2: c32("#c2d7f0"),
    Gl3: c32("#ebf5ff"),
    W: c32("#ffffff"),
    R0: c32("#4f071c"),
    R1: c32("#8a0d26"),
    R2: c32("#c9182e"),
    R3: c32("#f03542"),
    R4: c32("#ff7878"),
    R5: c32("#ffd4cf")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tmp[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function spark(cx, cy, r, tint) {
    if (r < 0) return;
    const ix = Math.round(cx);
    const iy = Math.round(cy);
    const set = (x, y, c) => {
      if (x > 3 && y > 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
    };
    set(ix, iy, C.W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? tint : C.W;
      set(ix - k, iy, c);
      set(ix + k, iy, c);
      set(ix, iy - k, c);
      set(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    const bob = Math.round(Math.sin(ph) * 0.9);
    const cx = 34;
    const cy = 41 + bob;
    const rad = 18.8;

    // 1. Cork stopper plugged into neck
    for (let dy = -31; dy <= -20; dy++) {
      const t = (dy + 31) / 11;
      const hw = 7.4 - t * 1.1;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        let c = C.Ck1;
        if (u < -0.35) c = C.Ck3;
        else if (u < 0.15) c = C.Ck2;
        else if (u > 0.55) c = C.Ck0;
        if (dy < -29) c = u < 0.2 ? C.Ck3 : C.Ck2;
        // Subtle cork pores
        if ((Math.round(dx * 3 + dy * 5) & 7) === 0 && dy > -29) c = C.Ck0;
        put(cx + dx, cy + dy, c);
      }
    }
    flush(C.K);

    // 2. Round-bottom glass bulb + neck + flared glass lip
    // Glass neck cylinder (dy -24 to -15)
    for (let dy = -24; dy <= -15; dy++) {
      const isLip = dy < -21;
      const hw = isLip ? 9.6 : 7.2;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        let c = C.Gl1;
        if (isLip) {
          c = dy === -24 ? C.Gl3 : u < -0.2 ? C.Gl2 : u < 0.4 ? C.Gl1 : C.Gl0;
        } else {
          if (u < -0.55) c = C.Gl3;
          else if (u < -0.15) c = C.Gl2;
          else if (u > 0.45) c = C.Gl0;
          else if (Math.abs(u) < 0.25) c = C.Gl2;
        }
        put(cx + dx, cy + dy, c);
      }
    }

    // Main spherical glass flask & vibrant sloshing red healing liquid
    const sloshY = -3.8;
    const tilt = Math.sin(ph) * 0.14;
    for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
      for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > rad * rad) continue;
        const u = dx / rad;
        const v = dy / rad;
        const d = Math.sqrt(d2) / rad;

        // Thick outer glass wall
        if (d > 0.87) {
          const z = Math.sqrt(Math.max(0, 1 - d * d));
          const l = -0.45 * u - 0.55 * v + z * 0.25;
          let c = C.Gl1;
          if (l > 0.48) c = C.Gl3;
          else if (l > 0.15) c = C.Gl2;
          else if (l < -0.22) c = C.Gl0;
          // Bright curved glass bottom rim catchlight
          if (v > 0.72 && Math.abs(u + 0.1) < 0.55) c = C.Gl2;
          put(cx + dx, cy + dy, c);
          continue;
        }

        // Sloshing surface height with gentle travelling wave
        const wave = Math.sin(u * 3.4 - ph * 2.0) * 1.15 + dx * tilt;
        const surf = sloshY + wave;

        if (dy < surf) {
          // Clear airy upper glass cavity
          let c = C.Gl2;
          if (u < -0.35 && v < -0.1) c = C.Gl3;
          else if (u > 0.45) c = C.Gl0;
          else if (u > 0.15) c = C.Gl1;
          // Crisp arched white glass reflection on left shoulder
          if (d > 0.55 && d < 0.78 && u < -0.28 && v < -0.18) c = C.W;
          put(cx + dx, cy + dy, c);
        } else if (dy < surf + 2.4) {
          // Glowing bright liquid meniscus ellipse top surface
          let c = C.R4;
          if (u < -0.3) c = C.R5;
          else if (u > 0.55) c = C.R3;
          put(cx + dx, cy + dy, c);
        } else {
          // Vibrant ruby-red healing elixir volume
          const depth = (dy - surf) / (rad - surf);
          const coreGlow = 1 - Math.hypot(u + 0.25, v - 0.14) * 1.15;
          let c = C.R2;
          if (coreGlow > 0.74) c = C.R4;
          else if (coreGlow > 0.42) c = C.R3;
          else if (depth > 0.74 || u > 0.5) c = C.R0;
          else if (u > 0.22 || depth > 0.52) c = C.R1;
          // Lower-left internal caustic bounce highlight
          if (d > 0.68 && d < 0.8 && u < -0.22 && v > 0.3) c = C.R3;
          // Curved bright white glass reflection streak cutting over red liquid
          if (d > 0.63 && d < 0.78 && u < -0.45 && v > -0.12 && v < 0.32) c = C.W;
          put(cx + dx, cy + dy, c);
        }
      }
    }

    // Crisp inner rising bubbles inside red potion
    const bubbles = [
      { off: 0, dx: -5.5, r: 2.0 },
      { off: 16, dx: 4.5, r: 1.6 },
      { off: 30, dx: -1.0, r: 1.3 },
      { off: 40, dx: 7.5, r: 1.1 }
    ];
    for (const b of bubbles) {
      const t = ((f + b.off) % 48) / 48;
      const by = cy + 13 - t * 16.5;
      const bx = cx + b.dx + Math.sin(t * Math.PI * 2 + b.off) * 1.4;
      if (by > cy + sloshY + 1.5 && by < cy + 14) {
        const rr = Math.round(b.r);
        if (rr <= 1) {
          put(bx, by, C.R5);
        } else {
          put(bx, by, C.R4);
          put(bx - 1, by - 1, C.W);
          put(bx, by - 1, C.R5);
          put(bx + 1, by, C.R3);
          put(bx, by + 1, C.R3);
        }
      }
    }
    flush(C.K);

    // 3. Hemp twine wrapped around bottle neck with dangling knot tails
    for (let dx = -8; dx <= 8; dx++) {
      put(cx + dx, cy - 19, dx < -1 ? C.Tw2 : dx < 4 ? C.Tw1 : C.Tw0);
      put(cx + dx, cy - 18, dx < 0 ? C.Tw1 : C.Tw0);
      put(cx + dx, cy - 17, dx < -2 ? C.Tw2 : dx < 3 ? C.Tw1 : C.Tw0);
    }
    // Knot & dangling rope ends on right side of neck
    put(cx + 8, cy - 18, C.Tw2);
    put(cx + 9, cy - 18, C.Tw1);
    const tailSway = Math.round(Math.sin(ph) * 0.9);
    for (let j = 0; j < 6; j++) {
      put(cx + 9 + (j > 2 ? 1 : 0) + tailSway * (j / 5), cy - 17 + j, j % 2 === 0 ? C.Tw2 : C.Tw1);
      if (j < 4) put(cx + 11 + j * 0.6, cy - 17 + j, C.Tw0);
    }
    flush(C.K);

    // 4. Healing light particles rising & twinkling above meniscus / around glass
    const sp1 = (f + 4) % 24;
    if (sp1 < 8) spark(cx - 8, cy - 1 + bob, [0, 1, 2, 2, 2, 1, 0, 0][sp1], C.R4);
    const sp2 = (f + 18) % 48;
    if (sp2 < 10) spark(cx + 12, cy - 14 - (sp2 * 0.6), [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][sp2], C.R4);
    const sp3 = (f + 34) % 48;
    if (sp3 < 8) spark(cx - 14, cy - 12 - (sp3 * 0.5), [0, 1, 2, 1, 1, 0, 0, 0][sp3], C.R5);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_red_potion_16bit;
},
function(){
const tool_blue_potion_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#15142e"),
    Ck0: c32("#3b283b"),
    Ck1: c32("#694a5c"),
    Ck2: c32("#a17b82"),
    Gd0: c32("#633f14"),
    Gd1: c32("#b57e26"),
    Gd2: c32("#f0c24d"),
    Gd3: c32("#fff2a6"),
    Gl0: c32("#455e87"),
    Gl1: c32("#789bc9"),
    Gl2: c32("#b6d6f5"),
    Gl3: c32("#e8f6ff"),
    B0: c32("#091b59"),
    B1: c32("#0f389c"),
    B2: c32("#1a6cd9"),
    B3: c32("#45aefa"),
    B4: c32("#9ce6ff"),
    W: c32("#ffffff")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tmp[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function star(cx, cy, r) {
    if (r < 0) return;
    const ix = Math.round(cx);
    const iy = Math.round(cy);
    const set = (x, y, c) => {
      if (x > 3 && y > 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
    };
    set(ix, iy, C.W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.B3 : C.W;
      set(ix - k, iy, c);
      set(ix + k, iy, c);
      set(ix, iy - k, c);
      set(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    const bob = Math.round(Math.sin(ph) * 0.9);
    const cx = 34;
    const cy = 40 + bob;
    const D = 20.0; // diamond half-size

    // 1. Ornate pointed diamond crystal stopper with gold collar
    for (let dy = -31; dy <= -21; dy++) {
      const t = (dy + 31) / 10;
      const hw = t < 0.4 ? 1.5 + t * 14 : 7.1 - (t - 0.4) * 3.5;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / (hw || 1);
        let c = u < -0.25 ? C.Gl3 : u < 0.35 ? C.Ck2 : C.Ck0;
        if (dy < -28 && dx < 1) c = C.W;
        put(cx + dx, cy + dy, c);
      }
    }
    flush(C.K);

    // 2. Diamond-cut glass bottle body & neck
    // Narrow flared bottle neck (dy -21 to -16)
    for (let dy = -21; dy <= -15; dy++) {
      const hw = dy < -19 ? 8.2 : 6.2;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        if (dy === -19 || dy === -18) {
          put(cx + dx, cy + dy, u < -0.2 ? C.Gd3 : u < 0.35 ? C.Gd2 : C.Gd0);
        } else {
          put(cx + dx, cy + dy, u < -0.3 ? C.Gl3 : u < 0.3 ? C.Gl2 : C.Gl0);
        }
      }
    }

    // Faceted diamond crystal glass body
    const surfBase = -3.0;
    const tilt = Math.sin(ph + 0.4) * 0.14;
    for (let dy = -D; dy <= D; dy++) {
      for (let dx = -D; dx <= D; dx++) {
        const m = Math.abs(dx) * 0.96 + Math.abs(dy) * 1.02;
        if (m > D) continue;
        // Flat base truncation so bottle sits gracefully
        if (dy > 17.5) continue;

        const isWall = m > D - 2.6 || dy > 15.6;
        const u = dx / D;
        const v = dy / D;

        if (isWall) {
          let c = C.Gl1;
          if (dx < 0 && dy < 0) c = C.Gl3;
          else if (dx >= 0 && dy < 0) c = C.Gl2;
          else if (dx < 0 && dy >= 0) c = C.Gl2;
          else c = C.Gl0;
          if (Math.abs(m - D) < 1.1 && dx < 0 && dy < 0) c = C.W;
          put(cx + dx, cy + dy, c);
          continue;
        }

        // Sloshing glowing mana blue surface
        const wave = Math.sin(u * 4.2 + ph * 2.0) * 1.3 + dx * tilt;
        const surf = surfBase + wave;
        const isFacetLine = Math.abs(Math.abs(dx) - 8.5) < 0.65 || Math.abs(dx) < 0.55;

        if (dy < surf) {
          // Empty upper diamond facets
          let c = C.Gl2;
          if (dx < -4) c = C.Gl3;
          else if (dx > 6) c = C.Gl0;
          else if (dx > 2) c = C.Gl1;
          if (isFacetLine && dx < 0) c = C.W;
          put(cx + dx, cy + dy, c);
        } else if (dy < surf + 2.3) {
          // Bright luminous blue wave meniscus
          put(cx + dx, cy + dy, u < 0.15 ? C.B4 : C.B3);
        } else {
          // Faceted translucent mana potion interior
          const pulse = 0.5 + 0.5 * Math.sin(ph * 2.0);
          const core = 1 - Math.hypot(u + 0.16, (dy - 4) / 14) * 1.15 + pulse * 0.12;
          let c = C.B2;
          if (core > 0.78) c = C.B4;
          else if (core > 0.45) c = C.B3;
          else if (u > 0.36 || dy > 11.5) c = C.B0;
          else if (u > 0.12 || dy > 8.5) c = C.B1;
          // Sharp diamond cut internal facet reflections
          if (dx > -12 && dx < -8 && dy < 5) c = C.B3;
          if (isFacetLine && dx < 1) c = dy > 11 ? C.B2 : C.B4;
          if (isFacetLine && dx > 4) c = C.B0;
          // Diagonal white crystal glass glint band
          if (dx >= -13 && dx <= -8 && Math.abs(dx + dy + 11) < 2.2) c = C.W;
          put(cx + dx, cy + dy, c);
        }
      }
    }

    // Floating tiny mana bubbles rising through potion
    const bubs = [
      { off: 0, dx: -3.5 },
      { off: 18, dx: 4.0 },
      { off: 32, dx: 0.5 }
    ];
    for (const b of bubs) {
      const t = ((f + b.off) % 48) / 48;
      const by = cy + 12.5 - t * 14.0;
      const bx = cx + b.dx + Math.sin(t * Math.PI * 2) * 1.1;
      if (by > cy + surfBase + 2.0) {
        put(bx, by, C.B4);
        if (t > 0.25 && t < 0.75) put(bx - 1, by, C.W);
      }
    }
    flush(C.K);

    // 3. Mystical sparkles flickering around crystal corners & liquid
    const s1 = (f + 2) % 24;
    if (s1 < 8) star(cx - 12, cy - 3, [0, 1, 2, 3, 2, 1, 0, 0][s1]);
    const s2 = (f + 14) % 48;
    if (s2 < 8) star(cx + 15, cy - 12, [0, 1, 2, 2, 1, 1, 0, 0][s2]);
    const s3 = (f + 36) % 48;
    if (s3 < 8) star(cx - 16, cy - 15, [0, 1, 2, 1, 1, 0, 0, 0][s3]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_blue_potion_16bit;
},
function(){
const tool_green_potion_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#18211b"),
    Ck0: c32("#4d2a18"),
    Ck1: c32("#804b28"),
    Ck2: c32("#b5763e"),
    Ck3: c32("#deab6f"),
    Tw0: c32("#5c3f26"),
    Tw1: c32("#a17448"),
    Tw2: c32("#d9b17b"),
    Gl0: c32("#4d6969"),
    Gl1: c32("#84a8a3"),
    Gl2: c32("#c0dbd4"),
    Gl3: c32("#e9f7f2"),
    G0: c32("#0d3d26"),
    G1: c32("#176e3f"),
    G2: c32("#25a853"),
    G3: c32("#57db74"),
    G4: c32("#a6f7ad"),
    G5: c32("#e3ffe4"),
    Lf0: c32("#1f5926"),
    Lf1: c32("#429936"),
    Lf2: c32("#84d44c"),
    Lf3: c32("#c9f582"),
    W: c32("#ffffff")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tmp[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function leaf(x0, y0, ang, len, wid) {
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    const nx = -uy;
    const ny = ux;
    for (let i = 0; i <= len * 2; i++) {
      const t = i / (len * 2);
      const w = Math.sin(t * Math.PI) * wid;
      for (let s = -w; s <= w; s += 0.45) {
        let c = C.Lf1;
        if (Math.abs(s) < 0.55) c = t > 0.7 ? C.Lf3 : C.Lf2;
        else if (s < 0) c = t > 0.35 ? C.Lf2 : C.Lf1;
        else c = C.Lf0;
        put(x0 + ux * t * len + nx * s, y0 + uy * t * len + ny * s, c);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    const bob = Math.round(Math.sin(ph) * 0.8);
    const cx = 33;
    const baseY = 58 + bob;

    // 1. Tall slender cork stopper
    for (let dy = -48; dy <= -39; dy++) {
      const t = (dy + 48) / 9;
      const hw = 6.0 - t * 0.9;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        let c = u < -0.3 ? C.Ck3 : u < 0.2 ? C.Ck2 : u > 0.6 ? C.Ck0 : C.Ck1;
        if (dy < -46) c = u < 0.3 ? C.Ck3 : C.Ck2;
        put(cx + dx, baseY + dy, c);
      }
    }
    flush(C.K);

    // 2. Tall slender pear/teardrop-bulb antidote glass bottle
    const surfY = -17.0;
    const waveTilt = Math.sin(ph) * 0.1;
    function halfWidth(dy) {
      // dy from -42 (lip) to 0 (base)
      if (dy < -39) return 7.4; // flared rim lip
      if (dy < -25) return 5.2 + Math.pow((dy + 25) > 0 ? 0 : 0, 2); // slender neck
      if (dy < -10) {
        const t = (dy + 25) / 15;
        return 5.2 + t * t * 9.8; // smooth sloping teardrop shoulder
      }
      const t = (dy + 10) / 10;
      return 15.0 - Math.pow(t, 2.2) * 4.5; // gentle round bottom resting flat
    }

    for (let dy = -42; dy <= 0; dy++) {
      const hw = halfWidth(dy);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const u = dx / hw;
        const isWall = Math.abs(dx) >= hw - 2.1 || dy <= -40 || dy >= -2.1;

        if (isWall) {
          let c = C.Gl1;
          if (dy <= -40) c = C.Gl3;
          else if (u < -0.45) c = C.Gl3;
          else if (u < 0.1) c = C.Gl2;
          else if (u > 0.55) c = C.Gl0;
          if (dy >= -2.1 && u < 0.25) c = C.Gl2;
          put(cx + dx, baseY + dy, c);
          continue;
        }

        const wave = Math.sin(u * 3.0 - ph * 2.0) * 1.0 + dx * waveTilt;
        const sY = surfY + wave;

        if (dy < sY) {
          // Clear airy tall neck interior
          let c = C.Gl2;
          if (u < -0.35) c = C.Gl3;
          else if (u > 0.45) c = C.Gl0;
          else if (u > 0.15) c = C.Gl1;
          if (u < -0.48 && u > -0.82 && dy > -36 && dy < -19) c = C.W;
          put(cx + dx, baseY + dy, c);
        } else if (dy < sY + 2.1) {
          put(cx + dx, baseY + dy, u < 0.05 ? C.G5 : C.G4);
        } else {
          // Emerald green antidote elixir
          const core = 1 - Math.hypot(u + 0.22, (dy + 9) / 11) * 0.8;
          let c = C.G2;
          if (core > 0.65) c = C.G4;
          else if (core > 0.38) c = C.G3;
          else if (u > 0.52 || dy > -4.5) c = C.G0;
          else if (u > 0.24 || dy > -6.5) c = C.G1;
          // Curved bright white reflection on lower-left bulb glass
          if (u < -0.48 && u > -0.78 && dy > -14 && dy < -6) c = C.W;
          put(cx + dx, baseY + dy, c);
        }
      }
    }

    // Crisp pure bubbles rising from bottom right up into the tall neck
    const bubs = [
      { off: 0, dx: -3.5, r: 1.8, maxH: 22 },
      { off: 14, dx: 3.0, r: 1.4, maxH: 26 },
      { off: 28, dx: -1.0, r: 1.5, maxH: 31 },
      { off: 38, dx: 5.0, r: 1.0, maxH: 18 }
    ];
    for (const b of bubs) {
      const t = ((f + b.off) % 48) / 48;
      const by = -4.0 - t * b.maxH;
      const bx = cx + b.dx + Math.sin(t * Math.PI * 2 + b.off) * 1.2;
      if (by < -18 && Math.abs(bx - cx) > 3.0) continue; // stay inside neck
      if (by < surfY + 1.0 && by > -35) {
        // Rising floating bubble popped out cleanly in clear glass above liquid!
        put(bx, baseY + by, C.G5);
        put(bx + 1, baseY + by, C.G3);
      } else if (by >= surfY + 1.0) {
        put(bx, baseY + by, C.G4);
        if (b.r >= 1.5) {
          put(bx - 1, baseY + by - 1, C.W);
          put(bx, baseY + by - 1, C.G5);
          put(bx + 1, baseY + by, C.G3);
        }
      }
    }
    flush(C.K);

    // 3. Hemp twine bow + fluttering fresh young sprout leaves attached to neck
    for (let dx = -6; dx <= 6; dx++) {
      put(cx + dx, baseY - 31, dx < -1 ? C.Tw2 : dx < 3 ? C.Tw1 : C.Tw0);
      put(cx + dx, baseY - 30, dx < 0 ? C.Tw1 : C.Tw0);
    }
    flush(C.K);

    const sway = Math.sin(ph) * 0.14;
    leaf(cx + 5, baseY - 30, -0.35 + sway, 13.0, 3.8);
    leaf(cx + 5, baseY - 29, 0.42 + sway * 1.2, 9.5, 3.0);
    flush(C.K);

    // 4. Clean emerald sparkles rising softly
    const sp1 = (f + 6) % 24;
    if (sp1 < 8) {
      const sz = [0, 1, 2, 2, 1, 1, 0, 0][sp1];
      const sx = cx - 9;
      const sy = baseY - 12;
      const set = (x, y, c) => {
        if (x > 3 && y > 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
      };
      set(sx, sy, C.W);
      for (let k = 1; k <= sz; k++) {
        set(sx - k, sy, k === sz ? C.G4 : C.W);
        set(sx + k, sy, k === sz ? C.G4 : C.W);
        set(sx, sy - k, k === sz ? C.G4 : C.W);
        set(sx, sy + k, k === sz ? C.G4 : C.W);
      }
    }
    const sp2 = (f + 30) % 48;
    if (sp2 < 7) {
      const sz = [0, 1, 2, 1, 1, 0, 0][sp2];
      const sx = cx + 10;
      const sy = baseY - 40;
      const set = (x, y, c) => {
        if (x > 3 && y > 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
      };
      set(sx, sy, C.W);
      for (let k = 1; k <= sz; k++) {
        set(sx - k, sy, C.G4);
        set(sx + k, sy, C.G4);
        set(sx, sy - k, C.G4);
        set(sx, sy + k, C.G4);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_green_potion_16bit;
},
function(){
const tool_gold_key_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#261714"),
    G0: c32("#5c310e"),
    G1: c32("#965618"),
    G2: c32("#cc8a21"),
    G3: c32("#f2bf40"),
    G4: c32("#ffe67d"),
    G5: c32("#fffad1"),
    W: c32("#ffffff"),
    Rb: c32("#eb4c59"),
    RbH: c32("#ffb8b8")
  };

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    tmp[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 3; y < S - 3; y++) {
      const r = y * S;
      for (let x = 3; x < S - 3; x++) {
        const i = r + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function goldTone(l) {
    if (l > 0.85) return C.G5;
    if (l > 0.62) return C.G4;
    if (l > 0.36) return C.G3;
    if (l > 0.12) return C.G2;
    if (l > -0.14) return C.G1;
    return C.G0;
  }

  function star(cx, cy, r) {
    if (r < 0) return;
    const ix = Math.round(cx);
    const iy = Math.round(cy);
    const set = (x, y, c) => {
      if (x > 3 && y > 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c;
    };
    set(ix, iy, C.W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? C.G4 : C.W;
      set(ix - k, iy, c);
      set(ix + k, iy, c);
      set(ix, iy - k, c);
      set(ix, iy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);
    tmp.fill(0);

    // Gentle floating sway rock across diagonal center
    const sway = Math.sin(ph) * 0.06;
    const bob = Math.round(Math.sin(ph * 2) * 1.1);
    const cx = 34;
    const cy = 34 + bob;
    const ang = -0.785398 + sway; // ~45° pointing top-right
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    const nx = uy; // points toward upper-left bevel
    const ny = -ux;

    // Traveling golden gleam sweeping from bow to teeth
    const sheenS = f < 30 ? -24 + (f / 30) * 56 : -99;

    // 1. Thick solid golden key shaft (s = -8 to +27)
    for (let s = -8; s <= 27.5; s += 0.45) {
      const isCollar = (s > -6.5 && s < -3.0) || (s > 8.5 && s < 11.2);
      const hw = isCollar ? 4.2 : s > 25.5 ? 2.0 : 2.6;
      for (let w = -hw; w <= hw; w += 0.45) {
        const u = w / hw;
        let l = 0.48 * u + 0.34;
        if (isCollar) l += 0.14;
        if (Math.abs(s - sheenS) < 2.4) l += 0.45;
        put(cx + ux * s + nx * w, cy + uy * s + ny * w, goldTone(l));
      }
    }

    // 2. Intricate stepped golden key bit teeth projecting down-right (-n) near tip
    for (let s = 14.0; s <= 26.5; s += 0.35) {
      let depth = 0;
      if (s < 18.0) depth = 12.0;
      else if (s < 21.0) depth = 6.2;
      else if (s < 23.0) depth = 9.4;
      else depth = 12.8;

      for (let d = 1.5; d <= depth; d += 0.35) {
        const w = -d;
        let l = 0.58 - (d / 12.8) * 0.56 + (s > 21.5 ? 0.18 : 0.0);
        if (d > depth - 1.5) l -= 0.18;
        if (Math.abs(s - sheenS) < 2.4) l += 0.45;
        put(cx + ux * s + nx * w, cy + uy * s + ny * w, goldTone(l));
      }
    }

    // 3. Clean hollow circular filigree bow handle (open classic trefoil/cross cutouts!)
    const bs = -17.5;
    const bR = 13.0;
    const inR = 7.4;
    for (let ds = -15.5; ds <= 15.5; ds += 0.32) {
      for (let w = -15.5; w <= 15.5; w += 0.32) {
        const d = Math.hypot(ds, w);
        // Clean round outer ring with clearly visible empty transparent center
        const inRim = d <= bR && d >= inR;
        // Three symmetrical outer crown finials on the bow
        const fin1 = Math.hypot(ds + bR, w) <= 2.9;
        const fin2 = Math.hypot(ds, w - bR) <= 2.5;
        const fin3 = Math.hypot(ds, w + bR) <= 2.5;
        // Subtle crisp center cross bar dividing hollow circle into 4 clean windows
        const inCross = (Math.abs(ds) < 1.35 && d < inR + 1.0) || (Math.abs(w) < 1.35 && d < inR + 1.0);
        // Small central boss medallion
        const centerHub = d <= 3.1;

        if (!inRim && !fin1 && !fin2 && !fin3 && !inCross && !centerHub) continue;

        let l = 0.38 + (w / bR) * 0.48 - (ds / bR) * 0.2;
        if (fin1 || fin2 || fin3) l += 0.12;
        if (Math.abs(bs + ds - sheenS) < 2.8) l += 0.48;
        if (d > inR - 0.3 && d < inR + 1.4 && w < 0) l -= 0.18;

        put(cx + ux * (bs + ds) + nx * w, cy + uy * (bs + ds) + ny * w, goldTone(l));
      }
    }
    flush(C.K);

    // 4. Crisp golden star sparkles blinking around bow handle & key teeth
    const s1 = (f + 4) % 24;
    if (s1 < 8) {
      star(cx + ux * -24 + nx * 8, cy + uy * -24 + ny * 8, [0, 1, 2, 3, 2, 1, 1, 0][s1]);
    }
    const s2 = (f + 16) % 48;
    if (s2 < 8) {
      star(cx + ux * 22 + nx * -10, cy + uy * 22 + ny * -10, [0, 1, 2, 3, 2, 1, 0, 0][s2]);
    }
    const s3 = (f + 36) % 48;
    if (s3 < 7) {
      star(cx + ux * 10 + nx * 5, cy + uy * 10 + ny * 5, [0, 1, 2, 2, 1, 0, 0][s3]);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_gold_key_16bit;
}
]);
