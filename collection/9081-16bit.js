window.pixelBatch("9081-16bit",[
function(){
const play_dartboard_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#231626"),
    wd0: c32("#3b1d19"),
    wd1: c32("#5c2d20"),
    wd2: c32("#804328"),
    wd3: c32("#a86238"),
    wd4: c32("#d18c54"),
    bk0: c32("#1e1b28"),
    bk1: c32("#2f2b3d"),
    bk2: c32("#454057"),
    bk3: c32("#625b78"),
    cr0: c32("#c4b69d"),
    cr1: c32("#dfd3b9"),
    cr2: c32("#f4ebd8"),
    cr3: c32("#fffaf0"),
    rd0: c32("#6e1424"),
    rd1: c32("#a81e30"),
    rd2: c32("#d9323e"),
    rd3: c32("#ff645e"),
    rd4: c32("#ffa08c"),
    gn0: c32("#114732"),
    gn1: c32("#1c754b"),
    gn2: c32("#2ca865"),
    gn3: c32("#64d482"),
    mt0: c32("#4a5368"),
    mt1: c32("#7c87a3"),
    mt2: c32("#b4bed6"),
    mt3: c32("#e8effc"),
    gd0: c32("#8f5e19"),
    gd1: c32("#c9942a"),
    gd2: c32("#f2c84b"),
    gd3: c32("#fff09e"),
    W: c32("#ffffff"),
    gl: c32("#ffe87a")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }

  const CX = 28;
  const CY = 36;
  const SX = 0.88;
  const SY = 0.96;

  // Pre-render the static board into a buffer
  const boardBuf = new Uint32Array(S * S);

  function setB(x, y, col) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    boardBuf[y * S + x] = col;
  }

  function buildBoard() {
    boardBuf.fill(0);
    // 3/4 rim thickness behind board toward right-bottom
    for (let y = 5; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const dx = (x - (CX + 4.2)) / (24.4 * SX);
        const dy = (y - (CY + 1.5)) / (24.4 * SY);
        const d = Math.hypot(dx, dy);
        if (d <= 1.0) {
          const ang = Math.atan2(dy, dx);
          const shade = -0.35 * dx - 0.45 * dy + 0.2 * Math.cos(ang * 2);
          let col = C.wd0;
          if (shade > 0.28) col = C.wd2;
          else if (shade > 0.0) col = C.wd1;
          else col = C.wd0;
          if (d > 0.93 && d < 0.98 && Math.sin(ang * 3 + 0.5) > 0.3) col = C.wd2;
          // Wood grain stripe
          if (((x + Math.round(Math.sin(y * 0.28) * 1.4)) & 3) === 0 && col === C.wd1) col = C.wd0;
          setB(x, y, col);
        }
      }
    }

    // Inner side rim brass/metal lip
    for (let y = 5; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const dx = (x - (CX + 2.4)) / (24.0 * SX);
        const dy = (y - (CY + 0.9)) / (24.0 * SY);
        const d = Math.hypot(dx, dy);
        if (d <= 1.0 && d > 0.89) {
          const light = -0.55 * dx - 0.7 * dy;
          let col = C.gd0;
          if (light > 0.5) col = C.gd2;
          else if (light > 0.05) col = C.gd1;
          setB(x, y, col);
        }
      }
    }

    // Main dartboard face
    for (let y = 5; y < S - 4; y++) {
      for (let x = 4; x < S - 4; x++) {
        const dx = (x - CX) / (23.8 * SX);
        const dy = (y - CY) / (23.8 * SY);
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;

        const r = d * 23.8;
        const light = -0.45 * dx - 0.55 * dy;
        let ang = Math.atan2(dy, dx) + Math.PI / 20;
        if (ang < 0) ang += Math.PI * 2;
        const seg = Math.floor(ang / (Math.PI * 2 / 20)) % 20;
        const segPhase = (ang / (Math.PI * 2 / 20)) - seg;
        const nearWire = (segPhase < 0.065 || segPhase > 0.935) && r > 4.2 && r <= 20.6;
        const even = (seg & 1) === 0;

        let col = C.bk1;
        if (r > 20.6) {
          // Outer black cabinet ring with beveled wood rim
          if (r > 22.3) {
            col = light > 0.48 ? C.wd4 : light > 0.12 ? C.wd3 : light > -0.25 ? C.wd2 : C.wd1;
          } else {
            col = light > 0.3 ? C.bk2 : light > -0.2 ? C.bk1 : C.bk0;
            // Subtle metallic marker pips every 20 deg on outer number ring
            if (r > 21.0 && r < 22.1 && Math.abs(segPhase - 0.5) < 0.12) {
              col = (seg & 1) === 0 ? C.mt3 : C.mt2;
            }
          }
        } else if (nearWire || Math.abs(r - 20.5) < 0.5 || Math.abs(r - 17.6) < 0.45 || Math.abs(r - 11.7) < 0.42 || Math.abs(r - 9.2) < 0.42) {
          col = light > 0.2 ? C.mt2 : C.mt1;
        } else if (r <= 2.35) {
          col = light > 0.1 ? C.rd3 : C.rd2;
        } else if (r <= 4.35) {
          if (Math.abs(r - 2.35) < 0.42 || Math.abs(r - 4.35) < 0.42) {
            col = C.mt2;
          } else {
            col = light > 0.0 ? C.gn2 : C.gn1;
          }
        } else if (r >= 17.6 && r <= 20.5) {
          // Double ring
          if (even) {
            col = light > 0.35 ? C.rd3 : light > -0.05 ? C.rd2 : C.rd1;
          } else {
            col = light > 0.35 ? C.gn3 : light > -0.05 ? C.gn2 : C.gn1;
          }
        } else if (r >= 9.2 && r <= 11.7) {
          // Triple ring
          if (even) {
            col = light > 0.3 ? C.rd3 : light > -0.08 ? C.rd2 : C.rd1;
          } else {
            col = light > 0.3 ? C.gn3 : light > -0.08 ? C.gn2 : C.gn1;
          }
        } else {
          // Pie wedges: crisp clean 2-tone stepped dark charcoal and warm cream
          if (even) {
            col = light > 0.25 ? C.bk3 : light > -0.18 ? C.bk2 : C.bk1;
          } else {
            col = light > 0.28 ? C.cr3 : light > -0.16 ? C.cr2 : C.cr1;
          }
        }
        setB(x, y, col);
      }
    }

    // Top-left rim highlight arc & rivets
    for (let i = 0; i < 4; i++) {
      const a = Math.PI * 0.25 + i * Math.PI * 0.5;
      const rx = Math.round(CX + Math.cos(a) * 23.0 * SX);
      const ry = Math.round(CY + Math.sin(a) * 23.0 * SY);
      setB(rx, ry, C.gd3);
      setB(rx + 1, ry, C.gd1);
    }

    // Subtle dark cast shadow from dart onto upper-right board face
    for (let i = 1; i < 16; i++) {
      const sx = Math.round(CX + i * 1.05);
      const sy = Math.round(CY - i * 0.15 + 2.2);
      if (boardBuf[sy * S + sx]) {
        const cur = boardBuf[sy * S + sx];
        if (cur === C.cr3 || cur === C.cr2) boardBuf[sy * S + sx] = C.cr0;
        else if (cur === C.cr1) boardBuf[sy * S + sx] = C.bk2;
        else if (cur === C.bk2 || cur === C.bk1) boardBuf[sy * S + sx] = C.bk0;
        else if (cur === C.rd2 || cur === C.rd3) boardBuf[sy * S + sx] = C.rd0;
        else if (cur === C.gn2 || cur === C.gn3) boardBuf[sy * S + sx] = C.gn0;
      }
    }

    // Auto 1px dark outline on board silhouette
    const copy = boardBuf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (!copy[idx]) {
          if (copy[idx - 1] || copy[idx + 1] || copy[idx - S] || copy[idx + S]) {
            boardBuf[idx] = C.K;
          }
        }
      }
    }
    // Slight thicker bottom-right silhouette crispness
    for (let y = 1; y < S - 2; y++) {
      for (let x = 1; x < S - 2; x++) {
        const idx = y * S + x;
        if (copy[idx] && !copy[idx + 1] && !copy[idx + S]) {
          if (y > CY) boardBuf[idx + S + 1] = C.K;
        }
      }
    }
  }

  buildBoard();

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function tline(x0, y0, x1, y1, col, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      if (w <= 1) tpx(x, y, col);
      else {
        const r = (w - 1) * 0.5;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy <= r * r + 0.25) tpx(x + dx, y + dy, col);
          }
        }
      }
    }
  }

  function tpoly(pts, fn) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1];
        const xj = pts[j][0], yj = pts[j][1];
        if ((yi <= y + 0.01) !== (yj <= y + 0.01)) {
          xs.push(xi + (y + 0.01 - yi) * (xj - xi) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          tpx(x, y, fn(x, y));
        }
      }
    }
  }

  function flushTmp(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) {
          buf[idx] = tmp[idx];
        } else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) {
          buf[idx] = edge;
        }
      }
    }
    tmp.fill(0);
  }

  function twinkle(x, y, r, col) {
    if (r <= 0) return;
    buf[y * S + x] = C.W;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : C.W;
      if (x - k > 2) buf[y * S + x - k] = c;
      if (x + k < S - 2) buf[y * S + x + k] = c;
      if (y - k > 2) buf[(y - k) * S + x] = c;
      if (y + k < S - 2) buf[(y + k) * S + x] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(boardBuf);

    // Damped twang wobble for the dart flight (two subtle cycles per 48f)
    let wob = 0;
    if (f < 24) {
      wob = Math.exp(-f * 0.14) * Math.sin(f * 1.45) * 0.20;
    } else {
      const f2 = f - 24;
      wob = Math.exp(-f2 * 0.17) * Math.sin(f2 * 1.35) * 0.11;
    }

    // Pivot right at bullseye tip
    const baseAng = -0.68; // upper-right
    const ang = baseAng + wob;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const vx = -uy, vy = ux; // perpendicular (pointing down-right)

    function pt(s, n) {
      return [CX + ux * s + vx * n, CY + uy * s + vy * n];
    }

    // Red flight wings (layered around shaft)
    tmp.fill(0);
    // Upper flight wing
    const fu0 = pt(19.5, -0.5);
    const fu1 = pt(25.5, -7.8);
    const fu2 = pt(35.0, -7.2);
    const fu3 = pt(36.2, -0.8);
    tpoly([fu0, fu1, fu2, fu3], (x, y) => {
      const ds = (x - CX) * ux + (y - CY) * uy;
      const dn = (x - CX) * vx + (y - CY) * vy;
      if (ds < 23 && dn < -3) return C.rd4;
      if (dn < -5.2) return C.rd3;
      if (ds > 32) return C.rd1;
      return C.rd2;
    });
    // Crisp fold line on upper wing
    const fuh0 = pt(22, -4.2), fuh1 = pt(33, -4.5);
    tline(fuh0[0], fuh0[1], fuh1[0], fuh1[1], C.rd4, 1);

    // Lower flight wing (darker shaded underside)
    const fl0 = pt(19.5, 0.5);
    const fl1 = pt(25.5, 7.6);
    const fl2 = pt(35.0, 6.8);
    const fl3 = pt(36.2, 0.8);
    tpoly([fl0, fl1, fl2, fl3], (x, y) => {
      const ds = (x - CX) * ux + (y - CY) * uy;
      const dn = (x - CX) * vx + (y - CY) * vy;
      if (dn > 4.6) return C.rd0;
      if (ds > 31) return C.rd1;
      return C.rd2;
    });
    const flh0 = pt(22.5, 3.8), flh1 = pt(33, 4.0);
    tline(flh0[0], flh0[1], flh1[0], flh1[1], C.rd1, 1);

    // Rear notch tail fin glint
    const tipRear = pt(36.8, 0);
    const midTail = pt(21, 0);
    tline(midTail[0], midTail[1], tipRear[0], tipRear[1], C.bk1, 2);
    tline(pt(21, -0.5)[0], pt(21, -0.5)[1], pt(35.5, -0.5)[0], pt(35.5, -0.5)[1], C.mt2, 1);

    // Steel tip needle stuck inside bullseye
    tline(pt(0, 0)[0], pt(0, 0)[1], pt(5.5, 0)[0], pt(5.5, 0)[1], C.mt3, 1.8);

    // Ribbed metallic barrel (gold & chrome bands)
    for (let s = 5.5; s <= 15.8; s += 0.5) {
      const w = s < 7.2 ? 2.4 : s < 13.8 ? 3.2 : 2.3;
      const grip = (s > 7.5 && s < 13.2 && ((Math.floor(s) & 1) === 0));
      const pTop = pt(s, -w * 0.48);
      const pBot = pt(s, w * 0.48);
      tline(pTop[0], pTop[1], pBot[0], pBot[1], grip ? C.gd1 : C.mt2, 1);
      tpx(pt(s, -w * 0.35)[0], pt(s, -w * 0.35)[1], grip ? C.gd3 : C.mt3);
      tpx(pt(s, w * 0.4)[0], pt(s, w * 0.4)[1], grip ? C.gd0 : C.mt0);
    }

    // Specular glint sliding along barrel
    const glS = 6.0 + ((f % 24) / 24) * 10.0;
    const glP = pt(glS, -0.8);
    tpx(glP[0], glP[1], C.W);

    // Dark shaft connecting barrel to flight
    const sh0 = pt(15.8, 0), sh1 = pt(21.2, 0);
    tline(sh0[0], sh0[1], sh1[0], sh1[1], C.bk2, 2);
    tline(pt(15.8, -0.5)[0], pt(15.8, -0.5)[1], pt(21.2, -0.5)[0], pt(21.2, -0.5)[1], C.mt2, 1);

    // Gold ferrule ring at flight base
    const fr0 = pt(19.2, -1.5), fr1 = pt(19.2, 1.5);
    tline(fr0[0], fr0[1], fr1[0], fr1[1], C.gd2, 1.3);

    flushTmp(C.K);

    // Impact ring / pin dot right where needle pierces bullseye
    buf[CY * S + CX] = C.mt0;
    buf[(CY + 1) * S + CX] = C.K;

    // Animated twinkles on bullseye & flight edge
    if (f < 8) {
      const r = [1, 2, 3, 2, 2, 1, 1, 0][f];
      twinkle(CX - 3, CY - 2, r, C.gl);
    }
    if (f >= 24 && f < 31) {
      const r = [0, 1, 2, 2, 1, 1, 0][f - 24];
      twinkle(CX + 2, CY + 2, r, C.gl);
    }
    if (f >= 10 && f < 17) {
      const r = [0, 1, 2, 3, 2, 1, 0][f - 10];
      twinkle(50, 12, r, C.W);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_dartboard_16bit;
},
function(){
const play_jigsaw_puzzle_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#231626");
  const W = c32("#ffffff");
  const GL = c32("#fff08a");

  // Color ramps: [deepSide, side, shadow, mid, bright, spec]
  const RAMPS = {
    red:    [c32("#5e1022"), c32("#8f1a2d"), c32("#bf2836"), c32("#e84246"), c32("#ff7364"), c32("#ffc0b0")],
    blue:   [c32("#122b59"), c32("#1c488a"), c32("#2568bd"), c32("#3692e8"), c32("#6bc0ff"), c32("#c4ebff")],
    green:  [c32("#0f452e"), c32("#196b45"), c32("#249458"), c32("#36bd69"), c32("#6de084"), c32("#c4ffbe")],
    yellow: [c32("#7a440d"), c32("#a86513"), c32("#d6911c"), c32("#f7be2c"), c32("#ffe063"), c32("#fff8c2")]
  };

  // Smooth jigsaw piece membership test in local tile coordinates [0..W] x [0..H]
  // side values: 0 = flat, +1 = knob sticking OUT, -1 = socket curving IN
  const PW = 21;
  const PH = 20;
  const TH = 5; // 3D cardboard bevel thickness downward-right

  function edgeOffset(t, type) {
    // t in [0..1] along edge, returns signed perpendicular offset in pixels (+outward)
    if (type === 0) return 0;
    const d = t - 0.5;
    // Classic narrow neck + plump circular knob
    const neck = Math.exp(-Math.pow(d / 0.13, 2)) * 2.1;
    const bulb = Math.exp(-Math.pow(d / 0.18, 2)) * 4.4;
    const val = Math.max(neck, bulb);
    return type * val;
  }

  function inPiece(lx, ly, topT, rightT, botT, leftT) {
    // Check base square + circular knobs/sockets
    const tx = lx / PW;
    const ty = ly / PH;
    const cx = PW * 0.5;
    const cy = PH * 0.5;
    const knobR = 4.6;
    const knobD = 4.0;
    const neckW = 2.6;

    // Start inside base rect
    let inside = lx >= 0 && lx <= PW && ly >= 0 && ly <= PH;

    function addTab(distX, distY, outDist, isHoriz) {
      // distX along edge, distY outward from edge
      const rad = Math.hypot(distX, distY - outDist);
      if (rad <= knobR) return true;
      if (distY >= -0.5 && distY <= outDist && Math.abs(distX) <= neckW) return true;
      return false;
    }

    function subSocket(distX, distY, inDist) {
      // Subtract concave socket inside piece
      const rad = Math.hypot(distX, distY - inDist);
      if (rad <= knobR - 0.15) return true;
      if (distY >= -0.5 && distY <= inDist && Math.abs(distX) <= neckW + 0.15) return true;
      return false;
    }

    if (topT === 1 && addTab(lx - cx, -ly, knobD)) inside = true;
    if (botT === 1 && addTab(lx - cx, ly - PH, knobD)) inside = true;
    if (leftT === 1 && addTab(ly - cy, -lx, knobD)) inside = true;
    if (rightT === 1 && addTab(ly - cy, lx - PW, knobD)) inside = true;

    if (topT === -1 && subSocket(lx - cx, ly, knobD)) inside = false;
    if (botT === -1 && subSocket(lx - cx, PH - ly, knobD)) inside = false;
    if (leftT === -1 && subSocket(ly - cy, lx, knobD)) inside = false;
    if (rightT === -1 && subSocket(ly - cy, PW - lx, knobD)) inside = false;

    // Softly round outer corners only where both adjacent sides are flat
    const r = 3.2;
    if (inside && topT === 0 && leftT === 0 && lx < r && ly < r && Math.hypot(lx - r, ly - r) > r) inside = false;
    if (inside && topT === 0 && rightT === 0 && lx > PW - r && ly < r && Math.hypot(lx - (PW - r), ly - r) > r) inside = false;
    if (inside && botT === 0 && leftT === 0 && lx < r && ly > PH - r && Math.hypot(lx - r, ly - (PH - r)) > r) inside = false;
    if (inside && botT === 0 && rightT === 0 && lx > PW - r && ly > PH - r && Math.hypot(lx - (PW - r), ly - (PH - r)) > r) inside = false;

    void tx; void ty; void edgeOffset;
    return inside;
  }

  function makeMask(topT, rightT, botT, leftT) {
    const pad = 7;
    const w = PW + pad * 2;
    const h = PH + pad * 2;
    const m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (inPiece(x - pad, y - pad, topT, rightT, botT, leftT)) {
          m[y * w + x] = 1;
        }
      }
    }
    return { w, h, pad, m };
  }

  // Exact matching edges!
  // TL(red): right=+1, bot=-1
  // TR(blue): left=-1, bot=+1
  // BL(green): top=+1, right=+1
  // BR(yellow): top=-1, left=-1
  const PIECES = {
    red:    makeMask(0,  1, -1,  0),
    blue:   makeMask(0,  0,  1, -1),
    green:  makeMask(1,  1,  0,  0),
    yellow: makeMask(-1, 0,  0, -1)
  };

  function drawPiece(key, ox, oy, lift) {
    const P = PIECES[key];
    const R = RAMPS[key];
    const { w, h, pad, m } = P;
    tmp.fill(0);

    // 1. Cardboard thickness extrusion downward (+0.35x, +y)
    for (let d = TH; d >= 1; d--) {
      const dx = Math.round(d * 0.25);
      const dy = d;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (!m[y * w + x]) continue;
          const sx = ox - pad + x + dx;
          const sy = oy - pad + y + dy;
          if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) continue;
          tmp[sy * S + sx] = d >= TH - 1 ? R[0] : (x < w * 0.48 ? R[1] : R[0]);
        }
      }
    }

    // 2. Top glossy face with bevel edge + directional shading
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (!m[y * w + x]) continue;
        const sx = ox - pad + x;
        const sy = oy - pad + y;
        if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) continue;

        const nU = y > 0 && m[(y - 1) * w + x];
        const nD = y < h - 1 && m[(y + 1) * w + x];
        const nL = x > 0 && m[y * w + x - 1];
        const nR = x < w - 1 && m[y * w + x + 1];

        let col = R[3];
        const u = (x - pad) / PW;
        const v = (y - pad) / PH;
        const shade = (1 - u) * 0.45 + (1 - v) * 0.55;

        if (!nU || !nL) {
          // Bright crisp top-left bevel
          col = (!nU && !nL) ? R[5] : R[4];
        } else if (!nD || !nR) {
          // Deeper bottom-right rim bevel
          col = R[2];
        } else if (lift > 0 && shade > 0.72) {
          col = R[4];
        } else if (shade > 0.65) {
          col = R[4];
        } else if (shade > 0.25) {
          col = R[3];
        } else {
          col = R[2];
        }

        // Cute diagonal glossy specular pill near upper-left corner of piece
        if ((x - pad) >= 4 && (x - pad) <= 8 && (y - pad) >= 3 && (y - pad) <= 5) {
          if ((x - pad) + (y - pad) >= 7 && (x - pad) + (y - pad) <= 10) col = R[5];
        }
        if ((x - pad) === 3 && (y - pad) === 7) col = R[5];

        tmp[sy * S + sx] = col;
      }
    }

    // 3. Flush piece with crisp dark outline into main buffer
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) {
          buf[idx] = tmp[idx];
        } else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) {
          buf[idx] = K;
        }
      }
    }
  }

  function star(x, y, r, col) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = W;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : W;
      if (x - k > 2) buf[y * S + x - k] = c;
      if (x + k < S - 2) buf[y * S + x + k] = c;
      if (y - k > 2) buf[(y - k) * S + x] = c;
      if (y + k < S - 2) buf[(y + k) * S + x] = c;
    }
  }

  function snapLines(cx, cy, t) {
    // Radiating tiny crisp white/gold snap burst ticks
    const d0 = 3 + t * 2;
    const d1 = d0 + (t < 3 ? 2 : 1);
    const dirs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (const [dx, dy] of dirs) {
      for (let k = d0; k <= d1; k++) {
        const px = Math.round(cx + dx * k);
        const py = Math.round(cy + dy * k);
        if (px > 3 && py > 3 && px < S - 3 && py < S - 3) {
          buf[py * S + px] = k === d0 ? W : GL;
        }
      }
    }
  }

  // Base origin of 2x2 puzzle cluster
  const BX = 11;
  const BY = 18;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Compute Blue piece offset (dx, dy) over 48 frames
    // 0..9: hovering up-right waiting
    // 10..17: smoothly slides in with ease-in
    // 18..20: snaps into place with tiny bounce!
    // 21..35: seated snugly, sparkling
    // 36..44: glides back out up-right
    // 45..47: gentle hover loop reset
    let offX = 0, offY = 0, clusterBump = 0, lift = 0;
    if (f <= 9) {
      const hov = Math.sin(f * Math.PI / 9);
      offX = 7;
      offY = -8 - Math.round(hov * 1.6);
      lift = 1;
    } else if (f <= 17) {
      const t = (f - 9) / 8;
      const e = 1 - Math.pow(1 - t, 2.2);
      offX = Math.round(7 * (1 - e));
      offY = Math.round(-8 * (1 - e));
      lift = offX > 1 ? 1 : 0;
    } else if (f <= 20) {
      offX = 0;
      offY = 0;
      clusterBump = f === 18 ? 1 : 0;
    } else if (f <= 35) {
      offX = 0;
      offY = 0;
    } else if (f <= 44) {
      const t = (f - 35) / 9;
      const e = t * t * (3 - 2 * t);
      offX = Math.round(7 * e);
      offY = Math.round(-8 * e);
      lift = offX > 1 ? 1 : 0;
    } else {
      const hov = Math.sin((f - 44) * Math.PI / 6);
      offX = 7;
      offY = -8 + Math.round(hov * 0.6);
      lift = 1;
    }

    const by = BY + clusterBump;

    // Slight pre-snap subtle separation (1px seam) makes pieces pop crisply even when joined
    // Render back-to-front (top row first, then bottom row so bottom tabs/bevels layer cleanly)
    const gap = (f >= 18 && f <= 35) ? 0 : 1;

    // Drop a subtle dark contact shadow onto the red/yellow neighbor when blue hovers closely
    drawPiece("red", BX - gap, by - gap, 0);
    // Yellow underneath blue's bottom tab when hovering, then blue above it!
    drawPiece("green", BX - gap, by + PH + gap, 0);
    drawPiece("yellow", BX + PW + gap, by + PH + gap, 0);

    // Draw hovering blue piece slightly higher & right (or snapped snugly!)
    if (offX > 0 || offY < 0) {
      // Soft dark contact shadow on empty slot edge
      drawPiece("blue", BX + PW + gap + offX, by - gap + offY, lift);
    } else {
      // Draw cleanly snapped with crisp white flash on snap frame
      drawPiece("blue", BX + PW, by, 0);
      if (f === 18 || f === 19) {
        // Brief bright gleam along the blue piece seams
        for (let y = by + 2; y <= by + PH - 2; y++) {
          if (y % 2 === 0 || f === 18) buf[y * S + (BX + PW)] = W;
        }
        for (let x = BX + PW + 1; x <= BX + PW * 2 - 2; x++) {
          if (x % 2 === 0 || f === 18) buf[(by + PH) * S + x] = W;
        }
      }
    }

    // Snap impact lines right at the seam corner
    if (f >= 18 && f <= 22) {
      snapLines(BX + PW + 1, by + 3, f - 18);
    }

    // Gleaming twinkle stars across the pieces
    if (f >= 19 && f <= 27) {
      const r = [1, 2, 3, 4, 3, 2, 1, 1, 0][f - 19];
      star(BX + PW + 13, by + 7, r, GL);
    }
    if (f >= 23 && f <= 31) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0, 0][f - 23];
      star(BX + 8, by + 10, r, W);
    }
    if (f >= 27 && f <= 34) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][f - 27];
      star(BX + PW + 11, by + PH + 11, r, GL);
    }
    if (f >= 2 && f <= 8) {
      const r = [0, 1, 2, 2, 1, 1, 0][f - 2];
      star(BX + PW + 14 + offX, by + 6 + offY, r, W);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_jigsaw_puzzle_16bit;
},
function(){
const play_pinwheel_rainbow_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const W = c32("#ffffff");
  const wd0 = c32("#542e1b"), wd1 = c32("#804a29"), wd2 = c32("#b3733e"), wd3 = c32("#e0a868");
  const gd0 = c32("#996215"), gd1 = c32("#d99c25"), gd2 = c32("#ffd44d"), gd3 = c32("#fff3a3");

  // 6 rainbow blades: [darkBack, midBack, midFront, brightFront, highlight]
  const BLADES = [
    [c32("#7d1629"), c32("#b52236"), c32("#e83d46"), c32("#ff7466"), c32("#ffc2b5")], // Red
    [c32("#8c370f"), c32("#c45516"), c32("#f27c22"), c32("#ffab47"), c32("#ffe0a3")], // Orange
    [c32("#8c610d"), c32("#c79318"), c32("#f5c72e"), c32("#ffe466"), c32("#fff9bd")], // Yellow
    [c32("#104d34"), c32("#1a7d4c"), c32("#2ab060"), c32("#66dc82"), c32("#c2ffcb")], // Green
    [c32("#133066"), c32("#1e509e"), c32("#2e7ee6"), c32("#6bbbff"), c32("#c4ebff")], // Blue
    [c32("#3d1b63"), c32("#5e2d94"), c32("#8b4bd1"), c32("#b980ff"), c32("#e6ccff")]  // Purple
  ];

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function tpoly(pts, fn) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1];
        const xj = pts[j][0], yj = pts[j][1];
        if ((yi <= y + 0.01) !== (yj <= y + 0.01)) {
          xs.push(xi + (y + 0.01 - yi) * (xj - xi) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          tpx(x, y, fn(x, y));
        }
      }
    }
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  function rotPt(cx, cy, lx, ly, ca, sa) {
    return [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
  }

  function drawStick(bx, by) {
    tmp.fill(0);
    // Wooden dowel stick with subtle perspective bevel and end knob
    const x0 = bx - 2;
    for (let y = by; y <= 58; y++) {
      tpx(x0, y, wd0);
      tpx(x0 + 1, y, (y % 7 === 0) ? wd1 : wd2);
      tpx(x0 + 2, y, (y % 5 === 2) ? wd2 : wd3);
      tpx(x0 + 3, y, (y % 6 === 0) ? wd0 : wd1);
      tpx(x0 + 4, y, wd0);
    }
    // Rounded bottom wood end cap
    for (let y = 58; y <= 60; y++) {
      const w = y === 60 ? 1 : 2;
      for (let dx = -w; dx <= w; dx++) {
        tpx(bx + dx, y, dx < 0 ? wd2 : dx === 0 ? wd1 : wd0);
      }
    }
    // Decorative brass ferrule band near the hub
    for (let y = by + 13; y <= by + 16; y++) {
      tpx(x0, y, gd0);
      tpx(x0 + 1, y, gd2);
      tpx(x0 + 2, y, y === by + 14 ? gd3 : gd2);
      tpx(x0 + 3, y, gd1);
      tpx(x0 + 4, y, gd0);
    }
    flush(K);
  }

  function drawBlade(cx, cy, ang, ramp) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // Outer flat back wing (slightly darker folded paper behind curl)
    const back = [
      rotPt(cx, cy, 0.5, 0.0, ca, sa),
      rotPt(cx, cy, 10.6, -12.0, ca, sa),
      rotPt(cx, cy, 20.8, -6.0, ca, sa),
      rotPt(cx, cy, 17.8, 3.4, ca, sa),
      rotPt(cx, cy, 5.6, 2.6, ca, sa)
    ];

    // Inner curled pocket wing (bright curved origami flap folded to hub)
    const front = [
      rotPt(cx, cy, 0.0, 0.0, ca, sa),
      rotPt(cx, cy, 8.5, 5.9, ca, sa),
      rotPt(cx, cy, 16.4, 3.3, ca, sa),
      rotPt(cx, cy, 17.8, -1.1, ca, sa),
      rotPt(cx, cy, 11.8, -4.1, ca, sa),
      rotPt(cx, cy, 4.8, -2.2, ca, sa)
    ];

    tmp.fill(0);
    tpoly(back, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const lx = dx * ca + dy * sa;
      const ly = -dx * sa + dy * ca;
      if (dist > 17.5) return ly < -2 ? ramp[2] : ramp[1];
      if (ly < -6) return ramp[1];
      return lx > 10 ? ramp[1] : ramp[0];
    });
    // Fold crease edge inside back wing
    const b1 = rotPt(cx, cy, 4, 1, ca, sa);
    const b2 = rotPt(cx, cy, 19.5, -5.8, ca, sa);
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      tpx(b1[0] + (b2[0] - b1[0]) * t, b1[1] + (b2[1] - b1[1]) * t, ramp[0]);
    }
    flush(K);

    // Front folded cone flap layered over back wing with dark edge
    tmp.fill(0);
    tpoly(front, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const lx = dx * ca + dy * sa;
      const ly = -dx * sa + dy * ca;
      if (ly < -1.8 && lx > 7 && lx < 16) return ramp[4];
      if (ly < 1.2) return ramp[3];
      if (ly < 4.2) return ramp[2];
      return ramp[1];
    });
    // Specular paper curl highlight arc
    for (let i = 0; i < 12; i++) {
      const t = i / 11;
      const px = 4 + t * 13;
      const py = -1.8 - Math.sin(t * Math.PI) * 2.1;
      const rp = rotPt(cx, cy, px, py, ca, sa);
      tpx(rp[0], rp[1], ramp[4]);
    }
    flush(K);
  }

  function drawHub(cx, cy) {
    tmp.fill(0);
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) continue;
        let col = gd1;
        const l = -0.5 * dx - 0.6 * dy;
        if (d > 3.1) col = gd0;
        else if (l > 2.2) col = W;
        else if (l > 0.6) col = gd3;
        else if (l > -1.0) col = gd2;
        else col = gd0;
        tpx(cx + dx, cy + dy, col);
      }
    }
    flush(K);
  }

  function drawWindLine(x, y, len, col) {
    for (let i = 0; i < len; i++) {
      const px = Math.round(x + i);
      const py = Math.round(y);
      if (px > 3 && px < S - 3 && py > 3 && py < S - 3 && !buf[py * S + px]) {
        buf[py * S + px] = col;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);

    // Subtle breeze sway on whole head/stick
    const bobY = Math.round(Math.sin(f * Math.PI * 2 / 18) * 0.6);
    const cx = 34;
    const cy = 29 + bobY;

    drawStick(cx, cy);

    // Continuous smooth rotation: 6 blades over 36 frames = full 360° seamless loop
    const baseAng = f * Math.PI * 2 / 36;
    // Draw blades back-to-front so overlapping origami folds remain crisp
    for (let i = 0; i < 6; i++) {
      const a = baseAng + i * (Math.PI * 2 / 6);
      drawBlade(cx, cy, a, BLADES[i]);
    }

    drawHub(cx, cy);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_pinwheel_rainbow_16bit;
},
function(){
const med_penlight_doc_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#1e1b2e"),
    sl0: c32("#3b445c"),
    sl1: c32("#5f6c8a"),
    sl2: c32("#8f9dba"),
    sl3: c32("#c2cde3"),
    sl4: c32("#edf2fc"),
    bl0: c32("#184578"),
    bl1: c32("#2572ba"),
    bl2: c32("#4aa6f0"),
    bl3: c32("#99d7ff"),
    lt0: c32("#8ab8e6"),
    lt1: c32("#b7daf7"),
    lt2: c32("#dcf0ff"),
    lt3: c32("#f2f9ff"),
    lt4: c32("#fffbe6"),
    W: c32("#ffffff"),
    gl: c32("#fff2a8"),
    gn: c32("#4fd69b")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  // Diagonal axis from tail (bottom-left) to tip (center-upper-right)
  const TX = 11, TY = 56;
  const ANG = -0.78; // 45 deg up-right
  const UX = Math.cos(ANG), UY = Math.sin(ANG);
  const VX = -UY, VY = UX; // perpendicular pointing down-right

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  function star(x, y, r, col) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = C.W;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : C.W;
      if (x - k > 2) buf[y * S + x - k] = c;
      if (x + k < S - 2) buf[y * S + x + k] = c;
      if (y - k > 2) buf[(y - k) * S + x] = c;
      if (y + k < S - 2) buf[(y + k) * S + x] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);

    // Light brightness cycle: starts lit cleanly at frame 0, pulses brightly, clicks & blooms!
    let power = 0.78;
    let btnPress = 0;
    if (f < 8) {
      // Soft steady glow then quick click press at f=6..7
      power = 0.68 + 0.12 * Math.sin(f * Math.PI / 8);
      if (f >= 6) btnPress = 1.6;
    } else if (f < 16) {
      // Bright bloom flare
      const t = (f - 8) / 8;
      power = 0.8 + 0.25 * Math.sin(t * Math.PI * 0.65);
      btnPress = 1.2;
    } else if (f < 28) {
      // Gentle calm examination beam pulse
      power = 0.90 + 0.10 * Math.sin((f - 16) * Math.PI * 2 / 12);
    } else {
      // Soft dim back to f=0 value
      const t = (f - 28) / 8;
      power = 0.90 - 0.22 * t;
    }

    // 1. Project soft white light cone from lens tip (s = 33) outward
    const beamLen = 28 + Math.round(power * 9); // stays safely inside margin!
    tmp.fill(0);
    for (let y = 4; y < S - 10; y++) {
      for (let x = 22; x < S - 4; x++) {
        const dx = x - TX;
        const dy = y - TY;
        const s = dx * UX + dy * UY;
        const v = dx * VX + dy * VY;
        const ds = s - 33.5;
        if (ds < 0 || ds > beamLen) continue;
        const maxHalf = 4.2 + ds * 0.44;
        if (Math.abs(v) > maxHalf) continue;

        const rFrac = Math.abs(v) / maxHalf;
        const lFrac = ds / beamLen;
        const intensity = power * (1.0 - lFrac * 0.72) * (1.0 - rFrac * 0.62);
        const d = bd(x, y) - 0.5;
        const iv = intensity + d * 0.18;

        // Soft opaque Bayer edge fade so beam looks airy yet crisp
        if (lFrac > 0.88 && bd(x, y) > (1 - lFrac) / 0.12 * 1.15) continue;
        if (rFrac > 0.86 && bd(x, y) > (1 - rFrac) / 0.14 * 1.15) continue;

        let col = C.lt1;
        if (iv > 0.68) col = C.W;
        else if (iv > 0.52) col = C.lt4;
        else if (iv > 0.36) col = C.lt3;
        else if (iv > 0.22) col = C.lt2;
        else if (iv > 0.10) col = C.lt1;
        else col = C.lt0;
        tpx(x, y, col);
      }
    }
    // Delicate cool-blue halo border around light cone so it reads well on white backgrounds too
    for (let y = 3; y < S - 9; y++) {
      for (let x = 21; x < S - 3; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) {
          buf[idx] = C.lt0;
        }
      }
    }
    tmp.fill(0);

    // 2. Penlight metallic body (drawn cleanly over cone root)
    for (let y = 20; y < S - 4; y++) {
      for (let x = 4; x < 46; x++) {
        const dx = x - TX;
        const dy = y - TY;
        const s = dx * UX + dy * UY;
        const v = dx * VX + dy * VY;

        // Click button at tail end (s from -2.5 to 1.5)
        const sStart = btnPress;
        if (s >= -2.5 + sStart && s <= 2.2 && Math.abs(v) <= 2.4) {
          let col = v < -0.5 ? C.bl3 : v < 0.8 ? C.bl2 : C.bl0;
          tpx(x, y, col);
          continue;
        }

        // Main cylindrical silver barrel (s from 2.2 to 29.0)
        if (s >= 2.2 && s <= 29.0) {
          const half = s > 26.8 ? 4.3 : s < 3.8 ? 3.8 : 4.0;
          if (Math.abs(v) <= half) {
            const nv = v / half; // -1 = top-left lit edge, +1 = bottom-right shaded edge
            let col = C.sl2;
            // Specular cylindrical reflection band along upper-left side
            if (nv < -0.48) col = C.sl4;
            else if (nv < -0.15) col = C.sl3;
            else if (nv < 0.28) col = C.sl2;
            else if (nv < 0.68) col = C.sl1;
            else col = C.sl0;

            // Blue medical accent ring near rear
            if (s >= 6.8 && s <= 9.2) {
              col = nv < -0.3 ? C.bl3 : nv < 0.2 ? C.bl2 : nv < 0.65 ? C.bl1 : C.bl0;
            }
            // Subtle crisp white medical cross mark band mid-body
            if (s >= 13.0 && s <= 18.0 && Math.abs(v) <= 2.1) {
              const dsCross = Math.abs(s - 15.5);
              if ((dsCross <= 0.7 && Math.abs(v) <= 1.8) || (dsCross <= 1.8 && Math.abs(v) <= 0.7)) {
                col = C.bl2;
              }
            }
            // Ribbed knurled grip rings near front
            if (s >= 21.0 && s <= 25.4 && ((Math.floor(s * 1.1) & 1) === 0)) {
              col = nv < -0.3 ? C.sl3 : nv < 0.25 ? C.sl1 : C.sl0;
            }
            // Collar seam shadow right before head bevel
            if (s >= 26.4 && s <= 27.1) col = C.sl0;
            tpx(x, y, col);
            continue;
          }
        }

        // Tapered chrome head cap (s from 29.0 to 33.4)
        if (s > 29.0 && s <= 33.4) {
          const half = 4.3 + (s - 29.0) * 0.28;
          if (Math.abs(v) <= half) {
            const nv = v / half;
            let col = nv < -0.45 ? C.sl4 : nv < -0.08 ? C.sl3 : nv < 0.4 ? C.sl2 : C.sl0;
            if (s >= 32.0) col = nv < 0 ? C.W : C.lt2;
            tpx(x, y, col);
            continue;
          }
        }

        // Pocket clip riding along upper-left edge of barrel
        if (s >= 4.0 && s <= 19.5 && v >= -6.9 && v <= -4.4) {
          if (s <= 5.6 || v <= -5.2) {
            let col = v < -5.9 ? C.sl4 : C.sl2;
            if (s > 17.6) col = C.sl3; // rounded clip ball tip
            tpx(x, y, col);
          }
        }
        // Clip attachment bridge near tail
        if (s >= 3.6 && s <= 6.2 && v >= -5.2 && v <= -3.4) {
          tpx(x, y, C.sl1);
        }
      }
    }

    // Glowing rounded bulb lens peeking at tip
    for (let y = 18; y < 44; y++) {
      for (let x = 22; x < 48; x++) {
        const dx = x - (TX + UX * 33.2);
        const dy = y - (TY + UY * 33.2);
        const s = dx * UX + dy * UY;
        const v = dx * VX + dy * VY;
        if (s >= -0.6 && s <= 2.3 && (s * s * 0.9 + v * v * 0.16) <= 3.6) {
          tpx(x, y, s > 0.6 ? C.W : C.lt4);
        }
      }
    }

    flush(C.K);

    // Subtle animated beam sparkle motes & tip lens flare
    if (f >= 8 && f <= 16) {
      const r = [1, 2, 4, 3, 2, 2, 1, 1, 0][f - 8];
      star(37, 29, r, C.gl);
    }
    const m1 = 6 + ((f * 1.1) % 18);
    star(37 + Math.round(UX * m1 - VX * 2), 30 + Math.round(UY * m1 - VY * 2), (f % 12 < 3) ? 1 : 0, C.lt4);
    const m2 = 10 + ((f * 0.9 + 7) % 16);
    star(37 + Math.round(UX * m2 + VX * 4), 30 + Math.round(UY * m2 + VY * 4), ((f + 5) % 14 < 4) ? 1 : 0, C.W);
    if (f >= 20 && f <= 26) {
      const r = [0, 1, 2, 2, 1, 0, 0][f - 20];
      star(54, 15, r, C.gl);
    }

    // Traveling metal sheen pip on penlight barrel
    const glS = 5 + ((f % 36) / 36) * 23;
    const gx = Math.round(TX + UX * glS - VX * 2.2);
    const gy = Math.round(TY + UY * glS - VY * 2.2);
    if (gx > 3 && gy > 3 && gx < S - 3 && gy < S - 3) buf[gy * S + gx] = C.W;

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_penlight_doc_16bit;
},
function(){
const med_medicine_bag_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#231c2e"),
    p0: c32("#9ea8c4"),
    p1: c32("#c2cbe0"),
    p2: c32("#e1e7f5"),
    p3: c32("#f4f7fc"),
    p4: c32("#ffffff"),
    s0: c32("#637291"),
    s1: c32("#8f9fc0"),
    s2: c32("#b8c5de"),
    s3: c32("#dce4f5"),
    g0: c32("#0f5439"),
    g1: c32("#198553"),
    g2: c32("#2db86c"),
    g3: c32("#6ee093"),
    g4: c32("#c9ffd8"),
    mt0: c32("#4e5a73"),
    mt1: c32("#7d8ba8"),
    mt2: c32("#b0bdd6"),
    mt3: c32("#e0e8f7"),
    bl0: c32("#366ea6"),
    bl1: c32("#70b5f0"),
    bl2: c32("#bfe2ff"),
    gl: c32("#fff39e"),
    W: c32("#ffffff")
  };

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function tpoly(pts, fn) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1];
        const xj = pts[j][0], yj = pts[j][1];
        if ((yi <= y + 0.01) !== (yj <= y + 0.01)) {
          xs.push(xi + (y + 0.01 - yi) * (xj - xi) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          tpx(x, y, fn(x, y));
        }
      }
    }
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  function star(x, y, r, col) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = C.W;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : C.W;
      if (x - k > 2) buf[y * S + x - k] = c;
      if (x + k < S - 2) buf[y * S + x + k] = c;
      if (y - k > 2) buf[(y - k) * S + x] = c;
      if (y + k < S - 2) buf[(y + k) * S + x] = c;
    }
  }

  // Transform a point slightly rotating around bag bottom-center (34, 58)
  function xform(px, py, ang) {
    const cx = 34, cy = 58;
    const dx = px - cx, dy = py - cy;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    const sway = Math.sin(f * Math.PI * 2 / 48) * 0.055;
    const pillBob = Math.round(Math.sin(f * Math.PI * 2 / 24) * 1.1);
    const P = (x, y) => xform(x, y, sway);

    // 1. Back rim of open white paper bag mouth
    tmp.fill(0);
    tpoly([P(16, 18), P(48, 17), P(53, 21), P(50, 26), P(16, 25)], (x, y) => {
      return y < 21 ? C.p1 : C.s1;
    });
    // Dark inner pocket shadow inside the open mouth
    tpoly([P(18, 20), P(46, 19), P(48, 27), P(18, 27)], () => C.s0);
    flush(C.K);

    // 2. Foil tablet blister sheet peeking out of the open top!
    tmp.fill(0);
    const pyOff = pillBob - 1;
    const sheet = [
      P(23, 8 + pyOff),
      P(42, 6 + pyOff),
      P(45, 23 + pyOff),
      P(25, 24 + pyOff)
    ];
    tpoly(sheet, (x, y) => {
      const band = ((x - y * 0.8 + Math.floor(f * 0.6)) % 14 + 14) % 14;
      if (band < 2) return C.mt3;
      if (x < 30 || y < 11 + pyOff) return C.mt2;
      if (x > 40) return C.mt0;
      return C.mt1;
    });
    // Little domed glossy white tablets inside the blister pockets
    const pills = [[29.5, 13.5 + pyOff], [37.5, 12.2 + pyOff], [31.2, 20.8 + pyOff], [38.8, 19.6 + pyOff]];
    for (const [cx0, cy0] of pills) {
      const pc = P(cx0, cy0);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > 3.2) continue;
          let col = C.p3;
          if (d > 2.3) col = C.bl0;
          else if (dx < 0 && dy < 0) col = C.p4;
          else if (dx > 0.8 || dy > 0.8) col = C.bl1;
          else col = C.p3;
          tpx(pc[0] + dx, pc[1] + dy, col);
        }
      }
      // Subtle pill center score line
      tpx(pc[0] - 1, pc[1], C.p1);
      tpx(pc[0], pc[1], C.p1);
      tpx(pc[0] + 1, pc[1], C.p1);
    }
    flush(C.K);

    // 3. Paper bag side gusset (3D thickness on right side)
    tmp.fill(0);
    tpoly([P(48, 22), P(53, 21), P(54, 57), P(48, 60)], (x, y) => {
      return y < 30 ? C.p1 : (x > 50 ? C.p0 : C.s1);
    });
    // Diagonal gusset fold crease
    for (let k = 0; k < 34; k++) {
      const gp = P(51, 22 + k);
      tpx(gp[0], gp[1], k < 18 ? C.s1 : C.s0);
    }
    flush(C.K);

    // 4. Main front face of white medicine bag
    tmp.fill(0);
    const front = [P(15, 22), P(48, 22), P(49, 60), P(15, 60)];
    tpoly(front, (x, y) => {
      const rp = xform(x, y, -sway); // back to bag local coords
      const lx = rp[0], ly = rp[1];
      // Clean folded left highlight & lower-right cool paper shadow
      if (ly < 25) return C.p4;
      if (lx < 19) return C.p4;
      if (ly > 56) return C.p1;
      if (lx > 45) return C.p1;
      if (lx > 40 || ly > 52) return C.p2;
      // Subtle crisp mint-green top & bottom accent stripes (clean, zero text!)
      if (ly >= 26 && ly <= 27) return C.g2;
      if (ly >= 53 && ly <= 55) return C.g2;
      if (ly > 55 && ly <= 56) return C.g1;
      // Subtle minimalist blank ruled note lines beneath cross (no text)
      if ((ly === 47 || ly === 50) && lx >= 21 && lx <= 42) return C.p1;
      return C.p3;
    });

    // Embossed emerald green medical cross on center front
    const crossGleamPos = ((f % 36) / 36) * 26 - 6;
    for (let y = 29; y <= 45; y++) {
      for (let x = 23; x <= 41; x++) {
        const ax = Math.abs(x - 31.5);
        const ay = Math.abs(y - 37.5);
        const inCross = (ax <= 2.7 && ay <= 6.7) || (ax <= 6.7 && ay <= 2.7);
        if (!inCross) continue;
        const cp = P(x, y);
        const edge = (ax > 1.8 && ay > 1.8) || ax > 5.8 || ay > 5.8;
        let col = C.g2;
        if (edge && (x > 33 || y > 39)) col = C.g0;
        else if (x < 28 || y < 33) col = C.g3;
        else if (edge) col = C.g1;

        // Traveling sparkle band across cross
        const diag = (x - 24) + (y - 30);
        if (f < 28 && Math.abs(diag - crossGleamPos) < 1.8) col = C.g4;
        if (f < 28 && Math.abs(diag - crossGleamPos) < 0.7) col = C.W;

        tpx(cp[0], cp[1], col);
      }
    }

    // Little folded front lip overhang shadow line
    for (let x = 16; x <= 47; x++) {
      const sp = P(x, 22);
      tpx(sp[0], sp[1], C.p4);
      const sp2 = P(x, 23);
      tpx(sp2[0], sp2[1], x % 3 === 0 ? C.p2 : C.p3);
    }

    // Cute folded corner flap shadow near bottom-left
    for (let i = 0; i < 6; i++) {
      const fp = P(16 + i, 59 - i);
      tpx(fp[0], fp[1], C.p2);
    }

    flush(C.K);

    // Subtle crisp star sparkles on green cross & blister foil
    if (f >= 10 && f <= 18) {
      const r = [1, 2, 3, 4, 3, 2, 1, 0, 0][f - 10];
      star(37, 32, r, C.g4);
    }
    if (f >= 28 && f <= 35) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][f - 28];
      star(41, 10 + pillBob, r, C.W);
    }
    if (f >= 2 && f <= 8) {
      const r = [0, 1, 2, 1, 1, 0, 0][f - 2];
      star(21, 35, r, C.gl);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_medicine_bag_16bit;
},
function(){
const med_pill_organizer_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#1e1b2e"),
    b0: c32("#1a4270"),
    b1: c32("#296aa8"),
    b2: c32("#459ad9"),
    b3: c32("#7ec7f5"),
    b4: c32("#bae3fc"),
    b5: c32("#e6f6ff"),
    w0: c32("#9ba8c2"),
    w1: c32("#c5cfe3"),
    w2: c32("#e6ecf7"),
    w3: c32("#ffffff"),
    r0: c32("#7a1529"),
    r1: c32("#bd2438"),
    r2: c32("#eb464e"),
    r3: c32("#ff8478"),
    y0: c32("#b07814"),
    y1: c32("#f0be30"),
    y2: c32("#ffe885"),
    g0: c32("#176e4a"),
    g1: c32("#38bf78"),
    g2: c32("#94f0b2"),
    p0: c32("#8f2c5d"),
    p1: c32("#e65c96"),
    p2: c32("#ffb3d0"),
    W: c32("#ffffff"),
    gl: c32("#fff299")
  };

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function tpoly(pts, fn) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1];
        const xj = pts[j][0], yj = pts[j][1];
        if ((yi <= y + 0.01) !== (yj <= y + 0.01)) {
          xs.push(xi + (y + 0.01 - yi) * (xj - xi) / (yj - yi));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          tpx(x, y, fn(x, y));
        }
      }
    }
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  function drawCapsule(cx, cy, tilt, r) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        // Capsule: line segment from -2.6 to +2.6 with radius 2.5
        const clamped = Math.max(-2.6, Math.min(2.6, u));
        const dist = Math.hypot(u - clamped, v);
        if (dist > r) continue;
        const isRed = u < 0;
        let col;
        if (isRed) {
          col = v < -0.9 ? C.r3 : v < 0.7 ? C.r2 : v < 1.8 ? C.r1 : C.r0;
        } else {
          col = v < -0.9 ? C.w3 : v < 0.8 ? C.w2 : v < 1.8 ? C.w1 : C.w0;
        }
        // Tiny seam line in center
        if (Math.abs(u) < 0.5) col = isRed ? C.r0 : C.w0;
        // Glossy specular dot on upper-left red cap
        if (u > -3.5 && u < -1.0 && v > -1.7 && v < -0.7) col = C.W;
        tpx(cx + dx, cy + dy, col);
      }
    }
  }

  function drawRoundPill(cx, cy, rad, cBase, cHi, cSh) {
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > rad + 0.2) continue;
        let col = cBase;
        if (dx + dy < -rad * 0.5) col = cHi;
        else if (dx + dy > rad * 0.65) col = cSh;
        tpx(cx + dx, cy + dy, col);
      }
    }
  }

  function star(x, y, r, col) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = C.W;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : C.W;
      if (x - k > 2) buf[y * S + x - k] = c;
      if (x + k < S - 2) buf[y * S + x + k] = c;
      if (y - k > 2) buf[(y - k) * S + x] = c;
      if (y + k < S - 2) buf[(y + k) * S + x] = c;
    }
  }

  // Slight charming 3/4 tilted organizer box coordinates
  // Front-left base corners shifted in 3/4 perspective
  const SLOT_W = 13;
  const X0 = 8;
  const Y_TOP = 30;
  const DEPTH_X = 4;
  const DEPTH_Y = -9;
  const BOX_H = 19;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Subtle open lid spring wobble angle (open upward on slot #1, index 1)
    const lidRock = Math.sin(f * Math.PI * 2 / 24) * 1.8;
    const gleamPos = ((f % 48) / 48) * 62 - 6;

    // 1. Open translucent hinged lid attached cleanly to rear edge of compartment 1
    const s1x = X0 + SLOT_W * 1;
    const lidTopY = Math.round(12 + lidRock);
    const lidShiftX = Math.round(lidRock * 0.4);
    tmp.fill(0);
    const lidPoly = [
      [s1x + DEPTH_X, Y_TOP + DEPTH_Y + 2],
      [s1x + SLOT_W + DEPTH_X + 1, Y_TOP + DEPTH_Y + 2],
      [s1x + SLOT_W + DEPTH_X + 3 + lidShiftX, lidTopY],
      [s1x + DEPTH_X + 1 + lidShiftX, lidTopY]
    ];
    tpoly(lidPoly, (x, y) => {
      const frac = (y - lidTopY) / (Y_TOP + DEPTH_Y + 2 - lidTopY || 1);
      if (y <= lidTopY + 1) return C.b5; // front snap lip rim
      if (frac > 0.86) return C.b1;
      // Diagonal translucent reflection band
      if (Math.abs((x - s1x) - (y - lidTopY) * 0.55 - 2) < 2) return C.b5;
      if (x <= lidPoly[0][0] + 1 || x >= lidPoly[1][0] + 1) return C.b2;
      return frac < 0.45 ? C.b4 : C.b3;
    });
    // Small snap latch bump at top edge & twin hinge knuckles at base
    for (let x = s1x + 8 + lidShiftX; x <= s1x + 12 + lidShiftX; x++) {
      tpx(x, lidTopY - 1, C.b4);
      tpx(x, lidTopY, C.b5);
    }
    for (const hx of [s1x + DEPTH_X + 2, s1x + SLOT_W + DEPTH_X - 2]) {
      tpx(hx, Y_TOP + DEPTH_Y + 1, C.b0);
      tpx(hx + 1, Y_TOP + DEPTH_Y + 1, C.b1);
    }
    flush(C.K);

    // 2. Main 3D rectangular translucent blue pill case body
    tmp.fill(0);
    const bx1 = X0 + SLOT_W * 4;
    // Right side wall (perspective thickness)
    tpoly([
      [bx1, Y_TOP],
      [bx1 + DEPTH_X + 1, Y_TOP + DEPTH_Y],
      [bx1 + DEPTH_X + 1, Y_TOP + DEPTH_Y + BOX_H],
      [bx1, Y_TOP + BOX_H]
    ], (x, y) => {
      const localY = y - (Y_TOP + DEPTH_Y);
      return localY < 4 ? C.b2 : localY < 13 ? C.b1 : C.b0;
    });

    // Top flat deck containing 4 compartments
    tpoly([
      [X0, Y_TOP],
      [bx1, Y_TOP],
      [bx1 + DEPTH_X + 1, Y_TOP + DEPTH_Y],
      [X0 + DEPTH_X + 1, Y_TOP + DEPTH_Y]
    ], (x, y) => {
      // Inner divider walls (at each slot edge)
      const relX = x - X0 - ((Y_TOP - y) * DEPTH_X / -DEPTH_Y);
      const slotIdx = Math.floor(relX / SLOT_W);
      const inSlotX = relX - slotIdx * SLOT_W;
      if (inSlotX < 1.2 || inSlotX > SLOT_W - 1.2 || y <= Y_TOP + DEPTH_Y + 1 || y >= Y_TOP - 1) {
        return C.b3;
      }
      // Slot 1 is OPEN -> deeper shaded white tray interior!
      if (slotIdx === 1) {
        return y < Y_TOP + DEPTH_Y + 4 ? C.w0 : C.w1;
      }
      // Closed translucent lids with subtle colored pill shapes showing through!
      const localY = y - (Y_TOP + DEPTH_Y);
      const gloss = Math.abs((x + y) - (X0 + Y_TOP + gleamPos)) < 3;
      if (gloss) return C.b5;
      if (slotIdx === 0 && Math.hypot(inSlotX - 6.5, localY - 4.8) < 2.8) return C.w3;
      if (slotIdx === 2 && Math.hypot(inSlotX - 6.2, localY - 5.0) < 2.7) return C.p2;
      if (slotIdx === 3 && Math.hypot(inSlotX - 6.8, localY - 4.7) < 2.8) return C.y2;
      return localY < 4 ? C.b4 : C.b3;
    });

    // Front face of the 4 compartments (translucent frosted blue plastic)
    tpoly([
      [X0, Y_TOP],
      [bx1, Y_TOP],
      [bx1, Y_TOP + BOX_H],
      [X0, Y_TOP + BOX_H]
    ], (x, y) => {
      const relX = x - X0;
      const slotIdx = Math.floor(relX / SLOT_W);
      const inSlotX = relX - slotIdx * SLOT_W;
      const ly = y - Y_TOP;

      // White plastic vertical divider ribs visible inside translucent walls
      if (inSlotX <= 1 || inSlotX >= SLOT_W - 1) {
        return ly < 4 ? C.w2 : C.b1;
      }
      // Lid snap lip along top of closed slots (slots 0, 2, 3)
      if (slotIdx !== 1 && ly <= 2) {
        return ly === 0 ? C.b5 : C.b2;
      }
      // Open compartment 1 has recessed front edge lip
      if (slotIdx === 1 && ly <= 2) {
        return ly === 0 ? C.w2 : C.b2;
      }
      // Soft glossy translucent pill silhouettes visible through front wall
      if (slotIdx === 0 && ly >= 6 && ly <= 13 && inSlotX >= 3 && inSlotX <= 9) {
        if (Math.hypot(inSlotX - 6.5, ly - 10.5) < 3.0) return C.w2;
      }
      if (slotIdx === 2 && ly >= 7 && ly <= 14 && inSlotX >= 3 && inSlotX <= 10) {
        if (Math.hypot(inSlotX - 6.5, ly - 11) < 3.0) return ly < 10 ? C.g2 : C.g1;
      }
      if (slotIdx === 3 && ly >= 6 && ly <= 14 && inSlotX >= 3 && inSlotX <= 10) {
        if (Math.hypot(inSlotX - 6.5, ly - 10.5) < 3.2) return ly < 10 ? C.y2 : C.y1;
      }

      // Subtle round color dot markers (zero text/letters!) near bottom of each compartment
      const dotCols = [C.w3, C.r2, C.g1, C.y1];
      if (Math.hypot(inSlotX - 6.5, ly - 16.0) <= 1.55) {
        return dotCols[Math.min(3, Math.max(0, slotIdx))];
      }

      // Frosted translucent blue vertical shading + diagonal shine sweep
      if (Math.abs((x - y) - (X0 - Y_TOP + gleamPos - 10)) < 2.2) return C.b5;
      if (ly < 4) return C.b3;
      if (ly < 11) return C.b2;
      if (ly < 17) return C.b1;
      return C.b0;
    });

    // Subtle crisp snap latch bumps on closed slots front lip (0, 2, 3)
    for (const si of [0, 2, 3]) {
      const lx = X0 + si * SLOT_W + 4;
      for (let dx = 0; dx < 5; dx++) {
        tpx(lx + dx, Y_TOP + 3, C.b4);
        tpx(lx + dx, Y_TOP + 4, C.b1);
      }
    }

    flush(C.K);

    // 3. Real glossy pills peeking proudly OUT of open compartment #1!
    tmp.fill(0);
    // Round small white tablet sitting in right corner
    drawRoundPill(s1x + 11, Y_TOP - 2, 2.7, C.w2, C.w3, C.w0);
    // Bright sunny yellow tablet behind left
    drawRoundPill(s1x + 5, Y_TOP - 4, 2.6, C.y1, C.y2, C.y0);
    // Prominent glossy red & white capsule leaning upward out of the open tray!
    drawCapsule(s1x + 8.5, Y_TOP - 5.5, -0.52, 2.75);
    flush(C.K);

    // Cute soft dark shadow under box base on front-bottom row for grounded weight
    for (let x = X0 + 2; x <= bx1 + 2; x++) {
      if (!buf[(Y_TOP + BOX_H + 1) * S + x]) buf[(Y_TOP + BOX_H + 1) * S + x] = C.b0;
    }

    // Crisp twinkling stars over the open red-white capsule and lid
    if (f >= 6 && f <= 14) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0, 0][f - 6];
      star(s1x + 13, Y_TOP - 10, r, C.gl);
    }
    if (f >= 22 && f <= 30) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0][f - 22];
      star(s1x + 5, lidTopY + 3, r, C.W);
    }
    if (f >= 35 && f <= 42) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][f - 35];
      star(X0 + SLOT_W * 3 + 6, Y_TOP + 2, r, C.W);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_pill_organizer_16bit;
},
function(){
const med_cooling_patch_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#1e2336"),
    f0: c32("#98a8c4"),
    f1: c32("#c4d0e6"),
    f2: c32("#e4ecf7"),
    f3: c32("#f7faff"),
    f4: c32("#ffffff"),
    g0: c32("#1c6094"),
    g1: c32("#2b8cc4"),
    g2: c32("#4db8ed"),
    g3: c32("#87d9ff"),
    g4: c32("#c9f1ff"),
    g5: c32("#f0fbff"),
    c0: c32("#388ab8"),
    c1: c32("#8ee3ff"),
    W: c32("#ffffff")
  };

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  function drawSnowflake(cx, cy, r, col) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (cx < 5 || cy < 5 || cx >= S - 5 || cy >= S - 5) return;
    buf[cy * S + cx] = C.W;
    for (let k = 1; k <= r; k++) {
      buf[cy * S + (cx - k)] = col;
      buf[cy * S + (cx + k)] = col;
      buf[(cy - k) * S + cx] = col;
      buf[(cy + k) * S + cx] = col;
      if (k < r) {
        buf[(cy - k) * S + (cx - k)] = col;
        buf[(cy + k) * S + (cx + k)] = col;
        buf[(cy - k) * S + (cx + k)] = col;
        buf[(cy + k) * S + (cx - k)] = col;
      }
    }
  }

  function drawTinyCrystal(x, y, phase, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= S - 4 || y >= S - 4) return;
    if (phase === 0) return;
    buf[y * S + x] = C.W;
    if (phase >= 2) {
      buf[y * S + x - 1] = col;
      buf[y * S + x + 1] = col;
      buf[(y - 1) * S + x] = col;
      buf[(y + 1) * S + x] = col;
    }
    if (phase >= 3) {
      buf[y * S + x - 2] = C.c1;
      buf[y * S + x + 2] = C.c1;
      buf[(y - 2) * S + x] = C.c1;
      buf[(y + 2) * S + x] = C.c1;
    }
  }

  // Oriented rectangle helper centered at (33, 34), tilted gently
  const CX = 33, CY = 35;
  const ANG = -0.34;
  const CA = Math.cos(ANG), SA = Math.sin(ANG);

  function toScreen(u, v) {
    return [CX + u * CA - v * SA, CY + u * SA + v * CA];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    const wave = Math.sin(f * Math.PI * 2 / 48);
    const wave2 = Math.cos(f * Math.PI * 2 / 24);
    const peelDist = 11.5 + wave * 2.2;
    const gleam = ((f % 36) / 36) * 56 - 28;

    // 1. White protective backing film lying underneath (slightly peeking at top-right)
    tmp.fill(0);
    for (let v = -15; v <= 15; v += 0.5) {
      for (let u = -22; u <= 22; u += 0.5) {
        // Rounded pill patch rectangle
        const ax = Math.max(0, Math.abs(u) - 16.5);
        const ay = Math.max(0, Math.abs(v) - 9.5);
        if (Math.hypot(ax, ay) > 5.0) continue;

        const sp = toScreen(u + 1.5, v + 1.2);
        const px = sp[0], py = sp[1];
        let col = C.f3;
        if (v > 11 || u > 18) col = C.f0;
        else if (v > 7 || u > 14) col = C.f1;
        else if ((Math.floor(u + 24) % 8 === 0) && u > 4) col = C.f2; // subtle peel slit line
        else if (u < -12 || v < -10) col = C.f4;
        // Faint wavy backing texture
        if (((Math.round(u) + Math.round(v)) & 3) === 0 && col === C.f3) col = C.f2;
        tpx(px, py, col);
      }
    }
    flush(C.K);

    // Soft blue-gray cast shadow cast by peeling gel edge onto backing film
    for (let y = 12; y < 52; y++) {
      for (let x = 14; x < 56; x++) {
        const dx = x - CX, dy = y - CY;
        const u = dx * CA + dy * SA;
        const v = -dx * SA + dy * CA;
        if (u > 22 - peelDist - 4.5 && u < 22 - peelDist + 2.5 && Math.abs(v) < 13.5) {
          if (buf[y * S + x] === C.f3 || buf[y * S + x] === C.f2) {
            buf[y * S + x] = C.f0;
          }
        }
      }
    }

    // 2. Main aqua cooling gel sheet with gentle vertical breeze wave
    tmp.fill(0);
    const curlX = 22 - peelDist; // line where the sheet peels back toward the left
    for (let v = -14.5; v <= 14.5; v += 0.45) {
      const vWave = Math.sin(v * 0.22 + f * Math.PI * 2 / 48) * 1.1;
      for (let u = -22; u <= curlX; u += 0.45) {
        const ax = Math.max(0, Math.abs(u) - 16.5);
        const ay = Math.max(0, Math.abs(v) - 9.2);
        if (Math.hypot(ax, ay) > 4.8) continue;

        const lift = Math.sin((u + 22) / 30 * Math.PI + f * Math.PI * 2 / 48) * 1.0 + vWave * 0.6;
        const sp = toScreen(u, v - lift);

        let col = C.g2;
        // Cool beveled rim & soft juicy aqua gel gradient
        const edge = Math.hypot(ax, ay) > 3.6;
        if (edge) col = (u < 0 && v < 0) ? C.g4 : C.g0;
        else if (v < -8 || u < -15) col = C.g3;
        else if (v > 9) col = C.g1;

        // Traveling diagonal glossy sheen stripe
        if (Math.abs((u - v * 0.8) - gleam) < 2.2) col = C.g4;
        if (Math.abs((u - v * 0.8) - gleam) < 0.9) col = C.g5;

        // Crisp translucent aqua cooling dots texture
        if (((Math.round(u + 30) % 7 === 0) && (Math.round(v + 20) % 6 === 0)) && col === C.g2) {
          col = C.g3;
        }
        tpx(sp[0], sp[1], col);
      }
    }

    // Thick translucent dark-aqua gel cut edge along bottom border
    for (let u = -17; u <= curlX; u += 0.5) {
      const sp = toScreen(u, 14.8);
      if (tmp[Math.round(sp[1]) * S + Math.round(sp[0])] === 0) {
        tpx(sp[0], sp[1], C.g0);
      }
    }
    flush(C.K);

    // 3. Curled peeling flap folding gracefully back over the right side of the gel sheet!
    tmp.fill(0);
    for (let v = -13.5; v <= 13.5; v += 0.45) {
      const flapLen = peelDist * 0.88 + Math.sin(v * 0.25 + f * Math.PI * 2 / 24) * 0.8;
      for (let t = 0; t <= flapLen; t += 0.45) {
        const uOrig = curlX + t;
        const ax = Math.max(0, Math.abs(uOrig) - 16.5);
        const ay = Math.max(0, Math.abs(v) - 9.2);
        if (Math.hypot(ax, ay) > 4.8) continue;

        // Arc curl projection backward (-u) and lifted (-v/upward)
        const arcAng = (t / (flapLen || 1)) * 1.45;
        const uCurl = curlX - Math.sin(arcAng) * flapLen * 0.65;
        const vCurl = v - (1 - Math.cos(arcAng)) * 6.2 - 1.2 + wave2 * 0.6;
        const sp = toScreen(uCurl, vCurl);

        let col;
        if (t < 2.2) {
          col = C.g3; // shiny curved aqua hinge crest
        } else if (t > flapLen - 2.2) {
          col = C.f4; // crisp white peeled lip
        } else {
          // Soft white adhesive back side of peeled gel sheet with cool shadow fold
          col = t < 5.0 ? C.f2 : (v < -4 ? C.f4 : C.f3);
        }
        tpx(sp[0], sp[1], col);
      }
    }
    flush(C.K);

    // 4. Crisp pixel snowflakes embossed on the cool aqua gel surface
    const sf1 = toScreen(-10, -2);
    const sf2 = toScreen(-1, 4);
    const sf3 = toScreen(-14, 6);
    drawSnowflake(sf1[0], sf1[1], 4, C.g4);
    drawSnowflake(sf2[0], sf2[1], 3, C.g5);
    drawSnowflake(sf3[0], sf3[1], 2, C.g4);

    // 5. Floating drifting chill crystals shimmering gently above & beside patch
    const c1y = 14 - ((f * 0.45) % 8);
    drawTinyCrystal(18, c1y, [1, 2, 3, 2, 1, 0][Math.floor(f / 8) % 6], C.g3);
    const c2y = 20 - (((f + 18) * 0.4) % 9);
    drawTinyCrystal(50, c2y, [0, 1, 2, 3, 2, 1][Math.floor((f + 8) / 8) % 6], C.g3);
    const c3y = 52 - (((f + 30) * 0.35) % 6);
    drawTinyCrystal(52, c3y, [1, 2, 2, 1, 0, 1][Math.floor((f + 16) / 8) % 6], C.g4);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_cooling_patch_16bit;
},
function(){
const med_medical_mask_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#232036"),
    m0: c32("#7e8fb5"),
    m1: c32("#aab8d6"),
    m2: c32("#d4ddf0"),
    m3: c32("#eef2fc"),
    m4: c32("#ffffff"),
    e0: c32("#a8b4cf"),
    e1: c32("#d8e0f2"),
    e2: c32("#f7f9ff"),
    a0: c32("#6bb8e8"),
    a1: c32("#bce4ff"),
    W: c32("#ffffff")
  };

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function tline(x0, y0, x1, y1, col, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      for (let dy = -w; dy <= w; dy++) {
        for (let dx = -w; dx <= w; dx++) {
          if (dx * dx + dy * dy <= w * w + 0.1) tpx(x + dx, y + dy, col);
        }
      }
    }
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  function drawEarLoop(side, xAttach, yTop, yBot, puff) {
    const steps = 40;
    const outReach = 7.4 + puff * 0.35;
    let prev = null;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ang = t * Math.PI;
      const lx = xAttach + side * Math.sin(ang) * outReach;
      const ly = yTop + (yBot - yTop) * t - Math.sin(ang) * 1.2;
      if (prev) {
        tline(prev[0], prev[1], lx, ly, t < 0.45 ? C.e2 : C.e1, 1);
      }
      prev = [lx, ly];
    }
    // Slight shadow tint on underside of loop
    for (let i = 10; i <= 32; i++) {
      const t = i / steps;
      const ang = t * Math.PI;
      const lx = xAttach + side * Math.sin(ang) * (outReach + 0.6);
      const ly = yTop + (yBot - yTop) * t - Math.sin(ang) * 1.2 + 1;
      tpx(lx, ly, C.e0);
    }
  }

  function star(x, y, r, col) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = C.W;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : C.W;
      if (x - k > 2) buf[y * S + x - k] = c;
      if (x + k < S - 2) buf[y * S + x + k] = c;
      if (y - k > 2) buf[(y - k) * S + x] = c;
      if (y + k < S - 2) buf[(y + k) * S + x] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Calm breathing expansion/contraction cycle
    const breath = 0.5 - 0.5 * Math.cos(f * Math.PI * 2 / 48);
    const puff = breath * 2.2;
    const cx = 34;
    const cy = 34;
    const halfW = 16.5 + breath * 1.1;
    const halfH = 13.5 + breath * 1.5;

    // 1. Soft rounded white elastic ear loops left & right
    tmp.fill(0);
    drawEarLoop(-1, cx - halfW + 1, cy - halfH + 4.5, cy + halfH - 4.5, puff);
    drawEarLoop(1,  cx + halfW - 1, cy - halfH + 4.5, cy + halfH - 4.5, puff);
    flush(C.K);

    // 2. Back rim of open top/side slightly visible for 3D puffy cup feel
    tmp.fill(0);
    for (let x = cx - halfW + 1; x <= cx + halfW - 1; x++) {
      const nx = (x - cx) / halfW;
      const archTop = cy - halfH - Math.cos(nx * Math.PI * 0.5) * (3.0 + puff * 0.5);
      tpx(x, archTop - 1, C.m1);
      tpx(x, archTop, C.m2);
    }
    flush(C.K);

    // 3. Main puffy pleated white non-woven mask face
    tmp.fill(0);
    for (let y = Math.floor(cy - halfH - 6); y <= Math.ceil(cy + halfH + 6); y++) {
      for (let x = Math.floor(cx - halfW - 2); x <= Math.ceil(cx + halfW + 2); x++) {
        const nx = (x - cx) / halfW;
        if (Math.abs(nx) > 1.0) continue;

        // Curved arched upper nose bridge & softly tapered chin edge
        const topEdge = cy - halfH - Math.cos(nx * Math.PI * 0.5) * (3.2 + puff * 0.5);
        const botEdge = cy + halfH + Math.cos(nx * Math.PI * 0.5) * (3.5 + puff * 0.8);
        // Slightly round side corners
        const ySpan = botEdge - topEdge;
        if (y < topEdge || y > botEdge) continue;
        const ny = (y - topEdge) / (ySpan || 1); // 0 top .. 1 bottom

        // Soft 3D horizontal curve from left-top highlight to right-bottom shadow
        const isSideSeam = Math.abs(nx) > 0.83;

        // Three iconic pleated fold ridges (at ny ~ 0.27, 0.52, 0.77)
        let col = C.m3;
        if (isSideSeam) {
          col = nx < 0 ? C.m2 : C.m1;
          // Crisp ultrasonic embossed crimp dots along both side seams
          if ((y % 4 === 0) && Math.abs(nx) > 0.87 && Math.abs(nx) < 0.96) {
            col = C.m0;
          }
        } else {
          const pleatCurve = Math.cos(nx * Math.PI * 0.5) * 1.8;
          const pY = ny + pleatCurve * 0.04;
          const pPhase = (pY * 3.8);
          const frac = pPhase - Math.floor(pPhase);

          // Top nose-wire ridge accent
          if (ny < 0.13) {
            col = ny < 0.06 ? C.m4 : (nx < 0.35 ? C.m4 : C.m3);
            if (ny > 0.08 && ny < 0.115 && Math.abs(nx) < 0.65) col = C.m2; // subtle embedded nose strip crease
          } else if (ny > 0.89) {
            col = ny > 0.94 ? C.m0 : C.m1;
          } else {
            // Each pleat: bright sunlit top crest -> crisp white belly -> cool blue-gray valley shadow
            if (frac < 0.16) {
              col = nx < 0.35 ? C.m4 : C.m3;
            } else if (frac < 0.62) {
              col = nx < -0.2 ? C.m4 : nx < 0.45 ? C.m3 : C.m2;
            } else if (frac < 0.80) {
              col = C.m1;
            } else {
              col = C.m0;
            }
          }
        }

        // Puff brightness lift at center belly during inhale
        if (!isSideSeam && Math.abs(nx) < 0.45 && ny > 0.2 && ny < 0.72 && breath > 0.55 && col === C.m2) {
          col = C.m3;
        }
        // Soft bottom-right ambient shadow curve
        if (nx > 0.5 && ny > 0.78 && col === C.m2) col = C.m1;

        tpx(x, y, col);
      }
    }

    // Crisp subtle top & bottom stitched border seams
    for (let x = Math.ceil(cx - halfW + 2); x <= Math.floor(cx + halfW - 2); x++) {
      const nx = (x - cx) / halfW;
      const topEdge = Math.round(cy - halfH - Math.cos(nx * Math.PI * 0.5) * (3.2 + puff * 0.5));
      if (x % 3 !== 0) tpx(x, topEdge + 2, C.m1);
    }

    flush(C.K);

    // Subtle crisp clean-air sparkles floating lightly beside mask during exhale/inhale
    if (f >= 10 && f <= 20) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0, 0, 0, 0][f - 10];
      star(54, 15 - Math.round((f - 10) * 0.3), r, C.a1);
    }
    if (f >= 28 && f <= 38) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0, 0, 0][f - 28];
      star(14, 14 - Math.round((f - 28) * 0.3), r, C.a1);
    }
    if (f >= 18 && f <= 25) {
      const r = [0, 1, 2, 1, 1, 0, 0, 0][f - 18];
      star(30, 26, r, C.a1);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_medical_mask_16bit;
},
function(){
const body_smiling_eye_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#23162b"),
    l0: c32("#362040"),
    l1: c32("#54335e"),
    br0: c32("#5e3c2e"),
    br1: c32("#8f5e42"),
    br2: c32("#bd845e"),
    sc0: c32("#b0bed9"),
    sc1: c32("#d4def0"),
    sc2: c32("#eff4fc"),
    sc3: c32("#ffffff"),
    pk0: c32("#f0a3b2"),
    pk1: c32("#ffc9d4"),
    ir0: c32("#102c61"),
    ir1: c32("#1c52a3"),
    ir2: c32("#2b82de"),
    ir3: c32("#5cb8ff"),
    ir4: c32("#a8e3ff"),
    ir5: c32("#dff7ff"),
    pu: c32("#151126"),
    W: c32("#ffffff"),
    gl: c32("#fff299")
  };

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function tline(x0, y0, x1, y1, col, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      for (let dy = -w; dy <= w; dy++) {
        for (let dx = -w; dx <= w; dx++) {
          if (dx * dx + dy * dy <= w * w + 0.15) tpx(x + dx, y + dy, col);
        }
      }
    }
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  function star(x, y, r, col) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = C.W;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : C.W;
      if (x - k > 2) buf[y * S + x - k] = c;
      if (x + k < S - 2) buf[y * S + x + k] = c;
      if (y - k > 2) buf[(y - k) * S + x] = c;
      if (y + k < S - 2) buf[(y + k) * S + x] = c;
    }
  }

  const CX = 33, CY = 36;
  const HW = 22.5;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Blink envelope: smooth blink between frames 18 and 27
    let blink = 0; // 0 = wide open, 1 = happily closed smiling eye
    if (f >= 18 && f <= 21) blink = (f - 17) / 4;
    else if (f === 22 || f === 23) blink = 1.0;
    else if (f >= 24 && f <= 27) blink = (28 - f) / 4;

    const browLift = Math.round(blink * -1.8 + Math.sin(f * Math.PI * 2 / 48) * 0.7);
    const irisDx = Math.round(Math.sin(f * Math.PI * 2 / 48) * 0.8);

    // 1. Friendly warm curved eyebrow above the eye
    tmp.fill(0);
    for (let x = CX - 19; x <= CX + 19; x++) {
      const u = (x - CX) / 19;
      const by = 17 + u * u * 5.2 - (u > 0 ? u * 0.8 : 0) + browLift;
      const th = (1 - Math.abs(u) * 0.6) * 2.1;
      for (let dy = -th; dy <= th; dy++) {
        tpx(x, by + dy, dy < -0.5 ? C.br2 : dy < 0.8 ? C.br1 : C.br0);
      }
    }
    flush(C.K);

    // Soft eyelid crease line right above eye
    for (let x = CX - 17; x <= CX + 18; x++) {
      const u = (x - CX) / 18;
      const cyLine = 22 + u * u * 5.8 + blink * 6.5;
      if (Math.abs(u) < 0.92) {
        buf[Math.round(cyLine) * S + x] = C.br0;
      }
    }

    if (blink >= 0.88) {
      // Closed happy smiling crescent eye!
      tmp.fill(0);
      for (let x = CX - 20; x <= CX + 20; x++) {
        const u = (x - CX) / 20;
        const arcY = CY + 2 - (1 - u * u) * 7.5;
        const th = 2.0 + (1 - u * u) * 1.1;
        for (let dy = -th; dy <= th; dy++) {
          tpx(x, arcY + dy, dy < -0.5 ? C.l1 : C.K);
        }
      }
      // Cheerful curled eyelashes flicking upward at right corner
      tline(CX + 18, CY + 2, CX + 25, CY - 3, C.K, 1);
      tline(CX + 14, CY - 2, CX + 21, CY - 8, C.K, 1);
      tline(CX - 18, CY + 2, CX - 23, CY - 1, C.K, 1);
      flush(C.K);
    } else {
      // Open bright smiling eye!
      const openFactor = 1.0 - blink * 0.85;
      const topAmp = 14.5 * openFactor;
      const botAmp = 11.2 * (1.0 - blink * 0.25);

      tmp.fill(0);
      // Sclera & iris interior
      for (let x = Math.ceil(CX - HW); x <= Math.floor(CX + HW); x++) {
        const u = (x - CX) / HW; // -1..1
        const cShape = 1 - u * u;
        // Gently upturned outer smile corner
        const cornerLift = u > 0 ? -u * 2.2 : u * -0.5;
        const yTop = CY - cShape * topAmp + cornerLift + blink * 5.0;
        const yBot = CY + cShape * botAmp + cornerLift * 0.4;

        for (let y = Math.ceil(yTop); y <= Math.floor(yBot); y++) {
          // Tear duct pink touch at inner left corner
          if (u < -0.78 && Math.abs(y - (yTop + yBot) * 0.5) < 3.0) {
            tpx(x, y, u < -0.88 ? C.pk0 : C.pk1);
            continue;
          }

          // Sclera shading: cast cool shadow under upper lid
          const dTop = y - yTop;
          const dBot = yBot - y;
          let col = C.sc3;
          if (dTop < 2.6) col = C.sc0;
          else if (dTop < 5.0 || dBot < 1.5) col = C.sc1;
          else if (Math.abs(u) > 0.65) col = C.sc2;

          // Rich sparkling blue iris (large friendly round circle clipped by eyelids)
          const ix = x - (CX + irisDx);
          const iy = y - (CY + 0.5);
          const ir = Math.hypot(ix, iy);
          const irisR = 11.4;
          if (ir <= irisR) {
            if (ir > irisR - 1.5) {
              col = C.ir0; // dark limbal ring
            } else if (ir < 4.7) {
              col = C.pu; // deep crisp pupil
            } else {
              // Radial fiber shading + bright aqua crescent at bottom!
              const ang = Math.atan2(iy, ix);
              const fiber = Math.sin(ang * 10) * 0.14;
              const nv = iy / irisR; // -1 top .. +1 bottom
              if (nv < -0.25) {
                col = C.ir1;
              } else if (nv < 0.18 + fiber) {
                col = C.ir2;
              } else if (nv < 0.58 + fiber) {
                col = C.ir3;
              } else {
                col = Math.abs(ix) < 6.5 ? C.ir4 : C.ir3;
              }
              // Tiny inner bottom glow rim
              if (nv > 0.62 && Math.abs(ix) < 4.0) col = C.ir5;
              // Crisp upper shadow under lid
              if (dTop < 2.0) col = C.ir0;
            }
          }

          // Big glossy white upper-left highlight & cute lower-right sparkle dot
          if (Math.hypot((x - (CX + irisDx - 4.4)) / 3.2, (y - (CY - 3.6)) / 2.7) <= 1.0) {
            col = C.W;
          }
          if (Math.hypot(x - (CX + irisDx + 4.2), y - (CY + 3.8)) <= 1.7) {
            col = C.W;
          }
          if (Math.abs(x - (CX + irisDx - 1.5)) <= 0.6 && Math.abs(y - (CY + 5.8)) <= 0.6) {
            col = C.ir5;
          }

          tpx(x, y, col);
        }
      }

      // Lush curved dark upper eyelid & expressive lashes
      for (let x = Math.ceil(CX - HW - 1); x <= Math.floor(CX + HW + 1); x++) {
        const u = (x - CX) / HW;
        const cShape = 1 - u * u;
        const cornerLift = u > 0 ? -u * 2.2 : u * -0.5;
        const yTop = CY - cShape * topAmp + cornerLift + blink * 5.0;
        const thick = 2.0 + cShape * 1.4;
        for (let dy = -thick; dy <= 0.8; dy++) {
          tpx(x, yTop + dy, dy < -thick * 0.45 ? C.l1 : C.K);
        }
        // Subtle softer lower lid line
        if (Math.abs(u) < 0.86) {
          const yBot = CY + cShape * botAmp + cornerLift * 0.4;
          tpx(x, yBot + 0.5, C.l1);
        }
      }

      // Three charming curled upper-right eyelashes
      if (blink < 0.4) {
        tline(CX + 19, CY - 4, CX + 26, CY - 9, C.K, 1);
        tline(CX + 14, CY - 10, CX + 21, CY - 16, C.K, 1);
        tline(CX + 7, CY - 13, CX + 11, CY - 19, C.K, 1);
      }

      // Soft gentle rosy lower smile crease curve (shows it's a smiling eye!)
      for (let x = CX - 13; x <= CX + 14; x++) {
        const u = (x - CX) / 14;
        const sy = CY + 13.8 - u * u * 2.6;
        if (Math.abs(u) < 0.85) tpx(x, sy, C.br0);
      }

      flush(C.K);
    }

    // Crisp twinkling stars around the joyful eye!
    if (f >= 4 && f <= 13) {
      const r = [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][f - 4];
      star(11, 22, r, C.gl);
    }
    if (f >= 28 && f <= 37) {
      const r = [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][f - 28];
      star(54, 15, r, C.W);
    }
    if (f >= 33 && f <= 41) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0, 0][f - 33];
      star(57, 45, r, C.gl);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_smiling_eye_16bit;
},
function(){
const body_red_heart_organ_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  function c32(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    K: c32("#2b0d1a"),
    r0: c32("#6b1024"),
    r1: c32("#9e1830"),
    r2: c32("#d1263c"),
    r3: c32("#f24952"),
    r4: c32("#ff7d7a"),
    r5: c32("#ffc2be"),
    gl: c32("#ffdae0"),
    W: c32("#ffffff"),
    pv: c32("#ff9ca6")
  };

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }

  function tpx(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    tmp[y * S + x] = col;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S]) buf[idx] = edge;
      }
    }
    tmp.fill(0);
  }

  // Smooth plump rounded iconic heart SDF (negative inside)
  function heartDist(nx, ny) {
    // Shift center nicely so top lobes and bottom point feel lush & balanced
    const x = Math.abs(nx);
    const y = -ny + 0.16;
    // Classic smooth heart implicit equation scaled to [-1..1]
    const y2 = y - 0.25 * Math.sqrt(Math.max(0, x)) * 1.4;
    const eq = Math.pow(x * 0.96, 2) + Math.pow(y2 * 1.05, 2);
    return Math.sqrt(eq) - 0.96;
  }

  function drawPulseWave(side, cx, cy, rad, col) {
    for (let a = -0.75; a <= 0.45; a += 0.08) {
      const ang = side > 0 ? a - 0.25 : Math.PI - a + 0.25;
      const px = Math.round(cx + Math.cos(ang) * rad);
      const py = Math.round(cy + Math.sin(ang) * rad);
      if (px > 3 && py > 3 && px < S - 3 && py < S - 3) {
        buf[py * S + px] = col;
        buf[(py + 1) * S + px] = col;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Classic lub-dub double heartbeat rhythm!
    // Beat 1: frames 3..11 (strong pulse)
    // Beat 2: frames 13..20 (secondary quick pulse)
    let beat = 0;
    let wavePhase = -1;
    if (f >= 3 && f <= 11) {
      const t = (f - 3) / 8;
      beat = Math.sin(t * Math.PI) * 1.0;
      wavePhase = t;
    } else if (f >= 13 && f <= 20) {
      const t = (f - 13) / 7;
      beat = Math.sin(t * Math.PI) * 0.68;
      wavePhase = t;
    } else {
      // Gentle calm resting breathing warmth
      beat = Math.sin(f * Math.PI * 2 / 48) * 0.08 + 0.08;
    }

    const cx = 34;
    const cy = 34;
    const scale = 19.0 + beat * 2.2; // resting ~42px wide, beat peak ~48px wide

    tmp.fill(0);
    for (let y = 6; y < S - 6; y++) {
      for (let x = 6; x < S - 6; x++) {
        const nx = (x - cx) / scale;
        const ny = (y - cy) / scale;
        const d = heartDist(nx, ny);
        if (d > 0) continue;

        // 3D plump bulbous lighting normal
        const inner = Math.min(1, -d * 1.45);
        const lz = Math.sqrt(Math.max(0, inner));
        // Subtle dual lobe crown shading so each lobe feels pillowy!
        const lobeX = nx < 0 ? nx + 0.45 : nx - 0.45;
        const lobeLight = ny < 0.05 ? Math.max(0, -0.35 * lobeX - 0.45 * (ny + 0.25)) : 0;
        const light = (-0.42 * nx - 0.50 * ny + 0.62 * lz) * 0.72 + lobeLight * 0.35 + beat * 0.10;
        const lv = light + bd(x, y) * 0.12;

        let col = C.r2;
        if (d > -0.09) {
          // Rim darkening on bottom-right, soft bounce rim on lower-left edge
          col = (nx > 0.1 || ny > 0.35) ? C.r0 : (nx < -0.55 && ny > -0.2 ? C.r4 : C.r2);
        } else if (lv > 0.62) {
          col = C.r4;
        } else if (lv > 0.28) {
          col = C.r3;
        } else if (lv > -0.05) {
          col = C.r2;
        } else if (lv > -0.35) {
          col = C.r1;
        } else {
          col = C.r0;
        }

        // Cute rosy rim bounce highlight along bottom-left edge
        if (d > -0.22 && d < -0.08 && nx < -0.28 && ny > 0.18 && ny < 0.68) {
          col = C.r3;
        }

        // Glossy curved pill specular highlight on upper-left lobe
        const hx = nx + 0.48;
        const hy = ny + 0.38;
        const hr = Math.hypot((hx + hy * 0.55) / 0.26, (hy - hx * 0.55) / 0.13);
        if (hr <= 1.0) {
          col = hr < 0.62 ? C.W : C.r5;
        }
        // Tiny secondary glossy dot on upper-right lobe
        if (Math.hypot(nx - 0.36, ny + 0.42) <= 0.10) {
          col = C.r5;
        }

        tpx(x, y, col);
      }
    }

    // Crisp darker inner dimple accent right at top heart cleft
    for (let dy = -2; dy <= 2; dy++) {
      const y = Math.round(cy - scale * 0.56) + dy;
      if (tmp[y * S + cx]) tpx(cx, y, dy < 0 ? C.r1 : C.r2);
    }

    flush(C.K);

    // Thickened bottom outline pop for rich 16-bit silhouette grounding
    const snap = buf.slice();
    for (let y = 3; y < S - 4; y++) {
      for (let x = 3; x < S - 4; x++) {
        if (snap[y * S + x] === C.K && y > cy + 4 && !snap[(y + 1) * S + x]) {
          buf[(y + 1) * S + x] = C.K;
        }
      }
    }

    // Radiating lively heartbeat wave ticks during lub-dub peaks!
    if (wavePhase >= 0.1 && wavePhase <= 0.92) {
      const rad = 25 + wavePhase * 7;
      const col = wavePhase < 0.55 ? C.pv : C.gl;
      drawPulseWave(-1, cx, cy - 2, rad, col);
      drawPulseWave(1, cx, cy - 2, rad, col);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_red_heart_organ_16bit;
}
]);
