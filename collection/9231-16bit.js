window.pixelBatch("9231-16bit",[
function(){
const bld_lighthouse_red_16bit = (() => {
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#221628",
    // Red & white tower stripes
    RD0: "#681220", RD1: "#a61e2a", RD2: "#dc3a38", RD3: "#ff7466",
    WH0: "#94a2bc", WH1: "#c4d0e4", WH2: "#e8f0fa", WH3: "#ffffff",
    // Iron gallery railing & roof
    IR0: "#202438", IR1: "#3c4664", IR2: "#627298",
    // Rocky headland & ocean waves
    RK0: "#343242", RK1: "#58566a", RK2: "#7e7c94", RK3: "#aba9be",
    GR1: "#327a44", GR2: "#58aa58",
    SW0: "#1e589e", SW1: "#3688d8", SW2: "#70c4ff", SW3: "#d4f4ff",
    // Door
    WD0: "#422214", WD1: "#744224",
    // Rotating golden beam & lamp
    LM0: "#d48418", LM1: "#ffbc2c", LM2: "#ffe46a", LM3: "#fff9c8", W: "#ffffff"
  };

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function drawBeam(side, strength) {
    if (strength <= 0.12) return;
    const lx = 34;
    const ly = 19.5;
    const reach = 13 + strength * 13;
    for (let dx = 5; dx <= Math.ceil(reach); dx++) {
      const t = dx / reach;
      const spread = 2.6 + t * 5.6;
      for (let dy = -Math.ceil(spread); dy <= Math.ceil(spread); dy++) {
        const x = lx + side * dx;
        const y = ly + dy - dx * 0.06;
        if (x < 5 || x > 62 || y < 5 || y > 62) continue;
        const edge = 1 - Math.abs(dy) / spread;
        if (edge < 0.08) continue;
        let c;
        if (edge > 0.62 && t < 0.72) c = COL.LM3;
        else if (edge > 0.34 && t < 0.88) c = COL.LM2;
        else if (t < 0.92 || (BAYER[(Math.round(y) & 3) * 4 + (Math.round(x) & 3)] < 10)) c = COL.LM1;
        else continue;
        put(x, y, c);
      }
    }
    flush(null);
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;
    const rot = p * Math.PI * 2;
    const rightStr = Math.max(0, Math.sin(rot)) * 0.85 + 0.15;
    const leftStr = Math.max(0, -Math.sin(rot)) * 0.85 + 0.15;
    const frontFlash = Math.max(0, Math.cos(rot));

    // Rotating golden lighthouse beams radiating left & right behind/beside lantern
    drawBeam(1, rightStr);
    drawBeam(-1, leftStr);

    // Coastal rocky headland base with tiny grassy patches
    ell(34, 55, 22, 6.5, (x, y, u, v) => {
      if (v < -0.55 && Math.abs(u) < 0.78) return COL.GR2;
      if (v < -0.35 && Math.abs(u) < 0.84) return COL.GR1;
      const noise = ((x * 7 + y * 13) % 5);
      if (u < -0.2 && v < 0.1) return noise > 1 ? COL.RK3 : COL.RK2;
      if (u > 0.35 || v > 0.35) return COL.RK0;
      return noise > 2 ? COL.RK2 : COL.RK1;
    });
    flush(COL.K);

    // Lively animated ocean wave band hugging the rocky base
    for (let x = 10; x <= 58; x++) {
      const wave = Math.sin(x * 0.28 - rot * 2) * 1.1;
      for (let dy = 0; dy < 4; dy++) {
        const y = 57.5 + wave + dy;
        let c = dy === 0 ? COL.SW3 : (dy === 1 ? COL.SW2 : (dy === 2 ? COL.SW1 : COL.SW0));
        if (dy === 0 && (x + Math.floor(f * 0.4)) % 7 === 0) c = COL.W;
        put(x, y, c);
      }
    }
    flush(COL.K);

    // Tapered cylindrical red-and-white striped tower
    for (let y = 26; y <= 51; y++) {
      const t = (y - 26) / 25;
      const hw = 6.2 + t * 3.8;
      // 4 crisp alternating horizontal bands (R-W-R-W) curved slightly for 3D cylinder look
      for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
        const u = (x - 34) / hw;
        const curveY = y - (1 - u * u) * 1.4;
        const isRed = (curveY >= 26 && curveY < 32) || (curveY >= 38 && curveY < 44);
        let c;
        if (isRed) {
          c = u < -0.35 ? COL.RD3 : (u < 0.2 ? COL.RD2 : (u < 0.65 ? COL.RD1 : COL.RD0));
        } else {
          c = u < -0.32 ? COL.WH3 : (u < 0.22 ? COL.WH2 : (u < 0.66 ? COL.WH1 : COL.WH0));
        }
        put(x, y, c);
      }
    }
    // Small arched wooden entry door & tiny porthole windows
    rect(32, 46, 4, 5, COL.WD0);
    rect(33, 47, 2, 4, COL.WD1);
    put(34, 49, COL.LM2);
    rect(33, 35, 2, 2, COL.IR0);
    put(33, 35, COL.LM2);
    rect(33, 29, 2, 2, COL.IR0);
    put(33, 29, COL.LM2);
    flush(COL.K);

    // Iron gallery balcony platform & crisp railing posts
    rect(24, 24, 20, 3, (x, y, i, j) => j === 0 ? COL.IR2 : (j === 1 ? COL.IR1 : COL.IR0));
    rect(24, 22, 20, 1, COL.IR2);
    for (let x = 25; x <= 43; x += 3) rect(x, 22, 1, 3, COL.IR1);
    flush(COL.K);

    // Glass lantern room glowing intensely at the top
    rect(28, 16, 12, 7, (x, y, i, j) => {
      if (i === 0 || i === 11) return COL.IR1;
      if (i === 3 || i === 8) return COL.IR0;
      const dist = Math.hypot(i - 5.5, j - 3);
      if (frontFlash > 0.55 && dist < 3.5) return COL.W;
      if (dist < 2.2) return COL.W;
      if (dist < 4.0) return COL.LM3;
      return COL.LM2;
    });
    flush(COL.K);

    // Red dome cupola roof & brass lightning spire
    for (let j = 0; j < 7; j++) {
      const hw = Math.max(0, 7.2 * Math.sin((j / 6) * Math.PI * 0.5));
      for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
        const u = (x - 34) / Math.max(1, hw);
        put(x, 10 + j, u < -0.25 ? COL.RD3 : (u < 0.3 ? COL.RD2 : COL.RD0));
      }
    }
    rect(33, 7, 2, 3, COL.LM2);
    put(34, 6, COL.W);
    flush(COL.K);

    // Front flare star when rotating lamp faces the viewer!
    if (frontFlash > 0.45) {
      const r = Math.round(2 + frontFlash * 3.5);
      for (let i = -r; i <= r; i++) {
        put(34 + i, 19, Math.abs(i) <= 2 ? COL.W : COL.LM3);
        put(34, 19 + i, Math.abs(i) <= 2 ? COL.W : COL.LM3);
      }
      put(33, 18, COL.LM3); put(35, 18, COL.LM3);
      put(33, 20, COL.LM3); put(35, 20, COL.LM3);
      flush(null);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_lighthouse_red_16bit;
},
function(){
const bld_castle_gate_16bit = (() => {
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#221a2a",
    // Medieval stone castle ramps
    ST0: "#38384a", ST1: "#58586e", ST2: "#7c7c94", ST3: "#a4a4bc", ST4: "#cecee0",
    // Dark archway void & iron portcullis
    VD: "#161220",
    IR0: "#282e3e", IR1: "#4a546e", IR2: "#7c88a8", IR3: "#b2bcd6",
    // Royal blue waving flags + gold poles
    BL0: "#162c6e", BL1: "#244eb0", BL2: "#3e7ce8", BL3: "#7ec0ff",
    GD0: "#946218", GD1: "#d8a02e", GD2: "#ffe06e",
    // Torches
    WD0: "#482616",
    FR0: "#d8441c", FR1: "#ff8c28", FR2: "#ffe066", FR3: "#fff9d2",
    // Moss accents
    MS0: "#224c2e", MS1: "#3e7e46", MS2: "#6cb462"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }

  function stoneShade(i, j, w, h, isTower) {
    const row = Math.floor(j / 4);
    const shift = (row % 2) * 3;
    if (j % 4 === 3 || (i + shift) % 6 === 5) return COL.ST0;
    const u = i / w;
    // Cylindrical shading on towers, crisp directional light on wall
    if (isTower) {
      if (u < 0.25) return (j % 4 === 0) ? COL.ST4 : COL.ST3;
      if (u < 0.58) return (j % 4 === 0) ? COL.ST3 : COL.ST2;
      if (u < 0.82) return COL.ST1;
      return COL.ST0;
    }
    if (j % 4 === 0 && u < 0.65) return COL.ST3;
    if (u > 0.78 || j > h - 4) return COL.ST1;
    return COL.ST2;
  }

  function drawPennant(px, py, p, phase) {
    // Flag pole & gold finial ball
    rect(px, py, 2, 13, (x, y, i) => i === 0 ? COL.IR2 : COL.IR0);
    rect(px, py - 1, 2, 2, COL.GD2);
    put(px, py - 1, COL.FR3);
    // Triangular blue pennant fluttering in the wind
    for (let dx = 0; dx < 13; dx++) {
      const wave = Math.round(Math.sin(p * Math.PI * 2 + phase - dx * 0.45) * (dx * 0.16));
      const halfH = Math.max(0.5, 3.6 * (1 - dx / 13.5));
      for (let dy = -Math.floor(halfH); dy <= Math.floor(halfH); dy++) {
        let c = dy < 0 ? COL.BL3 : (dy === 0 ? COL.BL2 : COL.BL1);
        if (dx < 2) c = COL.BL0;
        if (dy === 0 && dx >= 2 && dx <= 6) c = COL.GD2;
        if (Math.abs(dy) === Math.floor(halfH) && halfH > 1.5 && dy > 0) c = COL.BL0;
        put(px + 2 + dx, py + 3 + dy + wave, c);
      }
    }
    flush(COL.K);
  }

  function drawTorch(tx, ty, p, phase) {
    rect(tx, ty + 2, 2, 5, COL.WD0);
    rect(tx - 1, ty + 1, 4, 2, COL.IR1);
    const flicker = Math.sin(p * Math.PI * 4 + phase);
    const tip = Math.round(flicker * 0.8);
    rect(tx - 1, ty - 2, 4, 3, COL.FR0);
    rect(tx, ty - 2, 2, 3, COL.FR1);
    put(tx + (tip > 0 ? 1 : 0), ty - 3, COL.FR2);
    put(tx, ty - 1, COL.FR3);
    flush(COL.K);
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;

    // Ground stone foundation shadow apron
    rect(6, 58, 56, 3, (x, y, i, j) => j === 0 ? COL.ST2 : COL.ST0);
    flush(COL.K);

    // Center fortified stone gatehouse bridge wall
    rect(19, 28, 30, 31, (x, y, i, j) => stoneShade(i, j, 30, 31, false));
    // Center battlements (merlons) across bridge crest
    for (let x = 21; x <= 44; x += 6) {
      rect(x, 22, 4, 6, (px, py, i, j) => j === 0 ? COL.ST4 : (i === 3 ? COL.ST1 : COL.ST2));
    }
    // Parapet cornice trim ledge
    rect(19, 27, 30, 2, (x, y, i, j) => j === 0 ? COL.ST4 : COL.ST0);
    flush(COL.K);

    // Grand dark arched gateway portal
    const ax = 34, ay = 44;
    for (let y = 34; y <= 58; y++) {
      for (let x = 25; x <= 43; x++) {
        const inside = y >= ay || ((x - ax) / 9) ** 2 + ((y - ay) / 10) ** 2 <= 1;
        if (!inside) continue;
        // Stone voussoir arch border ring
        const outerEdge = y < ay && ((x - ax) / 9) ** 2 + ((y - ay) / 10) ** 2 > 0.68;
        if (outerEdge || x === 25 || x === 43) {
          put(x, y, x < ax ? COL.ST3 : COL.ST1);
        } else {
          put(x, y, COL.VD);
        }
      }
    }
    // Criss-crossed iron portcullis grate hanging half-raised inside arch
    for (let y = 36; y <= 49; y++) {
      for (let x = 27; x <= 41; x++) {
        const inVoid = y >= ay || ((x - ax) / 7.5) ** 2 + ((y - ay) / 8.5) ** 2 <= 1;
        if (!inVoid) continue;
        if (x % 3 === 0 || y === 39 || y === 44 || y === 48) {
          put(x, y, x % 3 === 0 && (y === 39 || y === 44) ? COL.IR3 : COL.IR1);
        }
      }
    }
    // Sharp pointed iron bottom teeth of portcullis
    for (let x = 27; x <= 41; x += 3) {
      put(x, 49, COL.IR2);
      put(x, 50, COL.IR1);
    }
    flush(COL.K);

    // Flanking twin heavy watchtowers (left & right)
    for (const tx of [8, 46]) {
      rect(tx, 23, 14, 36, (x, y, i, j) => stoneShade(i, j, 14, 36, true));
      // Watchtower flared corbel ledge
      rect(tx - 1, 21, 16, 3, (x, y, i, j) => j === 0 ? COL.ST4 : (j === 1 ? COL.ST2 : COL.ST0));
      // Tower top merlons
      for (let mx = tx - 1; mx <= tx + 11; mx += 5) {
        rect(mx, 17, 4, 4, (px, py, i, j) => j === 0 ? COL.ST4 : (i === 3 ? COL.ST0 : COL.ST3));
      }
      // Narrow defensive arrow-slit windows
      rect(tx + 6, 30, 2, 7, COL.VD);
      put(tx + 5, 33, COL.ST0); put(tx + 8, 33, COL.ST0);
      rect(tx + 6, 44, 2, 6, COL.VD);
      // Warm torch-lit hint inside upper left slit
      put(tx + 6, 34, COL.FR1);
    }
    // Subtle climbing moss patches on stone tower bases
    rect(9, 53, 3, 5, COL.MS0); put(10, 52, COL.MS2); put(9, 54, COL.MS1); put(11, 56, COL.MS2);
    rect(55, 54, 4, 4, COL.MS0); put(57, 53, COL.MS2); put(56, 55, COL.MS1);
    flush(COL.K);

    // Shield crest emblem above central keystone
    rect(31, 30, 6, 5, (x, y, i, j) => (i === 0 || i === 5 || j === 0 || j === 4) ? COL.GD1 : COL.BL1);
    put(33, 32, COL.GD2); put(34, 32, COL.GD2);
    put(33, 31, COL.BL3); put(33, 33, COL.GD2);
    flush(COL.K);

    // Twin flickering gatehouse wall torches
    drawTorch(22, 44, p, 0);
    drawTorch(44, 44, p, 1.8);

    // Twin fluttering royal-blue triangular pennants atop watchtowers
    drawPennant(14, 7, p, 0);
    drawPennant(52, 7, p, 1.6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_castle_gate_16bit;
},
function(){
const bld_shrine_torii_16bit = (() => {
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#22141e",
    // Vibrant vermilion lacquer ramps
    VM0: "#68101c", VM1: "#a41c24", VM2: "#dc362c", VM3: "#f46244", VM4: "#ff9e7c",
    // Charcoal lacquered kasagi cap & nemaki collars
    BK0: "#1a1826", BK1: "#302c40", BK2: "#4c4660", BK3: "#746c8a",
    // Mossy stone plinths
    ST0: "#484858", ST1: "#6e6e82", ST2: "#9a9ab0", ST3: "#c8c8dc",
    // Gold plaque trim & shimenawa straw rope
    GD0: "#8c5c16", GD1: "#d0962c", GD2: "#f8cc58", GD3: "#fff29e",
    // Sacred white shide paper streamers
    WH0: "#bcc4da", WH1: "#e4eaff", WH2: "#ffffff",
    // Subtle petal breeze sparks
    PK: "#ffb8cc", PKW: "#ffe8f0"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }

  function drawShide(ax, ay, sway) {
    // Classic 3-tier zigzag sacred white paper streamer
    const s1 = Math.round(sway * 1.1);
    const s2 = Math.round(sway * 2.2);
    const s3 = Math.round(sway * 3.1);
    rect(ax - 1, ay, 3, 3, (x, y, i) => i === 2 ? COL.WH0 : COL.WH2);
    rect(ax + s1, ay + 2, 3, 3, (x, y, i) => i === 0 ? COL.WH2 : COL.WH1);
    rect(ax - 1 + s2, ay + 4, 3, 3, (x, y, i) => i === 2 ? COL.WH0 : COL.WH1);
    rect(ax + s3, ay + 6, 3, 3, (x, y, i) => i === 2 ? COL.WH0 : COL.WH2);
    flush(COL.K);
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;

    // Ground stone pedestals (kamebara) supporting both pillars
    for (const cx of [19, 49]) {
      rect(cx - 6, 56, 12, 4, (x, y, i, j) => {
        if (j === 0) return COL.ST3;
        if (j === 3) return COL.ST0;
        return i < 5 ? COL.ST2 : COL.ST1;
      });
    }
    flush(COL.K);

    // Lower nuki horizontal crossbeam with wedge pegs (kusabi)
    rect(10, 27, 48, 4, (x, y, i, j) => {
      if (j === 0) return COL.VM4;
      if (j === 1) return COL.VM3;
      if (j === 2) return COL.VM2;
      return COL.VM0;
    });
    // Dark wood kusabi wedges right beside pillars
    rect(14, 26, 2, 6, COL.BK1);
    rect(22, 26, 2, 6, COL.BK1);
    rect(44, 26, 2, 6, COL.BK1);
    rect(52, 26, 2, 6, COL.BK1);
    flush(COL.K);

    // Twin slightly battered cylindrical vermilion pillars (hashira)
    for (const cx of [19, 49]) {
      for (let y = 17; y <= 55; y++) {
        const taper = (y - 17) / 38 * 1.1;
        const hw = 3.0 + taper;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Black lacquered nemaki protective collar at bottom of each pillar
          if (y >= 48) {
            put(x, y, u < -0.35 ? COL.BK3 : (u < 0.25 ? COL.BK2 : (u < 0.7 ? COL.BK1 : COL.BK0)));
            continue;
          }
          put(x, y, u < -0.38 ? COL.VM4 : (u < -0.05 ? COL.VM3 : (u < 0.45 ? COL.VM2 : (u < 0.75 ? COL.VM1 : COL.VM0))));
        }
      }
      // Subtle top ring collar under shimaki
      rect(cx - 4, 22, 8, 1, COL.VM0);
    }
    flush(COL.K);

    // Center gakuzuka strut & framed shrine nameplate plaque
    rect(30, 17, 8, 12, (x, y, i, j) => {
      if (i === 0 || i === 7 || j === 0 || j === 11) return (i + j < 9) ? COL.GD2 : COL.GD0;
      if (i === 1 || i === 6 || j === 1 || j === 10) return COL.GD1;
      return COL.BK0;
    });
    // Minimal classic vertical gold shrine crest stroke (no text!) inside nameplate
    rect(33, 20, 2, 6, COL.GD2);
    put(33, 19, COL.GD3); put(34, 19, COL.GD3);
    put(32, 22, COL.GD1); put(35, 22, COL.GD1);
    put(33, 26, COL.GD1); put(34, 26, COL.GD1);
    flush(COL.K);

    // Lower vermilion shimaki curving gently up at both ends
    for (let x = 8; x <= 60; x++) {
      const u = (x - 34) / 26;
      const lift = Math.round(Math.pow(Math.abs(u), 2.1) * 4.5);
      const yBase = 16 - lift;
      for (let j = 0; j < 4; j++) {
        put(x, yBase + j, j === 0 ? COL.VM3 : (j === 1 ? COL.VM2 : (j === 2 ? COL.VM1 : COL.VM0)));
      }
    }
    flush(COL.K);

    // Iconic upturned charcoal-black kasagi roof cap crowning the gate
    for (let x = 6; x <= 62; x++) {
      const u = (x - 34) / 28;
      const lift = Math.round(Math.pow(Math.abs(u), 2.0) * 6.0);
      const yBase = 12 - lift;
      for (let j = 0; j < 5; j++) {
        let c;
        if (j === 0) c = COL.BK3;
        else if (j === 1) c = COL.BK2;
        else if (j === 2) c = COL.BK1;
        else c = COL.BK0;
        put(x, yBase + j, c);
      }
    }
    flush(COL.K);

    // Braided golden-straw shimenawa rope draped across the gate
    for (let x = 19; x <= 49; x++) {
      const u = (x - 34) / 15;
      const sag = Math.round((1 - u * u) * 3.0);
      const thick = Math.max(1.2, (1 - u * u * 0.45) * 2.5);
      for (let dy = -Math.floor(thick); dy <= Math.floor(thick); dy++) {
        const y = 31 + sag + dy;
        const twist = (x + dy * 2) % 4;
        let c = dy < 0 ? COL.GD3 : (dy === 0 ? COL.GD2 : COL.GD1);
        if (twist === 0) c = COL.GD0;
        put(x, y, c);
      }
    }
    flush(COL.K);

    // Three sacred white paper shide streamers swaying peacefully in the breeze
    const breeze = Math.sin(p * Math.PI * 2);
    drawShide(25, 34, breeze * 0.9);
    drawShide(34, 36, Math.sin(p * Math.PI * 2 - 0.8) * 1.0);
    drawShide(43, 34, Math.sin(p * Math.PI * 2 - 1.5) * 0.9);

    // Gentle drifting sakura breeze petals floating across shrine air
    for (let i = 0; i < 3; i++) {
      const life = (p + i * 0.34) % 1;
      const px = 10 + life * 48;
      const py = 19 + i * 11 + Math.sin(life * Math.PI * 2 + i * 2) * 3.5;
      put(px, py, COL.PKW);
      put(px + 1, py, COL.PK);
    }
    flush(COL.VM1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_shrine_torii_16bit;
},
function(){
const bld_wooden_pier_16bit = (() => {
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#201a28",
    // Lake water ripples
    WT0: "#163e76", WT1: "#1f5aa0", WT2: "#3284cc", WT3: "#60b8f2", WT4: "#b6e6ff", W: "#ffffff",
    // Weathered timber planks & wet log pilings
    WD0: "#362014", WD1: "#5c3620", WD2: "#885432", WD3: "#b4784a", WD4: "#dca46e",
    // White mooring bollard & coiled rope
    WH0: "#8e9ab4", WH1: "#c6d0e4", WH2: "#eef4ff",
    RP0: "#8a622c", RP1: "#c8984c", RP2: "#e8c474",
    // Hanging iron lantern & warm glow reflection
    IR0: "#202438", IR1: "#424c6c", IR2: "#6e7ca2",
    GL0: "#c86c1c", GL1: "#f4a42c", GL2: "#ffe064", GL3: "#fff9cc"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;
    const wavePhase = p * Math.PI * 2;
    const glowPulse = 0.5 + 0.5 * Math.sin(wavePhase * 2);

    // Calm shimmering lake water basin ellipse under the pier
    ell(34, 49, 25.5, 10.5, (x, y, u, v) => {
      const ripple = Math.sin(y * 0.9 - wavePhase * 2 + x * 0.25);
      // Warm shimmering lantern reflection dancing across right-side water
      const distLantern = Math.abs(x - 51);
      if (y > 41 && y < 58 && distLantern < (5 + glowPulse * 2.5 - (y - 46) * 0.15) && ripple > -0.1) {
        return ripple > 0.45 ? COL.GL3 : COL.GL2;
      }
      if (Math.abs(v) > 0.72 || ripple < -0.55) return COL.WT0;
      if (ripple > 0.72 && Math.abs(u) < 0.75) return COL.WT4;
      if (ripple > 0.25) return COL.WT2;
      return COL.WT1;
    });
    // Crisp lake specular glints drifting gently
    for (let i = 0; i < 6; i++) {
      const gx = 16 + ((i * 9 + f * 0.4) % 36);
      const gy = 46 + (i % 3) * 4;
      put(gx, gy, COL.W); put(gx + 1, gy, COL.WT4);
    }
    flush(COL.K);

    // Supporting thick log pilings standing in the water
    for (const [px, py, ph] of [[15, 39, 13], [31, 41, 14], [47, 41, 15]]) {
      rect(px, py, 5, ph, (x, y, i, j) => {
        if (j >= ph - 4) return i < 2 ? COL.WD1 : COL.WD0; // damp dark waterline
        return i === 0 ? COL.WD3 : (i <= 2 ? COL.WD2 : (i === 3 ? COL.WD1 : COL.WD0));
      });
      // Animated white foam splash ring around each wet piling base
      const rOff = Math.sin(wavePhase * 2 + px) * 0.9;
      ell(px + 2.5, py + ph - 0.5, 4.4 + rOff, 1.5, (x, y, u, v) => {
        return (u * u + v * v > 0.48) ? COL.WT4 : COL.WT1;
      });
    }
    flush(COL.K);

    // Wooden pier stringer side beam under deck planks
    rect(8, 37, 49, 4, (x, y, i, j) => j === 0 ? COL.WD2 : (j === 3 ? COL.WD0 : COL.WD1));
    flush(COL.K);

    // Perspective boardwalk planks angled neatly from left edge out to pier tip
    for (let idx = 0; idx < 11; idx++) {
      const x = 8 + idx * 4.5;
      const topY = 30 + Math.floor((idx % 2) * 0.3);
      for (let j = 0; j < 8; j++) {
        const lean = (j - 4) * 0.25;
        const px = Math.round(x + lean);
        const py = topY + j;
        for (let w = 0; w < 4; w++) {
          let c = j === 0 ? COL.WD4 : (j < 4 ? COL.WD3 : (j < 7 ? COL.WD2 : COL.WD1));
          if (w === 3) c = COL.WD0;
          put(px + w, py, c);
        }
        // Tiny nail dots near front & back edges of planks
        if (j === 1 || j === 6) put(px + 1, py, COL.IR0);
      }
    }
    flush(COL.K);

    // Left-end low wooden safety posts & sagging hemp rope railing
    for (const px of [12, 26, 40]) {
      rect(px, 24, 4, 10, (x, y, i, j) => {
        if (j === 0) return COL.WD4;
        return i === 0 ? COL.WD3 : (i === 1 ? COL.WD2 : COL.WD0);
      });
    }
    // Sagging braided rope between railing posts
    for (let x = 15; x <= 40; x++) {
      const segU = ((x - 15) % 13) / 13;
      const sag = Math.round(Math.sin(segU * Math.PI) * 2.5);
      put(x, 26 + sag, (x % 2 === 0) ? COL.RP2 : COL.RP1);
      put(x, 27 + sag, COL.RP0);
    }
    flush(COL.K);

    // Cute white-painted mooring bollard wrapped with coiled rope near pier tip
    rect(41, 31, 6, 7, (x, y, i, j) => {
      if (j === 0) return COL.WH2;
      return i < 2 ? COL.WH2 : (i < 4 ? COL.WH1 : COL.WH0);
    });
    // Coiled rope loops around bollard waist
    rect(40, 34, 8, 2, (x, y, i, j) => j === 0 ? COL.RP2 : COL.RP0);
    ell(44, 30.5, 3.6, 1.4, COL.WH2);
    flush(COL.K);

    // Tall curved iron lantern post standing at end of the pier!
    rect(51, 14, 2, 21, (x, y, i) => i === 0 ? COL.IR2 : COL.IR0);
    rect(49, 13, 6, 2, COL.IR1);
    rect(48, 12, 2, 2, COL.IR2);
    // Swinging hanging warm pier lantern
    const lSway = Math.round(Math.sin(wavePhase) * 1.1);
    const lx = 48 + lSway, ly = 16;
    put(48, 14, COL.IR1); put(48, 15, COL.IR0);
    rect(lx - 2, ly, 5, 2, COL.IR1);
    rect(lx - 2, ly + 2, 5, 5, (x, y, i, j) => {
      if (i === 0 || i === 4) return COL.IR0;
      if (j === 2 && i === 2) return COL.W;
      return glowPulse > 0.4 ? COL.GL3 : COL.GL2;
    });
    rect(lx - 2, ly + 7, 5, 2, COL.IR0);
    flush(COL.K);

    // Subtle warm radial glow pixels around the flickering lantern glass
    const gr = glowPulse > 0.55 ? 5 : 4;
    for (let i = -gr; i <= gr; i += 2) {
      if (Math.abs(i) >= 3) {
        put(lx + i, ly + 4, COL.GL2);
        put(lx, ly + 4 + i, COL.GL2);
      }
    }
    flush(COL.GL0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_wooden_pier_16bit;
},
function(){
const bld_park_gazebo_16bit = (() => {
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#221a28",
    // Forest emerald hexagonal roof
    GR0: "#12382b", GR1: "#1e5c42", GR2: "#308860", GR3: "#56b880", GR4: "#94e4a4",
    // Crisp white gazebo columns & lattice
    WH0: "#98a4be", WH1: "#c8d2e6", WH2: "#edf2fa", WH3: "#ffffff",
    // Stepped stone foundation deck
    ST0: "#4c4a5e", ST1: "#706e84", ST2: "#9896ae", ST3: "#c6c4d8",
    // Wooden interior benches
    WD0: "#4a2a18", WD1: "#7c4c2a", WD2: "#b07442",
    // Golden finial spire
    GD0: "#966016", GD1: "#d8a02e", GD2: "#ffdf68", W: "#ffffff",
    // Park hedges & blossoms
    LF0: "#1a4c28", LF1: "#307a3c", LF2: "#5ab252", LF3: "#92dc72",
    FL_P: "#ff88b2", FL_Y: "#ffe066"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;
    const sway = Math.sin(p * Math.PI * 2);

    // Stepped hexagonal stone floor base
    ell(34, 57, 22, 4.2, (x, y, u, v) => v > 0.2 ? COL.ST0 : COL.ST1);
    ell(34, 54, 19.5, 3.6, (x, y, u, v) => v < -0.2 ? COL.ST3 : (u < 0 ? COL.ST2 : COL.ST1));
    // Front entry stairs
    rect(29, 55, 10, 2, COL.ST3);
    rect(28, 57, 12, 2, COL.ST2);
    rect(27, 59, 14, 2, COL.ST1);
    flush(COL.K);

    // Rear columns & warm interior wooden benches visible inside
    for (const cx of [25, 43]) {
      rect(cx, 33, 3, 21, (x, y, i) => i === 0 ? COL.WH1 : COL.WH0);
    }
    // Side curved wooden park benches inside gazebo
    rect(19, 46, 10, 2, COL.WD2);
    rect(19, 48, 10, 2, COL.WD0);
    rect(39, 46, 10, 2, COL.WD2);
    rect(39, 48, 10, 2, COL.WD0);
    flush(COL.K);

    // White lattice railing panels flanking the front entry opening
    for (const [rx, rw] of [[16, 12], [40, 12]]) {
      rect(rx, 46, rw, 2, COL.WH3);
      rect(rx, 52, rw, 2, COL.WH1);
      for (let i = 0; i < rw; i += 3) {
        rect(rx + i, 47, 1, 6, COL.WH2);
      }
    }
    flush(COL.K);

    // Crisp foreground white columns framing the gazebo
    for (const cx of [15, 28, 38, 51]) {
      rect(cx, 32, 3, 22, (x, y, i) => i === 0 ? COL.WH3 : (i === 1 ? COL.WH2 : COL.WH0));
      rect(cx - 1, 32, 5, 2, COL.WH3);
      rect(cx - 1, 52, 5, 2, COL.WH1);
    }
    // Ornamental white frieze header architrave beneath eaves
    rect(14, 30, 40, 3, (x, y, i, j) => j === 0 ? COL.WH3 : (j === 1 ? COL.WH2 : COL.WH0));
    flush(COL.K);

    // Scalloped emerald hexagonal gazebo tent roof
    for (let y = 14; y <= 31; y++) {
      const t = (y - 14) / 17;
      // Gently concave bell-curve tent silhouette
      const halfW = 3 + Math.pow(t, 0.78) * 23;
      for (let x = Math.round(34 - halfW); x <= Math.round(34 + halfW); x++) {
        // Scalloped decorative overhang trim along bottom edge
        if (y === 31 && (x % 4 === 0)) continue;
        const u = (x - 34) / Math.max(1, halfW);
        // 3 visible hexagonal facets with raised bright seam ridges
        let facet;
        if (u < -0.34) facet = 0;
        else if (u < 0.34) facet = 1;
        else facet = 2;
        const onRidge = Math.abs(u + 0.34) < 0.06 || Math.abs(u - 0.34) < 0.06;
        // Soft sunlight shimmer gliding smoothly across roof facets
        const sweep = ((p * 2) % 1) * 60 - 20;
        const onSweep = Math.abs((x - 12) + (y - 14) * 0.7 - sweep) < 2.2;
        let c;
        if (y === 30) c = COL.GR0;
        else if (y === 31) c = COL.GD1;
        else if (onRidge) c = COL.GR4;
        else if (onSweep && facet <= 1) c = COL.GR4;
        else if (facet === 0) c = t < 0.35 ? COL.GR4 : COL.GR3;
        else if (facet === 1) c = t < 0.3 ? COL.GR3 : COL.GR2;
        else c = t < 0.35 ? COL.GR2 : COL.GR1;
        put(x, y, c);
      }
    }
    flush(COL.K);

    // Golden spire & decorative ball finial gleaming atop the peak
    rect(33, 9, 2, 5, (x, y, i) => i === 0 ? COL.GD2 : COL.GD0);
    ell(34, 11, 2.5, 2.3, (x, y, u, v) => v < 0 ? COL.GD2 : COL.GD1);
    put(33, 10, COL.W);
    put(34, 7, COL.GD2);
    flush(COL.K);

    // Twinkling golden sparkle beside finial
    const glint = Math.max(0, Math.sin(p * Math.PI * 4));
    if (glint > 0.35) {
      const r = glint > 0.7 ? 3 : 2;
      for (let i = -r; i <= r; i++) {
        put(39 + i, 9, i === 0 ? COL.W : COL.GD2);
        put(39, 9 + i, i === 0 ? COL.W : COL.GD2);
      }
      flush(COL.GD0);
    }

    // Lush flowering park shrubs flanking both sides swaying gently in the breeze
    const bx = Math.round(sway * 0.9);
    ell(11 + bx, 54, 4.6, 4.0, (x, y, u, v) => v < -0.2 ? COL.LF3 : (u < 0 ? COL.LF2 : COL.LF1));
    ell(14 + bx, 56, 3.6, 3.0, (x, y, u, v) => v < -0.2 ? COL.LF2 : COL.LF0);
    put(9 + bx, 53, COL.FL_P); put(12 + bx, 52, COL.FL_Y); put(14 + bx, 55, COL.FL_P);

    ell(57 - bx, 54, 4.6, 4.0, (x, y, u, v) => v < -0.2 ? COL.LF3 : (u < 0 ? COL.LF2 : COL.LF1));
    ell(54 - bx, 56, 3.6, 3.0, (x, y, u, v) => v < -0.2 ? COL.LF2 : COL.LF0);
    put(56 - bx, 52, COL.FL_Y); put(59 - bx, 54, COL.FL_P); put(55 - bx, 56, COL.FL_P);
    flush(COL.K);

    // Gentle drifting blossom petals riding the park breeze
    for (let i = 0; i < 3; i++) {
      const life = (p + i * 0.33) % 1;
      const px = 11 + life * 46;
      const py = 20 + i * 13 + Math.sin(life * Math.PI * 2 + i * 1.9) * 3.5;
      put(px, py, i % 2 === 0 ? COL.FL_P : COL.FL_Y);
      put(px + 1, py, COL.W);
    }
    flush(COL.LF0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_park_gazebo_16bit;
},
function(){
const bld_greenhouse_small_16bit = (() => {
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#20202e",
    // White steel conservatory frame
    FR0: "#94a4bc", FR1: "#c6d4e6", FR2: "#edf4fc", FR3: "#ffffff",
    // Brick dwarf wall base & clay pots
    BR0: "#5e2a1e", BR1: "#8c422c", BR2: "#b85e3e", BR3: "#dc825a",
    // Cool glass panes & sheen
    GL0: "#6caecc", GL1: "#9cd8ee", GL2: "#caeffa", GL3: "#effcff",
    // Lush potted garden plants inside
    LF0: "#1a4c2a", LF1: "#2c7c3e", LF2: "#54b252", LF3: "#92e074",
    // Bright flower blooms inside
    FL_P: "#ff7cb0", FL_Y: "#ffda4c", FL_L: "#b482ff", FL_R: "#f24848",
    // Ground stone pad
    ST0: "#4c4a5a", ST1: "#747284", ST2: "#a4a2b4",
    // Brass doorknob
    GD: "#ffda58"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;
    const leafSway = Math.sin(p * Math.PI * 2);
    const sheenPos = ((f / PERIOD) * 68) - 10;

    // Ground garden stone pad
    ell(34, 59, 25, 3, (x, y, u, v) => v > 0.2 ? COL.ST0 : COL.ST2);
    flush(COL.K);

    // Greenhouse rear glass body backdrop
    rect(11, 29, 46, 22, (x, y, i, j) => {
      if (j < 6) return COL.GL2;
      if (j < 14) return COL.GL1;
      return COL.GL0;
    });
    // Pitched glass roof panel filling flush inside the white steel ribs
    for (let y = 13; y <= 29; y++) {
      const t = (y - 13) / 16;
      const lx = Math.round(24 - t * 14);
      const rx = Math.round(44 + t * 14);
      for (let x = lx; x <= rx; x++) {
        let c = t < 0.35 ? COL.GL3 : (t < 0.7 ? COL.GL2 : COL.GL1);
        // Sweeping glass sparkle sheen stripe
        const diag = (x - 10) + (y - 13) * 0.7 - sheenPos;
        if (Math.abs(diag) < 2.2) c = COL.FR3;
        put(x, y, c);
      }
    }
    flush(COL.K);

    // Visible lush potted plants swaying gently inside behind the glass!
    const sx = Math.round(leafSway * 0.8);
    // Tall fern / tropical plant left
    rect(15, 45, 5, 5, (x, y, i, j) => j === 0 ? COL.BR3 : COL.BR1);
    ell(17 + sx, 40, 4.5, 4.5, (x, y, u, v) => v < -0.2 ? COL.LF3 : (u < 0 ? COL.LF2 : COL.LF1));
    ell(16 + sx, 34, 3.0, 3.2, (x, y, u, v) => v < 0 ? COL.LF3 : COL.LF2);
    put(16 + sx, 36, COL.FL_P); put(19 + sx, 39, COL.FL_Y);

    // Mid-left shelf with bright tulips & lavender pots
    rect(23, 42, 13, 2, COL.FR1);
    rect(24, 38, 4, 4, COL.BR2);
    ell(26 - sx, 35, 2.5, 2.8, COL.LF2);
    put(25 - sx, 34, COL.FL_R); put(27 - sx, 33, COL.FL_R);
    rect(30, 38, 4, 4, COL.BR2);
    ell(32 + sx, 35, 2.6, 2.6, COL.LF2);
    put(31 + sx, 34, COL.FL_L); put(33 + sx, 33, COL.FL_L);

    // Lush hanging vine peeking inside the gable glass roof!
    for (let k = 0; k < 5; k++) {
      put(28 + k * 2 + sx, 22 + (k % 2) * 2, COL.LF2);
      put(29 + k * 2 + sx, 23 + (k % 2) * 2, COL.LF1);
    }

    // Right side bright potted sunflower & bush
    rect(48, 45, 5, 5, (x, y, i, j) => j === 0 ? COL.BR3 : COL.BR1);
    ell(50 - sx, 40, 4.2, 4.0, (x, y, u, v) => v < -0.2 ? COL.LF3 : COL.LF1);
    ell(50 - sx, 35, 2.6, 2.6, (x, y, u, v) => (u * u + v * v < 0.25) ? COL.BR0 : COL.FL_Y);
    flush(null);

    // Sweeping crisp white specular reflection stripes across front glass wall
    for (let y = 30; y <= 49; y++) {
      for (let x = 12; x <= 55; x++) {
        const diag = (x - 10) + (y - 29) * 0.85 - sheenPos;
        if (diag > -1.5 && diag < 1.5 && (x + y) % 2 === 0) {
          put(x, y, COL.FR3);
        }
      }
    }
    flush(null);

    // Low warm terracotta brick dwarf wall across bottom
    rect(11, 49, 46, 9, (x, y, i, j) => {
      if (j === 0) return COL.FR2;
      if (j % 3 === 0) return COL.BR0;
      const shift = (Math.floor(j / 3) % 2) * 3;
      if ((i + shift) % 6 === 0) return COL.BR0;
      return i < 20 ? COL.BR3 : (i > 36 ? COL.BR1 : COL.BR2);
    });
    flush(COL.K);

    // Crisp white conservatory steel frame mullions & roof ribs
    // Vertical columns
    for (const mx of [11, 22, 34, 46, 55]) {
      rect(mx, 29, 2, 21, (x, y, i) => i === 0 ? COL.FR3 : COL.FR1);
    }
    // Horizontal crossbars & eaves
    rect(9, 28, 50, 3, (x, y, i, j) => j === 0 ? COL.FR3 : (j === 1 ? COL.FR2 : COL.FR0));
    rect(11, 39, 46, 2, (x, y, i, j) => j === 0 ? COL.FR3 : COL.FR0);
    // Pitched roof ribs & ridge crest decoration
    for (let y = 13; y <= 28; y++) {
      const t = (y - 13) / 15;
      const lx = Math.round(24 - t * 14);
      const rx = Math.round(44 + t * 14);
      put(lx, y, COL.FR3); put(lx + 1, y, COL.FR1);
      put(rx, y, COL.FR2); put(rx - 1, y, COL.FR0);
      // Inner gable mullions
      put(Math.round(30 - t * 7), y, COL.FR2);
      put(Math.round(38 + t * 7), y, COL.FR1);
    }
    // Ornate greenhouse ridge crest rail
    rect(23, 12, 22, 2, COL.FR3);
    for (let x = 24; x <= 44; x += 4) put(x, 11, COL.FR2);
    flush(COL.K);

    // Arched center-right glass conservatory door
    rect(36, 40, 10, 18, COL.FR2);
    rect(37, 41, 8, 16, (x, y, i, j) => {
      if (j < 9) return (i + j < 5) ? COL.FR3 : (j < 4 ? COL.GL2 : COL.GL1);
      if (j === 9) return COL.FR1;
      return i < 3 ? COL.FR3 : COL.FR1;
    });
    put(43, 50, COL.GD);
    // Cute potted tiny herb beside door steps
    rect(51, 54, 4, 4, COL.BR2);
    ell(53, 52, 2.4, 2.2, (x, y, u, v) => v < 0 ? COL.LF3 : COL.LF1);
    flush(COL.K);

    // Twinkling glass sparkle star on roof pane
    const sp = Math.max(0, Math.sin(p * Math.PI * 4 - 0.5));
    if (sp > 0.45) {
      const r = sp > 0.78 ? 3 : 2;
      for (let i = -r; i <= r; i++) {
        put(23 + i, 19, i === 0 ? COL.FR3 : COL.GL3);
        put(23, 19 + i, i === 0 ? COL.FR3 : COL.GL3);
      }
      flush(COL.GL0);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_greenhouse_small_16bit;
},
function(){
const veh_blue_compact_16bit = (() => {
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#1e1628",
    // Bright cheerful sky-blue car body ramp
    BL0: "#16306e", BL1: "#2252b0", BL2: "#3686ec", BL3: "#68b8ff", BL4: "#bce8ff",
    // Reflective tinted glass windows
    GL0: "#22466e", GL1: "#4284bc", GL2: "#8cd2f8", GL3: "#e4f8ff",
    // Chrome bumpers, trim & alloy hubcaps
    CH0: "#58647c", CH1: "#8e9cb6", CH2: "#cad4e6", CH3: "#ffffff",
    // Tire rubber
    TR0: "#1e1c28", TR1: "#383448", TR2: "#5a5670",
    // Lights
    HL0: "#d48818", HL1: "#ffdc58", HL2: "#fffbe0",
    TL0: "#8c1428", TL1: "#e62c42", TL2: "#ff8888",
    // Exhaust puffs & road shadow
    SH: "#34324c",
    SM0: "#9ca6c2", SM1: "#e6edff"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function drawWheel(cx, cy, rot) {
    ell(cx, cy, 7.6, 7.6, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r >= 6.4) {
        // Tire tread notches rotating around edge
        const a = Math.atan2(dy, dx) + rot;
        const tread = Math.sin(a * 10);
        return tread > 0.35 ? COL.TR2 : (dy > 2 ? COL.TR0 : COL.TR1);
      }
      if (r >= 4.7) return dy > 2 ? COL.TR0 : COL.TR1;
      // Bright silver alloy rim with 4 spinning spokes
      if (r < 1.8) return COL.CH3;
      const a = Math.atan2(dy, dx) + rot;
      const spoke = Math.abs(Math.sin(a * 2));
      if (r > 3.7) return dy < 0 ? COL.CH3 : COL.CH1;
      if (spoke < 0.38) return dy < 0 ? COL.CH3 : COL.CH2;
      return COL.CH0;
    });
    flush(COL.K);
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;
    const bounce = Math.round(Math.sin(p * Math.PI * 8) * 1.1);
    const rot = -p * Math.PI * 8; // counter-clockwise = rolling left!
    const by = bounce;

    // Ground contact shadow ellipse & subtle road speed lines
    ell(31, 52, 23, 2.6, COL.SH);
    for (let i = 0; i < 3; i++) {
      const sx = 8 + ((i * 18 + f * 3) % 44);
      const sy = 55 + (i % 2) * 2;
      rect(sx, sy, 5, 1, COL.CH1);
    }
    flush(null);

    // Puffing cute exhaust smoke drifting behind rear right tailpipe
    for (let k = 0; k < 2; k++) {
      const life = (p * 2 + k * 0.5) % 1;
      const px = 55 + life * 4.0;
      const py = 45 - life * 3.8 + Math.sin(life * Math.PI * 2) * 0.9;
      const r = 1.4 + Math.sin(life * Math.PI) * 1.5;
      if (life < 0.9) ell(px, py, r, r * 0.85, (x, y, u, v) => v < 0 ? COL.CH3 : COL.SM1);
    }
    flush(COL.SM0);

    // Plump rounded blue compact car upper cabin dome (facing left)
    ell(34, 28 + by, 18.5, 11.5, (x, y, u, v) => {
      if (v < -0.75) return COL.BL4;
      if (v < -0.35 && u < 0.35) return COL.BL3;
      if (u > 0.6) return COL.BL1;
      return COL.BL2;
    });
    // Chunky lower hatchback chassis body
    rect(7, 32 + by, 48, 13, (x, y, i, j) => {
      if (j === 0) return COL.BL4;
      if (j <= 2) return COL.BL3;
      if (j >= 10) return COL.BL0;
      if (j >= 8 || i > 42) return COL.BL1;
      return COL.BL2;
    });
    // Rounded hood nose (left) and trunk back (right)
    ell(11, 37 + by, 5.2, 6.5, (x, y, u, v) => v < -0.4 ? COL.BL3 : (u < -0.2 ? COL.BL2 : COL.BL1));
    ell(51, 36 + by, 5.0, 7.2, (x, y, u, v) => v < -0.4 ? COL.BL3 : (u > 0.3 ? COL.BL0 : COL.BL1));
    // Cute silver body beltline stripe & door seam
    rect(12, 37 + by, 40, 1, COL.BL4);
    rect(30, 33 + by, 1, 10, COL.BL0);
    rect(33, 35 + by, 3, 1, COL.CH3); // door handle
    // Dark recessed wheel well arches hugging both tires
    ell(18, 44 + by, 8.6, 6.8, COL.TR0);
    ell(45, 44 + by, 8.6, 6.8, COL.TR0);
    flush(COL.K);

    // Large rounded front windshield & side passenger windows
    for (let y = 21 + by; y <= 31 + by; y++) {
      const t = (y - (21 + by)) / 10;
      const xL = Math.round(23 - t * 5.5);
      const xR = Math.round(45 + t * 3.0);
      for (let x = xL; x <= xR; x++) {
        // Center B-pillar divider bar
        if (x === 33 || x === 34) { put(x, y, COL.BL1); continue; }
        let c = t < 0.3 ? COL.GL2 : (t < 0.72 ? COL.GL1 : COL.GL0);
        // Bright diagonal specular glass slash
        const slash = (x - xL) + (y - (21 + by));
        if (slash === 6 || slash === 7 || slash === 19) c = COL.GL3;
        put(x, y, c);
      }
    }
    // Side rear-view mirror nub
    rect(17, 30 + by, 3, 3, (x, y, i) => i === 0 ? COL.BL4 : COL.BL1);
    flush(COL.K);

    // Cute glowing round headlight (left nose), bumper & red tail-light (right)
    ell(8, 36 + by, 2.5, 3.0, (x, y, u, v) => (u < 0.1 && v < 0.1) ? COL.HL2 : COL.HL1);
    put(8, 35 + by, COL.CH3);
    // Subtle tiny headlight beam gleam directly left
    put(5, 35 + by, COL.HL2);
    put(5, 36 + by, COL.HL1);
    // Red tail-light & amber blinker
    rect(53, 34 + by, 3, 4, (x, y, i, j) => j === 0 ? COL.TL2 : (j < 3 ? COL.TL1 : COL.TL0));
    put(12, 39 + by, COL.HL1);
    // Shiny chrome front & rear bumpers
    rect(6, 41 + by, 5, 3, (x, y, i, j) => j === 0 ? COL.CH3 : (j === 1 ? COL.CH2 : COL.CH0));
    rect(52, 41 + by, 5, 3, (x, y, i, j) => j === 0 ? COL.CH3 : (j === 1 ? COL.CH2 : COL.CH0));
    // Exhaust pipe stub rear bottom
    rect(54, 44 + by, 3, 2, COL.CH1);
    // Cute tilted antenna on rear roof
    put(42, 17 + by, COL.CH1);
    put(43, 16 + by, COL.CH1);
    put(44, 15 + by, COL.CH2);
    put(45, 14 + by, COL.CH3);
    flush(COL.K);

    // Two chunky spinning rubber tires with alloy rims!
    drawWheel(18, 45, rot);
    drawWheel(45, 45, rot);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_blue_compact_16bit;
},
function(){
const veh_pickup_truck_16bit = (() => {
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#1c1824",
    // Rugged vivid green truck body ramp
    GR0: "#123824", GR1: "#1e6238", GR2: "#32964c", GR3: "#5ece66", GR4: "#b4f29a",
    // Wooden cargo crates in rear bed
    WD0: "#4a2614", WD1: "#7e4824", WD2: "#b4723c", WD3: "#dea05e",
    // Tinted glass cab pane
    GL0: "#244a68", GL1: "#4c92c0", GL2: "#98daf8", GL3: "#e8faff",
    // Chrome bumpers & wheel rims
    CH0: "#545e72", CH1: "#8a96ae", CH2: "#c6d0e2", CH3: "#ffffff",
    // Rugged thick tire rubber
    TR0: "#1c1a24", TR1: "#363244", TR2: "#565268",
    // Lights & shadow
    HL1: "#ffdc58", HL2: "#fffbe0",
    TL1: "#e62c42", TL2: "#ff8888",
    SH: "#343248",
    SM0: "#9ca4be", SM1: "#e6edff"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function drawCrate(x, y, w, h) {
    rect(x, y, w, h, (px, py, i, j) => {
      // Dark crate outer wood slats
      if (i === 0 || i === w - 1 || j === 0 || j === h - 1) return j === 0 ? COL.WD3 : COL.WD0;
      if (i === 1 || i === w - 2 || j === 1 || j === h - 2) return (i === 1 || j === 1) ? COL.WD2 : COL.WD1;
      // Diagonal brace across front face
      if (Math.abs(i * h - j * w) < w) return COL.WD2;
      if (j % 3 === 0) return COL.WD0;
      return COL.WD1;
    });
    // Corner iron nails
    put(x + 1, y + 1, COL.CH2);
    put(x + w - 2, y + 1, COL.CH2);
    flush(COL.K);
  }

  function drawOffroadWheel(cx, cy, rot) {
    ell(cx, cy, 8.2, 8.2, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r >= 6.8) {
        const a = Math.atan2(dy, dx) + rot;
        return Math.sin(a * 12) > 0.25 ? COL.TR2 : (dy > 2 ? COL.TR0 : COL.TR1);
      }
      if (r >= 4.8) return dy > 2 ? COL.TR0 : COL.TR1;
      if (r < 1.8) return COL.CH3;
      const a = Math.atan2(dy, dx) + rot;
      // 5 rotating rugged lug spokes
      const spoke = Math.cos(a * 5);
      if (r > 3.8) return dy < 0 ? COL.CH3 : COL.CH1;
      if (spoke > 0.35) return dy < 0 ? COL.CH3 : COL.CH2;
      return COL.CH0;
    });
    flush(COL.K);
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;
    const chug = Math.round(Math.sin(p * Math.PI * 8) * 1.1);
    const crateJiggle = Math.round(Math.sin(p * Math.PI * 8 - 1.2) * 1.0);
    const rot = -p * Math.PI * 8;
    const by = chug;

    // Ground shadow & speed streak lines
    ell(34, 53, 25, 2.5, COL.SH);
    for (let i = 0; i < 3; i++) {
      const sx = 9 + ((i * 19 + f * 3) % 44);
      rect(sx, 56 + (i % 2) * 2, 5, 1, COL.CH1);
    }
    flush(null);

    // Exhaust puffs popping out behind rear bed
    for (let k = 0; k < 2; k++) {
      const life = (p * 2 + k * 0.5) % 1;
      const px = 58 + life * 5.5;
      const py = 46 - life * 4.2;
      const r = 1.4 + Math.sin(life * Math.PI) * 1.8;
      if (life < 0.88) ell(px, py, r, r * 0.85, (x, y, u, v) => v < 0 ? COL.CH3 : COL.SM1);
    }
    flush(COL.SM0);

    // Sturdy wooden crates piled in rear cargo bed (jiggling gently!)
    drawCrate(37, 22 + crateJiggle, 11, 12);
    drawCrate(47, 25 + by, 10, 10);

    // Boxy tall pickup cab (left half) + open rear cargo bed (right half)
    // Cab upper structure
    rect(19, 19 + by, 17, 15, (x, y, i, j) => {
      if (j === 0) return COL.GR4;
      if (j <= 2) return COL.GR3;
      if (i > 14) return COL.GR1;
      return COL.GR2;
    });
    // Cab front windshield pillar slope
    for (let y = 20 + by; y <= 31 + by; y++) {
      const t = (y - (20 + by)) / 11;
      const xL = Math.round(19 - t * 3.5);
      for (let x = xL; x <= 20; x++) put(x, y, x === xL ? COL.GR3 : COL.GR2);
    }
    // Lower truck hood, cab door, and rear bed panel
    rect(7, 31 + by, 52, 13, (x, y, i, j) => {
      if (j === 0) return COL.GR4;
      if (j <= 2) return COL.GR3;
      if (j >= 10) return COL.GR0;
      if (j >= 8) return COL.GR1;
      return COL.GR2;
    });
    // Raised cargo bed rail lip along top edge
    rect(35, 30 + by, 24, 3, (x, y, i, j) => j === 0 ? COL.GR4 : (j === 1 ? COL.GR3 : COL.GR1));
    // Crisp door seam, chrome handle & bed accent stripe
    rect(21, 32 + by, 1, 11, COL.GR0);
    rect(34, 32 + by, 1, 11, COL.GR0);
    rect(30, 35 + by, 3, 1, COL.CH3);
    rect(8, 37 + by, 50, 1, COL.GR3);
    // Dark recessed wheel wells
    ell(17, 44 + by, 9.2, 7.2, COL.TR0);
    ell(48, 44 + by, 9.2, 7.2, COL.TR0);
    flush(COL.K);

    // Cab windshield & square side pane with specular sheen
    for (let y = 22 + by; y <= 31 + by; y++) {
      const t = (y - (22 + by)) / 9;
      const xL = Math.round(21 - t * 3.2);
      for (let x = xL; x <= 32; x++) {
        let c = t < 0.3 ? COL.GL2 : (t < 0.72 ? COL.GL1 : COL.GL0);
        if ((x - xL) + (y - (22 + by)) === 5 || (x - xL) + (y - (22 + by)) === 6) c = COL.GL3;
        put(x, y, c);
      }
    }
    // Cute chrome side mirror & roof marker amber light
    rect(19, 28 + by, 2, 3, COL.CH2);
    rect(24, 17 + by, 3, 2, COL.HL1);
    flush(COL.K);

    // Front headlight, heavy chrome grille bumper, rear tail-light & exhaust
    rect(7, 33 + by, 3, 4, (x, y, i, j) => j === 0 ? COL.HL2 : COL.HL1);
    rect(6, 39 + by, 5, 4, (x, y, i, j) => j === 0 ? COL.CH3 : (j < 2 ? COL.CH2 : COL.CH0));
    rect(57, 33 + by, 2, 4, (x, y, i, j) => j === 0 ? COL.TL2 : COL.TL1);
    rect(56, 40 + by, 5, 3, (x, y, i, j) => j === 0 ? COL.CH3 : (j === 1 ? COL.CH2 : COL.CH0));
    rect(57, 43 + by, 3, 2, COL.CH1);
    flush(COL.K);

    // Rugged spinning off-road tires
    drawOffroadWheel(17, 45, rot);
    drawOffroadWheel(48, 45, rot);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_pickup_truck_16bit;
},
function(){
const veh_scooter_mint_16bit = (() => {
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#1b202c",
    // Retro pastel mint-green body ramp
    MN0: "#16504e", MN1: "#24867e", MN2: "#4ac6b6", MN3: "#8ceee0", MN4: "#dcfff8",
    // Warm cream retro vinyl seat & whitewall tires
    CR0: "#9c8266", CR1: "#ccb292", CR2: "#f0dfc4", CR3: "#fff8ec",
    // Chrome handlebar, mirror, luggage rack & exhaust
    CH0: "#546074", CH1: "#8a98b2", CH2: "#c6d2e6", CH3: "#ffffff",
    // Tire rubber
    TR0: "#1e1c28", TR1: "#383448", TR2: "#5a5670",
    // Lights & shadow
    HL1: "#ffdc5a", HL2: "#fffce0",
    TL1: "#e6324a", TL2: "#ff929c",
    SH: "#323448",
    SM0: "#9ea8c2", SM1: "#eef4ff"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) put(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }

  function drawScooterWheel(cx, cy, rot) {
    ell(cx, cy, 7.2, 7.2, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r >= 5.2) {
        const a = Math.atan2(dy, dx) + rot;
        return Math.sin(a * 10) > 0.3 ? COL.TR2 : (dy > 2 ? COL.TR0 : COL.TR1);
      }
      // Classic retro whitewall ring!
      if (r >= 3.8) return dy > 1.5 ? COL.CH2 : COL.CH3;
      if (r < 1.5) return COL.CH3;
      const a = Math.atan2(dy, dx) + rot;
      return Math.sin(a * 2) > -0.15 ? COL.CH2 : COL.CH0;
    });
    flush(COL.K);
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;
    // Playful engine "buruburu" putt-putt vibration bounce
    const vib = Math.round(Math.sin(p * Math.PI * 16) * 0.8 + Math.sin(p * Math.PI * 4) * 0.9);
    const rot = -p * Math.PI * 8;
    const by = vib;

    // Ground contact shadow & road streaks
    ell(34, 54, 21, 2.3, COL.SH);
    for (let i = 0; i < 2; i++) {
      const sx = 12 + ((i * 22 + f * 3) % 38);
      rect(sx, 57 + i, 5, 1, COL.CH1);
    }
    flush(null);

    // Cute puttering retro scooter exhaust puffs trailing right
    for (let k = 0; k < 2; k++) {
      const life = (p * 3 + k * 0.5) % 1;
      const px = 53 + life * 8.0;
      const py = 46 - life * 5.0;
      const r = 1.4 + Math.sin(life * Math.PI) * 1.9;
      if (life < 0.88) ell(px, py, r, r * 0.85, (x, y, u, v) => v < 0 ? COL.CH3 : COL.SM1);
    }
    flush(COL.SM0);

    // Chrome rear luggage rack sticking neatly behind seat
    rect(49, 28 + by, 8, 2, COL.CH2);
    line(48, 34 + by, 54, 29 + by, COL.CH1, 2);
    flush(COL.K);

    // Cute round chrome side mirror rising from left handlebar
    line(23, 17 + by, 26, 11 + by, COL.CH2, 1);
    ell(27, 10 + by, 3.0, 2.5, (x, y, u, v) => (u < 0 && v < 0) ? COL.CH3 : COL.CH2);
    flush(COL.K);

    // Retro contoured cream vinyl saddle seat
    ell(40, 29 + by, 10.5, 4.2, (x, y, u, v) => {
      if (v < -0.35) return COL.CR3;
      if (v < 0.25) return COL.CR2;
      if (v < 0.7) return COL.CR1;
      return COL.CR0;
    });
    // Seat edge welt piping
    rect(31, 31 + by, 18, 1, COL.CR0);
    flush(COL.K);

    // Two spinning whitewall retro tires
    drawScooterWheel(18, 46, rot);
    drawScooterWheel(47, 46, rot);

    // Iconic curved mint-green scooter body: rear fender pod + flat footboard + front leg-shield
    // Rear rounded Vespa-style engine cowl
    ell(44, 39 + by, 11.2, 8.2, (x, y, u, v) => {
      if (v < -0.45 && u < 0.4) return COL.MN4;
      if (v < -0.15) return COL.MN3;
      if (v > 0.5 || u > 0.65) return COL.MN0;
      if (u > 0.25) return COL.MN1;
      return COL.MN2;
    });
    // Cute silver side cowl vent stripes
    rect(41, 37 + by, 7, 1, COL.CH3);
    rect(42, 39 + by, 6, 1, COL.CH2);
    // Floorboard bridge deck
    rect(23, 41 + by, 18, 5, (x, y, i, j) => j === 0 ? COL.CH2 : (j >= 3 ? COL.MN0 : COL.MN1));
    // Sculpted front leg-shield & steering apron sweeping up-left
    for (let y = 21 + by; y <= 43 + by; y++) {
      const t = (y - (21 + by)) / 22;
      const xL = Math.round(20 - Math.sin(t * Math.PI * 0.75) * 6.5);
      const xR = Math.round(26 - t * 2.5);
      for (let x = xL; x <= xR; x++) {
        let c = x <= xL + 1 ? COL.MN4 : (x <= xL + 3 ? COL.MN3 : (x >= xR - 1 ? COL.MN0 : COL.MN2));
        put(x, y, c);
      }
    }
    // Front curved mint wheel mudguard fender
    ell(17, 41 + by, 7.6, 5.2, (x, y, u, v) => {
      if (v > 0.25) return null;
      return v < -0.4 ? COL.MN4 : (u < 0 ? COL.MN3 : COL.MN1);
    });
    // Steering neck cowl & chrome handlebar grip
    ell(22, 20 + by, 4.8, 3.8, (x, y, u, v) => v < -0.25 ? COL.MN3 : COL.MN1);
    rect(23, 18 + by, 5, 3, COL.CH0);
    rect(24, 18 + by, 3, 2, COL.TR1);
    flush(COL.K);

    // Classic round protruding glowing headlight on front cowl + red tail-light
    ell(16, 20 + by, 3.0, 3.4, (x, y, u, v) => (u < 0.2 && v < 0.1) ? COL.HL2 : COL.HL1);
    put(16, 19 + by, COL.CH3);
    rect(11, 19 + by, 2, 1, COL.HL2);
    rect(53, 35 + by, 3, 4, (x, y, i, j) => j === 0 ? COL.TL2 : COL.TL1);
    // Chrome exhaust muffler pipe lower right
    rect(46, 44 + by, 9, 3, (x, y, i, j) => j === 0 ? COL.CH3 : (j === 1 ? COL.CH2 : COL.CH0));
    flush(COL.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_scooter_mint_16bit;
},
function(){
const veh_city_bicycle_16bit = (() => {
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#221a28",
    // Cheerful pastel yellow city bicycle frame ramp
    YL0: "#946414", YL1: "#d49a24", YL2: "#f8d44a", YL3: "#fff098",
    // Silver fenders, handlebar, rack & spokes
    CH0: "#586278", CH1: "#8e9ab2", CH2: "#c8d2e6", CH3: "#ffffff",
    // Tires
    TR0: "#1e1c28", TR1: "#3c384e", TR2: "#605c76",
    // Rattan front basket & brown saddle / grips
    BR0: "#4a2816", BR1: "#7e4a26", BR2: "#b4743e", BR3: "#e0a262",
    // Lights & bell
    RD1: "#e6324a", RD2: "#ff929c",
    HL1: "#ffec78",
    SH: "#343248"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) put(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }

  function drawBikeWheel(cx, cy, rot) {
    const R = 10.6;
    // Rotating silver wire spokes inside rim
    for (let s = 0; s < 6; s++) {
      const a = rot + (s / 6) * Math.PI * 2;
      line(cx, cy, cx + Math.cos(a) * (R - 2.0), cy + Math.sin(a) * (R - 2.0), s % 2 === 0 ? COL.CH2 : COL.CH1, 1);
    }
    // Outer rubber tire & crisp silver metal rim ring
    for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y++) {
      for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x++) {
        const dx = x - cx, dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r >= R - 1.5 && r <= R) {
          put(x, y, dy < 0 ? COL.TR2 : COL.TR1);
        } else if (r >= R - 2.7 && r < R - 1.5) {
          put(x, y, dy < 0 ? COL.CH3 : COL.CH1);
        }
      }
    }
    // Center wheel axle hub
    ell(cx, cy, 2.0, 2.0, COL.CH3);
    flush(COL.K);
  }

  function drawFender(cx, cy, startAng, endAng) {
    const r = 11.4;
    for (let a = startAng; a <= endAng; a += 0.05) {
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      put(x, y, Math.sin(a) < -0.5 ? COL.CH3 : COL.CH2);
      put(x + Math.cos(a) * 0.9, y + Math.sin(a) * 0.9, COL.CH1);
    }
    flush(COL.K);
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;
    const rot = -p * Math.PI * 4;
    const pedalAng = -p * Math.PI * 4;
    const bob = Math.round(Math.sin(p * Math.PI * 4) * 0.7);

    // Subtle ground contact shadow & motion lines
    ell(34, 55, 22, 2.0, COL.SH);
    for (let i = 0; i < 2; i++) {
      const sx = 10 + ((i * 22 + f * 3) % 42);
      rect(sx, 58, 5, 1, COL.CH1);
    }
    flush(null);

    // Rear and front spinning spoked wheels
    drawBikeWheel(19, 43, rot);
    drawBikeWheel(49, 43, rot);

    // Shiny silver curved mudguard fenders hugging both tires
    drawFender(19, 43, -Math.PI * 0.92, -Math.PI * 0.12);
    drawFender(49, 43, -Math.PI * 0.92, -Math.PI * 0.08);

    // Silver rear luggage carrier rack + red reflector light
    rect(42, 29 + bob, 16, 2, (x, y, i, j) => j === 0 ? COL.CH3 : COL.CH1);
    line(42, 31 + bob, 49, 42, COL.CH1, 1);
    line(54, 31 + bob, 50, 42, COL.CH2, 1);
    rect(57, 29 + bob, 2, 3, COL.RD1);
    put(57, 29 + bob, COL.RD2);
    flush(COL.K);

    // Cheerful pastel yellow mamachari step-through frame
    // Front fork down to front wheel hub
    line(23, 24 + bob, 19, 43, COL.YL2, 2.5);
    // Head tube
    line(24, 18 + bob, 22, 28 + bob, COL.YL3, 3.0);
    // Step-through sweeping curved downtubes (two classic parallel bars)
    line(23, 28 + bob, 35, 43, COL.YL2, 2.6);
    line(23, 24 + bob, 37, 36 + bob, COL.YL3, 2.0);
    // Seat tube
    line(35, 43, 40, 26 + bob, COL.YL2, 2.6);
    // Chainstay & seatstay to rear hub
    line(35, 43, 49, 43, COL.YL1, 2.2);
    line(39, 30 + bob, 49, 43, COL.YL2, 2.0);
    // Bright top rim highlights
    line(24, 27 + bob, 35, 41, COL.YL3, 1);
    flush(COL.K);

    // Silver seatpost, handlebar stem & swept-back handlebar with brown grip
    line(40, 26 + bob, 41, 22 + bob, COL.CH2, 2.0);
    line(24, 19 + bob, 25, 14 + bob, COL.CH2, 2.2);
    line(25, 14 + bob, 30, 15 + bob, COL.CH3, 2.0);
    // Brown leather grip & tiny shiny red bicycle bell
    rect(29, 14 + bob, 4, 3, (x, y, i, j) => j === 0 ? COL.BR3 : COL.BR1);
    ell(26, 13 + bob, 1.8, 1.6, COL.RD1);
    put(25, 12 + bob, COL.HL1);
    // Cute silver front dynamo headlight mounted below basket
    rect(19, 29 + bob, 4, 3, COL.CH2);
    put(18, 30 + bob, COL.HL1);
    flush(COL.K);

    // Padded warm brown saddle seat
    ell(42, 22 + bob, 5.2, 2.4, (x, y, u, v) => v < -0.2 ? COL.BR3 : (v < 0.3 ? COL.BR2 : COL.BR0));
    flush(COL.K);

    // Iconic woven rattan front basket mounted ahead of handlebars!
    for (let j = 0; j < 10; j++) {
      const half = 6 - Math.floor(j * 0.14);
      const x0 = 14 - half;
      const x1 = 14 + half;
      for (let x = x0; x <= x1; x++) {
        let c;
        if (j === 0) c = COL.BR3;
        else if (j % 3 === 0 || (x + j) % 3 === 0) c = COL.BR0;
        else if ((x + j) % 3 === 1) c = COL.BR2;
        else c = COL.BR1;
        put(x, 19 + j + bob, c);
      }
    }
    // Basket attachment straps to handlebar headtube
    line(19, 21 + bob, 23, 21 + bob, COL.CH1, 1);
    line(18, 27 + bob, 22, 27 + bob, COL.CH1, 1);
    flush(COL.K);

    // Yellow chain guard cover + spinning crank arm & pedal!
    ell(40, 43, 8.2, 3.0, (x, y, u, v) => v < -0.2 ? COL.YL3 : (v < 0.4 ? COL.YL2 : COL.YL0));
    ell(35, 43, 4.0, 4.0, (x, y, u, v) => (u * u + v * v < 0.45) ? COL.CH1 : COL.YL2);
    // Rotating pedal crank arm
    const px = 35 + Math.cos(pedalAng) * 5.2;
    const py = 43 + Math.sin(pedalAng) * 5.2;
    line(35, 43, px, py, COL.CH3, 1.8);
    rect(px - 2.5, py - 1, 5, 2, (x, y, i, j) => j === 0 ? COL.TR2 : COL.TR0);
    put(35, 43, COL.CH3);
    flush(COL.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_city_bicycle_16bit;
}
]);
