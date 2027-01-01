window.pixelBatch("8931-16bit",[
function(){
const bld_stone_tower_16bit = (() => {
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
    // Stone tower cylinder
    S0: col("#3d3a4f"),
    S1: col("#636078"),
    S2: col("#8a89a3"),
    S3: col("#b4b5cc"),
    S4: col("#dce0f0"),
    // Blue shingled spire roof
    R0: col("#17274d"),
    R1: col("#244078"),
    R2: col("#3763b0"),
    R3: col("#578cd4"),
    R4: col("#8ec0f5"),
    // Red pennant flag
    F0: col("#7a1524"),
    F1: col("#b82230"),
    F2: col("#eb4236"),
    F3: col("#ff755c"),
    // Gold finial
    G0: col("#9e621c"),
    G1: col("#e3a62e"),
    G2: col("#ffe46b"),
    // Wood door & beams
    W0: col("#3b2016"),
    W1: col("#663722"),
    W2: col("#945534"),
    W3: col("#bd7b4b"),
    // Moss tufts
    M0: col("#24592c"),
    M1: col("#3e8738"),
    M2: col("#73c44b")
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
    const cx = 34;

    // 1. Cylindrical stone tower shaft with slight taper (y=32..59)
    for (let y = 32; y <= 59; y++) {
      const k = (y - 32) / 27;
      const hw = Math.round(12 + k * 4.5);
      const row = Math.floor((y - 32) / 4);
      const seamH = ((y - 32) % 4) === 3;
      const shift = (row % 2) * 3;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / hw; // -1..1 cylindrical shading
        const seamV = ((x - (cx - hw) + shift) % 6) === 5;
        let c;
        if (seamH || seamV) {
          c = u > 0.35 ? C.S0 : C.S1;
        } else if (u < -0.58) {
          c = C.S4;
        } else if (u < -0.1) {
          c = C.S3;
        } else if (u < 0.42) {
          c = C.S2;
        } else {
          c = C.S1;
        }
        if (u > 0.72) c = C.S0;
        // Flared stone plinth base
        if (y >= 56 && y <= 59) {
          c = seamV ? C.S0 : (u < -0.25 ? C.S2 : u < 0.35 ? C.S1 : C.S0);
          if (y === 56) c = u < 0 ? C.S4 : C.S2;
        }
        put(x, y, c);
      }
    }

    // Wooden arched heavy base door with iron straps
    rect(cx - 4, 51, 8, 9, C.W0);
    dot(cx - 0.5, 51, 3.8, C.W0);
    rect(cx - 3, 52, 6, 8, C.W2);
    dot(cx - 0.5, 52, 2.8, C.W2);
    put(cx - 3, 52, C.W3); put(cx - 3, 54, C.W3); put(cx - 3, 56, C.W3);
    rect(cx - 3, 53, 6, 1, C.S0);
    rect(cx - 3, 57, 6, 1, C.S0);
    put(cx + 1, 55, C.G2);

    // Narrow medieval lookout slits on tower shaft
    rect(cx - 1, 39, 3, 6, C.K);
    rect(cx, 40, 1, 4, C.S0);
    put(cx - 2, 44, C.S3); put(cx + 2, 44, C.S1);
    rect(cx - 10, 44, 2, 4, C.K);
    put(cx - 11, 47, C.S4);
    rect(cx + 9, 43, 2, 4, C.K);
    put(cx + 10, 46, C.S0);

    // 2. Flared stone corbels & battlement collar (y=26..32)
    for (let y = 26; y <= 32; y++) {
      const hw = 15;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / hw;
        // Cut crenellation notches along y=26..27
        if (y <= 27 && ((x - (cx - hw)) % 7 === 3 || (x - (cx - hw)) % 7 === 4)) continue;
        // Corbel teeth along bottom edge y=32
        if (y === 32 && ((x - cx) % 4 === 0)) continue;
        let c = u < -0.5 ? C.S4 : u < -0.05 ? C.S3 : u < 0.45 ? C.S2 : C.S1;
        if (y === 26) c = u < 0.3 ? C.S4 : C.S3;
        if (y === 31) c = C.S0;
        if (u > 0.78) c = C.S0;
        put(x, y, c);
      }
    }

    // 3. Conical royal-blue shingled spire roof (y=12..26)
    for (let y = 12; y <= 26; y++) {
      const k = (y - 12) / 14;
      const hw = Math.round(1.5 + k * 14.5);
      const seamH = (y - 12) % 3 === 2;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / Math.max(1, hw);
        const seamV = ((x + Math.floor(y / 3) * 2) % 4) === 0;
        let c;
        if (u < -0.52) c = C.R4;
        else if (u < -0.08) c = C.R3;
        else if (u < 0.42) c = C.R2;
        else c = C.R1;
        if (u > 0.74) c = C.R0;
        if (seamH || seamV) c = u > 0 ? C.R0 : C.R1;
        if (y === 26) c = C.R0;
        put(x, y, c);
      }
    }

    // Brass finial ball & flagstaff pole (y=6..12)
    rect(cx, 6, 1, 6, C.W0);
    dot(cx, 12, 1.8, C.G1);
    put(cx - 1, 11, C.G2);
    put(cx, 5, C.G2);

    // 4. Lively fluttering crimson swallowtail pennant flag!
    for (let i = 1; i <= 16; i++) {
      const wave = Math.sin(t * 2 - i * 0.42) * (0.4 + i * 0.11);
      const fy = Math.round(8.2 + wave);
      const halfH = i < 11 ? 3 - Math.floor(i / 6) : 2;
      // Swallowtail notch at tip
      const notch = i >= 13;
      for (let dy = -halfH; dy <= halfH; dy++) {
        if (notch && Math.abs(dy) < i - 12) continue;
        let c = C.F2;
        if (dy === -halfH) c = C.F3;
        else if (dy === halfH) c = C.F0;
        else if (Math.sin(t * 2 - i * 0.42 + 0.8) < -0.25) c = C.F1;
        put(cx + i, fy + dy, c);
      }
    }

    // Base mossy tufts & stones
    for (const [bx, by] of [[17, 58], [20, 59], [48, 59], [51, 58]]) {
      dot(bx, by, 2.3, C.M0);
      dot(bx - 0.5, by - 0.5, 1.6, C.M1);
      put(bx - 1, by - 1, C.M2);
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
return bld_stone_tower_16bit;
},
function(){
const bld_clock_house_16bit = (() => {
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
    // Plum-burgundy shingle roof
    R0: col("#361a2c"),
    R1: col("#5c2942"),
    R2: col("#8a3e5a"),
    R3: col("#b55c74"),
    R4: col("#d98698"),
    // Half-timber oak beams
    W0: col("#3d2217"),
    W1: col("#663824"),
    W2: col("#915232"),
    W3: col("#ba7448"),
    // Cream plaster infill
    P0: col("#b59c84"),
    P1: col("#d9c6b0"),
    P2: col("#f0e2ce"),
    P3: col("#fff8ed"),
    // Brass clock & pendulum
    G0: col("#7a4618"),
    G1: col("#bd7b22"),
    G2: col("#eba834"),
    G3: col("#ffdf61"),
    G4: col("#fff7b8"),
    // Dial & hands
    D0: col("#212842"),
    D1: col("#424b6e"),
    I0: col("#d4cbb8"),
    I1: col("#fffcf2"),
    // Glass alcove & stone
    S0: col("#4f4b5e"),
    S1: col("#7b768c"),
    S2: col("#aba6bd"),
    A0: col("#1c243b"),
    A1: col("#384970"),
    L1: col("#ffc84a"),
    L2: col("#fff3ad"),
    M0: col("#24592c"),
    M1: col("#428f3d"),
    M2: col("#75c951")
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

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
    const cx = 34;

    // 1. Stone foundation plinth
    rect(15, 55, 38, 4, C.S1);
    rect(15, 55, 38, 1, C.S2);
    rect(15, 58, 38, 1, C.S0);
    for (let x = 18; x < 51; x += 6) put(x, 56, C.S0);

    // 2. Main storybook timber-framed body (x=17..51, y=28..55)
    rect(17, 29, 34, 26, C.P1);
    rect(18, 29, 32, 25, C.P2);
    rect(19, 33, 30, 20, C.P3);
    // Upper gable triangle under roof
    poly([[17, 29], [cx, 12], [51, 29]], C.P2);
    poly([[20, 28], [cx, 14], [48, 28]], C.P3);

    // Heavy oak half-timber framing beams
    rect(16, 29, 3, 26, C.W1); rect(16, 29, 1, 26, C.W0); rect(18, 29, 1, 26, C.W2);
    rect(49, 29, 3, 26, C.W1); rect(51, 29, 1, 26, C.W0);
    rect(16, 39, 36, 2, C.W2); rect(16, 41, 36, 1, C.W0);
    // Diagonal timber braces on upper corners
    seg(18, 29, 25, 38, C.W1); seg(19, 29, 26, 38, C.W2);
    seg(49, 29, 42, 38, C.W1); seg(50, 29, 43, 38, C.W2);
    // Lower side framing posts
    rect(26, 41, 2, 14, C.W1);
    rect(40, 41, 2, 14, C.W1);

    // 3. Cute steep shingled plum-burgundy roof overhanging gable
    // Outer roof slopes
    poly([[cx, 7], [cx + 2, 7], [56, 30], [51, 31], [cx, 13]], C.R1);
    poly([[cx, 7], [cx - 2, 7], [12, 30], [17, 31], [cx, 13]], C.R2);
    // Shingle notch accents along visible roof eaves
    for (let i = 0; i <= 20; i++) {
      const lx = Math.round(cx - 2 - i * 1.0);
      const ly = Math.round(7 + i * 1.15);
      put(lx, ly, C.R4); put(lx + 1, ly + 1, C.R3);
      put(lx + 2, ly + 2, C.R1);
      const rx = Math.round(cx + 2 + i * 1.0);
      const ry = Math.round(7 + i * 1.15);
      put(rx, ry, C.R2); put(rx - 1, ry + 1, C.R0);
    }
    // Decorative brass spire ornament on gable apex
    dot(cx, 7, 2.2, C.G2);
    put(cx - 1, 6, C.G4);
    rect(cx, 4, 1, 2, C.G3);

    // 4. Glass-fronted pendulum recess in lower center! (x=28..40, y=42..55)
    rect(28, 42, 12, 13, C.W0);
    rect(29, 43, 10, 11, C.A0);
    rect(30, 43, 8, 10, C.A1);
    // Tiny swaying golden pendulum inside
    const swingAng = Math.sin(t * 2) * 0.48;
    const pivotX = cx, pivotY = 43;
    const bobX = pivotX + Math.sin(swingAng) * 7.2;
    const bobY = pivotY + Math.cos(swingAng) * 7.2;
    seg(pivotX, pivotY, bobX, bobY, C.G1);
    dot(bobX, bobY, 2.2, C.G2);
    put(bobX - 1, bobY - 1, C.G4);
    // Soft diagonal glass sheen across recess
    seg(30, 51, 34, 44, C.P3);
    // Base sill
    rect(27, 54, 14, 2, C.W2); rect(27, 55, 14, 1, C.W0);

    // 5. Left cute wooden shop door & right warm glowing pane
    rect(19, 44, 6, 11, C.W0);
    rect(20, 45, 4, 10, C.W2);
    put(23, 50, C.G3);
    rect(21, 46, 2, 2, C.L1);
    // Right warm lit pane + little lantern
    rect(43, 44, 5, 6, C.W1);
    rect(44, 45, 3, 4, Math.sin(t) > 0 ? C.L2 : C.L1);
    put(44, 45, C.L2);
    rect(42, 50, 7, 2, C.W2);
    // Hanging brass carriage lamp beside door
    rect(24, 42, 2, 1, C.D0);
    dot(25, 43.5, 1.1, C.L2);

    // 6. Big ornate round golden clock on upper facade! (cx=34, cy=28)
    const clockY = 28;
    dot(cx, clockY, 9.6, C.G0);
    dot(cx, clockY, 8.8, C.G2);
    dot(cx - 0.6, clockY - 0.6, 8.0, C.G3);
    // Ivory clock dial
    dot(cx, clockY, 6.8, C.I0);
    dot(cx - 0.3, clockY - 0.3, 6.2, C.I1);
    // Ornate corner brass dots around bezel
    put(cx, clockY - 8, C.G4); put(cx, clockY + 8, C.G1);
    put(cx - 8, clockY, C.G4); put(cx + 8, clockY, C.G1);
    // Hour tick marks
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 3 === 0 ? 5.0 : 5.3;
      put(cx + Math.cos(a) * rad, clockY + Math.sin(a) * rad, i % 3 === 0 ? C.D0 : C.D1);
    }
    // Ticking hands! Minute hand ticks smoothly in 12 steps per loop
    const stepF = Math.floor(f / 4);
    const minAng = (stepF / 12) * Math.PI * 2 - Math.PI / 2;
    const hrAng = (stepF / 12) * (Math.PI / 6) - Math.PI / 2 + 0.6;
    seg(cx, clockY, cx + Math.cos(hrAng) * 3.4, clockY + Math.sin(hrAng) * 3.4, C.D0);
    seg(cx, clockY, cx + Math.cos(minAng) * 4.9, clockY + Math.sin(minAng) * 4.9, C.R1);
    dot(cx, clockY, 1.0, C.G1);
    put(cx, clockY, C.G4);

    // Side leafy planter bushes framing base
    for (const [bx, by] of [[14, 57], [54, 57]]) {
      dot(bx, by, 2.7, C.M0);
      dot(bx - 0.5, by - 0.5, 1.9, C.M1);
      put(bx - 1, by - 1, C.M2);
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
return bld_clock_house_16bit;
},
function(){
const bld_log_cabin_16bit = (() => {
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
    // Forest green roof
    R0: col("#123023"),
    R1: col("#1e5237"),
    R2: col("#2f7848"),
    R3: col("#4ca35e"),
    R4: col("#80cf7c"),
    // Warm cedar log wall
    L0: col("#3d2013"),
    L1: col("#63351d"),
    L2: col("#8f4f28"),
    L3: col("#ba713c"),
    L4: col("#e09c5e"),
    // End-grain log cut face
    E0: col("#9e6e46"),
    E1: col("#cf9e6e"),
    E2: col("#f0ca96"),
    // Stone chimney & plinth
    S0: col("#4a4859"),
    S1: col("#706e82"),
    S2: col("#9b9ab0"),
    S3: col("#c9cadb"),
    // Lit amber glass
    G0: col("#8a3e16"),
    G1: col("#d98124"),
    G2: col("#ffca4a"),
    G3: col("#fff2a6"),
    // Forest foliage
    F0: col("#1c4524"),
    F1: col("#2f6e33"),
    F2: col("#57a646"),
    F3: col("#8dd162"),
    // Smoke puffs
    Q0: col("#9f9bb3"),
    Q1: col("#cfd1e3"),
    Q2: col("#f7f9ff")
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

  function drawLogRow(x0, x1, y, notchLeft, notchRight) {
    // 4px thick rounded horizontal cedar log
    rect(x0, y, x1 - x0 + 1, 1, C.L3);
    rect(x0, y + 1, x1 - x0 + 1, 1, C.L2);
    rect(x0, y + 2, x1 - x0 + 1, 1, C.L1);
    rect(x0, y + 3, x1 - x0 + 1, 1, C.L0);
    // Sunlit top sheen dots
    for (let x = x0 + 2; x < x1 - 2; x += 4) put(x, y, C.L4);
    // Interlocking notched log-end circles sticking out
    if (notchLeft) {
      rect(x0 - 3, y, 4, 4, C.L1);
      rect(x0 - 3, y + 1, 3, 2, C.E1);
      put(x0 - 2, y + 1, C.E2);
      put(x0 - 2, y + 2, C.E0);
    }
    if (notchRight) {
      rect(x1, y, 4, 4, C.L1);
      rect(x1 + 1, y + 1, 3, 2, C.E1);
      put(x1 + 2, y + 1, C.E2);
      put(x1 + 2, y + 2, C.E0);
    }
  }

  function render(f) {
    buf.fill(0);
    const t = (f / P) * Math.PI * 2;
    const warm = Math.sin(t * 2) > -0.2;

    // Gentle soft white smoke curling up from stone chimney
    for (let k = 0; k < 4; k++) {
      const u = (f / P + k * 0.25) % 1;
      const sx = 47 + u * 4.8 + Math.sin(u * Math.PI * 2 + k) * 1.5;
      const sy = 14 - u * 8.5;
      const r = 1.6 + Math.sin(u * Math.PI) * 2.1;
      if (sy >= 5) {
        dot(sx, sy + 0.5, r, C.Q0);
        dot(sx - 0.3, sy, r * 0.85, C.Q1);
        dot(sx - 0.5, sy - 0.5, r * 0.52, C.Q2);
      }
    }

    // Tall stacked stone chimney on right roof edge
    rect(43, 14, 8, 22, C.S1);
    rect(43, 14, 3, 22, C.S2);
    rect(49, 14, 2, 22, C.S0);
    for (let y = 17; y < 34; y += 4) {
      rect(43, y, 8, 1, C.S0);
      put(45 + (y % 3), y - 2, C.S3);
    }
    rect(42, 13, 10, 2, C.S3);
    rect(42, 15, 10, 1, C.S0);

    // Log cabin main body (x=15..48, y=32..52)
    for (let row = 0; row < 5; row++) {
      drawLogRow(15, 48, 32 + row * 4, true, true);
    }
    // Gable triangle log courses behind roof peak
    for (let y = 19; y <= 31; y++) {
      const half = Math.round((y - 18) * 16 / 13);
      const isSeam = ((y - 19) % 4) === 3;
      const isLit = ((y - 19) % 4) === 0;
      rect(32 - half, y, half * 2 + 1, 1, isSeam ? C.L0 : isLit ? C.L3 : C.L2);
    }

    // Warm square cabin pane with cross bars
    rect(34, 36, 9, 9, C.L0);
    rect(35, 37, 7, 7, warm ? C.G2 : C.G1);
    rect(35, 37, 4, 4, warm ? C.G3 : C.G2);
    rect(38, 37, 1, 7, C.L1);
    rect(35, 40, 7, 1, C.L1);
    rect(33, 45, 11, 2, C.L3);
    rect(33, 46, 11, 1, C.L0);

    // Plank wooden front door opening onto porch
    rect(21, 36, 9, 15, C.L0);
    rect(22, 37, 7, 14, C.L2);
    rect(24, 37, 1, 14, C.L1);
    rect(26, 37, 1, 14, C.L1);
    rect(22, 37, 1, 14, C.L3);
    put(27, 44, C.G2);

    // Raised wooden porch deck, railings & steps across front
    rect(12, 51, 41, 3, C.L2);
    rect(12, 51, 41, 1, C.L4);
    rect(12, 53, 41, 1, C.L0);
    // Stone foundation under deck
    rect(13, 54, 39, 4, C.S1);
    rect(13, 54, 39, 1, C.S2);
    rect(13, 57, 39, 1, C.S0);
    for (let x = 16; x < 50; x += 6) put(x, 55, C.S0);
    // Porch steps in front of door
    rect(20, 54, 11, 2, C.L3);
    rect(20, 55, 11, 1, C.L0);
    rect(19, 56, 13, 2, C.L2);
    rect(19, 57, 13, 1, C.L0);
    // Porch corner posts & handrail balusters
    rect(14, 42, 3, 9, C.L1); rect(14, 42, 1, 9, C.L3);
    rect(48, 42, 3, 9, C.L1); rect(48, 42, 1, 9, C.L3);
    rect(14, 46, 7, 2, C.L3); rect(14, 48, 7, 1, C.L0);
    rect(31, 46, 18, 2, C.L3); rect(31, 48, 18, 1, C.L0);
    for (const bx of [17, 34, 38, 42, 46]) rect(bx, 48, 1, 3, C.L1);

    // Steep forest-green shingled A-frame roof overhanging cabin
    poly([[32, 14], [54, 34], [51, 36], [32, 19], [13, 36], [10, 34]], C.R2);
    poly([[32, 14], [32, 19], [13, 36], [10, 34]], C.R3);
    // Rich roof edge bevels & green highlight shingles
    for (let i = 0; i <= 21; i++) {
      const lx = Math.round(32 - i);
      const ly = Math.round(14 + i * 0.96);
      put(lx, ly, C.R4); put(lx + 1, ly + 1, C.R3);
      put(lx + 2, ly + 2, C.R1); put(lx + 1, ly + 3, C.R0);
      const rx = Math.round(32 + i);
      const ry = Math.round(14 + i * 0.96);
      put(rx, ry, C.R3); put(rx - 1, ry + 1, C.R2);
      put(rx - 2, ry + 2, C.R1); put(rx - 1, ry + 3, C.R0);
    }
    // Round ridge log cap end poking out the apex
    dot(32, 16, 2.2, C.E1);
    put(31, 15, C.E2);

    // Cute evergreen fern & pine bush tufts hugging corners
    for (const [bx, by] of [[10, 56], [12, 57], [53, 56], [56, 55]]) {
      dot(bx, by, 2.6, C.F0);
      dot(bx - 0.5, by - 0.6, 1.9, C.F1);
      put(bx - 1, by - 1, C.F2);
      if (bx === 56) put(bx, by - 3, C.F3);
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
return bld_log_cabin_16bit;
},
function(){
const bld_flower_shop_16bit = (() => {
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
    // Soft sage green roof & trim
    G0: col("#204d3e"),
    G1: col("#34755b"),
    G2: col("#55a67f"),
    G3: col("#8ad6aa"),
    G4: col("#c4f5d4"),
    // Cream wall
    W0: col("#c4b29f"),
    W1: col("#e3d5c3"),
    W2: col("#f5ebe0"),
    W3: col("#fffaf2"),
    // Striped mint awning
    C0: col("#cbe0d4"),
    C1: col("#f7fff9"),
    // Wood & terracotta pots
    T0: col("#6e311d"),
    T1: col("#a84d2a"),
    T2: col("#d47142"),
    T3: col("#eb9b6a"),
    D0: col("#422316"),
    D1: col("#734229"),
    D2: col("#a1613b"),
    // Glass door & pane
    B0: col("#2a4a69"),
    B1: col("#5592bd"),
    B2: col("#9cd8f5"),
    B3: col("#e8faff"),
    // Leaves & bright blossoms
    L0: col("#1f592e"),
    L1: col("#3a9142"),
    L2: col("#73cf57"),
    FR: col("#f0465e"),
    FP: col("#ff8ab3"),
    FY: col("#ffde47"),
    FW: col("#fff8f0"),
    // Stone curb
    S0: col("#575366"),
    S1: col("#878399"),
    S2: col("#bab6c9")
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

  function flowerPot(x, y, sway, petalCol) {
    // Terracotta pot
    rect(x - 2, y, 5, 4, C.T1);
    rect(x - 2, y, 2, 4, C.T2);
    rect(x + 2, y, 1, 4, C.T0);
    rect(x - 3, y - 1, 7, 2, C.T2);
    put(x - 3, y - 1, C.T3);
    rect(x - 3, y + 1, 7, 1, C.T0);
    // Swaying green foliage & bright flower cluster
    const fx = x + sway;
    dot(x, y - 2, 2.0, C.L0);
    dot(fx, y - 3, 2.1, C.L1);
    put(fx - 1, y - 4, C.L2);
    // Bright pixel blossom crown
    put(fx, y - 5, petalCol);
    put(fx - 1, y - 4, petalCol);
    put(fx + 1, y - 4, petalCol);
    put(fx, y - 3, petalCol);
    put(fx, y - 4, petalCol === C.FY ? C.FR : C.FY);
  }

  function render(f) {
    buf.fill(0);
    const t = (f / P) * Math.PI * 2;
    const sw1 = Math.round(Math.sin(t) * 0.75);
    const sw2 = Math.round(Math.sin(t + 1.8) * 0.75);

    // 1. Stone curb base
    rect(11, 55, 46, 4, C.S1);
    rect(11, 55, 46, 1, C.S2);
    rect(11, 58, 46, 1, C.S0);

    // 2. Bright cream plaster flower shop walls (x=14..54, y=24..55)
    rect(14, 25, 40, 30, C.W1);
    rect(15, 25, 38, 29, C.W2);
    rect(16, 29, 36, 24, C.W3);
    // Mint green trim pilasters
    rect(14, 25, 3, 30, C.G1); rect(15, 25, 1, 30, C.G2);
    rect(51, 25, 3, 30, C.G1); rect(51, 25, 1, 30, C.G2);

    // 3. Soft sage green roof (y=13..26) with gentle peak & scalloped tile rows
    poly([[10, 26], [58, 26], [51, 14], [17, 14]], C.G1);
    poly([[12, 25], [56, 25], [50, 15], [18, 15]], C.G2);
    for (let y = 15; y < 26; y++) {
      const seam = ((y - 15) % 3) === 2;
      const row = Math.floor((y - 15) / 3);
      for (let x = 11; x <= 57; x++) {
        const minX = 17 - (y - 14) * 0.55;
        const maxX = 51 + (y - 14) * 0.55;
        if (x < minX || x > maxX) continue;
        if (seam) put(x, y, C.G0);
        else if ((x + row * 2) % 4 === 0) put(x, y, C.G0);
        else if (y < 19) put(x, y, C.G3);
      }
    }
    rect(17, 13, 34, 2, C.G3);
    rect(17, 13, 34, 1, C.G4);
    rect(10, 25, 48, 2, C.G0);

    // Decorative green floral wreath emblem centered above awning
    dot(34, 21, 3.6, C.L0);
    dot(34, 21, 2.8, C.L1);
    dot(34, 21, 1.3, C.G2);
    put(32, 19, C.FR); put(36, 19, C.FY); put(34, 24, C.FP);

    // 4. Glass arched storefront door (center-right) & sunny display pane (left)
    rect(21, 36, 16, 14, C.G1);
    rect(22, 37, 14, 12, C.B1);
    rect(22, 37, 14, 4, C.B2);
    seg(23, 47, 29, 38, C.B3);
    seg(32, 46, 35, 41, C.B3);
    // Door
    rect(39, 36, 9, 19, C.G0);
    rect(40, 37, 7, 18, C.G2);
    rect(41, 38, 5, 9, C.B1);
    seg(41, 45, 45, 39, C.B3);
    put(46, 49, C.FY);

    // 5. Mint & white striped scalloped awning
    for (let x = 13; x <= 55; x++) {
      const stripe = Math.floor((x - 13) / 4) % 2 === 0;
      const topC = stripe ? C.G3 : C.C1;
      const midC = stripe ? C.G2 : C.C1;
      const botC = stripe ? C.G1 : C.C0;
      for (let y = 26; y <= 34; y++) {
        if (y < 30) put(x, y, topC);
        else if (y < 32) put(x, y, midC);
        else if (y === 32) put(x, y, botC);
        else {
          const drop = ((x - 13) % 4 === 1 || (x - 13) % 4 === 2) ? 1 : 0;
          if (y === 33 || (y === 34 && drop)) put(x, y, botC);
        }
      }
    }

    // 6. Tiered wooden flower display stand bursting with colorful pots!
    rect(12, 49, 27, 3, C.D2);
    rect(12, 51, 27, 4, C.D1);
    rect(12, 54, 27, 1, C.D0);
    // Three bright swaying pots on the left display stand
    flowerPot(16, 48, sw1, C.FR);
    flowerPot(25, 48, sw2, C.FY);
    flowerPot(34, 48, sw1, C.FP);
    // Neat right wooden planter box with two bright blooms
    rect(48, 51, 8, 4, C.D1);
    rect(48, 51, 8, 1, C.D2);
    rect(48, 54, 8, 1, C.D0);
    dot(50, 49, 1.9, C.L1); put(50 + sw2, 48, C.FR); put(50 + sw2, 47, C.FR); put(51 + sw2, 48, C.FY);
    dot(54, 49, 1.9, C.L1); put(54 + sw1, 48, C.FP); put(54 + sw1, 47, C.FP); put(53 + sw1, 48, C.FY);
    // Extra corner bush on left curb
    dot(11, 52, 2.8, C.L0); dot(10.5, 51.5, 2.0, C.L1); put(10, 51, C.L2);
    put(11, 50, C.FY);

    // 7. Tiny fluttering butterfly hovering above flowers in smooth figure-8!
    const bx = 26 + Math.sin(t) * 10;
    const by = 38 + Math.sin(t * 2) * 3.5;
    const flap = Math.abs(Math.sin(t * 6)) > 0.4;
    put(bx, by, C.K);
    if (flap) {
      put(bx - 1, by - 1, C.FY); put(bx + 1, by - 1, C.FP);
      put(bx - 2, by - 1, C.FW); put(bx + 2, by - 1, C.FW);
      put(bx - 1, by, C.FY); put(bx + 1, by, C.FP);
    } else {
      put(bx - 1, by - 1, C.FY); put(bx + 1, by - 1, C.FP);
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
return bld_flower_shop_16bit;
},
function(){
const bld_bus_stop_hut_16bit = (() => {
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
    // Sky-blue painted shelter roof & frame
    B0: col("#1c446e"),
    B1: col("#2c6fa8"),
    B2: col("#4aa0de"),
    B3: col("#82c9f7"),
    B4: col("#c9ecff"),
    // Shelter glass back wall
    G0: col("#6c9bc2"),
    G1: col("#9fd0f2"),
    G2: col("#d4f0ff"),
    G3: col("#ffffff"),
    // Warm wooden slatted bench
    W0: col("#4d2916"),
    W1: col("#804924"),
    W2: col("#b56e35"),
    W3: col("#dea054"),
    // Steel post & stone curb
    S0: col("#494c5e"),
    S1: col("#73788f"),
    S2: col("#a4a9bf"),
    S3: col("#d4d8e8"),
    // Sign accent red & bus icon yellow
    R1: col("#d93b3b"),
    R2: col("#ff7066"),
    Y1: col("#ffcf40"),
    // Swaying green leaf sprig
    L0: col("#20592c"),
    L1: col("#3e8f3e"),
    L2: col("#74c950"),
    L3: col("#b5eb7c")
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
    const leafSway = Math.round(Math.sin(t) * 1.1);

    // 1. Neat raised concrete curb base slab (x=7..60, y=51..56)
    rect(7, 51, 53, 5, C.S1);
    rect(7, 51, 53, 1, C.S3);
    rect(7, 52, 53, 1, C.S2);
    rect(7, 55, 53, 1, C.S0);
    for (let x = 14; x < 58; x += 11) rect(x, 52, 1, 3, C.S0);

    // 2. Back pale blue glass shelter panels (opaque cel-shaded glass)
    rect(11, 25, 34, 24, C.G0);
    rect(12, 26, 32, 22, C.G1);
    // Crisp white diagonal sheen streaks
    seg(14, 46, 25, 28, C.G2);
    seg(15, 46, 26, 28, C.G3);
    seg(28, 46, 39, 28, C.G2);
    seg(31, 46, 42, 28, C.G2);
    // Subtle vertical mullion divider bar
    rect(27, 25, 2, 24, C.B0);
    // Horizontal safety stripe band across glass
    rect(12, 37, 32, 2, C.B2);
    rect(12, 37, 32, 1, C.B4);

    // Shelter steel support pillars (front & back edges)
    rect(10, 24, 3, 27, C.B1); rect(10, 24, 1, 27, C.B3); rect(12, 24, 1, 27, C.B0);
    rect(43, 24, 3, 27, C.B1); rect(43, 24, 1, 27, C.B3); rect(45, 24, 1, 27, C.B0);

    // 3. Warm wooden slatted bench inside shelter (x=15..41, y=41..51)
    // Bench metal legs
    rect(17, 46, 2, 5, C.S0);
    rect(37, 46, 2, 5, C.S0);
    // Backrest slats
    rect(15, 39, 26, 3, C.W2); rect(15, 39, 26, 1, C.W3); rect(15, 41, 26, 1, C.W0);
    // Seat slats
    rect(14, 44, 28, 3, C.W2); rect(14, 44, 28, 1, C.W3); rect(14, 46, 28, 1, C.W0);
    rect(16, 43, 24, 1, C.W1);

    // 4. Curved bright sky-blue shelter canopy roof (x=7..49, y=18..26)
    rect(9, 19, 38, 6, C.B2);
    rect(8, 21, 40, 4, C.B1);
    rect(7, 23, 42, 3, C.B0);
    // Bright rounded top dome highlight ribs
    rect(11, 18, 34, 2, C.B3);
    rect(13, 18, 30, 1, C.B4);
    for (let x = 14; x <= 42; x += 7) {
      rect(x, 19, 1, 5, C.B0);
      rect(x + 1, 19, 1, 4, C.B3);
    }

    // 5. Little leafy green sprig sprouting / resting on roof left corner, swaying softly!
    dot(11, 17, 2.3, C.L0);
    dot(11 + leafSway * 0.4, 16, 2.0, C.L1);
    put(10 + leafSway, 15, C.L2);
    put(13 + leafSway, 16, C.L2);
    put(12 + leafSway, 14, C.L3);
    // Drifting tiny autumn/spring leaf mote slowly floating down
    const lu = (f / P) % 1;
    const lx = 18 + Math.sin(lu * Math.PI * 4) * 3.5 + lu * 8;
    const ly = 21 + lu * 28;
    if (lu > 0.08 && lu < 0.92) {
      put(lx, ly, C.L2);
      put(lx + 1, ly, C.L1);
    }

    // 6. Classic round lollipop bus stop sign on right (x=54, y=14..51)
    rect(53, 25, 3, 26, C.S2);
    rect(53, 25, 1, 26, C.S3);
    rect(55, 25, 1, 26, C.S0);
    rect(51, 49, 7, 2, C.S0);
    // Round emblem disc (no text — clean iconic mini bus silhouette!)
    dot(54, 19, 6.2, C.B0);
    dot(54, 19, 5.4, C.B2);
    dot(54, 19, 4.4, C.G3);
    // Top red half-arc accent
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = -3; dy <= -1; dy++) {
        if (dx * dx + dy * dy <= 16) put(54 + dx, 19 + dy, dy === -3 ? C.R2 : C.R1);
      }
    }
    // Cute tiny iconic blue bus front inside disc (no text)
    rect(52, 18, 5, 4, C.B1);
    rect(53, 19, 3, 1, C.B4);
    put(52, 21, C.Y1); put(56, 21, C.Y1);

    // Periodic bright specular glint sweeping diagonally across the sign!
    const gPhase = f % 24;
    if (gPhase < 6) {
      const gx = 51 + gPhase;
      const gy = 16 + gPhase * 0.8;
      put(gx, gy, C.G3);
      put(gx + 1, gy, C.G3);
      put(gx, gy - 1, C.G3);
      put(gx - 1, gy, C.Y1);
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
return bld_bus_stop_hut_16bit;
},
function(){
const bld_camp_tent_blue_16bit = (() => {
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
    // Vibrant outdoor blue fabric
    B0: col("#152c5e"),
    B1: col("#214c94"),
    B2: col("#3272cc"),
    B3: col("#5aa2f0"),
    B4: col("#9fd0ff"),
    // Crisp white accent stripes & floor lip
    W0: col("#aab8d1"),
    W1: col("#dae3f5"),
    W2: col("#ffffff"),
    // Warm flickering interior lantern glow
    I0: col("#381f20"),
    I1: col("#6e351e"),
    I2: col("#b86320"),
    I3: col("#f0a629"),
    I4: col("#ffdb52"),
    I5: col("#fff8b8"),
    // Camp pennant flag (bright warm yellow-orange)
    F0: col("#b85814"),
    F1: col("#f29422"),
    F2: col("#ffda47"),
    // Wooden poles & stakes
    D0: col("#4d2a18"),
    D1: col("#8a4f2b"),
    D2: col("#bd7b42"),
    // Grass tufts
    G0: col("#1f5429"),
    G1: col("#398739"),
    G2: col("#6dc24e"),
    R: col("#b0b8c9")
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
    const t = (f / P) * Math.PI * 2;
    const flick = 0.5 + 0.5 * Math.sin(t * 3 + Math.sin(t * 5) * 0.6);

    // 1. Taut guy-lines & stakes on left & right sides
    seg(26, 22, 9, 53, C.R);
    rect(8, 52, 2, 4, C.D1); put(8, 52, C.D2);
    seg(47, 25, 59, 52, C.R);
    rect(58, 51, 2, 4, C.D1); put(58, 51, C.D2);

    // 2. Angled right side roof slope (3/4 perspective giving rich 3D depth)
    poly([[26, 19], [46, 24], [56, 51], [41, 55]], C.B1);
    // Bright white diagonal rainfly stripe along side
    poly([[33, 21], [39, 22], [49, 53], [44, 54]], C.W1);
    // Crisp fold shade crease down middle of blue side
    seg(26, 19, 41, 55, C.B0);
    seg(27, 19, 42, 55, C.B2);
    // Sunlit upper ridge glow
    seg(26, 19, 46, 24, C.B4);
    seg(26, 20, 46, 25, C.B3);

    // 3. Front A-frame triangular tent face (x=11..42, y=19..56)
    poly([[26, 19], [11, 53], [42, 55]], C.B2);
    // Left sunlit face slope
    poly([[26, 19], [11, 53], [24, 54]], C.B3);
    // Crisp white chevron trim stripes framing tent entrance
    seg(25, 20, 13, 52, C.W2); seg(26, 20, 14, 52, C.W1);
    seg(27, 20, 40, 54, C.W2); seg(26, 20, 39, 54, C.W1);

    // White groundsheet rim along base of tent
    poly([[11, 52], [42, 54], [56, 50], [56, 52], [42, 56], [11, 54]], C.W0);
    seg(12, 52, 42, 54, C.W2);
    seg(42, 54, 55, 50, C.W1);

    // 4. Cozy slightly opened triangular doorway with glowing camping lantern!
    poly([[26, 29], [19, 53], [34, 54]], C.I0);
    poly([[26, 31], [21, 52], [32, 53]], C.I1);
    // Warm flickering radial lantern glow inside tent
    const glowR = 7.2 + flick * 2.1;
    for (let y = 34; y <= 53; y++) {
      for (let x = 20; x <= 33; x++) {
        if (!buf[y * S + x]) continue;
        const d = Math.hypot(x - 26.5, y - 46.5);
        if (d < glowR * 0.35) put(x, y, C.I5);
        else if (d < glowR * 0.65) put(x, y, C.I4);
        else if (d < glowR) put(x, y, C.I3);
        else if (d < glowR * 1.32) put(x, y, C.I2);
      }
    }
    // Cute tiny hanging lantern silhouette inside doorway
    seg(26, 30, 26, 43, C.K);
    rect(25, 44, 3, 4, C.I5);
    put(26, 43, C.D1);
    put(26, 48, C.D1);

    // Rolled-back blue entrance flaps pinned open on either side of door
    poly([[26, 29], [16, 46], [19, 53], [22, 42]], C.B1);
    seg(17, 46, 21, 41, C.B4);
    poly([[26, 29], [37, 46], [34, 54], [30, 42]], C.B1);
    seg(31, 41, 36, 46, C.B3);

    // Little seam zipper line above doorway
    seg(26, 21, 26, 29, C.B0);

    // 5. Peak tent pole & waving golden-orange pennant flag!
    rect(25, 9, 2, 11, C.D1);
    put(25, 9, C.D2);
    dot(26, 8, 1.3, C.F2);
    for (let i = 1; i <= 14; i++) {
      const wave = Math.sin(t * 2 - i * 0.45) * (0.3 + i * 0.12);
      const fy = Math.round(11 + wave);
      const hh = Math.max(0, Math.round(3 - i * 0.22));
      for (let dy = -hh; dy <= hh; dy++) {
        let c = C.F1;
        if (dy === -hh) c = C.F2;
        else if (dy === hh) c = C.F0;
        put(26 + i, fy + dy, c);
      }
    }

    // 6. Grassy meadow tufts at bottom corners
    const tufts = [[10, 54], [14, 55], [40, 56], [46, 55], [56, 52]];
    for (const [gx, gy] of tufts) {
      dot(gx, gy, 2.3, C.G0);
      dot(gx - 0.5, gy - 0.5, 1.7, C.G1);
      put(gx - 1, gy - 1, C.G2);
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
return bld_camp_tent_blue_16bit;
},
function(){
const veh_red_sedan_16bit = (() => {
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
    // Metallic crimson-red body
    R0: col("#5c1421"),
    R1: col("#941d2c"),
    R2: col("#cf2f34"),
    R3: col("#f05344"),
    R4: col("#ff8f73"),
    R5: col("#ffd2c7"),
    // Sky-tinted cabin glass
    G0: col("#263f63"),
    G1: col("#4272a8"),
    G2: col("#7ec1eb"),
    G3: col("#def7ff"),
    // Tires & alloy hubs
    T0: col("#222030"),
    T1: col("#39364a"),
    T2: col("#56536b"),
    A0: col("#70768f"),
    A1: col("#a4abbf"),
    A2: col("#dce0ed"),
    A3: col("#ffffff"),
    // Lights & chrome
    L0: col("#ffd659"),
    L1: col("#fff8c7"),
    L2: col("#ffffff"),
    B0: col("#ff6b57"),
    B1: col("#9e1c2b")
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

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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

  function drawWheel(cx, cy, ang) {
    dot(cx, cy, 6.6, C.T0);
    dot(cx - 0.3, cy - 0.3, 5.6, C.T1);
    // Rotating tire tread notches
    for (let i = 0; i < 6; i++) {
      const a = ang + i * Math.PI / 3;
      put(cx + Math.cos(a) * 5.2, cy + Math.sin(a) * 5.2, C.T2);
    }
    // Silver alloy rim
    dot(cx, cy, 3.6, C.A0);
    dot(cx, cy, 3.0, C.A1);
    dot(cx - 0.4, cy - 0.4, 2.5, C.A2);
    // Rotating alloy spokes
    for (let i = 0; i < 4; i++) {
      const a = ang + i * Math.PI / 2;
      seg(cx, cy, cx + Math.cos(a) * 2.5, cy + Math.sin(a) * 2.5, C.A0);
    }
    put(cx, cy, C.A3);
    put(cx - 1, cy - 1, C.A3);
  }

  function render(f) {
    buf.fill(0);
    const t = (f / P) * Math.PI * 2;
    const bounce = Math.round(Math.sin(t * 4) * 0.65);
    const wheelAng = -t * 3;
    const by = bounce;

    // 1. Soft dark grounded shadow stripe under chassis (omitted outside ink)
    // Upper rounded sedan cabin greenhouse
    poly([[19, 32 + by], [27, 22 + by], [46, 22 + by], [54, 32 + by]], C.R2);
    poly([[26, 21 + by], [47, 21 + by], [47, 24 + by], [26, 24 + by]], C.R3);
    rect(28, 21 + by, 17, 1, C.R4);
    rect(30, 21 + by, 9, 1, C.R5);

    // Rounded side glass panes + diagonal crisp reflections
    poly([[22, 31 + by], [28, 24 + by], [36, 24 + by], [36, 31 + by]], C.G1);
    poly([[38, 24 + by], [45, 24 + by], [51, 31 + by], [38, 31 + by]], C.G1);
    rect(28, 24 + by, 8, 2, C.G2);
    rect(38, 24 + by, 7, 2, C.G2);
    // Crisp specular diagonal reflection lines
    seg(26, 31 + by, 31, 24 + by, C.G3);
    seg(41, 31 + by, 45, 25 + by, C.G3);
    // Dark inner glass top rim
    rect(28, 24 + by, 8, 1, C.G0);
    rect(38, 24 + by, 7, 1, C.G0);
    // Center B-pillar dividing panes
    rect(36, 23 + by, 2, 9, C.R1);

    // 2. Main compact sedan body hull (x=8..59, y=31..46)
    poly([[8, 36 + by], [12, 32 + by], [56, 32 + by], [59, 36 + by], [59, 44 + by], [8, 44 + by]], C.R2);
    // Rounded hood curve highlight & upper beltline
    rect(11, 32 + by, 45, 2, C.R3);
    rect(13, 32 + by, 13, 1, C.R4);
    rect(16, 32 + by, 6, 1, C.R5);
    rect(9, 35 + by, 49, 2, C.R3);
    // Mid gloss band across doors
    rect(10, 38 + by, 47, 1, C.R4);
    // Lower deep red body shadow contour
    rect(9, 41 + by, 49, 4, C.R1);
    rect(10, 44 + by, 47, 2, C.R0);

    // Subtle door seams & chrome door handles + side mirror
    seg(26, 32 + by, 26, 44 + by, C.R0);
    seg(37, 32 + by, 37, 44 + by, C.R0);
    seg(48, 33 + by, 48, 43 + by, C.R0);
    rect(32, 36 + by, 3, 1, C.A2);
    rect(43, 36 + by, 3, 1, C.A2);
    // Cute rounded side mirror
    rect(22, 30 + by, 4, 3, C.R3);
    put(23, 31 + by, C.G2);

    // Chrome front & rear bumpers
    rect(7, 41 + by, 6, 3, C.A1);
    rect(7, 41 + by, 6, 1, C.A3);
    rect(7, 43 + by, 6, 1, C.A0);
    rect(55, 41 + by, 5, 3, C.A1);
    rect(55, 41 + by, 5, 1, C.A3);
    rect(55, 43 + by, 5, 1, C.A0);

    // Bright glowing front headlight (left) + rear tail light (right)
    rect(8, 36 + by, 3, 4, C.L0);
    rect(8, 37 + by, 2, 2, C.L2);
    // Animated headlight gleam pulsing softly
    const glow = Math.sin(t * 2) > 0.0;
    if (glow) {
      put(6, 36 + by, C.L1);
      put(5, 37 + by, C.L2);
      put(6, 38 + by, C.L1);
      put(7, 35 + by, C.L1);
    }
    // Red tail light
    rect(57, 36 + by, 2, 4, C.B1);
    put(58, 37 + by, C.B0);

    // Dark wheel arches cut out cleanly before drawing spinning tires
    dot(19, 44 + by, 7.6, C.K);
    dot(47, 44 + by, 7.6, C.K);

    // 3. Two chunky spinning rubber tires grounded at y=46
    drawWheel(19, 45, wheelAng);
    drawWheel(47, 45, wheelAng);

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
return veh_red_sedan_16bit;
},
function(){
const veh_yellow_taxi_16bit = (() => {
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
    // Sunny yellow taxi paint
    Y0: col("#7a4512"),
    Y1: col("#bd7817"),
    Y2: col("#eba821"),
    Y3: col("#ffd23b"),
    Y4: col("#ffea78"),
    Y5: col("#fff8c4"),
    // Checkered stripe black & cream
    CB: col("#2a2233"),
    CW: col("#fffdf5"),
    // Cabin glass
    G0: col("#243f61"),
    G1: col("#4272a8"),
    G2: col("#7ec1eb"),
    G3: col("#e3f8ff"),
    // Tires & silver hubs
    T0: col("#222030"),
    T1: col("#3b384d"),
    T2: col("#5a5770"),
    A0: col("#737991"),
    A1: col("#a8afbf"),
    A2: col("#dee2ed"),
    A3: col("#ffffff"),
    // Lights & roof beacon
    R0: col("#a31b2c"),
    R1: col("#ff5d4d"),
    W: col("#ffffff")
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

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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

  function drawWheel(cx, cy, ang) {
    dot(cx, cy, 6.6, C.T0);
    dot(cx - 0.3, cy - 0.3, 5.6, C.T1);
    for (let i = 0; i < 6; i++) {
      const a = ang + i * Math.PI / 3;
      put(cx + Math.cos(a) * 5.2, cy + Math.sin(a) * 5.2, C.T2);
    }
    dot(cx, cy, 3.6, C.A0);
    dot(cx, cy, 3.0, C.A1);
    dot(cx - 0.4, cy - 0.4, 2.5, C.A2);
    for (let i = 0; i < 4; i++) {
      const a = ang + i * Math.PI / 2;
      seg(cx, cy, cx + Math.cos(a) * 2.5, cy + Math.sin(a) * 2.5, C.A0);
    }
    put(cx, cy, C.A3);
  }

  function render(f) {
    buf.fill(0);
    const t = (f / P) * Math.PI * 2;
    const bounce = Math.round(Math.sin(t * 4) * 0.65);
    const wheelAng = -t * 4;
    const by = bounce;
    const flash = Math.sin(t * 3) > 0.15;

    // 1. Glowing roof taxi sign beacon!
    rect(32, 22 + by, 8, 2, C.CB);
    rect(31, 18 + by, 10, 4, flash ? C.Y5 : C.Y4);
    rect(32, 18 + by, 8, 3, flash ? C.W : C.Y5);
    put(31, 21 + by, C.Y2); put(40, 21 + by, C.Y2);
    // Tiny sparkling star rays when beacon flashes bright
    if (flash) {
      put(36, 15 + by, C.Y5); put(36, 14 + by, C.W);
      put(29, 17 + by, C.Y4); put(28, 16 + by, C.W);
      put(42, 17 + by, C.Y4); put(43, 16 + by, C.W);
    }

    // 2. Classic rounded taxi cabin
    poly([[18, 33 + by], [26, 23 + by], [46, 23 + by], [54, 33 + by]], C.Y2);
    rect(25, 22 + by, 22, 2, C.Y3);
    rect(27, 22 + by, 12, 1, C.Y4);
    rect(29, 22 + by, 6, 1, C.Y5);

    // Side panes
    poly([[21, 32 + by], [27, 25 + by], [35, 25 + by], [35, 32 + by]], C.G1);
    poly([[37, 25 + by], [45, 25 + by], [51, 32 + by], [37, 32 + by]], C.G1);
    rect(27, 25 + by, 8, 2, C.G2);
    rect(37, 25 + by, 8, 2, C.G2);
    seg(25, 32 + by, 30, 25 + by, C.G3);
    seg(40, 32 + by, 44, 26 + by, C.G3);
    rect(27, 25 + by, 8, 1, C.G0);
    rect(37, 25 + by, 8, 1, C.G0);
    rect(35, 24 + by, 2, 9, C.Y1);

    // 3. Sunny yellow body hull
    poly([[8, 36 + by], [12, 32 + by], [56, 32 + by], [59, 36 + by], [59, 45 + by], [8, 45 + by]], C.Y2);
    rect(11, 32 + by, 45, 2, C.Y3);
    rect(13, 32 + by, 12, 1, C.Y4);
    rect(15, 32 + by, 6, 1, C.Y5);
    rect(9, 35 + by, 49, 2, C.Y3);
    rect(9, 41 + by, 49, 4, C.Y1);
    rect(10, 44 + by, 47, 2, C.Y0);

    // Crisp iconic black-and-white checkered belt stripe across doors!
    for (let x = 11; x <= 55; x += 2) {
      const even = Math.floor((x - 11) / 2) % 2 === 0;
      rect(x, 38 + by, 2, 2, even ? C.CB : C.CW);
      rect(x, 40 + by, 2, 2, even ? C.CW : C.CB);
    }

    // Door seam lines & chrome door handles + mirror
    seg(26, 32 + by, 26, 44 + by, C.Y0);
    seg(36, 32 + by, 36, 44 + by, C.Y0);
    seg(47, 33 + by, 47, 44 + by, C.Y0);
    rect(31, 36 + by, 3, 1, C.A2);
    rect(42, 36 + by, 3, 1, C.A2);
    rect(21, 30 + by, 4, 3, C.Y3);
    put(22, 31 + by, C.G2);

    // Chrome bumpers
    rect(7, 42 + by, 6, 3, C.A1);
    rect(7, 42 + by, 6, 1, C.A3);
    rect(7, 44 + by, 6, 1, C.A0);
    rect(55, 42 + by, 5, 3, C.A1);
    rect(55, 42 + by, 5, 1, C.A3);
    rect(55, 44 + by, 5, 1, C.A0);

    // Glowing front headlight & rear red tail light
    rect(8, 36 + by, 3, 4, C.Y5);
    rect(8, 37 + by, 2, 2, C.W);
    rect(57, 36 + by, 2, 4, C.R0);
    put(58, 37 + by, C.R1);

    // Wheel arches
    dot(19, 45 + by, 7.6, C.K);
    dot(47, 45 + by, 7.6, C.K);

    // 4. Fast spinning wheels grounded
    drawWheel(19, 46, wheelAng);
    drawWheel(47, 46, wheelAng);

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
return veh_yellow_taxi_16bit;
},
function(){
const veh_delivery_van_16bit = (() => {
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
    // Clean white van body
    W0: col("#8a97b3"),
    W1: col("#b8c4db"),
    W2: col("#dce5f5"),
    W3: col("#f5f8ff"),
    W4: col("#ffffff"),
    // Royal blue delivery stripe
    B0: col("#1a3c7d"),
    B1: col("#2960bd"),
    B2: col("#4d91ed"),
    B3: col("#8ec2ff"),
    // Cab glass
    G0: col("#233c5c"),
    G1: col("#4272a8"),
    G2: col("#7ec1eb"),
    G3: col("#e3f8ff"),
    // Cardboard parcel emblem
    P0: col("#7a451c"),
    P1: col("#bd7636"),
    P2: col("#e6a85c"),
    P3: col("#ffdf94"),
    // Tires & alloy hubs
    T0: col("#222030"),
    T1: col("#3a374c"),
    T2: col("#5a5770"),
    A0: col("#70768f"),
    A1: col("#a4abbf"),
    A2: col("#dce0ed"),
    A3: col("#ffffff"),
    // Lights & exhaust puffs
    L1: col("#ffdf59"),
    L2: col("#fff9c7"),
    O1: col("#ff9129"),
    R1: col("#e8413a"),
    M0: col("#9fa2b8"),
    M1: col("#d2d5e6"),
    M2: col("#f7f9ff")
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

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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

  function drawWheel(cx, cy, ang) {
    dot(cx, cy, 6.2, C.T0);
    dot(cx - 0.3, cy - 0.3, 5.2, C.T1);
    for (let i = 0; i < 6; i++) {
      const a = ang + i * Math.PI / 3;
      put(cx + Math.cos(a) * 4.8, cy + Math.sin(a) * 4.8, C.T2);
    }
    dot(cx, cy, 3.3, C.A0);
    dot(cx, cy, 2.7, C.A1);
    dot(cx - 0.3, cy - 0.3, 2.2, C.A2);
    for (let i = 0; i < 4; i++) {
      const a = ang + i * Math.PI / 2;
      seg(cx, cy, cx + Math.cos(a) * 2.2, cy + Math.sin(a) * 2.2, C.A0);
    }
    put(cx, cy, C.A3);
  }

  function render(f) {
    buf.fill(0);
    const t = (f / P) * Math.PI * 2;
    const bounce = Math.round(Math.sin(t * 4) * 0.65);
    const wheelAng = -t * 3;
    const by = bounce;

    // 1. Cute white exhaust smoke puffs popping out from rear tailpipe (right side)
    for (let k = 0; k < 3; k++) {
      const u = (f / P * 2 + k * 0.33) % 1;
      const sx = 54 + u * 8.2;
      const sy = 45 - u * 5.0 + Math.sin(u * Math.PI * 2) * 1.1;
      const r = 1.4 + Math.sin(u * Math.PI) * 2.1;
      if (sx < 63) {
        dot(sx, sy + 0.4, r, C.M0);
        dot(sx - 0.2, sy, r * 0.84, C.M1);
        dot(sx - 0.4, sy - 0.4, r * 0.5, C.M2);
      }
    }

    // Small rear steel tailpipe
    rect(51, 44 + by, 4, 2, C.A0);
    put(54, 44 + by, C.A2);

    // 2. Main boxy rounded cargo van body (shifted slightly left x=7..52 for exhaust room!)
    poly([[7, 34 + by], [11, 28 + by], [16, 20 + by], [50, 20 + by], [52, 22 + by], [52, 46 + by], [7, 46 + by]], C.W2);
    // Sunlit top roof & rounded cab edge
    rect(16, 20 + by, 34, 3, C.W3);
    rect(17, 20 + by, 28, 1, C.W4);
    // Clean white upper side cargo panel
    rect(24, 23 + by, 27, 13, C.W3);
    rect(25, 24 + by, 25, 10, C.W4);
    // Shaded lower sill & rear edge
    rect(8, 41 + by, 43, 5, C.W1);
    rect(8, 44 + by, 43, 2, C.W0);
    rect(50, 22 + by, 2, 23, C.W1);

    // Vivid cobalt-blue delivery stripe sweeping along full body!
    rect(7, 36 + by, 45, 4, C.B1);
    rect(8, 36 + by, 43, 1, C.B3);
    rect(8, 37 + by, 43, 1, C.B2);
    rect(7, 39 + by, 45, 1, C.B0);

    // Cute tiny cardboard parcel emblem centered on cargo box side!
    rect(33, 25 + by, 9, 8, C.P0);
    rect(34, 26 + by, 7, 6, C.P1);
    rect(34, 26 + by, 7, 2, C.P2);
    rect(37, 26 + by, 1, 6, C.P3); // tape strip
    rect(34, 28 + by, 7, 1, C.P2);

    // Cab front windshield & side pane
    poly([[12, 32 + by], [17, 23 + by], [23, 23 + by], [23, 32 + by]], C.G1);
    rect(17, 23 + by, 6, 2, C.G2);
    rect(17, 23 + by, 6, 1, C.G0);
    seg(15, 32 + by, 20, 24 + by, C.G3);
    // Cab door seam & handle
    seg(24, 22 + by, 24, 44 + by, C.W0);
    rect(21, 35 + by, 2, 1, C.A0);
    rect(10, 31 + by, 3, 2, C.B1); // cute blue mirror

    // Subtle cargo rear door seam & silver bumper caps
    seg(50, 23 + by, 50, 44 + by, C.W0);
    rect(6, 42 + by, 5, 3, C.A1);
    rect(6, 42 + by, 5, 1, C.A3);
    rect(50, 42 + by, 3, 3, C.A1);

    // Headlight, orange turn indicator, red rear tail light
    rect(7, 36 + by, 3, 3, C.L1);
    put(7, 37 + by, C.L2);
    put(10, 37 + by, C.O1);
    rect(50, 36 + by, 2, 4, C.R1);

    // Wheel arches
    dot(16, 46 + by, 7.2, C.K);
    dot(41, 46 + by, 7.2, C.K);

    // 3. Spinning rubber tires grounded
    drawWheel(16, 47, wheelAng);
    drawWheel(41, 47, wheelAng);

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
return veh_delivery_van_16bit;
},
function(){
const veh_city_bus_16bit = (() => {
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
    // Cream-white upper coach band
    W0: col("#9ba8c2"),
    W1: col("#c4cfe3"),
    W2: col("#e3eaf5"),
    W3: col("#f7f9ff"),
    W4: col("#ffffff"),
    // Bright sky-blue lower skirt
    B0: col("#194570"),
    B1: col("#246ea8"),
    B2: col("#3d9cde"),
    B3: col("#78c6fa"),
    B4: col("#bee7ff"),
    // Accent golden pinstripe & LED display dots
    Y0: col("#c47c18"),
    Y1: col("#ffd23b"),
    Y2: col("#fff5a8"),
    // Sky-tinted bus panes
    G0: col("#233c5e"),
    G1: col("#3d6da6"),
    G2: col("#77bcf0"),
    G3: col("#dcf5ff"),
    // Tires & alloy hubs
    T0: col("#222030"),
    T1: col("#3a374c"),
    T2: col("#5a5770"),
    A0: col("#70768f"),
    A1: col("#a6adbf"),
    A2: col("#dee2ed"),
    A3: col("#ffffff"),
    R1: col("#e8413a")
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

  function drawWheel(cx, cy, ang) {
    dot(cx, cy, 5.8, C.T0);
    dot(cx - 0.3, cy - 0.3, 4.9, C.T1);
    for (let i = 0; i < 6; i++) {
      const a = ang + i * Math.PI / 3;
      put(cx + Math.cos(a) * 4.5, cy + Math.sin(a) * 4.5, C.T2);
    }
    dot(cx, cy, 3.0, C.A0);
    dot(cx, cy, 2.5, C.A1);
    dot(cx - 0.3, cy - 0.3, 2.0, C.A2);
    for (let i = 0; i < 4; i++) {
      const a = ang + i * Math.PI / 2;
      seg(cx, cy, cx + Math.cos(a) * 2.0, cy + Math.sin(a) * 2.0, C.A0);
    }
    put(cx, cy, C.A3);
  }

  function render(f) {
    buf.fill(0);
    const t = (f / P) * Math.PI * 2;
    const bounce = Math.round(Math.sin(t * 2) * 0.6);
    const wheelAng = -t * 3;
    const by = bounce;
    const glow = Math.sin(t * 2 + 0.5) > 0.0;

    // 1. Roof AC pod unit sitting cleanly on top of coach
    rect(22, 18 + by, 18, 3, C.W2);
    rect(23, 18 + by, 16, 1, C.W4);
    rect(24, 19 + by, 14, 1, C.W0);

    // 2. Main chunky rounded city bus body (x=7..60, y=20..47)
    // Upper cream-white section
    rect(9, 20 + by, 50, 15, C.W3);
    rect(7, 22 + by, 54, 13, C.W2);
    rect(10, 20 + by, 48, 2, C.W4);
    rect(8, 22 + by, 51, 12, C.W3);
    rect(58, 22 + by, 2, 13, C.W1);

    // Lower sky-blue two-tone coach skirt
    rect(7, 36 + by, 54, 10, C.B2);
    rect(8, 36 + by, 52, 2, C.B3);
    rect(9, 36 + by, 24, 1, C.B4);
    rect(7, 42 + by, 54, 4, C.B1);
    rect(8, 45 + by, 52, 2, C.B0);

    // Golden pinstripe dividing cream & sky-blue halves
    rect(7, 35 + by, 54, 1, C.Y1);
    rect(7, 36 + by, 54, 1, C.Y0);

    // Tiny amber destination sign bar above windshield (no text)
    rect(9, 22 + by, 7, 2, C.G0);
    rect(10, 22 + by, 2, 1, C.Y1);
    rect(13, 22 + by, 2, 1, C.Y1);

    // 3. Large rounded passenger side panes & wide driver front glass!
    // Front curved driver windshield wrap
    rect(7, 25 + by, 7, 9, C.G0);
    rect(8, 26 + by, 5, 7, C.G1);
    rect(8, 26 + by, 5, 2, C.G2);
    seg(8, 32 + by, 12, 26 + by, C.G3);

    // Folding passenger door near front (x=15..20)
    rect(15, 25 + by, 6, 19, C.B0);
    rect(16, 26 + by, 4, 17, C.W2);
    rect(16, 26 + by, 4, 8, C.G1);
    seg(17, 33 + by, 19, 27 + by, C.G3);
    seg(18, 26 + by, 18, 43 + by, C.B0);

    // Four big panoramic passenger panes along side
    for (let i = 0; i < 4; i++) {
      const px = 22 + i * 9;
      rect(px, 25 + by, 8, 9, C.G0);
      rect(px + 1, 26 + by, 6, 7, C.G1);
      rect(px + 1, 26 + by, 6, 2, C.G2);
      seg(px + 1, 32 + by, px + 5, 26 + by, C.G3);
    }

    // Side protruding coach mirror
    rect(6, 27 + by, 2, 4, C.B0);
    put(6, 28 + by, C.G2);

    // Bumpers, headlights & rear red tail light
    rect(6, 43 + by, 5, 3, C.A1);
    rect(6, 43 + by, 5, 1, C.A3);
    rect(58, 43 + by, 4, 3, C.A1);
    rect(7, 39 + by, 3, 3, C.Y1);
    put(7, 40 + by, C.W4);
    if (glow) {
      put(5, 39 + by, C.Y2);
      put(4, 40 + by, C.W4);
      put(5, 41 + by, C.Y2);
    }
    rect(59, 39 + by, 2, 4, C.R1);

    // Dark wheel arches cut out cleanly before drawing spinning wheels
    dot(18, 46 + by, 6.8, C.K);
    dot(49, 46 + by, 6.8, C.K);

    // 4. Spinning rubber tires grounded smoothly
    drawWheel(18, 47, wheelAng);
    drawWheel(49, 47, wheelAng);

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
return veh_city_bus_16bit;
}
]);
