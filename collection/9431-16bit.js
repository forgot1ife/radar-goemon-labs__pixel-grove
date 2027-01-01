window.pixelBatch("9431-16bit",[
function(){
const ani_budgie_blue_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const PAL = {
    K: "#251728",
    B0: "#18467a", B1: "#2672b8", B2: "#4ca8ec", B3: "#8ed6ff", B4: "#cceeff",
    CK: "#1f3e98", CKL: "#3d66d4",
    W0: "#b8c4d4", W1: "#e2e8f2", W2: "#ffffff",
    BK0: "#1e1b28", BK1: "#38364a",
    YL0: "#b87414", YL1: "#ebac2c", YL2: "#ffe066",
    CR0: "#3c84c8", CR1: "#7ec2f4",
    FT0: "#a85c5e", FT1: "#d88a88", FT2: "#f7c2be",
    WD0: "#422414", WD1: "#6b3c20", WD2: "#995c34", WD3: "#c4844e",
    LF0: "#245e28", LF1: "#4ea03c", LF2: "#8ce05e"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, fn(u, v, x, y));
      }
    }
  }
  function rotEll(cx, cy, rx, ry, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) dot(x, y, fn(u, v, x, y));
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    // cute inquisitive head tilt & cheerful mini wing flutter!
    const tilt = Math.sin(ph) * 0.24;
    const flap = (f >= 16 && f < 28) ? Math.sin(((f - 16) / 12) * Math.PI * 3) * 0.22 : Math.sin(ph * 2) * 0.04;
    const bob = Math.sin(ph * 2) * 0.6;
    const blink = f === 35 || f === 36;

    // rustic wooden twig perch with tiny sprout leaf
    part(() => {
      for (let x = 14; x <= 54; x++) {
        const ty = 48 + Math.round(Math.sin((x - 14) / 40 * Math.PI) * 1.1);
        for (let dy = -2; dy <= 2; dy++) {
          let col = dy === -2 ? C.WD3 : dy === -1 ? C.WD2 : dy === 2 ? C.WD0 : C.WD1;
          if ((x * 5 + dy * 7) % 11 === 0 && dy > -1) col = C.WD0;
          dot(x, ty + dy, col);
        }
      }
      // cute tiny green twig leaf on far left
      ell(15, 44.5, 3.2, 1.8, (u, v) => v < -0.2 ? C.LF2 : v > 0.3 ? C.LF0 : C.LF1);
    });

    // long slender tapered sky-blue tail sweeping down-right past the perch!
    part(() => {
      const tw = Math.sin(ph * 2) * 0.05;
      rotEll(44.5, 52.5, 3.0, 10.6, -0.58 + tw, (u, v) => {
        if (Math.abs(u) < 0.22) return C.B0;
        if (u > 0.45 || v > 0.65) return C.B0;
        if (u < -0.25 && v < 0.2) return C.B3;
        return C.B1;
      });
    });

    // plump cheerful sky-blue breast & white upper chest
    part(() => {
      rotEll(31.5, 36.5 + bob, 11.4, 13.8, -0.24, (u, v) => {
        // soft sky-blue feather gradient (bright belly, cobalt rump!)
        if (u > 0.6 || v > 0.68) return C.B0;
        if (u + v < -0.45) return C.B4;
        if (u < -0.1 && v < 0.25) return C.B3;
        if (u > 0.22) return C.B1;
        return C.B2;
      });
      // soft subtle belly feather contour arcs
      for (let k = -1; k <= 1; k++) {
        dot(27 + k * 3, 41 + bob, C.B3);
        dot(28 + k * 3, 42 + bob, C.B1);
      }
    });

    // cute rosy-peach gripping feet on the twig!
    part(() => {
      for (const fx of [28, 34]) {
        ell(fx, 47.5, 2.5, 2.1, (u, v) => v > 0.3 ? C.FT0 : u < -0.2 ? C.FT2 : C.FT1);
        dot(fx - 1, 49, C.FT0);
        dot(fx + 1, 49, C.FT0);
      }
    });

    // iconic scalloped black & white scalloped wing pattern fluttering!
    part(() => {
      const wx = 39 + Math.round(flap * 8);
      const wy = 36 + bob - Math.abs(flap) * 4;
      rotEll(wx, wy, 7.6, 12.2, -0.35 - flap * 1.4, (u, v, x, y) => {
        // long flight feathers dark blue-black near bottom tip
        if (v > 0.45) {
          return Math.abs((u * 3) % 1) < 0.22 ? C.B2 : C.BK0;
        }
        // crisp black-scalloped-with-white-rims budgie wing bars!
        const row = Math.floor((v + 1) * 5.2);
        const phaseX = (row % 2) * 0.35;
        const sc = Math.sin((u + phaseX) * Math.PI * 2.5);
        const edgeRow = Math.abs(((v + 1) * 5.2) % 1 - 0.72);
        if (edgeRow < 0.24 || Math.abs(sc) > 0.78) return v < -0.2 ? C.W2 : C.W1;
        return u > 0.35 ? C.BK0 : C.BK1;
      });
    });

    // cute inquisitive white-faced head with classic fine black forehead/crown barring!
    const hx = 27.5 + Math.sin(tilt) * 4.5;
    const hy = 20.5 + bob - Math.abs(Math.sin(tilt)) * 1.5;
    part(() => {
      rotEll(hx, hy, 9.8, 9.4, tilt, (u, v) => {
        // back-crown fine horizontal black & white budgie stripes ("細かな黒縞模様")
        if (u > -0.18 || v < -0.42) {
          const band = Math.round((v + 1) * 7.2);
          if (band % 2 === 0 && v < 0.55) return u > 0.45 ? C.BK0 : C.BK1;
          return u > 0.5 ? C.W0 : C.W1;
        }
        // bright snowy crisp white face mask!
        if (v > 0.65) return C.W0;
        if (u + v < -0.4) return C.W2;
        return C.W1;
      });

      // vivid royal-blue cheek patch!
      ell(hx + 2.5, hy + 4.2, 2.5, 1.5, (u, v) => v < 0 ? C.CKL : C.CK);
      // tiny cute black throat necklace dots ("のどの斑点")!
      dot(hx - 2.5, hy + 7.2, C.BK0);
      dot(hx - 0.2, hy + 7.6, C.BK0);
      dot(hx + 2.2, hy + 7.0, C.BK0);

      // crisp cheerful dark bead eye with white iris ring & catchlight!
      const ex = hx - 3.0, ey = hy - 0.5;
      if (blink) {
        for (let dx = -2; dx <= 2; dx++) dot(ex + dx, ey + 1, C.BK0);
      } else {
        ell(ex, ey, 2.1, 2.2, () => C.BK0);
        dot(ex - 1, ey - 1, C.W2);
        dot(ex + 1, ey + 1, C.B3);
      }

      // blue cere + cute curved tiny yellow beak facing left!
      ell(hx - 8.6, hy + 1.0, 2.1, 1.5, (u, v) => v < 0 ? C.CR1 : C.CR0);
      dot(hx - 9.0, hy + 0.5, C.BK0); // nostril
      // curved beak
      for (let j = 0; j < 4; j++) {
        for (let i = -2; i <= 1 - Math.floor(j / 2); i++) {
          dot(hx - 9.5 + i + (j > 2 ? 1 : 0), hy + 2.5 + j, j === 0 ? C.YL2 : i < -1 ? C.YL1 : C.YL0);
        }
      }
    });

    // cute tiny musical/chirp spark when wing flutters!
    if (f >= 17 && f <= 26 && f % 3 < 2) {
      const mx = 12, my = 15 - (f - 17) % 3;
      dot(mx, my, C.B3); dot(mx + 1, my, C.W2);
      dot(mx, my + 1, C.B2); dot(mx - 1, my + 1, C.B3);
    }

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ani_budgie_blue_16bit;
},
function(){
const ani_red_fox_cub_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const PAL = {
    K: "#251728",
    O0: "#6e2212", O1: "#a83a16", O2: "#de601e", O3: "#ff9234", O4: "#ffc96a",
    W0: "#b8a8a0", W1: "#e4d8cf", W2: "#fffaf4",
    D0: "#1c1824", D1: "#332c3d", D2: "#4e465c",
    PK0: "#a85a56", PK1: "#e09282", PK2: "#ffc9ba",
    E0: "#241418", E1: "#7a3b14", E2: "#e8a02e", W: "#ffffff"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, fn(u, v, x, y));
      }
    }
  }
  function limb(ax, ay, bx, by, r0, r1, fn) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) dot(x, y, fn(t, ex / (r || 1), ey / (r || 1)));
      }
    }
  }
  function tri(p0, p1, p2, fn) {
    const minY = Math.floor(Math.min(p0[1], p1[1], p2[1]));
    const maxY = Math.ceil(Math.max(p0[1], p1[1], p2[1]));
    const minX = Math.floor(Math.min(p0[0], p1[0], p2[0]));
    const maxX = Math.ceil(Math.max(p0[0], p1[0], p2[0]));
    const s = (ax, ay, bx, by, cx, cy) => (ax - cx) * (by - cy) - (bx - cx) * (ay - cy);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const d1 = s(x, y, p0[0], p0[1], p1[0], p1[1]);
        const d2 = s(x, y, p1[0], p1[1], p2[0], p2[1]);
        const d3 = s(x, y, p2[0], p2[1], p0[0], p0[1]);
        if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) dot(x, y, fn(x, y));
      }
    }
  }

  function drawBushyTail(ph) {
    // giant lush fluffy curving red fox tail with crisp snowy cream tip on the RIGHT!
    part(() => {
      const sway = Math.sin(ph * 2) * 3.8;
      for (let s = 0; s <= 30; s++) {
        const t = s / 30;
        const tx = 40 + Math.sin(t * 1.95) * 13.5 + t * t * sway * 0.85;
        const ty = 48 - t * 21 - Math.sin(t * Math.PI * 0.8) * 3.0;
        const r = Math.sin(Math.pow(t, 0.72) * Math.PI) * 7.2 + 2.0;
        ell(tx, ty, r, r * 0.92, (u, v) => {
          // scalloped fur transition into big fluffy cream tip!
          const jag = Math.sin((u + v) * 8) * 0.08;
          if (t + jag > 0.68) {
            if (v > 0.45 || u > 0.5) return C.W0;
            if (u + v < -0.35) return C.W2;
            return C.W1;
          }
          if (v > 0.5 || u > 0.55) return C.O0;
          if (u + v < -0.45) return C.O4;
          if (u < 0 && v < 0.1) return C.O3;
          return C.O2;
        });
      }
    });
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    const bounce = Math.sin(ph * 2) * 0.9;
    const earTwitch = (f >= 18 && f <= 21) ? 2 : 0;
    const blink = f === 38 || f === 39;

    drawBushyTail(ph);

    // far back leg with signature "black sock"!
    part(() => {
      limb(39, 45 + bounce, 43, 56, 3.8, 2.5, (t, ex) => {
        if (t > 0.46) return ex > 0.35 ? C.D0 : C.D1;
        return ex > 0.35 ? C.O0 : C.O1;
      });
      ell(41.5, 57, 3.2, 2.0, () => C.D0);
    });

    // far front leg ("black sock" raised playfully 1px!)
    part(() => {
      const lift = Math.max(0, Math.sin(ph * 2)) * 2.0;
      limb(24, 44 + bounce, 20, 56 - lift, 3.2, 2.4, (t, ex) => {
        if (t > 0.42) return ex > 0.35 ? C.D0 : C.D1;
        return ex > 0.35 ? C.O0 : C.O2;
      });
      ell(18.5, 57 - lift, 3.0, 1.9, () => C.D0);
    });

    // agile cub torso facing LEFT + fluffy white chest bib!
    part(() => {
      limb(24, 41 + bounce, 39, 44 + bounce * 0.6, 8.6, 9.2, (t, ex, ey) => {
        // fluffy snowy cream chest & underbelly
        if ((t < 0.35 && ey > -0.25) || ey > 0.68) {
          return ey > 0.72 ? C.W0 : t < 0.15 ? C.W2 : C.W1;
        }
        if (ey > 0.42) return C.O0;
        if (ey < -0.52) return C.O4;
        if (ey < -0.15) return C.O3;
        return t > 0.6 ? C.O1 : C.O2;
      });
      // big fluffy chest ruff tuft!
      ell(21.5, 41 + bounce, 5.2, 6.2, (u, v) => {
        if (v > 0.55 || u > 0.5) return C.W0;
        if (u + v < -0.3) return C.W2;
        return C.W1;
      });
    });

    // near back leg ("black sock")
    part(() => {
      ell(36.5, 45 + bounce * 0.5, 5.6, 5.8, (u, v) => v > 0.5 ? C.O0 : u < -0.2 ? C.O3 : C.O2);
      limb(36, 48, 34, 57, 3.0, 2.5, (t, ex) => {
        if (t > 0.38) return ex > 0.35 ? C.D0 : ex < -0.35 ? C.D2 : C.D1;
        return ex > 0.35 ? C.O1 : C.O2;
      });
      ell(32.5, 57.8, 3.5, 2.1, (u, v) => v > 0.3 ? C.D0 : C.D1);
    });

    // near front leg ("black sock" planted firmly)
    part(() => {
      limb(26, 44 + bounce, 25.5, 57, 3.4, 2.6, (t, ex) => {
        if (t > 0.36) return ex > 0.35 ? C.D0 : ex < -0.35 ? C.D2 : C.D1;
        return ex > 0.35 ? C.O1 : C.O3;
      });
      ell(24.0, 58.0, 3.6, 2.2, (u, v) => v > 0.3 ? C.D0 : C.D1);
    });

    // oversized adorable fox cub head facing LEFT!
    const hx = 22.5, hy = 27.5 + bounce * 1.05;
    // tall pointed fox ears with dark charcoal tips & warm inner cream!
    part(() => {
      // far ear (left)
      tri([15, hy - 7], [13, hy - 18.5], [22, hy - 11], (x, y) => {
        if (y < hy - 13.5) return C.D1;
        if (x > 15 && x < 20 && y > hy - 13.5) return C.PK1;
        return C.O2;
      });
    });
    part(() => {
      // near ear (right, twitches!)
      tri([26, hy - 9], [31 - earTwitch, hy - 19.5 + earTwitch], [33, hy - 6], (x, y) => {
        if (y < hy - 14.5 + earTwitch) return C.D0;
        if (x > 27 && x < 31 && y > hy - 14 && y < hy - 8) return C.PK2;
        return x > 31 ? C.O1 : C.O3;
      });
      tri([27.5, hy - 9.5], [30 - earTwitch * 0.7, hy - 14 + earTwitch], [31, hy - 8.5], () => C.PK2);
      dot(29, hy - 11, C.W2);
    });
    part(() => {
      ell(hx, hy, 12.2, 10.6, (u, v) => {
        // classic red fox white cheek fluff mask sweeping beneath eye!
        if (v > 0.08 + (u + 0.25) * 0.12 && (u < 0.45 || v > 0.4)) {
          return v > 0.72 ? C.W0 : u < -0.3 ? C.W2 : C.W1;
        }
        if (u > 0.58 || v > 0.65) return C.O0;
        if (u + v < -0.5) return C.O4;
        if (u < 0.1 && v < 0) return C.O3;
        return C.O2;
      });
      // cheek fluff tuft spikes on right side of face
      ell(hx + 10.2, hy + 2.8, 3.0, 2.2, () => C.W1);
      // pointed fox snout projecting LEFT
      ell(hx - 10.2, hy + 2.8, 6.2, 3.8, (u, v) => {
        if (v > 0.05) return v > 0.6 ? C.W0 : C.W2;
        return u < -0.3 ? C.O3 : C.O2;
      });
      // cute shiny black button nose!
      ell(hx - 15.2, hy + 1.4, 2.0, 1.7, (u, v) => u < 0 && v < 0 ? C.D2 : C.D0);
      dot(hx - 16, hy + 1, C.W);
      // cheerful little smile curve
      for (let k = 0; k < 5; k++) dot(hx - 14 + k, hy + 4.4 + (k === 1 || k === 2 ? 1 : 0), C.K);
      // warm luminous fox eye!
      if (blink) {
        for (let dx = -2; dx <= 2; dx++) dot(hx - 4.5 + dx, hy - 0.5, C.K);
      } else {
        ell(hx - 4.5, hy - 0.8, 2.6, 2.8, (u, v) => v > 0.45 ? C.E2 : v > 0.05 ? C.E1 : C.E0);
        dot(hx - 5.5, hy - 1.8, C.W);
        dot(hx - 4.5, hy - 1.8, C.W);
        dot(hx - 3.5, hy + 0.6, C.O4);
      }
      // cute bright brow fleck
      dot(hx - 5, hy - 5, C.O4); dot(hx - 4, hy - 5, C.O4);
    });

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ani_red_fox_cub_16bit;
},
function(){
const ani_asian_black_bear_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const PAL = {
    K: "#120e18",
    B0: "#1a1a26", B1: "#2a2b3f", B2: "#424662", B3: "#656d90", B4: "#949ec0",
    W0: "#b8c0d4", W1: "#e2e7f2", W2: "#ffffff",
    M0: "#5e402f", M1: "#8f6548", M2: "#bf916c", M3: "#e4be96",
    PD0: "#42323d", PD1: "#6e5460",
    PK: "#e89ca8",
    W: "#ffffff"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, fn(u, v, x, y));
      }
    }
  }
  function limb(ax, ay, bx, by, r0, r1, fn) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) dot(x, y, fn(t, ex / (r || 1), ey / (r || 1)));
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    const sway = Math.sin(ph) * 1.4;
    const breath = Math.sin(ph * 2) * 0.7;
    const waveAng = Math.sin(ph * 4) * 0.34;
    const blink = f === 24 || f === 25;

    // sturdy glossy seated bear torso with iconic pure WHITE CRESCENT MOON chest mark!
    part(() => {
      ell(34, 44.5 + breath * 0.4, 16.5, 14.5, (u, v) => {
        // crisp cool silky sheen along upper-left shoulder
        if (u + v < -0.58 && u > -0.78) return C.B3;
        if (u + v < -0.25) return C.B2;
        if (u > 0.55 || v > 0.65) return C.B0;
        return C.B1;
      });
      // silky blue-slate gloss highlight streak on left flank
      for (let k = -4; k <= 3; k++) {
        dot(22 + Math.floor(k / 3), 42 + k, C.B4);
      }

      // iconic bold crisp WHITE CRESCENT MOON ("月の輪") curved deeply on chest!
      for (let y = 34; y <= 49; y++) {
        for (let x = 23; x <= 45; x++) {
          const u = (x - 34) / 9.2;
          const v = (y - 38.6) / 7.2;
          const dOut = Math.hypot(u, v);
          const dIn = Math.hypot(u * 1.08, (y - 36.2) / 5.4);
          if (dOut <= 1.0 && dIn > 0.92 && y >= 37) {
            let col = C.W2;
            if (y > 43 || x > 39) col = C.W0;
            else if (y > 41) col = C.W1;
            dot(x, y, col);
          }
        }
      }
    });

    // sturdy right arm resting casually on knee/belly
    part(() => {
      limb(44, 38, 49, 49, 4.8, 4.2, (t, ex, ey) => {
        if (ex > 0.45 || ey > 0.45) return C.B0;
        if (ex < -0.35 && t < 0.7) return C.B2;
        return C.B1;
      });
      ell(48.5, 50, 4.5, 3.6, (u, v) => v > 0.35 ? C.B0 : C.B1);
      dot(46, 51, C.B3); dot(48, 52, C.B3);
    });

    // waving LEFT front paw ("前足を小さく振り")!
    part(() => {
      const wx = 17 + Math.sin(waveAng) * 5.2;
      const wy = 34 - Math.cos(waveAng) * 3.8 + breath * 0.5;
      limb(22, 41, wx, wy, 4.8, 4.3, (t, ex, ey) => {
        if (ex > 0.45 || ey > 0.5) return C.B0;
        if (ex < -0.35) return C.B3;
        return C.B2;
      });
      ell(wx, wy, 4.6, 4.2, (u, v) => v > 0.4 ? C.B0 : u < -0.25 ? C.B3 : C.B2);
      // cute soft paw pad visible while waving!
      ell(wx, wy + 0.5, 2.2, 1.8, (u, v) => v < 0 ? C.PD1 : C.PD0);
      dot(wx - 2, wy - 1.5, C.PD1);
      dot(wx, wy - 2.2, C.PD1);
      dot(wx + 2, wy - 1.5, C.PD1);
    });

    // plump seated hind paws with lighter pads peeking forward!
    for (const [fx, dir] of [[24.5, -1], [43.5, 1]]) {
      part(() => {
        ell(fx, 56.5, 5.8, 4.8, (u, v) => {
          if (v > 0.5 || u * dir > 0.55) return C.B0;
          if (u + v < -0.45) return C.B3;
          return C.B1;
        });
        // round central footpad + 3 tiny toe pads!
        ell(fx, 57.5, 2.7, 2.2, (u, v) => v < 0 ? C.PD1 : C.PD0);
        dot(fx - 2, 54.5, C.PD1);
        dot(fx, 54.0, C.PD1);
        dot(fx + 2, 54.5, C.PD1);
      });
    }

    // big charming glossy round bear head gently swaying!
    const hx = 34 + sway, hy = 22.5 + breath * 0.7;
    // round fluffy bear ears
    for (const ex of [hx - 11.5, hx + 11.5]) {
      part(() => {
        ell(ex, hy - 9.5, 5.2, 5.0, (u, v) => u + v < -0.35 ? C.B3 : v > 0.4 ? C.B0 : C.B1);
        ell(ex, hy - 9.0, 2.8, 2.7, (u, v) => v < 0 ? C.M1 : C.M0);
      });
    }
    part(() => {
      ell(hx, hy, 13.8, 11.8, (u, v) => {
        if (u + v < -0.58) return C.B3;
        if (u + v < -0.22) return C.B2;
        if (u > 0.55 || v > 0.65) return C.B0;
        return C.B1;
      });
      // silky top-left fur gloss arc
      for (let k = -3; k <= 3; k++) {
        dot(hx - 6 + k, hy - 8 + Math.round(Math.abs(k) * 0.4), C.B4);
      }

      // warm taupe-tan rounded muzzle patch!
      ell(hx, hy + 4.4, 6.2, 4.4, (u, v) => {
        if (v > 0.55 || u > 0.55) return C.M0;
        if (u + v < -0.3) return C.M3;
        if (v < 0.1) return C.M2;
        return C.M1;
      });
      // shiny black bear nose
      ell(hx, hy + 2.6, 2.5, 1.9, (u, v) => u < -0.1 && v < -0.1 ? C.B3 : C.B0);
      dot(hx - 1, hy + 2, C.W);
      // gentle friendly smile
      dot(hx, hy + 4.5, C.K);
      dot(hx - 2, hy + 6.0, C.K); dot(hx - 1, hy + 5.6, C.K);
      dot(hx + 1, hy + 5.6, C.K); dot(hx + 2, hy + 6.0, C.K);

      // soft warm twinkling eyes (separated cleanly with crisp highlight!)
      for (const ex of [hx - 5.8, hx + 5.8]) {
        if (blink) {
          for (let dx = -2; dx <= 2; dx++) dot(ex + dx, hy - 0.5, C.B4);
        } else {
          ell(ex, hy - 0.8, 2.0, 2.1, () => C.K);
          dot(ex - 0.7, hy - 1.5, C.W);
          dot(ex + 0.8, hy + 0.4, C.B4);
        }
      }
      // cute faint brow glints so eyes pop cleanly on black fur!
      dot(hx - 7, hy - 4, C.B3); dot(hx - 6, hy - 4, C.B3);
      dot(hx + 5, hy - 4, C.B3); dot(hx + 6, hy - 4, C.B3);
    });

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ani_asian_black_bear_16bit;
},
function(){
const ani_red_king_crab_16bit = (() => {
  const S = 72;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const PAL = {
    K: "#251728",
    R0: "#4f1014", R1: "#8a1c1b", R2: "#c23022", R3: "#ea5834", R4: "#ff9258",
    C0: "#a87e62", C1: "#d8b490", C2: "#f5e2c4", C3: "#fff7ea",
    E0: "#1a1420", W: "#ffffff"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, fn(u, v, x, y));
      }
    }
  }
  function limb(ax, ay, bx, by, r0, r1, fn) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) dot(x, y, fn(t, ex / (r || 1), ey / (r || 1)));
      }
    }
  }

  function drawLeg(ax, ay, kx, ky, fx, fy, r0, r1, r2) {
    part(() => {
      // upper segment (femur)
      limb(ax, ay, kx, ky, r0, r1, (t, ex, ey) => {
        if (ey > 0.45) return C.C0;
        if (ey > 0.15) return C.R0;
        if (ey < -0.55 && t < 0.8) return C.R4;
        if (ey < -0.2) return C.R3;
        return C.R2;
      });
      // lower segment tapering to sturdy point
      limb(kx, ky, fx, fy, r1 * 0.9, r2, (t, ex, ey) => {
        if (t > 0.84) return C.C2;
        if (ey > 0.45) return C.R0;
        if (ey < -0.45) return C.R3;
        return C.R1;
      });
      // cream knobby armor joint highlight
      ell(kx, ky, r1 * 0.95, r1 * 0.95, (u, v) => u + v < -0.25 ? C.C2 : v > 0.4 ? C.R0 : C.C1);
      // tiny shell spines along leg edge
      dot((ax + kx) / 2, (ay + ky) / 2 - r0, C.R4);
    });
  }

  function drawClaw(side, snap, scale) {
    // side = -1 (left, smaller pincer) or +1 (right, heavy crusher king crab claw!)
    const sx = 36 + side * 12;
    const sy = 31;
    const lift = snap * 2.2;
    const ex = 36 + side * 20;
    const ey = 21 - lift;

    // arm segment
    part(() => {
      limb(sx, sy, ex, ey + 2, 3.6, 3.2, (t, ox, oy) => {
        if (oy > 0.45) return C.R0;
        if (oy < -0.4) return C.R4;
        return C.R2;
      });
    });

    // heavy sculpted pincer palm & jaws opening/closing ("ちょきちょき")!
    part(() => {
      const cx = ex - side * 2.5, cy = ey - 3.5;
      ell(cx, cy, 5.2 * scale, 4.4 * scale, (u, v) => {
        if (v > 0.45 || u * side > 0.5) return C.R0;
        if (u + v < -0.4) return C.R4;
        if (u * side < -0.35 && v > 0.1) return C.C1;
        return v < 0 ? C.R3 : C.R2;
      });
      // fixed inner claw jaw
      const gap = 2.0 + snap * 2.8;
      limb(cx - side * 2.5, cy - 0.8, cx - side * (8.8 * scale), cy - 4.4 + gap * 0.4, 2.4 * scale, 1.1, (t, ox, oy) => {
        return t > 0.68 ? C.C3 : oy > 0.35 ? C.R1 : C.R3;
      });
      // movable outer upper claw jaw snapping!
      limb(cx + side * 0.5, cy - 2.6, cx - side * (7.8 * scale), cy - 8.4 - gap * 0.65, 2.2 * scale, 1.0, (t, ox, oy) => {
        return t > 0.68 ? C.C3 : oy < -0.25 ? C.R4 : C.R2;
      });
      // sharp pale claw teeth inside pincer gap
      dot(cx - side * 5, cy - 3.5, C.C2);
      dot(cx - side * 6, cy - 5.2 - gap * 0.2, C.C2);
    });
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    const sway = Math.sin(ph) * 0.9;
    const legW = (k) => Math.sin(ph * 2 + k * 1.1) * 1.8;
    // crisp double-snap pincer rhythm!
    const snapL = Math.max(0, Math.sin(ph * 2)) * 0.9;
    const snapR = Math.max(0, Math.sin(ph * 2 - 0.8)) * 1.0;

    // 3 sturdy iconic pairs of King Crab walking legs (rippling cleanly!)
    // Rear pair
    drawLeg(26, 40, 16, 45 + legW(0), 12, 55 + legW(0) * 0.6, 3.0, 2.5, 1.1);
    drawLeg(46, 40, 56, 45 + legW(3), 60, 55 + legW(3) * 0.6, 3.0, 2.5, 1.1);
    // Middle pair
    drawLeg(24, 36, 12, 38 + legW(1), 8, 48 + legW(1) * 0.5, 3.4, 2.7, 1.2);
    drawLeg(48, 36, 60, 38 + legW(4), 64, 48 + legW(4) * 0.5, 3.4, 2.7, 1.2);
    // Front pair
    drawLeg(24, 33, 13, 30 + legW(2), 9, 39 + legW(2) * 0.5, 3.3, 2.6, 1.2);
    drawLeg(48, 33, 59, 30 + legW(5), 63, 39 + legW(5) * 0.5, 3.3, 2.6, 1.2);

    // iconic rugged spiky HEART-SHAPED vermilion carapace!
    part(() => {
      const cy = 35 + sway * 0.5;
      ell(36, cy, 14.5, 11.4, (u, v, x, y) => {
        // rugged dorsal shell plates & ridge grooves!
        const plate = Math.abs(Math.abs(u) - 0.36) < 0.08 && v > -0.45 && v < 0.55;
        const midGroove = Math.abs(u) < 0.07 && v > -0.25 && v < 0.45;
        const arch = Math.abs(Math.hypot(u * 1.1, v + 0.15) - 0.62) < 0.08;
        if (plate || midGroove || arch) return C.R0;
        if (v > 0.58) return C.R0;
        if (u + v < -0.52) return C.R4;
        if (u + v < -0.1) return C.R3;
        return u > 0.25 ? C.R1 : C.R2;
      });
      // thick spiky perimeter shell thorns & dorsal bumps!
      const spines = [
        [24, cy - 6], [28, cy - 9], [36, cy - 11], [44, cy - 9], [48, cy - 6],
        [22, cy + 1], [50, cy + 1], [27, cy + 8], [45, cy + 8]
      ];
      for (const [sx, sy] of spines) {
        dot(sx, sy, C.C2);
        dot(sx, sy + 1, C.R4);
      }
      // bright knobby dorsal armor tubercles
      for (const [bx, by] of [[31, cy - 4], [41, cy - 4], [36, cy - 1], [29, cy + 2], [43, cy + 2], [36, cy + 5]]) {
        dot(bx, by, C.C2);
        dot(bx + 1, by + 1, C.R1);
      }
      // cute sharp rostrum horns + stalked dark crab eyes peeking forward!
      for (const ex of [32.5, 39.5]) {
        dot(ex, cy - 10, C.R1);
        dot(ex, cy - 11, C.E0);
        dot(ex - 1, cy - 11, C.W);
      }
    });

    // asymmetric powerful snapping claws! (right crusher slightly chunkier)
    drawClaw(-1, snapL, 0.96);
    drawClaw(1, snapR, 1.12);

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ani_red_king_crab_16bit;
},
function(){
const ani_turban_shell_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const PAL = {
    K: "#251728",
    G0: "#282e24", G1: "#4a5642", G2: "#75856a", G3: "#a4b496", G4: "#d6dcbe",
    BR0: "#54341e", BR1: "#8a5a32", BR2: "#bd8b54",
    L0: "#7a8890", L1: "#b4c4cc", L2: "#e8f2f5", L3: "#ffffff",
    OP0: "#543f2a", OP1: "#967b5e", OP2: "#d8c3a5", OP3: "#fff7e6",
    AQ0: "#3488aa", AQ1: "#74d4eb", AQ2: "#e2faff"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, fn(u, v, x, y));
      }
    }
  }
  function spine(ox, oy, ang, len, baseW) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let t = 0; t <= len; t += 0.5) {
      const u = t / len;
      const w = baseW * (1 - u * 0.68);
      for (let s = -w; s <= w; s += 0.5) {
        const gx = ox + ca * t - sa * s;
        const gy = oy + sa * t + ca * s;
        let col = C.G2;
        if (u > 0.72) col = s < 0 ? C.G4 : C.BR2;
        else if (s < -w * 0.35) col = C.G3;
        else if (s > w * 0.4) col = C.G0;
        else if (u < 0.25) col = C.BR1;
        dot(gx, gy, col);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    // subtle rocking wobble of heavy sea turban shell ("殻がわずかに揺れて")!
    const rockX = Math.sin(ph * 2) * 1.1;
    const rockY = Math.cos(ph * 2) * 0.7;

    // iconic flared knobby horn spines ("ゴツゴツした角突起") radiating from whorls!
    part(() => {
      spine(20 + rockX, 27 + rockY, -2.6, 8, 4.4);
      spine(28 + rockX, 18 + rockY, -1.75, 7, 4.2);
      spine(42 + rockX, 21 + rockY, -0.72, 7.5, 4.0);
      spine(17 + rockX, 41 + rockY, 2.8, 7.5, 4.4);
      spine(26 + rockX, 50 + rockY, 1.95, 7, 4.1);
    });

    // coiled spiral apex spire (upper-left to right)
    part(() => {
      // top whorl apex
      ell(27 + rockX, 21 + rockY, 7.6, 5.2, (u, v) => {
        if (v > 0.45) return C.G0;
        if (Math.abs(u - 0.1) < 0.25 && v < 0) return C.BR2;
        return u + v < -0.3 ? C.G4 : C.G2;
      });
      // middle coiled ridge whorl
      ell(30 + rockX, 28 + rockY, 13.5, 9.2, (u, v, x, y) => {
        const stripe = Math.sin((u * 3.8 + v * 1.5)) > 0.45;
        if (v > 0.52) return C.G0;
        if (u + v < -0.5) return stripe ? C.BR2 : C.G4;
        if (stripe) return u > 0.3 ? C.BR0 : C.BR1;
        return u > 0.35 ? C.G1 : C.G2;
      });
      // largest main body whorl sculpted with spiral ribs!
      ell(32 + rockX, 40 + rockY, 17.5, 14.5, (u, v, x, y) => {
        // organic turban spiral growth bands & knobby bumps
        const rib = Math.sin(v * 7.5 + u * 2.2);
        const mott = ((x * 7 + y * 13) % 19) < 5;
        if (v > 0.62 || u > 0.72) return C.G0;
        if (rib > 0.55) {
          return u + v < -0.35 ? C.G4 : mott ? C.BR2 : C.G3;
        }
        if (rib < -0.58) return mott ? C.BR0 : C.G0;
        if (mott) return u > 0.2 ? C.BR0 : C.BR1;
        return u + v < -0.2 ? C.G3 : u > 0.25 ? C.G1 : C.G2;
      });
      // small protruding front bump ridges!
      ell(21 + rockX, 34 + rockY, 4.0, 2.8, (u, v) => v < 0 ? C.G4 : C.BR1);
      ell(25 + rockX, 43 + rockY, 3.8, 2.8, (u, v) => v < 0 ? C.G3 : C.G1);
    });

    // iridescent pearlescent shell aperture lip framing the round lid!
    part(() => {
      ell(41.5 + rockX, 44.5 + rockY, 12.2, 11.4, (u, v) => {
        if (u + v < -0.35) return C.L3;
        if (u > 0.55 || v > 0.55) return C.L0;
        return v < 0 ? C.L2 : C.L1;
      });
      // signature thick ROUND spiral operculum LID ("丸い蓋")!
      ell(42.5 + rockX, 44.5 + rockY, 8.8, 8.4, (u, v) => {
        const r = Math.hypot(u, v);
        const ang = Math.atan2(v, u);
        // crisp authentic Sazae spiral swirl groove etched on dome!
        const spiral = Math.abs(((r * 2.5 - ang / (Math.PI * 2)) % 1 + 1) % 1 - 0.5);
        if (r > 0.85) return C.OP0;
        if (spiral < 0.09 && r > 0.14) return C.OP0;
        if (u + v < -0.4) return C.OP3;
        if (u + v > 0.55) return C.OP1;
        return C.OP2;
      });
      // glossy wet pearl sheen glint!
      dot(39 + rockX, 40 + rockY, C.L3);
      dot(40 + rockX, 40 + rockY, C.L3);
      dot(39 + rockX, 41 + rockY, C.AQ2);
    });

    // shimmering ocean caustics sparkle gliding on wet shell!
    const sp1 = f < 8 ? [0, 1, 2, 3, 2, 1, 0, 0][f] : 0;
    const sp2 = ((f + 24) % 48) < 7 ? [0, 1, 2, 2, 1, 0, 0][(f + 24) % 48] : 0;
    const drawSpark = (sx, sy, r) => {
      if (r < 1) return;
      dot(sx, sy, C.AQ2);
      for (let k = 1; k <= r; k++) {
        dot(sx - k, sy, k === r ? C.AQ1 : C.L3);
        dot(sx + k, sy, k === r ? C.AQ1 : C.L3);
        dot(sx, sy - k, k === r ? C.AQ1 : C.L3);
        dot(sx, sy + k, k === r ? C.AQ1 : C.L3);
      }
    };
    drawSpark(17, 19, sp1);
    drawSpark(54, 33, sp2);

    // tiny glistening crystal-blue sea bubbles floating up!
    const bubs = [[53, 52, 0], [56, 46, 16], [13, 33, 31], [51, 27, 8]];
    for (let i = 0; i < bubs.length; i++) {
      const [bx, by0, off] = bubs[i];
      const t = ((f + off) % 24) / 24;
      const by = Math.round(by0 - t * 14);
      const wx = Math.round(bx + Math.sin(t * Math.PI * 2 + i) * 1.4);
      if (i % 2 === 0) {
        dot(wx, by, C.AQ2); dot(wx + 1, by, C.AQ1);
        dot(wx, by + 1, C.AQ1); dot(wx + 1, by + 1, C.AQ0);
      } else {
        dot(wx, by, C.AQ2);
      }
    }

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ani_turban_shell_16bit;
},
function(){
const ani_yellowtail_fish_16bit = (() => {
  const S = 72;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const PAL = {
    K: "#251728",
    B0: "#122b52", B1: "#1f4f8a", B2: "#367ec0", B3: "#6ab8eb", B4: "#b6e6ff",
    S0: "#7a90a8", S1: "#b4c6d8", S2: "#e2edf7", S3: "#ffffff",
    Y0: "#9c660e", Y1: "#dea018", Y2: "#ffd43c", Y3: "#fff298",
    FN0: "#2e4b70", FN1: "#5c88b4", FN2: "#a8d2ee",
    E0: "#141422", E1: "#d8b448",
    AQ0: "#3c98c4", AQ1: "#8ee0f6", AQ2: "#ebfcff"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, fn(u, v, x, y));
      }
    }
  }
  function poly(pts, fn) {
    let mnY = S, mxY = 0;
    for (const q of pts) { if (q[1] < mnY) mnY = q[1]; if (q[1] > mxY) mxY = q[1]; }
    for (let y = Math.floor(mnY); y <= Math.ceil(mxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, fn(x, y));
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    // dynamic sinusoidal swimming wave!
    const bodyWave = (u) => Math.sin(ph * 4 - u * 2.5) * (0.6 + u * u * 3.4);
    const tailWag = Math.sin(ph * 4 - 2.6) * 4.2;
    const floatY = Math.sin(ph * 2) * 1.1;

    // sleek dorsal fin (spiny anterior + long soft rear dorsal fin!)
    part(() => {
      const dy0 = bodyWave(0.28) + floatY;
      poly([
        [24, 27 + dy0], [31, 18 + dy0], [35, 22 + dy0], [49, 24 + dy0], [50, 29 + dy0], [26, 30 + dy0]
      ], (x, y) => {
        if ((x - 24) % 4 === 0 && y < 27 + dy0) return C.FN0;
        return y < 22 + dy0 ? C.FN2 : C.FN1;
      });
    });

    // sleek anal fin & small pelvic fin underneath
    part(() => {
      const dy0 = bodyWave(0.5) + floatY;
      poly([[37, 44 + dy0], [49, 43 + dy0], [45, 50 + dy0], [39, 49 + dy0]], (x, y) => {
        return y > 47 + dy0 ? C.Y1 : C.FN1;
      });
      poly([[22, 46 + floatY], [28, 46 + floatY], [26, 52 + floatY], [21, 50 + floatY]], () => C.S1);
    });

    // powerful sweeping FORKED CAUDAL TAIL FIN!
    part(() => {
      const ty = 36 + floatY + tailWag * 0.55;
      const tipShift = tailWag * 0.45;
      poly([
        [52, ty - 3.5], [64, ty - 14 + tipShift], [67, ty - 12 + tipShift],
        [60, ty], [67, ty + 11 + tipShift], [64, ty + 13 + tipShift], [52, ty + 3.5]
      ], (x, y) => {
        if (Math.abs(y - ty) < 2.2) return C.Y1;
        if (x > 61) return C.B0;
        return (x + y) % 3 === 0 ? C.FN2 : C.FN1;
      });
    });

    // athletic torpedo-shaped YELLOWTAIL body with cobalt blue back, silver belly, & golden lateral stripe!
    part(() => {
      for (let x = 9; x <= 56; x++) {
        const u = (x - 9) / 47; // 0 = nose tip, 1 = tail base
        const yc = 36 + floatY + bodyWave(u) * 0.85;
        // smooth sleek fuselage half-height
        let hh;
        if (u < 0.35) hh = Math.pow(u / 0.35, 0.56) * 11.4;
        else if (u < 0.88) hh = 11.4 * (1 - Math.pow((u - 0.35) / 0.58, 1.45) * 0.72);
        else hh = 3.2 - (u - 0.88) * 3.0;
        hh = Math.max(1.8, hh);

        for (let y = Math.round(yc - hh); y <= Math.round(yc + hh); y++) {
          const v = (y - yc) / hh; // -1 dorsal .. +1 belly
          let col;
          // iconic crisp yellow-gold lateral band running nose to tail!
          const bandC = -0.02 + Math.sin(u * Math.PI) * 0.04;
          const bandH = u < 0.2 ? 0.16 : 0.22 - u * 0.04;
          if (Math.abs(v - bandC) < bandH && u > 0.06 && u < 0.96) {
            col = v < bandC - 0.05 ? C.Y3 : v > bandC + 0.09 ? C.Y0 : C.Y2;
            if (u > 0.78 && v > bandC) col = C.Y1;
          } else if (v < bandC) {
            // iridescent deep cobalt / steel-blue back!
            if (v < -0.78) col = C.B0;
            else if (v < -0.45) col = u < 0.6 ? C.B2 : C.B1;
            else if (v < -0.22) col = u < 0.5 ? C.B3 : C.B2;
            else col = C.B4;
            // crisp dorsal scale glint
            if ((x * 5 + y * 3) % 17 === 0 && v < -0.35 && u > 0.25 && u < 0.75) col = C.B4;
          } else {
            // gleaming bright silver-white belly!
            if (v > 0.76) col = C.S0;
            else if (v > 0.48) col = C.S1;
            else if (v > 0.22) col = C.S2;
            else col = C.S3;
          }
          // subtle curved gill plate line at u=0.26..0.32
          if (Math.abs(u - (0.29 - Math.abs(v) * 0.05)) < 0.018 && v > -0.45 && v < 0.65) {
            col = v < 0 ? C.B0 : C.S0;
          }
          // crisp mouth line at snout
          if (u < 0.12 && Math.abs(v - 0.18) < 0.12) col = C.K;
          dot(x, y, col);
        }
      }

      // bright eye with crisp gold iris ring & catchlight!
      const ex = 16.5, ey = 34.5 + floatY + bodyWave(0.16) * 0.85;
      ell(ex, ey, 2.3, 2.3, (u, v) => Math.hypot(u, v) > 0.62 ? C.E1 : C.E0);
      dot(ex - 1, ey - 1, C.S3);
    });

    // fluttering pectoral fin on side!
    part(() => {
      const pf = Math.sin(ph * 4) * 1.4;
      const py = 38 + floatY + bodyWave(0.32) * 0.85;
      poly([
        [24, py], [31, py + 2.5 + pf * 0.5], [29, py + 5.5 + pf], [23, py + 3.2]
      ], (x, y) => y < py + 2.5 ? C.FN2 : C.FN1);
    });

    // trail of lively aqua-white water bubbles behind tail & current streaks!
    const bubs = [[62, 24, 0, 2], [65, 41, 14, 1], [59, 49, 26, 2], [54, 18, 34, 1], [67, 30, 8, 1]];
    for (let i = 0; i < bubs.length; i++) {
      const [bx0, by0, off, sz] = bubs[i];
      const t = ((f + off) % 24) / 24;
      const bx = Math.round(bx0 + t * 5 - 3);
      const by = Math.round(by0 - t * 6);
      if (bx < 3 || bx > S - 4 || by < 3 || by > S - 4) continue;
      if (sz === 2) {
        dot(bx, by, C.AQ2); dot(bx + 1, by, C.AQ1);
        dot(bx, by + 1, C.AQ1); dot(bx + 1, by + 1, C.AQ0);
      } else {
        dot(bx, by, C.AQ2);
      }
    }
    // subtle motion streak arcs under nose & above tail
    const stShift = f % 12;
    if (stShift < 8) {
      for (let k = 0; k < 5; k++) dot(46 + k + Math.floor(stShift / 2), 16, k === 2 ? C.AQ2 : C.AQ1);
    }

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ani_yellowtail_fish_16bit;
},
function(){
const ani_pufferfish_cute_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const PAL = {
    K: "#251728",
    B0: "#3e2718", B1: "#6b4728", B2: "#9e7042", B3: "#cc9d62", B4: "#ecc688",
    C0: "#a89d88", C1: "#d2c8b4", C2: "#efe7d6", C3: "#fffdf6",
    FN0: "#9c8046", FN1: "#d8be7a", FN2: "#f7eac2",
    LP0: "#b85a64", LP1: "#eb9096",
    E0: "#141826", E1: "#2e4e6e",
    AQ0: "#3e9cc4", AQ1: "#9ae8fa", AQ2: "#ffffff"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, fn(u, v, x, y));
      }
    }
  }

  // cute irregular sandy-brown pufferfish dorsal spots!
  const spots = [
    [0.08, -0.58, 0.14], [0.46, -0.36, 0.17],
    [0.24, -0.18, 0.13], [0.58, -0.08, 0.12],
    [-0.36, -0.54, 0.13], [0.18, -0.78, 0.11]
  ];

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    // cute rhythmic inflate & slight relax cycle! (stays safely around 78-85% occ!)
    const puff = 0.90 + Math.sin(ph * 2) * 0.08;
    const floatY = Math.cos(ph * 2) * 1.1;
    const flutter = Math.sin(ph * 8) * 1.6;
    const cx = 32, cy = 34 + floatY;
    const rx = 18.2 * puff, ry = 16.8 * puff;

    // dainty rounded fan tail fin fluttering behind on right!
    part(() => {
      const tx = cx + rx + 2.5;
      ell(tx + 2.5, cy + flutter * 0.4, 5.2, 6.4, (u, v) => {
        const ray = Math.abs(Math.sin(Math.atan2(v, u + 0.8) * 6)) > 0.88;
        if (ray || u > 0.65) return C.FN0;
        return v < -0.2 ? C.FN2 : C.FN1;
      });
    });

    // tiny cute top dorsal fin peeking up!
    part(() => {
      ell(cx + rx * 0.25, cy - ry - 1.5, 4.2, 3.6, (u, v) => {
        return v < -0.2 ? C.FN2 : u > 0.35 ? C.FN0 : C.FN1;
      });
    });

    // tiny spiky pufferfish dermal prickles around puffed silhouette!
    part(() => {
      const count = 14;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + 0.15;
        // leave smooth space right at mouth & tail
        if (Math.abs(ang - Math.PI) < 0.28 || Math.abs(ang) < 0.25 || Math.abs(ang - Math.PI * 2) < 0.25) continue;
        const len = 2.2 + (puff - 0.8) * 4.5;
        const bx = cx + Math.cos(ang) * (rx - 1.0);
        const by = cy + Math.sin(ang) * (ry - 1.0);
        for (let k = 0; k <= len; k += 0.5) {
          dot(bx + Math.cos(ang) * k, by + Math.sin(ang) * k, k > len * 0.55 ? C.C3 : C.C1);
        }
      }
    });

    // big chubby spherical pufferfish body!
    part(() => {
      ell(cx, cy, rx, ry, (u, v) => {
        const bellyLine = -0.05 + u * 0.22 + Math.sin(u * 3) * 0.05;
        if (v >= bellyLine) {
          // fluffy plump cream-white belly!
          if (v > 0.72 || u > 0.65) return C.C0;
          if (v > 0.42) return C.C1;
          if (u + v < 0.15) return C.C3;
          return C.C2;
        }
        // warm sandy-brown spotted puffer back!
        for (const [su, sv, sr] of spots) {
          if (Math.hypot(u - su, v - sv) < sr) {
            return Math.hypot(u - su, v - sv) < sr * 0.65 ? C.B0 : C.B1;
          }
        }
        if (u > 0.58) return C.B1;
        if (u + v < -0.6) return C.B4;
        if (u + v < -0.22) return C.B3;
        return C.B2;
      });
      // tiny soft belly spike freckles
      for (const [bu, bv] of [[-0.25, 0.35], [0.05, 0.52], [0.35, 0.38], [-0.4, 0.6], [0.2, 0.68]]) {
        dot(cx + bu * rx, cy + bv * ry, C.C0);
      }
    });

    // fluttering dainty side pectoral fin on near flank!
    part(() => {
      const fx = cx + rx * 0.25, fy = cy + ry * 0.12 + flutter * 0.6;
      ell(fx, fy, 4.4, 3.6, (u, v) => {
        if (Math.abs((u + v) * 4) % 2 < 0.5) return C.FN0;
        return v < -0.15 ? C.FN2 : C.FN1;
      });
    });

    // adorable big glossy pufferfish eyes + rosy puckered tiny O-lips!
    const eyeY = cy - ry * 0.14;
    // far eye peeking left edge
    part(() => {
      ell(cx - rx * 0.68, eyeY, 2.7, 2.9, (u, v) => Math.hypot(u, v) > 0.62 ? C.C3 : C.E0);
      dot(cx - rx * 0.68 - 0.8, eyeY - 0.8, C.AQ2);
    });
    // near big round glossy eye (clean crisp white sclera + round dark pupil!)
    part(() => {
      ell(cx - rx * 0.22, eyeY + 0.4, 3.8, 4.0, (u, v) => {
        if (Math.hypot(u + 0.15, v) < 0.62) return C.E0;
        return v > 0.5 ? C.C1 : C.C3;
      });
      dot(cx - rx * 0.22 - 1.4, eyeY - 1.0, C.AQ2);
      dot(cx - rx * 0.22 - 0.5, eyeY - 1.0, C.AQ2);
      dot(cx - rx * 0.22 + 0.8, eyeY + 1.5, C.AQ1);
    });
    // puckered cute little kissy mouth!
    part(() => {
      ell(cx - rx * 0.85, cy + ry * 0.12, 2.8, 2.2, (u, v) => v < 0 ? C.LP1 : C.LP0);
      dot(cx - rx * 0.9, cy + ry * 0.12, C.K);
    });

    // cute rising puff bubbles escaping from lips!
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48;
      const bx = Math.round(cx - rx - 4 - t * 4 + Math.sin(t * Math.PI * 4) * 1.2);
      const by = Math.round(cy + 2 - t * 22);
      if (by > 4 && bx > 3) {
        if (i === 0) {
          dot(bx, by, C.AQ2); dot(bx + 1, by, C.AQ1);
          dot(bx, by + 1, C.AQ1); dot(bx + 1, by + 1, C.AQ0);
        } else {
          dot(bx, by, C.AQ2);
        }
      }
    }

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ani_pufferfish_cute_16bit;
},
function(){
const ani_king_dragonfly_16bit = (() => {
  const S = 72;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const PAL = {
    K: "#251728",
    B0: "#161620", B1: "#2a2b3c", B2: "#474a64",
    Y0: "#a8720a", Y1: "#e6a816", Y2: "#ffda3c", Y3: "#fff498",
    E0: "#0e3e28", E1: "#1d7a48", E2: "#42be68", E3: "#92f094", E4: "#dcffd2",
    W0: "#546b82", W1: "#9ab8cc", W2: "#d8eef8", W3: "#f4fbff",
    PG: "#7c5816", PGL: "#c4962c",
    GL: "#e8ffff"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, fn(u, v, x, y));
      }
    }
  }
  function limb(ax, ay, bx, by, r0, r1, fn) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) dot(x, y, fn(t, ex / (r || 1), ey / (r || 1)));
      }
    }
  }

  function drawWing(ox, oy, ang, len, wid, blur) {
    // crisp translucent-looking dragonfly wing rendered with solid glass hues & fine dark veins!
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      for (let t = 0; t <= len; t += 0.5) {
        const u = t / len;
        const hw = Math.sin(Math.pow(u, 0.72) * Math.PI) * wid;
        for (let s = -hw; s <= hw; s += 0.5) {
          const lx = Math.round(ox + ca * t - sa * s);
          const ly = Math.round(oy + sa * t + ca * s);
          // solid rim leading edge vein & delicate internal cross-veins
          if (Math.abs(s) > hw - 0.75) {
            dot(lx, ly, s < 0 ? C.B2 : C.W0);
            continue;
          }
          // golden-amber pterostigma spot near wingtip!
          if (u > 0.76 && u < 0.89 && s < 0.2) {
            dot(lx, ly, s < -hw * 0.4 ? C.PGL : C.PG);
            continue;
          }
          // subtle crisp wing-cell mesh (checker-light translucent feel, alpha=255!)
          const cross = Math.abs((t % 4.5) - 2.2) < 0.35;
          const longV = Math.abs(s) < 0.45;
          if (cross || longV) {
            dot(lx, ly, C.W1);
            continue;
          }
          // airy glass shimmer band
          if (blur && (lx + ly) % 2 === 0) dot(lx, ly, C.W3);
          else if ((lx + ly) % 2 === 0 || s < -hw * 0.3) dot(lx, ly, C.W2);
          else dot(lx, ly, C.W3);
        }
      }
    }, C.W0);
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    // crisp hovering taut float + rapid high-speed wingbeat!
    const hoverY = Math.sin(ph * 2) * 1.8;
    const beat = [0, 1, 2, 1, 0, -1, -2, -1][f % 8];
    const spread = beat * 0.11;
    const blur = Math.abs(beat) === 2;

    // 4 LARGE transparent-looking wings with clear angular separation between fore & hind wings!
    // back pair (hindwings)
    drawWing(30, 33 + hoverY, -1.96 + spread, 26, 4.8, blur);
    drawWing(31, 33 + hoverY, -0.56 - spread, 26, 4.8, blur);
    // front pair (forewings angled distinctly wider!)
    drawWing(28, 30 + hoverY, -2.62 - spread * 0.9, 28, 4.3, blur);
    drawWing(29, 30 + hoverY, 0.04 + spread * 0.9, 28, 4.3, blur);

    // subtle airy speed-blur shimmer lines during fastest wingbeats!
    if (blur) {
      dot(10, 18 + hoverY, C.GL); dot(12, 16 + hoverY, C.W2);
      dot(56, 23 + hoverY, C.GL); dot(59, 26 + hoverY, C.W2);
    }

    // long slender black & vivid lemon-yellow STRIPED abdomen trailing down-right!
    part(() => {
      const segs = 10;
      for (let i = segs - 1; i >= 0; i--) {
        const t = i / (segs - 1);
        const ax = 33 + t * 23;
        const ay = 35 + hoverY + t * 22;
        const bx = ax + 2.6;
        const by = ay + 2.4;
        const r = i === 0 ? 3.2 : i === segs - 1 ? 1.8 : 2.5 - t * 0.4;
        limb(ax, ay, bx, by, r, r * 0.9, (u, ex, ey) => {
          // iconic sharp golden-ringed Oniyanma bands!
          const stripe = (i % 2 === 1 && u < 0.72) || (i > 0 && u < 0.36);
          if (stripe) {
            if (ex + ey < -0.35) return C.Y3;
            if (ex + ey > 0.4) return C.Y0;
            return C.Y2;
          }
          if (ex + ey < -0.45) return C.B2;
          if (ex + ey > 0.45) return C.B0;
          return C.B1;
        });
      }
      // tiny tail claspers at very tip!
      dot(58, 59 + hoverY, C.B0); dot(60, 58 + hoverY, C.B0);
    });

    // sturdy tucked slender black legs beneath thorax
    for (let k = 0; k < 3; k++) {
      const lx = 26 + k * 2, ly = 34 + hoverY + k * 2;
      dot(lx - 2, ly + 4, C.B0); dot(lx - 3, ly + 5, C.B1);
      dot(lx - 1, ly + 6, C.B0);
    }

    // bold armored black & yellow-striped thorax!
    part(() => {
      ell(28.5, 31 + hoverY, 6.2, 5.4, (u, v) => {
        // crisp oblique yellow shoulder stripes!
        const st1 = Math.abs((u + v * 0.7) + 0.35) < 0.17;
        const st2 = Math.abs((u + v * 0.7) - 0.18) < 0.17;
        if (st1 || st2) {
          return u + v < -0.25 ? C.Y3 : v > 0.35 ? C.Y0 : C.Y2;
        }
        if (u + v < -0.45) return C.B2;
        if (u > 0.45 || v > 0.5) return C.B0;
        return C.B1;
      });
    });

    // iconic HUGE emerald-green wrap-around compound eyes ("緑の複眼")!
    part(() => {
      // small head center band (yellow-rimmed jaws/forehead)
      ell(23, 25.5 + hoverY, 4.4, 4.0, (u, v) => v > 0.35 ? C.Y1 : C.B1);
      // left emerald eye lobe
      ell(20.5, 24.5 + hoverY, 3.6, 4.0, (u, v) => {
        if (u + v < -0.55) return C.E4;
        if (u + v < -0.15) return C.E3;
        if (v > 0.45 || u > 0.45) return C.E0;
        return C.E2;
      });
      // right emerald eye lobe
      ell(25.2, 23.8 + hoverY, 3.6, 3.8, (u, v) => {
        if (u + v < -0.55) return C.E4;
        if (u + v < -0.15) return C.E3;
        if (v > 0.45 || u > 0.45) return C.E0;
        return C.E2;
      });
      // subtle glossy highlight dots
      dot(19, 23 + hoverY, C.GL);
      dot(24, 22 + hoverY, C.GL);
      // bright yellow mouth/frons triangle at nose!
      dot(21, 28 + hoverY, C.Y2); dot(22, 28 + hoverY, C.Y3);
    });

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ani_king_dragonfly_16bit;
},
function(){
const ani_red_dragonfly_16bit = (() => {
  const S = 72;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const PAL = {
    K: "#251728",
    R0: "#5e0e1c", R1: "#a61c26", R2: "#de3832", R3: "#ff6a4c", R4: "#ffb498",
    A0: "#6b2612", A1: "#b44a1e", A2: "#e88232",
    D0: "#1e1622", D1: "#3e3242",
    W0: "#6e7e98", W1: "#a8bcd2", W2: "#e0eef8", W3: "#f9fcff",
    PG0: "#821824", PG1: "#d63838",
    GL: "#fff4d2"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, fn(u, v, x, y));
      }
    }
  }
  function limb(ax, ay, bx, by, r0, r1, fn) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) dot(x, y, fn(t, ex / (r || 1), ey / (r || 1)));
      }
    }
  }

  function drawWing(ox, oy, ang, len, wid, blur) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      for (let t = 0; t <= len; t += 0.5) {
        const u = t / len;
        const hw = Math.sin(Math.pow(u, 0.72) * Math.PI) * wid;
        for (let s = -hw; s <= hw; s += 0.5) {
          const lx = Math.round(ox + ca * t - sa * s);
          const ly = Math.round(oy + sa * t + ca * s);
          if (Math.abs(s) > hw - 0.7) {
            dot(lx, ly, s < 0 ? C.D1 : C.W0);
            continue;
          }
          // classic crisp crimson pterostigma wingtip spot!
          if (u > 0.76 && u < 0.89 && s < 0.3) {
            dot(lx, ly, s < -hw * 0.4 ? C.PG1 : C.PG0);
            continue;
          }
          if (Math.abs((t % 4.5) - 2.2) < 0.32 || Math.abs(s) < 0.4) {
            dot(lx, ly, C.W1);
            continue;
          }
          if (blur && (lx + ly) % 2 === 0) dot(lx, ly, C.W3);
          else dot(lx, ly, (lx + ly) % 2 === 0 ? C.W2 : C.W3);
        }
      }
    }, C.W0);
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    // buoyant gentle autumn floating drift ("ふわりと上下に漂う") + delicate wing flutter!
    const drift = Math.sin(ph) * 3.4;
    const flutter = [0, 1, 1, 0, -1, -1][f % 6] * 0.14;
    const blur = Math.abs(flutter) > 0.1;

    // 4 slender delicate translucent wings angled clearly apart (facing upper-right!)
    // hindwings
    drawWing(39, 33 + drift, -2.50 + flutter, 24, 4.3, blur);
    drawWing(40, 33 + drift, -1.08 - flutter, 24, 4.3, blur);
    // forewings
    drawWing(42, 29 + drift, -3.10 - flutter * 0.85, 26, 3.8, blur);
    drawWing(43, 29 + drift, -0.42 + flutter * 0.85, 26, 3.8, blur);

    // slender vivid crimson-vermilion segmented abdomen trailing down-left!
    part(() => {
      const segs = 9;
      for (let i = segs - 1; i >= 0; i--) {
        const t = i / (segs - 1);
        const ax = 36 - t * 22;
        const ay = 35 + drift + t * 19;
        const bx = ax - 2.3;
        const by = ay + 1.9;
        const r = i === 0 ? 2.8 : i === segs - 1 ? 1.5 : 2.1 - t * 0.35;
        limb(ax, ay, bx, by, r, r * 0.9, (u, ex, ey) => {
          // crisp dark joint segment rings between crimson segments!
          if (u > 0.78 && i < segs - 1) return C.R0;
          if (ex + ey < -0.35) return C.R4;
          if (ex + ey < 0.05) return C.R3;
          if (ex + ey > 0.45) return C.R0;
          return C.R2;
        });
      }
      // delicate little forked tail cerci
      dot(12, 56 + drift, C.R0); dot(10, 55 + drift, C.R0);
    });

    // tiny tucked delicate dark legs under thorax
    for (let k = 0; k < 3; k++) {
      const lx = 38 + k * 2, ly = 34 + drift - k;
      dot(lx + 1, ly + 4, C.D0); dot(lx + 2, ly + 5, C.D1);
      dot(lx, ly + 6, C.D0);
    }

    // crimson-and-amber thorax with tiny dark diagonal sutures
    part(() => {
      ell(41, 31 + drift, 5.2, 4.6, (u, v) => {
        if (Math.abs((u - v * 0.7) - 0.1) < 0.13) return C.D1;
        if (u + v < -0.45) return C.R3;
        if (v > 0.45 || u > 0.5) return C.R0;
        return u < 0 ? C.R2 : C.R1;
      });
    });

    // large warm ruby-amber compound eyes ("赤とんぼ")!
    part(() => {
      ell(46.5, 25.5 + drift, 3.8, 3.6, (u, v) => v < 0 ? C.A2 : C.R1);
      // two glossy wrap-around eye lobes
      ell(45.2, 24.5 + drift, 2.8, 3.2, (u, v) => {
        if (u + v < -0.45) return C.R4;
        if (v > 0.45) return C.A0;
        return v < 0 ? C.R3 : C.R2;
      });
      ell(48.8, 25.0 + drift, 2.8, 3.1, (u, v) => {
        if (u + v < -0.45) return C.R4;
        if (v > 0.45) return C.A0;
        return v < 0 ? C.R2 : C.R1;
      });
      dot(44.5, 23 + drift, C.W3);
      dot(48, 23.5 + drift, C.W3);
    });

    // tiny subtle autumn breeze shimmer specks floating lightly
    const t1 = (f + 10) % 48;
    if (t1 < 20) {
      dot(19 - Math.floor(t1 / 5), Math.round(28 + Math.sin(t1 * 0.4) * 2), t1 % 4 === 0 ? C.W3 : C.GL);
    }

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ani_red_dragonfly_16bit;
},
function(){
const ani_giant_stag_16bit = (() => {
  const S = 72;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const dst = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const PAL = {
    K: "#0e0a14",
    O0: "#161622", O1: "#252638", O2: "#3b3f58", O3: "#5c668a", O4: "#8f9ec4", O5: "#d6e4ff",
    B0: "#281e2c", B1: "#44364a",
    W: "#ffffff"
  };
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix >= S - 2 || iy >= S - 2 || !c) return;
    cur[iy * S + ix] = c;
    if (ix < x0) x0 = ix;
    if (ix > x1) x1 = ix;
    if (iy < y0) y0 = iy;
    if (iy > y1) y1 = iy;
  }
  function part(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, fn(u, v, x, y));
      }
    }
  }
  function limb(ax, ay, bx, by, r0, r1, fn) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) dot(x, y, fn(t, ex / (r || 1), ey / (r || 1)));
      }
    }
  }

  function drawLeg(ax, ay, kx, ky, fx, fy, w, side) {
    part(() => {
      // sturdy beetle femur
      limb(ax, ay, kx, ky, w, w * 0.85, (t, ex, ey) => {
        return ey < -0.35 ? C.O3 : ey > 0.45 ? C.O0 : C.O1;
      });
      // serrated tibia tapering to clawed tarsus!
      limb(kx, ky, fx, fy, w * 0.78, 1.0, (t, ex, ey) => {
        if (t > 0.75) return C.O2;
        return ey < -0.3 ? C.O3 : C.O1;
      });
      // tibial spikes
      dot((kx + fx) * 0.5 + side * 1.6, (ky + fy) * 0.5, C.O3);
      // tiny forked claw tip
      dot(fx, fy, C.O4);
    });
  }

  function drawMandible(side, open) {
    // side = -1 (left jaw) or +1 (right jaw)
    // thick curved Dorcus hopei (オオクワガタ) mandible with signature bold INNER TOOTH!
    const bx = 36 + side * 8.2;
    const by = 27.5;
    const angSpread = open * 0.24;

    part(() => {
      let px = bx, py = by;
      const steps = 26;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        // dramatic thick outward swell then sharp regal inward hook!
        const outW = Math.sin(t * Math.PI * 0.92) * 8.6 * (1 + angSpread * 1.2);
        const curveX = bx + side * (outW - Math.pow(t, 2.2) * (9.2 - angSpread * 10.5));
        const curveY = by - t * 18.8 + Math.pow(t, 2.4) * 1.5;
        const rad = 2.9 * (1 - t * 0.65) + (t > 0.15 && t < 0.45 ? 0.5 : 0);
        ell(curveX, curveY, rad, rad, (u, v) => {
          // crisp beveled metallic-obsidian highlight edge!
          if (u * side < -0.35 || v < -0.45) return C.O4;
          if (u * side < 0.05 && t > 0.2) return C.O3;
          if (u * side > 0.45) return C.O0;
          return C.O1;
        });
        // signature big sharp INNER TOOTH pointing inward!
        if (i === 13) {
          limb(curveX, curveY, curveX - side * 5.2, curveY - 1.4, 2.0, 0.7, (u, ex, ey) => {
            return u > 0.6 ? C.O5 : ey < 0 ? C.O3 : C.O1;
          });
        }
        // tiny secondary inner denticle near tip
        if (i === 19) {
          dot(curveX - side * 2.0, curveY, C.O4);
        }
        px = curveX; py = curveY;
      }
      // razor sharp tip glint
      dot(px, py, C.O5);
    });
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    buf.fill(0);

    // powerful smooth jaw open-and-close cycle (confident open stance at frame 0!)
    const clamp = 0.5 + 0.5 * Math.cos(ph * 2);
    const sway = Math.sin(ph * 2) * 0.6;
    const sheenPos = ((f / 48) * 60) - 18;
    const antW = Math.sin(ph * 4) * 1.1;

    // 6 sturdy articulated hooked beetle legs!
    // rear pair
    drawLeg(24, 48, 15, 52, 16, 62, 2.4, -1);
    drawLeg(48, 48, 57, 52, 56, 62, 2.4, 1);
    // middle pair
    drawLeg(23, 41, 13, 42, 10, 51, 2.5, -1);
    drawLeg(49, 41, 59, 42, 62, 51, 2.5, 1);
    // front pair (strong heavy armored forelegs!)
    drawLeg(24, 33, 14, 28 + sway, 13, 19 + sway, 2.6, -1);
    drawLeg(48, 33, 58, 28 - sway, 59, 19 - sway, 2.6, 1);

    // glossy obsidian oval ELYTRA (wing covers) with crisp blue-slate mirror sheen!
    part(() => {
      ell(36, 48.5, 12.6, 14.5, (u, v, x, y) => {
        // crisp center wing-cover seam line
        if (Math.abs(u) < 0.06 && v > -0.78 && v < 0.92) return C.K;
        // subtle fine longitudinal elytral ridges (classic Dorcus sheen!)
        const groove = Math.abs((u * 5.2) % 1) < 0.14 && Math.abs(u) > 0.18 && v < 0.72;
        // moving diagonal mirror light glint sweeping across polished shell!
        const dSheen = Math.abs((x * 0.8 + y * 0.6) - (sheenPos + 46));
        if (dSheen < 2.2 && u < 0.35 && v < 0.35) return C.O5;
        if (dSheen < 4.5 && u < 0.45 && v < 0.45) return C.O4;
        if (u + v < -0.52 && u < 0.1) return C.O4;
        if (u + v < -0.2) return groove ? C.O2 : C.O3;
        if (u > 0.52 || v > 0.65) return C.O0;
        return groove ? C.O0 : C.O1;
      });
      // sharp triangular scutellum plate between shoulders
      dot(36, 36, C.O3); dot(35, 36, C.O2); dot(37, 36, C.O2);
      // static crisp specular highlight curves
      for (let k = -4; k <= 3; k++) {
        dot(29 + Math.floor(k / 3), 45 + k, C.O4);
      }
      dot(28, 42, C.O5); dot(29, 41, C.O5);
    });

    // broad armored PRONOTUM shield (thorax) with beveled rim sheen!
    part(() => {
      ell(36, 33.5, 13.0, 6.2, (u, v, x, y) => {
        const dSheen = Math.abs((x * 0.8 + y * 0.6) - (sheenPos + 38));
        if (dSheen < 2.0 && u < 0.35) return C.O5;
        if (v < -0.45) return C.O4;
        if (u + v < -0.3) return C.O3;
        if (v > 0.52 || u > 0.58) return C.O0;
        return C.O2;
      });
    });

    // broad sculpted head plate + cute bent antennae + tiny shiny bead eyes!
    part(() => {
      ell(36, 27.5, 9.6, 4.2, (u, v) => {
        if (u + v < -0.4) return C.O4;
        if (v > 0.45 || u > 0.55) return C.O0;
        return C.O2;
      });
      // tiny glossy eyes peeking on head sides
      dot(27, 27, C.O5); dot(45, 27, C.O4);
    });

    // cute bent segmented stag beetle antennae!
    for (const side of [-1, 1]) {
      const ax = 36 + side * 7.5;
      dot(ax + side, 25, C.B1);
      dot(ax + side * 2, 24, C.B1);
      dot(ax + side * 3, 23 + antW * side * 0.4, C.O3);
      dot(ax + side * 4, 22 + antW * side * 0.5, C.O3);
      dot(ax + side * 5, 21 + antW * side * 0.6, C.O4);
    }

    // massive iconic inward-curving MANDIBLES clamping powerfully!
    drawMandible(-1, clamp);
    drawMandible(1, clamp);

    dst.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ani_giant_stag_16bit;
}
]);
