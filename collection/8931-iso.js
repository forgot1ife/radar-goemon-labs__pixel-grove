window.pixelBatch("8931-iso",[
function(){
const bld_stone_tower_iso = (() => {
  const N = 80;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const baseZ = new Float32Array(N * N);
  const baseC = new Uint32Array(N * N);
  const baseO = new Uint8Array(N * N);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const oid = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#201c2d"),
    st0: abgr("#474d61"), st1: abgr("#6e758c"), st2: abgr("#9aa2b8"), st3: abgr("#cbd2e3"),
    rf0: abgr("#1b3159"), rf1: abgr("#2a4d82"), rf2: abgr("#4072b0"), rf3: abgr("#70a5e0"),
    wd0: abgr("#402418"), wd1: abgr("#6e4028"), wd2: abgr("#995e3a"),
    fg0: abgr("#9e1c2b"), fg1: abgr("#db3242"), fg2: abgr("#ff6b72"),
    pl: abgr("#5d5669"), gld: abgr("#f5cc58"),
    gr0: abgr("#3b6e30"), gr1: abgr("#5e9e42"), gr2: abgr("#8fc75c")
  };

  const OX = 40;
  const OY = 60;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function put3(x, y, z, c, id, bZ, bC, bO) {
    const [sx, sy, d] = proj(x, y, z);
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > N - 3 || iy < 2 || iy > N - 3) return;
    const i = iy * N + ix;
    if (d >= bZ[i]) {
      bZ[i] = d;
      bC[i] = c;
      bO[i] = id;
    }
  }

  baseZ.fill(-1e9); baseC.fill(0); baseO.fill(0);

  // Circular grassy base mound
  for (let r = 0; r <= 15.8; r += 0.45) {
    for (let a = 0; a < Math.PI * 2; a += 0.035) {
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      put3(x, y, 0, ((Math.floor(x) + Math.floor(y)) % 4 === 0 ? C.gr2 : C.gr1), 1, baseZ, baseC, baseO);
      if (r > 15.0) {
        put3(x, y, -1.2, C.gr0, 1, baseZ, baseC, baseO);
        put3(x, y, -2.0, C.st0, 1, baseZ, baseC, baseO);
      }
    }
  }

  // Slightly tapering cylindrical stone tower shaft with masonry courses
  for (let z = 0; z <= 27; z += 0.45) {
    const r = 13.5 - (z / 27) * 2.2;
    const course = Math.floor(z / 3.0);
    for (let a = -0.35; a <= Math.PI * 1.15; a += 0.025) {
      const ca = Math.cos(a), sa = Math.sin(a);
      const x = ca * r, y = sa * r;
      // Normal light from upper-left (-x, +y)
      const l = (-ca * 0.45 + sa * 0.85);
      const seam = ((z % 3.0) < 0.45) || (Math.abs((a + (course % 2) * 0.25) * 3.0 % 1) < 0.08);
      let c;
      if (seam) c = l > 0.15 ? C.st1 : C.st0;
      else c = l > 0.55 ? C.st3 : l > 0.12 ? C.st2 : l > -0.3 ? C.st1 : C.st0;

      // Arched wooden doorway facing front-left (+Y)
      if (Math.abs(a - Math.PI * 0.5) < 0.34 && z < 10.5) {
        if (Math.abs(a - Math.PI * 0.5) > 0.26 || z > 9.4) c = C.st0;
        else if (Math.abs(a - Math.PI * 0.5) < 0.04) c = C.wd0;
        else c = z > 4.2 && z < 5.0 ? C.wd2 : C.wd1;
      }

      // Narrow recessed arrow-slit windows
      if (z > 14.5 && z < 21.5 && (Math.abs(a - Math.PI * 0.5) < 0.08 || Math.abs(a - Math.PI * 0.08) < 0.08)) {
        c = C.out;
      }
      put3(x, y, z, c, 2, baseZ, baseC, baseO);
    }
  }

  // Corbeled overhanging stone battlement collar
  for (let z = 27; z <= 32.5; z += 0.45) {
    const r = z < 29 ? 11.4 + (z - 27) * 1.15 : 13.6;
    for (let a = 0; a < Math.PI * 2; a += 0.025) {
      const ca = Math.cos(a), sa = Math.sin(a);
      const l = (-ca * 0.45 + sa * 0.85);
      // Crenellation teeth gaps near top
      if (z > 30.2 && Math.sin(a * 6) < -0.1) continue;
      const c = z < 28.4 && Math.sin(a * 8) < -0.2 ? C.st0 : (l > 0.48 ? C.st3 : l > 0.05 ? C.st2 : l > -0.35 ? C.st1 : C.st0);
      put3(ca * r, sa * r, z, c, 3, baseZ, baseC, baseO);
      if (z > 32.0) put3(ca * (r - 1.1), sa * (r - 1.1), z, C.st3, 3, baseZ, baseC, baseO);
    }
  }

  // Steep conical blue-shingled turret roof
  for (let z = 32; z <= 46; z += 0.38) {
    const u = (z - 32) / 14;
    const r = Math.max(0.4, 12.2 * (1 - u));
    const row = Math.floor(u * 6);
    for (let a = 0; a < Math.PI * 2; a += 0.025) {
      const ca = Math.cos(a), sa = Math.sin(a);
      const l = (-ca * 0.45 + sa * 0.85) * 0.8 + 0.35;
      const seam = ((u * 6) % 1) < 0.14 || (Math.abs((a + (row % 2) * 0.28) * 3 % 1) < 0.08);
      const c = seam ? (l > 0.35 ? C.rf1 : C.rf0) : (l > 0.72 ? C.rf3 : l > 0.35 ? C.rf2 : l > 0 ? C.rf1 : C.rf0);
      put3(ca * r, sa * r, z, c, 4, baseZ, baseC, baseO);
    }
  }

  // Finial flagpole atop turret apex
  for (let z = 45.5; z <= 52.5; z += 0.45) {
    put3(0, 0, z, z < 47 ? C.gld : C.pl, 5, baseZ, baseC, baseO);
  }
  // Tiny shrubs around tower foot
  for (const [bx, by, br] of [[-12, 10, 3.3], [13, 8, 3.0]]) {
    const [sx, sy, d] = proj(bx, by, 2.0);
    for (let py = Math.floor(sy - br); py <= Math.ceil(sy + br); py++) {
      for (let px_ = Math.floor(sx - br); px_ <= Math.ceil(sx + br); px_++) {
        const dx = px_ - sx, dy = py - sy;
        if (dx * dx + dy * dy > br * br) continue;
        const i = py * N + px_;
        if (d + 2 > baseZ[i]) {
          baseZ[i] = d + 2; baseO[i] = 6;
          baseC[i] = (-dx - dy) > br * 0.2 ? C.gr2 : dy > br * 0.2 ? C.gr0 : C.gr1;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    zbuf.set(baseZ); col.set(baseC); oid.set(baseO);

    // Waving red pennant flag fluttering briskly in the wind
    for (let u = 0; u <= 11.5; u += 0.45) {
      const k = u / 11.5;
      const hw = 2.6 * (1 - k * 0.85);
      const wy = Math.sin(k * 4.2 - ph * 2) * (1.2 + k * 2.2);
      const wz = Math.cos(k * 3.0 - ph * 2) * k * 0.9;
      for (let v = -hw; v <= hw; v += 0.45) {
        const shade = Math.sin(k * 4.2 - ph * 2) > 0.2 ? C.fg2 : v < -hw * 0.3 ? C.fg0 : C.fg1;
        put3(u, wy, 49.5 + v + wz, shade, 7, zbuf, col, oid);
      }
    }

    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (oid[i] && x > 0 && x < N - 1 && y > 0 && y < N - 1) {
            if ((oid[i - 1] && oid[i - 1] !== oid[i] && zbuf[i - 1] > zbuf[i] + 5) ||
                (oid[i - N] && oid[i - N] !== oid[i] && zbuf[i - N] > zbuf[i] + 5)) {
              c = C.out;
            }
          }
          px[i] = c;
        } else {
          const hit = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
                      (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_stone_tower_iso;
},
function(){
const bld_clock_house_iso = (() => {
  const N = 80;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const baseZ = new Float32Array(N * N);
  const baseC = new Uint32Array(N * N);
  const baseO = new Uint8Array(N * N);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const oid = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#261822"),
    plL: abgr("#faebd2"), plM: abgr("#e6cda6"), plR: abgr("#c29f7a"),
    tm0: abgr("#422319"), tm1: abgr("#6e3d26"), tm2: abgr("#995c38"),
    rf0: abgr("#4a1f2d"), rf1: abgr("#702f40"), rf2: abgr("#994657"), rf3: abgr("#bd6573"),
    gl0: abgr("#d1981d"), gl1: abgr("#ffd44d"), gl2: abgr("#fff09c"),
    fc: abgr("#fffdf2"), fcS: abgr("#e3decc"), hnd: abgr("#2e1c2b"),
    wd0: abgr("#2b1c24"),
    st0: abgr("#5b5e70"), st1: abgr("#888c9e"), st2: abgr("#b7bcc9"),
    gr0: abgr("#3d7332"), gr1: abgr("#61a345"), gr2: abgr("#94cf5f")
  };

  const OX = 40;
  const OY = 54;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function put3(x, y, z, c, id, bZ, bC, bO, bias) {
    const [sx, sy, d] = proj(x, y, z);
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > N - 3 || iy < 2 || iy > N - 3) return;
    const i = iy * N + ix;
    const dv = d + (bias || 0);
    if (dv >= bZ[i]) {
      bZ[i] = dv; bC[i] = c; bO[i] = id;
    }
  }

  function fillBox(x0, x1, y0, y1, z0, z1, topFn, leftFn, rightFn, id) {
    for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) put3(x, y, z1, topFn(x, y, z1), id, baseZ, baseC, baseO);
    for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) put3(x, y1, z, leftFn(x, y1, z), id, baseZ, baseC, baseO);
    for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) put3(x1, y, z, rightFn(x1, y, z), id, baseZ, baseC, baseO);
  }

  baseZ.fill(-1e9); baseC.fill(0); baseO.fill(0);

  // Small grassy stone base plinth
  fillBox(-15.0, 15.0, -14.2, 14.2, -2.2, 0,
    (x, y) => ((Math.floor(x) + Math.floor(y)) % 4 === 0 ? C.gr2 : C.gr1),
    () => C.gr0, () => C.st0, 1);

  // Stone footing
  fillBox(-12.5, 12.5, -11.5, 11.5, 0, 2.8, () => C.st2, () => C.st1, () => C.st0, 2);

  // Half-timbered clock house lower walls (gable front faces +Y down-left)
  fillBox(-11.5, 11.5, -10.5, 10.5, 2.8, 20.5,
    () => C.plM,
    (x, y, z) => {
      if (Math.abs(x) > 9.9 || z < 4.2 || z > 19.0) return C.tm1;
      // Arched shop door on left side of front
      if (x > -8.6 && x < -2.6 && z < 14.0) {
        if (x < -7.7 || x > -3.5 || z > 13.0) return C.tm0;
        if (Math.abs(x + 4.3) < 0.6 && Math.abs(z - 8.2) < 0.6) return C.gl1;
        return C.tm2;
      }
      // Tall recessed pendulum showcase glass pane on right side of front
      if (x > -0.5 && x < 7.8 && z > 5.0 && z < 16.8) {
        if (x < 0.4 || x > 6.9 || z < 5.9 || z > 15.9) return C.tm0;
        return C.wd0;
      }
      return Math.abs(x + 1.5) < 0.8 ? C.tm1 : C.plL;
    },
    (x, y, z) => {
      if (Math.abs(y) > 9.0 || z < 4.2 || z > 19.0) return C.tm0;
      if (Math.abs(y) < 0.8 || Math.abs(Math.abs(y) - (z - 3) * 0.55) < 0.85) return C.tm1;
      return C.plR;
    }, 3);

  // Front triangular gable (+Y face) with timber framing & round clock mount
  for (let z = 20.5; z <= 37.5; z += 0.45) {
    const hw = 11.5 * (1 - (z - 20.5) / 17.5);
    for (let x = -hw; x <= hw; x += 0.45) {
      let c = (Math.abs(x) > hw - 1.3 || Math.abs(x) < 0.7) ? C.tm1 : C.plL;
      const cd = Math.hypot(x, z - 25.0);
      if (cd < 6.4) {
        c = cd > 5.0 ? (cd > 5.9 ? C.gl0 : C.gl1) : (cd > 4.6 ? C.fcS : C.fc);
        if (cd < 4.7 && cd > 3.9) {
          const ang = Math.atan2(z - 25.0, x);
          if (Math.abs(Math.sin(ang * 6)) < 0.14) c = C.hnd;
        }
        put3(x, 11.4, z, c, 3, baseZ, baseC, baseO, 0.8);
      } else {
        put3(x, 10.5, z, c, 3, baseZ, baseC, baseO, 0.2);
      }
    }
  }

  // Steep storybook plum pitched roof (ridge along Y)
  for (let y = -13.0; y <= 13.0; y += 0.45) {
    for (let t = -1; t <= 1; t += 0.032) {
      const x = t * 14.0;
      const z = 39.2 - Math.abs(t) * 20.6;
      const side = t >= 0 ? 1 : 0; // +X right side darker
      const row = Math.floor(Math.abs(t) * 8);
      const seam = ((Math.abs(t) * 8) % 1) < 0.14 || (((y + 20 + (row % 2) * 1.3) % 2.6) < 0.24);
      let c;
      if (Math.abs(t) < 0.07) c = C.rf3;
      else if (seam) c = side ? C.rf0 : C.rf1;
      else c = side ? C.rf1 : (row % 2 === 0 ? C.rf3 : C.rf2);
      put3(x, y, z, c, 4, baseZ, baseC, baseO, 0.25);
      put3(x, y, z - 0.9, C.rf0, 4, baseZ, baseC, baseO, 0.05);
    }
  }

  // Small decorative golden roof spire
  for (let z = 39; z <= 42.5; z += 0.45) {
    put3(0, 11.5, z, z > 41.2 ? C.gl2 : C.gl1, 5, baseZ, baseC, baseO, 0.5);
  }

  // Bushes at front corners
  for (const [bx, by, br] of [[-12.2, 11.2, 3.2], [12.8, 10.5, 3.4]]) {
    const [sx, sy, d] = proj(bx, by, 2.0);
    for (let py = Math.floor(sy - br); py <= Math.ceil(sy + br); py++) {
      for (let px_ = Math.floor(sx - br); px_ <= Math.ceil(sx + br); px_++) {
        const dx = px_ - sx, dy = py - sy;
        if (dx * dx + dy * dy > br * br) continue;
        const i = py * N + px_;
        if (d + 2 > baseZ[i]) {
          baseZ[i] = d + 2; baseO[i] = 6;
          baseC[i] = (-dx - dy) > br * 0.2 ? C.gr2 : dy > br * 0.2 ? C.gr0 : C.gr1;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    zbuf.set(baseZ); col.set(baseC); oid.set(baseO);

    // Ticking clock hands on round gable clock face
    const minAng = Math.PI * 0.5 - ph;
    const hrAng = Math.PI * 0.5 - ph / 12 - 0.85;
    for (let u = 0; u <= 3.8; u += 0.4) {
      put3(Math.cos(minAng) * u, 11.8, 25.0 + Math.sin(minAng) * u, C.hnd, 7, zbuf, col, oid, 1.2);
    }
    for (let u = 0; u <= 2.5; u += 0.4) {
      put3(Math.cos(hrAng) * u, 11.8, 25.0 + Math.sin(hrAng) * u, C.hnd, 7, zbuf, col, oid, 1.2);
    }
    put3(0, 11.9, 25.0, C.gl1, 7, zbuf, col, oid, 1.4);

    // Swinging golden pendulum inside the dark showcase pane
    const sw = Math.sin(ph * 2) * 1.9;
    const pxP = 3.6 + sw;
    for (let z = 9.0; z <= 15.2; z += 0.5) {
      const k = (15.2 - z) / 6.2;
      put3(3.6 + sw * k, 10.7, z, C.gl1, 7, zbuf, col, oid, 0.8);
    }
    for (let dx = -1.4; dx <= 1.4; dx += 0.45) {
      for (let dz = -1.4; dz <= 1.4; dz += 0.45) {
        if (dx * dx + dz * dz <= 2.1) {
          put3(pxP + dx, 10.8, 8.8 + dz, dz > 0.3 ? C.gl2 : C.gl1, 7, zbuf, col, oid, 0.9);
        }
      }
    }

    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (oid[i] && x > 0 && x < N - 1 && y > 0 && y < N - 1) {
            if ((oid[i - 1] && oid[i - 1] !== oid[i] && zbuf[i - 1] > zbuf[i] + 5) ||
                (oid[i - N] && oid[i - N] !== oid[i] && zbuf[i - N] > zbuf[i] + 5)) {
              c = C.out;
            }
          }
          px[i] = c;
        } else {
          const hit = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
                      (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_clock_house_iso;
},
function(){
const bld_log_cabin_iso = (() => {
  const N = 80;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const baseZ = new Float32Array(N * N);
  const baseC = new Uint32Array(N * N);
  const baseO = new Uint8Array(N * N);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const oid = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#24191e"),
    lg0: abgr("#4d2a19"), lg1: abgr("#784527"), lg2: abgr("#a36238"), lg3: abgr("#c78552"), lgE: abgr("#deb078"),
    rf0: abgr("#1f472e"), rf1: abgr("#2f6b41"), rf2: abgr("#479158"), rf3: abgr("#75bf73"),
    wn0: abgr("#db8e27"), wn1: abgr("#ffcb4d"), wn2: abgr("#fff2a6"),
    st0: abgr("#585d70"), st1: abgr("#83899e"), st2: abgr("#b2b8cc"),
    gr0: abgr("#3b6e2f"), gr1: abgr("#5c9c41"), gr2: abgr("#8cc95b"),
    sm0: abgr("#b2b8cc"), sm1: abgr("#dfe4f2"), sm2: abgr("#ffffff")
  };

  const OX = 40;
  const OY = 54;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function put3(x, y, z, c, id, bZ, bC, bO, bias) {
    const [sx, sy, d] = proj(x, y, z);
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > N - 3 || iy < 2 || iy > N - 3) return;
    const i = iy * N + ix;
    const dv = d + (bias || 0);
    if (dv >= bZ[i]) {
      bZ[i] = dv; bC[i] = c; bO[i] = id;
    }
  }

  function logShade(z, shaded) {
    const phase = (z % 2.8) / 2.8;
    if (phase < 0.16) return C.lg0;
    if (shaded) return phase > 0.68 ? C.lg2 : C.lg1;
    return phase > 0.72 ? C.lg3 : phase > 0.35 ? C.lg2 : C.lg1;
  }

  baseZ.fill(-1e9); baseC.fill(0); baseO.fill(0);

  // Forest ground patch
  for (let x = -15.5; x <= 15.5; x += 0.45) {
    for (let y = -13.5; y <= 15.8; y += 0.45) {
      put3(x, y, 0, ((Math.floor(x) + Math.floor(y)) % 4 === 0 ? C.gr2 : C.gr1), 1, baseZ, baseC, baseO);
      if (x > 14.9 || y > 15.2) {
        for (let z = -2.0; z <= 0; z += 0.45) put3(x, y, z, C.gr0, 1, baseZ, baseC, baseO);
      }
    }
  }

  // Interlocking cabin walls (front porch extends along +Y)
  for (let z = 0; z <= 17.5; z += 0.45) {
    const cL = logShade(z, false);
    const cR = logShade(z, true);
    for (let x = -12.5; x <= 12.5; x += 0.45) {
      // Front face (y = +8.5): wooden door & warm paned glass opening
      let c = cL;
      if (x > -8.2 && x < -2.4 && z < 12.8) {
        c = (x < -7.4 || x > -3.2 || z > 12.0) ? C.lg0 : (Math.abs(x + 3.9) < 0.55 && Math.abs(z - 7.0) < 0.55 ? C.wn1 : C.lg2);
      } else if (x > 1.8 && x < 8.4 && z > 6.5 && z < 13.0) {
        if (x < 2.6 || x > 7.6 || z < 7.3 || z > 12.2) c = C.lg0;
        else if (Math.abs(x - 5.1) < 0.45 || Math.abs(z - 9.8) < 0.45) c = C.lg0;
        else c = z > 10.0 ? C.wn2 : C.wn1;
      }
      put3(x, 8.5, z, c, 2, baseZ, baseC, baseO);
    }
    for (let y = -10.5; y <= 8.5; y += 0.45) {
      put3(12.5, y, z, cR, 2, baseZ, baseC, baseO);
    }
    // Projecting round notched log ends at cabin corners!
    if ((z % 2.8) > 0.35 && (z % 2.8) < 2.45) {
      const endShade = (z % 2.8) > 1.4 ? C.lgE : C.lg3;
      for (const sx of [-13.6, 13.6]) put3(sx, 8.5, z, endShade, 3, baseZ, baseC, baseO, 0.2);
      for (const sy of [-11.6, 9.6]) put3(12.5, sy, z, endShade, 3, baseZ, baseC, baseO, 0.2);
      for (const sy of [-11.6, 9.6]) put3(-12.5, sy, z, endShade, 3, baseZ, baseC, baseO, 0.2);
    }
  }

  // Front triangular log gable wall
  for (let z = 17.5; z <= 32; z += 0.45) {
    const hw = 12.5 * (1 - (z - 17.5) / 15.0);
    for (let x = -hw; x <= hw; x += 0.45) {
      put3(x, 8.5, z, logShade(z, false), 2, baseZ, baseC, baseO);
    }
  }

  // Cozy wooden front porch deck + steps + porch posts
  for (let x = -13.0; x <= 13.0; x += 0.5) {
    for (let y = 8.5; y <= 14.5; y += 0.5) {
      const plank = (Math.floor(x + 20) % 2 === 0) ? C.lg2 : C.lg3;
      put3(x, y, 1.4, plank, 4, baseZ, baseC, baseO);
      if (y > 14.0) for (let z = 0; z <= 1.4; z += 0.5) put3(x, y, z, C.lg0, 4, baseZ, baseC, baseO);
    }
  }
  for (const px_ of [-11.0, 11.0]) {
    for (let z = 1.4; z <= 17.8; z += 0.5) put3(px_, 13.5, z, C.lg1, 4, baseZ, baseC, baseO, 0.2);
  }
  for (let x = -11.0; x <= -8.0; x += 0.5) put3(x, 13.5, 5.2, C.lg2, 4, baseZ, baseC, baseO, 0.2);
  for (let x = 0.0; x <= 11.0; x += 0.5) put3(x, 13.5, 5.2, C.lg2, 4, baseZ, baseC, baseO, 0.2);

  // Forest-green shingled pitched roof extending over front porch
  for (let y = -12.5; y <= 15.5; y += 0.45) {
    for (let t = -1; t <= 1; t += 0.032) {
      const x = t * 14.8;
      const z = 34.0 - Math.abs(t) * 18.0;
      const side = t >= 0 ? 1 : 0;
      const row = Math.floor(Math.abs(t) * 7.5);
      const seam = ((Math.abs(t) * 7.5) % 1) < 0.14 || (((y + 20 + (row % 2) * 1.3) % 2.6) < 0.25);
      const c = Math.abs(t) < 0.07 ? C.rf3 : seam ? (side ? C.rf0 : C.rf1) : (side ? C.rf1 : (row % 2 === 0 ? C.rf3 : C.rf2));
      put3(x, y, z, c, 5, baseZ, baseC, baseO, 0.25);
      put3(x, y, z - 0.85, C.rf0, 5, baseZ, baseC, baseO, 0.05);
    }
  }

  // Chunky gray stone chimney mounted on right side wall (+X)
  for (let x = 12.2; x <= 16.2; x += 0.45) {
    for (let y = -4.2; y <= 1.2; y += 0.45) {
      for (let z = 0; z <= 35.5; z += 0.45) {
        const brick = ((Math.floor(z / 2.2) + Math.floor((y + x) / 2.2)) & 1);
        if (z > 35.0) put3(x, y, z, Math.hypot(x - 14.2, y + 1.5) < 1.3 ? C.out : C.st2, 6, baseZ, baseC, baseO);
        else if (x > 15.7) put3(x, y, z, brick ? C.st1 : C.st0, 6, baseZ, baseC, baseO);
        else if (y > 0.7) put3(x, y, z, brick ? C.st2 : C.st1, 6, baseZ, baseC, baseO);
      }
    }
  }

  function smoke(x, y, z, r) {
    const [sx, sy, d] = proj(x, y, z);
    const rr = r * r;
    for (let py = Math.floor(sy - r); py <= Math.ceil(sy + r); py++) {
      for (let px_ = Math.floor(sx - r); px_ <= Math.ceil(sx + r); px_++) {
        if (px_ < 2 || px_ > N - 3 || py < 2 || py > N - 3) continue;
        const dx = px_ - sx, dy = py - sy;
        if (dx * dx + dy * dy > rr) continue;
        const i = py * N + px_;
        if (d + 2 > zbuf[i]) {
          zbuf[i] = d + 2; oid[i] = 9;
          col[i] = (-dx - dy) > r * 0.2 ? C.sm2 : dy > r * 0.35 ? C.sm0 : C.sm1;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    zbuf.set(baseZ); col.set(baseC); oid.set(baseO);

    for (let k = 0; k < 4; k++) {
      const u = ((f / F) + k * 0.25) % 1;
      const sx = 14.2 - u * 3.8 + Math.sin(u * Math.PI * 2 + ph) * 0.9;
      const sy = -1.5 - u * 1.8;
      const sz = 36 + u * 10.5;
      smoke(sx, sy, sz, 1.8 + Math.sin(u * Math.PI) * 2.0);
    }

    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (oid[i] && x > 0 && x < N - 1 && y > 0 && y < N - 1) {
            if ((oid[i - 1] && oid[i - 1] !== oid[i] && zbuf[i - 1] > zbuf[i] + 5) ||
                (oid[i - N] && oid[i - N] !== oid[i] && zbuf[i - N] > zbuf[i] + 5)) {
              c = C.out;
            }
          }
          px[i] = c;
        } else {
          const hit = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
                      (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_log_cabin_iso;
},
function(){
const bld_flower_shop_iso = (() => {
  const N = 80;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const baseZ = new Float32Array(N * N);
  const baseC = new Uint32Array(N * N);
  const baseO = new Uint8Array(N * N);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const oid = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#202926"),
    wlL: abgr("#f7fff9"), wlM: abgr("#d9eddf"), wlR: abgr("#a8cfb7"),
    rf0: abgr("#2a6e58"), rf1: abgr("#429e7d"), rf2: abgr("#6ed1a5"), rf3: abgr("#aef2cf"),
    awG: abgr("#4ab888"), awGD: abgr("#318260"), awW: abgr("#ffffff"), awWD: abgr("#d6ebe0"),
    gl0: abgr("#6bb3c9"), gl1: abgr("#a8e3f5"), gl2: abgr("#ebfbff"),
    wd0: abgr("#734529"), wd1: abgr("#a8693e"), wd2: abgr("#d4935e"),
    pt0: abgr("#8c4529"), pt1: abgr("#c96b42"),
    lf0: abgr("#2e7a3a"), lf1: abgr("#5ec454"),
    fR: abgr("#ff5268"), fY: abgr("#ffe047"), fP: abgr("#ff94c8"),
    st0: abgr("#838999"), st1: abgr("#b6bcc9"), st2: abgr("#e1e5ed"),
    bf1: abgr("#ffd954"), bf2: abgr("#ff9cc2")
  };

  const OX = 40;
  const OY = 56;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function put3(x, y, z, c, id, bZ, bC, bO, bias) {
    const [sx, sy, d] = proj(x, y, z);
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > N - 3 || iy < 2 || iy > N - 3) return;
    const i = iy * N + ix;
    const dv = d + (bias || 0);
    if (dv >= bZ[i]) {
      bZ[i] = dv; bC[i] = c; bO[i] = id;
    }
  }

  function fillBox(x0, x1, y0, y1, z0, z1, topFn, leftFn, rightFn, id) {
    for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) put3(x, y, z1, topFn(x, y, z1), id, baseZ, baseC, baseO);
    for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) put3(x, y1, z, leftFn(x, y1, z), id, baseZ, baseC, baseO);
    for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) put3(x1, y, z, rightFn(x1, y, z), id, baseZ, baseC, baseO);
  }

  baseZ.fill(-1e9); baseC.fill(0); baseO.fill(0);

  // Clean light stone sidewalk deck
  fillBox(-17, 17, -15, 17.5, -2.5, 0,
    (x, y) => ((Math.floor(x / 4) + Math.floor(y / 4)) % 2 === 0 ? C.st2 : C.st1),
    () => C.st1, () => C.st0, 1);

  // Main bright mint-cream shop walls
  fillBox(-13, 13, -11, 10.5, 0, 21.5,
    () => C.wlM,
    (x, y, z) => {
      if (z < 2.2) return C.st1;
      if (x > -10.0 && x < 2.5 && z > 4.2 && z < 14.5) {
        if (x < -9.0 || x > 1.5 || z < 5.0 || z > 13.7) return C.rf2;
        return (x + z * 0.9) > 1.0 && (x + z * 0.9) < 3.0 ? C.gl2 : C.gl1;
      }
      if (x > 4.2 && x < 10.5 && z < 14.0) {
        if (x < 5.0 || x > 9.7 || z > 13.2) return C.rf1;
        return z > 6.5 && z < 11.8 && x > 5.8 && x < 8.9 ? C.gl1 : C.rf2;
      }
      return Math.abs(x) > 11.6 ? C.rf1 : C.wlL;
    },
    (x, y, z) => {
      if (z < 2.2) return C.st0;
      if (Math.abs(y) < 3.5 && z > 6.0 && z < 13.2) {
        if (Math.abs(y) > 2.7 || z < 6.8 || z > 12.4) return C.rf1;
        return C.gl0;
      }
      return Math.abs(y) > 9.6 ? C.rf0 : C.wlR;
    }, 2);

  // Pastel green & white striped angled shop awning
  for (let x = -12.6; x <= 12.6; x += 0.45) {
    const stripe = Math.floor((x + 13.2) / 2.8) % 2 === 0;
    for (let t = 0; t <= 1; t += 0.08) {
      const y = 10.5 + t * 5.8;
      const z = 17.5 - t * 3.5;
      put3(x, y, z, stripe ? C.awG : C.awW, 3, baseZ, baseC, baseO, 0.3);
      if (t > 0.88) for (let d = 0; d <= 1.8; d += 0.5) put3(x, y, z - d, stripe ? C.awGD : C.awWD, 3, baseZ, baseC, baseO, 0.3);
    }
  }

  // Flat-topped mansard-style light-mint tiled roof (charming florist silhouette)
  fillBox(-14.8, 14.8, -12.6, 12.6, 21.5, 25.0,
    (x, y) => ((Math.floor(x / 3.0) + Math.floor(y / 3.0)) % 2 === 0 ? C.rf3 : C.rf2),
    (x, y, z) => ((Math.floor(x / 2.5 + z) & 1) ? C.rf2 : C.rf3),
    (x, y, z) => ((Math.floor(y / 2.5 + z) & 1) ? C.rf1 : C.rf2), 4);
  for (let z = 25; z <= 31.5; z += 0.45) {
    const inset = (z - 25) * 0.55;
    for (let x = -14.0 + inset; x <= 14.0 - inset; x += 0.45) {
      for (let y = -11.8 + inset; y <= 11.8 - inset; y += 0.45) {
        if (Math.abs(x) < 13.2 - inset && Math.abs(y) < 11.0 - inset && z < 31.0) continue;
        const seam = ((z * 0.9) % 1) < 0.22;
        const colS = (Math.floor((x + 20) / 2.6) + Math.floor(z)) % 2 === 0;
        const c = z > 30.8 ? (Math.abs(x) > 12.4 - inset || Math.abs(y) > 10.2 - inset ? C.rf3 : C.rf2) : (x > 12.8 - inset ? (seam ? C.rf0 : C.rf1) : (seam ? C.rf1 : (colS ? C.rf3 : C.rf2)));
        put3(x, y, z, c, 4, baseZ, baseC, baseO, 0.2);
      }
    }
  }

  // Wooden front display shelf rack holding flower pots
  fillBox(-11.0, 2.2, 10.6, 15.2, 0, 3.6, () => C.wd2, () => C.wd1, () => C.wd0, 5);
  const pots = [
    [-8.8, 12.9, C.fR],
    [-4.5, 13.0, C.fY],
    [-0.2, 12.9, C.fP],
    [14.2, 5.2, C.fY],
    [14.2, -1.2, C.fR]
  ];
  for (const [px_, py_] of pots) {
    const zBase = px_ > 10 ? 0 : 3.6;
    fillBox(px_ - 1.5, px_ + 1.5, py_ - 1.5, py_ + 1.5, zBase, zBase + 2.8, () => C.lf0, () => C.pt1, () => C.pt0, 6);
  }

  function blossom(x, y, z, cPetal, sway) {
    const bx = x + sway;
    for (let u = -1.6; u <= 1.6; u += 0.55) {
      for (let v = -1.6; v <= 1.6; v += 0.55) {
        if (Math.hypot(u, v) > 1.8) continue;
        put3(bx + u, y + v, z + 1.8, Math.hypot(u, v) < 0.6 ? C.fY : cPetal, 7, zbuf, col, oid, 1.0);
        put3(bx + u, y + v, z + 0.5, C.lf1, 7, zbuf, col, oid, 0.5);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    zbuf.set(baseZ); col.set(baseC); oid.set(baseO);

    // Swaying colorful potted blooms
    for (let k = 0; k < pots.length; k++) {
      const [px_, py_, fc] = pots[k];
      const zBase = px_ > 10 ? 2.8 : 6.4;
      blossom(px_, py_, zBase, fc, Math.sin(ph + k * 1.1) * 0.55);
    }

    // Little fluttering pastel butterfly dancing in front of the flower shop
    const bx = -4 + Math.cos(ph) * 8.5;
    const by = 14.5 + Math.sin(ph * 2) * 2.5;
    const bz = 14.5 + Math.sin(ph * 3) * 3.0;
    const flap = Math.sin(ph * 8) > 0 ? 1.5 : 0.7;
    put3(bx, by, bz, C.out, 8, zbuf, col, oid, 2.0);
    put3(bx - flap, by, bz + 0.8, C.bf2, 8, zbuf, col, oid, 2.0);
    put3(bx + flap, by, bz + 0.8, C.bf1, 8, zbuf, col, oid, 2.0);

    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (oid[i] && x > 0 && x < N - 1 && y > 0 && y < N - 1) {
            if ((oid[i - 1] && oid[i - 1] !== oid[i] && zbuf[i - 1] > zbuf[i] + 5) ||
                (oid[i - N] && oid[i - N] !== oid[i] && zbuf[i - N] > zbuf[i] + 5)) {
              c = C.out;
            }
          }
          px[i] = c;
        } else {
          const hit = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
                      (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_flower_shop_iso;
},
function(){
const bld_bus_stop_hut_iso = (() => {
  const N = 80;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const baseZ = new Float32Array(N * N);
  const baseC = new Uint32Array(N * N);
  const baseO = new Uint8Array(N * N);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const oid = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#1c2436"),
    st0: abgr("#646c80"), st1: abgr("#969eb3"), st2: abgr("#cbd1e0"), st3: abgr("#ebeef5"),
    bl0: abgr("#1d5a94"), bl1: abgr("#3085d1"), bl2: abgr("#5cb4f5"), bl3: abgr("#a8e0ff"),
    gl0: abgr("#73b8db"), gl1: abgr("#b5e6ff"), gl2: abgr("#e8faff"),
    wd0: abgr("#5e361e"), wd1: abgr("#995c32"), wd2: abgr("#c9884f"),
    mt0: abgr("#464f66"), mt1: abgr("#7d89a3"), mt2: abgr("#bac4d9"),
    rd: abgr("#e84655"), wt: abgr("#ffffff"), yw: abgr("#ffe359"),
    lf0: abgr("#337a3b"), lf1: abgr("#62bd52"), lf2: abgr("#a6eb6c")
  };

  const OX = 40;
  const OY = 56;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function put3(x, y, z, c, id, bZ, bC, bO, bias) {
    const [sx, sy, d] = proj(x, y, z);
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > N - 3 || iy < 2 || iy > N - 3) return;
    const i = iy * N + ix;
    const dv = d + (bias || 0);
    if (dv >= bZ[i]) {
      bZ[i] = dv; bC[i] = c; bO[i] = id;
    }
  }

  function fillBox(x0, x1, y0, y1, z0, z1, topFn, leftFn, rightFn, id) {
    for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.5) put3(x, y, z1, topFn(x, y, z1), id, baseZ, baseC, baseO);
    for (let x = x0; x <= x1; x += 0.5) for (let z = z0; z <= z1; z += 0.5) put3(x, y1, z, leftFn(x, y1, z), id, baseZ, baseC, baseO);
    for (let y = y0; y <= y1; y += 0.5) for (let z = z0; z <= z1; z += 0.5) put3(x1, y, z, rightFn(x1, y, z), id, baseZ, baseC, baseO);
  }

  baseZ.fill(-1e9); baseC.fill(0); baseO.fill(0);

  // Clean concrete sidewalk platform slab
  fillBox(-18.5, 19.5, -11.5, 11.5, -3.2, 0,
    (x, y) => {
      if (y > 9.4) return C.st3;
      return ((Math.floor(x / 5) + Math.floor(y / 5)) & 1) ? C.st2 : C.st1;
    },
    () => C.st1, () => C.st0, 1);

  // Back & side translucent glass windbreak panels with blue aluminum frames
  for (let x = -15; x <= 8; x += 0.45) {
    for (let z = 0; z <= 21; z += 0.45) {
      const frame = z < 1.8 || z > 19.8 || Math.abs(x + 15) < 1.0 || Math.abs(x + 3.5) < 0.7 || Math.abs(x - 8) < 1.0;
      const stripe = (x + z * 0.7) > -1.2 && (x + z * 0.7) < 0.6;
      const c = frame ? C.mt1 : (stripe ? C.gl2 : C.gl1);
      put3(x, -7.8, z, c, 2, baseZ, baseC, baseO);
    }
  }
  for (let y = -7.8; y <= 5.5; y += 0.45) {
    for (let z = 0; z <= 21; z += 0.45) {
      const frame = z < 1.8 || z > 19.8 || y < -6.8 || y > 4.5;
      const c = frame ? C.mt0 : C.gl0;
      put3(-15.0, y, z, c, 2, baseZ, baseC, baseO);
    }
  }
  // Metal front corner support posts
  fillBox(7.2, 8.8, 4.4, 5.8, 0, 21.5, () => C.mt2, () => C.mt1, () => C.mt0, 3);
  fillBox(-15.8, -14.2, 4.4, 5.8, 0, 21.5, () => C.mt2, () => C.mt1, () => C.mt0, 3);

  // Cozy wooden waiting bench inside the shelter
  fillBox(-11.5, 4.0, -5.2, -0.5, 4.2, 5.6,
    (x, y) => ((Math.floor(y * 2) & 1) ? C.wd2 : C.wd1),
    () => C.wd1, () => C.wd0, 4);
  fillBox(-11.5, 4.0, -5.6, -4.4, 5.6, 10.6, () => C.wd2, () => C.wd2, () => C.wd0, 4);
  fillBox(-10.5, -9.2, -4.8, -1.2, 0, 4.2, () => C.mt0, () => C.mt1, () => C.mt0, 4);
  fillBox(1.8, 3.1, -4.8, -1.2, 0, 4.2, () => C.mt0, () => C.mt1, () => C.mt0, 4);

  // Curved sky-blue arched shelter roof
  for (let x = -16.8; x <= 9.8; x += 0.45) {
    for (let t = -1; t <= 1; t += 0.045) {
      const y = -1.2 + t * 8.8;
      const z = 25.0 - t * t * 4.2;
      const rib = ((x + 20) % 5.5) < 0.45;
      let c = Math.abs(t) > 0.86 ? C.bl0 : rib ? C.bl3 : (t > 0 ? C.bl2 : C.bl1);
      put3(x, y, z, c, 5, baseZ, baseC, baseO, 0.25);
      put3(x, y, z - 1.1, C.bl0, 5, baseZ, baseC, baseO, 0.05);
    }
  }

  // Round standing bus stop signpost (clean emblem bar, NO text)
  fillBox(13.6, 15.2, 2.0, 3.6, 0, 26.0, () => C.mt2, () => C.mt1, () => C.mt0, 6);
  fillBox(12.2, 16.6, 0.8, 4.8, 0, 1.4, () => C.st2, () => C.st1, () => C.st0, 6);
  // Circular blue/red emblem disc facing down-left (+Y)
  for (let u = -4.6; u <= 4.6; u += 0.4) {
    for (let v = -4.6; v <= 4.6; v += 0.4) {
      const d = Math.hypot(u, v);
      if (d > 4.6) continue;
      let c = d > 3.6 ? C.bl2 : d > 2.8 ? C.wt : (v > 0.8 ? C.rd : v < -1.0 ? C.bl1 : C.wt);
      put3(14.4 + u, 2.9, 28.5 + v, c, 7, baseZ, baseC, baseO, 0.5);
      put3(14.4 + u, 2.1, 28.5 + v, C.mt0, 7, baseZ, baseC, baseO, 0.2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    zbuf.set(baseZ); col.set(baseC); oid.set(baseO);

    // Small swaying green leaves resting atop roof corner
    for (let k = 0; k < 3; k++) {
      const lx = -12.5 + k * 2.8 + Math.sin(ph + k) * 0.7;
      const ly = -2.0 + Math.cos(ph + k * 1.4) * 0.8;
      put3(lx, ly, 25.8, k === 0 ? C.lf2 : C.lf1, 8, zbuf, col, oid, 1.0);
      put3(lx + 0.8, ly, 25.4, C.lf0, 8, zbuf, col, oid, 1.0);
    }

    // Periodic crisp sparkle glint on round bus-stop signpost
    if (f < 10) {
      const r = [0, 1, 2, 3, 3, 2, 1, 0, 0, 0][f];
      const [sx, sy] = proj(16.6, 3.0, 31.8);
      const ix = Math.round(sx), iy = Math.round(sy);
      for (let d = -r; d <= r; d++) {
        const c = Math.abs(d) === r ? C.yw : C.wt;
        if (ix + d >= 2 && ix + d < N - 2) { col[iy * N + ix + d] = c; zbuf[iy * N + ix + d] = 999; }
        if (iy + d >= 2 && iy + d < N - 2) { col[(iy + d) * N + ix] = c; zbuf[(iy + d) * N + ix] = 999; }
      }
    }

    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (oid[i] && x > 0 && x < N - 1 && y > 0 && y < N - 1) {
            if ((oid[i - 1] && oid[i - 1] !== oid[i] && zbuf[i - 1] > zbuf[i] + 5) ||
                (oid[i - N] && oid[i - N] !== oid[i] && zbuf[i - N] > zbuf[i] + 5)) {
              c = C.out;
            }
          }
          px[i] = c;
        } else {
          const hit = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
                      (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_bus_stop_hut_iso;
},
function(){
const bld_camp_tent_blue_iso = (() => {
  const N = 80;
  const F = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const baseZ = new Float32Array(N * N);
  const baseC = new Uint32Array(N * N);
  const baseO = new Uint8Array(N * N);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const oid = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#1c243b"),
    bl0: abgr("#1d4585"), bl1: abgr("#2b66b8"), bl2: abgr("#4791eb"), bl3: abgr("#82c2ff"),
    wt0: abgr("#aebdd4"), wt1: abgr("#dbe7f7"), wt2: abgr("#ffffff"),
    in0: abgr("#362520"), in1: abgr("#8f4f20"), in2: abgr("#e69c2e"), in3: abgr("#ffe875"), in4: abgr("#fffbe0"),
    fg0: abgr("#c96b18"), fg1: abgr("#ff9e24"), fg2: abgr("#ffe054"),
    pl: abgr("#635b6e"), rp: abgr("#d9ccb8"),
    gr0: abgr("#366b2f"), gr1: abgr("#589c42"), gr2: abgr("#8ed15a"),
    st0: abgr("#6c7285"), st1: abgr("#a3a9bd")
  };

  const OX = 40;
  const OY = 56;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function put3(x, y, z, c, id, bZ, bC, bO, bias) {
    const [sx, sy, d] = proj(x, y, z);
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > N - 3 || iy < 2 || iy > N - 3) return;
    const i = iy * N + ix;
    const dv = d + (bias || 0);
    if (dv >= bZ[i]) {
      bZ[i] = dv; bC[i] = c; bO[i] = id;
    }
  }

  baseZ.fill(-1e9); baseC.fill(0); baseO.fill(0);

  // Grassy camping clearing patch
  for (let x = -18.5; x <= 18.5; x += 0.5) {
    for (let y = -16.5; y <= 16.5; y += 0.5) {
      if (Math.hypot(x / 19, y / 17) > 1.0) continue;
      put3(x, y, 0, ((Math.floor(x) + Math.floor(y)) % 4 === 0 ? C.gr2 : C.gr1), 1, baseZ, baseC, baseO);
      if (Math.hypot(x / 19, y / 17) > 0.94) {
        for (let z = -2.0; z <= 0; z += 0.5) put3(x, y, z, C.gr0, 1, baseZ, baseC, baseO);
      }
    }
  }

  // Blue & white striped A-frame canvas tent (ridge along Y, opening faces +Y down-left)
  for (let y = -12.5; y <= 12.5; y += 0.4) {
    const stripe = Math.floor((y + 13.0) / 4.2) % 2 === 0;
    for (let z = 0; z <= 27; z += 0.4) {
      const hw = 13.5 * (1 - z / 27.5);
      // Slight fabric sag between poles
      const sag = Math.sin(((y + 12.5) / 25) * Math.PI) * 0.45 * (1 - z / 27);
      // Right-facing slope (+X, shaded)
      const cR = stripe ? C.bl1 : C.wt0;
      put3(hw - sag, y, z, z > 25.5 ? C.bl3 : cR, 2, baseZ, baseC, baseO);
      // Left-facing slope (-X, sunlit)
      const cL = stripe ? C.bl2 : C.wt1;
      put3(-hw + sag, y, z, z > 25.5 ? C.bl3 : cL, 2, baseZ, baseC, baseO);
    }
  }

  // Triangular front entrance wall (+Y) with dark-warm interior void & parted canvas flaps
  for (let z = 0; z <= 27; z += 0.4) {
    const hw = 13.5 * (1 - z / 27.5);
    for (let x = -hw; x <= hw; x += 0.4) {
      const openW = Math.max(0, 7.6 * (1 - z / 21.5));
      if (Math.abs(x) < openW && z < 21.5) {
        // Dark interior backdrop (animated lantern light overlaid in render loop)
        put3(x, 12.1, z, C.in0, 3, baseZ, baseC, baseO);
      } else {
        const edge = Math.abs(Math.abs(x) - openW) < 1.1 && z < 21.5;
        const c = edge ? C.wt2 : (Math.abs(x) > hw - 1.5 ? C.bl0 : C.bl2);
        put3(x, 12.5, z, c, 2, baseZ, baseC, baseO);
      }
    }
  }

  // Tension guy ropes & small wooden stakes
  for (const [tx, ty] of [[12.5, 11.5], [-12.5, 11.5], [12.5, -11.5]]) {
    for (let t = 0; t <= 1; t += 0.08) {
      put3(tx + Math.sign(tx) * t * 3.8, ty, 3.0 * (1 - t), C.rp, 4, baseZ, baseC, baseO);
    }
    put3(tx + Math.sign(tx) * 4.0, ty, 0.5, C.st1, 4, baseZ, baseC, baseO);
  }

  // Center ridge flagpole rising above front peak
  for (let z = 26.5; z <= 39.5; z += 0.45) {
    put3(0, 12.0, z, C.pl, 5, baseZ, baseC, baseO, 0.3);
  }

  // Little campsite pebbles/bushes framing tent corners
  for (const [bx, by, br, isBush] of [[-14.5, 7.5, 3.1, true], [14.0, 8.2, 2.8, true], [-11.5, 14.0, 1.9, false]]) {
    const [sx, sy, d] = proj(bx, by, 1.5);
    for (let py = Math.floor(sy - br); py <= Math.ceil(sy + br); py++) {
      for (let px_ = Math.floor(sx - br); px_ <= Math.ceil(sx + br); px_++) {
        const dx = px_ - sx, dy = py - sy;
        if (dx * dx + dy * dy > br * br) continue;
        const i = py * N + px_;
        if (d + 2 > baseZ[i]) {
          baseZ[i] = d + 2; baseO[i] = 6;
          baseC[i] = isBush ? ((-dx - dy) > 0.6 ? C.gr2 : C.gr1) : ((-dx - dy) > 0 ? C.st1 : C.st0);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    const flicker = 0.5 + 0.5 * Math.sin(ph * 3) + 0.25 * Math.cos(ph * 5);
    zbuf.set(baseZ); col.set(baseC); oid.set(baseO);

    // Warm flickering lantern glow inside the parted tent entrance
    const glowR = 5.4 + flicker * 1.4;
    for (let z = 0.5; z <= 18.0; z += 0.45) {
      const openW = Math.max(0, 7.2 * (1 - z / 21.5));
      for (let x = -openW; x <= openW; x += 0.45) {
        const dist = Math.hypot(x, z - 6.8);
        const c = dist < 1.8 ? C.in4 : dist < 3.4 ? C.in3 : dist < glowR ? C.in2 : dist < glowR + 2.6 ? C.in1 : C.in0;
        put3(x, 12.2, z, c, 3, zbuf, col, oid, 0.3);
      }
    }

    // Warm light spill on grass outside tent flap
    for (let x = -3.8; x <= 3.8; x += 0.6) {
      for (let y = 12.6; y <= 14.8; y += 0.6) {
        if (Math.hypot(x, (y - 12.6) * 1.6) < 3.4 + flicker * 0.5) {
          put3(x, y, 0.3, C.in2, 1, zbuf, col, oid, 0.2);
        }
      }
    }

    // Fluttering orange-gold triangle pennant flag atop the tent peak
    for (let u = 0; u <= 11.0; u += 0.45) {
      const k = u / 11.0;
      const hw = 2.8 * (1 - k * 0.9);
      const wy = 12.0 + Math.sin(k * 4.5 - ph * 2) * (0.9 + k * 2.0);
      const wz = Math.cos(k * 3.0 - ph * 2) * k * 0.8;
      for (let v = -hw; v <= hw; v += 0.45) {
        put3(u, wy, 36.2 + v + wz, v > 0.3 ? C.fg2 : v < -0.6 ? C.fg0 : C.fg1, 7, zbuf, col, oid, 0.8);
      }
    }

    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (oid[i] && x > 0 && x < N - 1 && y > 0 && y < N - 1) {
            if ((oid[i - 1] && oid[i - 1] !== oid[i] && zbuf[i - 1] > zbuf[i] + 5) ||
                (oid[i - N] && oid[i - N] !== oid[i] && zbuf[i - N] > zbuf[i] + 5)) {
              c = C.out;
            }
          }
          px[i] = c;
        } else {
          const hit = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
                      (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_camp_tent_blue_iso;
},
function(){
const veh_red_sedan_iso = (() => {
  const N = 80;
  const F = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const baseZ = new Float32Array(N * N);
  const baseC = new Uint32Array(N * N);
  const baseO = new Uint8Array(N * N);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const oid = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#261522"),
    r0: abgr("#7d1824"), r1: abgr("#b82430"), r2: abgr("#e63946"), r3: abgr("#ff6b72"), r4: abgr("#ffa3a6"),
    g0: abgr("#326996"), g1: abgr("#58a4d9"), g2: abgr("#a3ddff"), g3: abgr("#ffffff"),
    tr0: abgr("#363a4d"), tr1: abgr("#646b82"), tr2: abgr("#9fa7bd"), tr3: abgr("#d9dfeb"),
    hl0: abgr("#ffe875"), hl1: abgr("#ffffff"), tl: abgr("#ff3b4a"),
    ty0: abgr("#1f1d29"), ty1: abgr("#363345"), ty2: abgr("#535066"),
    hb0: abgr("#8d94a8"), hb1: abgr("#dce2f0"),
    shd: abgr("#362030")
  };

  const OX = 40;
  const OY = 46;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function put3(x, y, z, c, id, bZ, bC, bO, bias) {
    const [sx, sy, d] = proj(x, y, z);
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > N - 3 || iy < 2 || iy > N - 3) return;
    const i = iy * N + ix;
    const dv = d + (bias || 0);
    if (dv >= bZ[i]) {
      bZ[i] = dv; bC[i] = c; bO[i] = id;
    }
  }

  function fillBox(x0, x1, y0, y1, z0, z1, topFn, leftFn, rightFn, id) {
    for (let x = x0; x <= x1; x += 0.45) for (let y = y0; y <= y1; y += 0.45) put3(x, y, z1, topFn(x, y, z1), id, baseZ, baseC, baseO);
    for (let x = x0; x <= x1; x += 0.45) for (let z = z0; z <= z1; z += 0.45) put3(x, y1, z, leftFn(x, y1, z), id, baseZ, baseC, baseO);
    for (let y = y0; y <= y1; y += 0.45) for (let z = z0; z <= z1; z += 0.45) put3(x1, y, z, rightFn(x1, y, z), id, baseZ, baseC, baseO);
  }

  baseZ.fill(-1e9); baseC.fill(0); baseO.fill(0);

  // Lower compact red sedan body (length along Y: +21 nose down-left, -21 rear; right side +X)
  fillBox(-10.8, 10.8, -21.0, 21.0, 4.2, 12.8,
    (x, y) => {
      if (y > 19.5 || y < -19.5) return C.r3;
      if (y > 8.5 && (Math.abs(x) > 7.5)) return C.r3;
      return C.r2;
    },
    (x, y, z) => {
      // Front bumper & grille on +Y nose
      if (z < 6.4) return Math.abs(x) < 9.8 ? C.tr1 : C.tr2;
      if (z > 7.2 && z < 10.4 && Math.abs(x) < 4.5) return Math.floor(z * 1.5) % 2 === 0 ? C.tr0 : C.tr2;
      if (z > 7.6 && z < 10.6 && Math.abs(x) > 5.4 && Math.abs(x) < 9.6) return C.hl0;
      if (z > 11.4) return C.r3;
      return C.r2;
    },
    (x, y, z) => {
      // Side wheel-arch cutouts
      if (z < 9.0 && (Math.abs(y - 11.8) < 4.8 || Math.abs(y + 11.8) < 4.8)) return C.shd;
      if (z < 6.2) return C.tr0;
      if (Math.abs(y) > 19.5 && z > 7.6 && z < 10.2) return y < 0 ? C.tl : C.hl0;
      // Door seam & silver door handle
      if (Math.abs(y - 0.5) < 0.45 && z > 6.5) return C.r0;
      if (Math.abs(y + 2.8) < 1.3 && Math.abs(z - 10.8) < 0.55) return C.tr3;
      if (z > 11.5) return C.r2;
      return C.r1;
    }, 1);

  // Rounded cabin greenhouse with sloped front windshield & tinted side windows
  for (let z = 12.6; z <= 21.8; z += 0.42) {
    const u = (z - 12.6) / 9.2;
    const yFront = 10.4 - u * 4.4;
    const yBack = -13.0 + u * 3.6;
    const hw = 10.0 - u * 1.3;
    // Roof cap at top
    if (z > 21.2) {
      for (let x = -hw; x <= hw; x += 0.45) {
        for (let y = yBack; y <= yFront; y += 0.45) {
          put3(x, y, z, (x < -4 || y > 2) ? C.r4 : C.r3, 2, baseZ, baseC, baseO);
        }
      }
      continue;
    }
    // Front sloped windshield (+Y)
    for (let x = -hw; x <= hw; x += 0.45) {
      const pillar = Math.abs(x) > hw - 1.3 || z > 20.3;
      const glint = (x + z * 0.8) > 10 && (x + z * 0.8) < 12.6;
      put3(x, yFront, z, pillar ? C.r2 : (glint ? C.g3 : C.g2), 2, baseZ, baseC, baseO);
    }
    // Side tinted windows (+X right side)
    for (let y = yBack; y <= yFront; y += 0.45) {
      const pillar = y > yFront - 1.3 || y < yBack + 1.3 || Math.abs(y + 1.0) < 0.9 || z > 20.3;
      const glint = ((y + z * 1.1) > 14 && (y + z * 1.1) < 16.5) || ((y + z * 1.1) > 4 && (y + z * 1.1) < 6.0);
      put3(hw, y, z, pillar ? C.r1 : (glint ? C.g2 : C.g0), 2, baseZ, baseC, baseO);
    }
  }

  // Side wing mirror protruding gently from cab
  fillBox(10.0, 12.6, 8.2, 9.8, 12.8, 14.6, () => C.r3, () => C.r2, () => C.r0, 3);

  function wheel(cx, cy, cz, phase) {
    const [sx, sy, d] = proj(cx, cy, cz);
    const rx = 4.5, ry = 5.0;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const u = dx / rx, v = dy / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        const px_ = Math.round(sx + dx), py_ = Math.round(sy + dy);
        if (px_ < 2 || px_ > N - 3 || py_ < 2 || py_ > N - 3) continue;
        const i = py_ * N + px_;
        if (d + 3 > zbuf[i]) {
          zbuf[i] = d + 3;
          oid[i] = 4;
          if (rr < 0.34) {
            const ang = Math.atan2(v, u) + phase;
            col[i] = Math.cos(ang * 2) > 0.35 || (rr < 0.08 && Math.sin(ang) > 0) ? C.hb1 : C.hb0;
          } else {
            col[i] = dx < -1 ? C.ty2 : dx > 1.5 ? C.ty0 : C.ty1;
          }
        }
      }
    }
    // Slight dark back tire tread offset behind right wheel
    const [tx, ty] = proj(cx - 2.6, cy, cz);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -4; dx <= 2; dx++) {
        if ((dx / 3.8) ** 2 + (dy / 4.8) ** 2 > 1.0) continue;
        const px_ = Math.round(tx + dx), py_ = Math.round(ty + dy);
        const i = py_ * N + px_;
        if (d + 1 > zbuf[i]) { zbuf[i] = d + 1; col[i] = C.ty0; oid[i] = 4; }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    const bounce = Math.sin(ph * 4) > 0.3 ? 1 : 0;
    zbuf.fill(-1e9); col.fill(0); oid.fill(0);

    // Stamp pre-baked car chassis with subtle suspension bob
    for (let y = 0; y < N; y++) {
      const sy = y + bounce;
      if (sy < 2 || sy > N - 3) continue;
      for (let x = 0; x < N; x++) {
        const si = sy * N + x;
        if (baseC[si]) {
          const i = y * N + x;
          zbuf[i] = baseZ[si];
          col[i] = baseC[si];
          oid[i] = baseO[si];
        }
      }
    }

    // Grounded spinning front & rear wheels
    const spin = ph;
    wheel(10.8, 11.8, 4.6, spin);
    wheel(10.8, -11.8, 4.6, spin);
    wheel(-8.8, 11.8, 4.6, spin);

    // Pulsing glowing headlights on front bumper
    const hlC = Math.sin(ph * 2) > 0.2 ? C.hl1 : C.hl0;
    for (const hx of [-7.5, 7.5]) {
      put3(hx, 21.2, 9.0 - bounce, hlC, 5, zbuf, col, oid, 2.0);
      put3(hx + 0.8, 21.2, 9.0 - bounce, hlC, 5, zbuf, col, oid, 2.0);
      put3(hx, 21.2, 9.8 - bounce, C.hl1, 5, zbuf, col, oid, 2.0);
    }

    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (oid[i] && x > 0 && x < N - 1 && y > 0 && y < N - 1) {
            if ((oid[i - 1] && oid[i - 1] !== oid[i] && zbuf[i - 1] > zbuf[i] + 5) ||
                (oid[i - N] && oid[i - N] !== oid[i] && zbuf[i - N] > zbuf[i] + 5)) {
              c = C.out;
            }
          }
          px[i] = c;
        } else {
          const hit = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
                      (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_red_sedan_iso;
},
function(){
const veh_yellow_taxi_iso = (() => {
  const N = 80;
  const F = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const baseZ = new Float32Array(N * N);
  const baseC = new Uint32Array(N * N);
  const baseO = new Uint8Array(N * N);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const oid = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#261c1f"),
    y0: abgr("#996214"), y1: abgr("#d9961c"), y2: abgr("#ffca28"), y3: abgr("#ffe866"), y4: abgr("#fff6ad"),
    chkB: abgr("#22202e"), chkW: abgr("#f7f8fc"),
    g0: abgr("#326996"), g1: abgr("#5ba7db"), g2: abgr("#a8e0ff"), g3: abgr("#ffffff"),
    tr0: abgr("#363a4d"), tr1: abgr("#646b82"), tr2: abgr("#a6aec4"),
    hl0: abgr("#ffe875"), hl1: abgr("#ffffff"), tl: abgr("#e83846"),
    ty0: abgr("#1f1d29"), ty1: abgr("#363345"), ty2: abgr("#535066"),
    hb0: abgr("#8d94a8"), hb1: abgr("#dce2f0"),
    shd: abgr("#3b2824"),
    sgOff: abgr("#e6a622"), sgOn: abgr("#fff5a8")
  };

  const OX = 40;
  const OY = 47;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function put3(x, y, z, c, id, bZ, bC, bO, bias) {
    const [sx, sy, d] = proj(x, y, z);
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > N - 3 || iy < 2 || iy > N - 3) return;
    const i = iy * N + ix;
    const dv = d + (bias || 0);
    if (dv >= bZ[i]) {
      bZ[i] = dv; bC[i] = c; bO[i] = id;
    }
  }

  function fillBox(x0, x1, y0, y1, z0, z1, topFn, leftFn, rightFn, id) {
    for (let x = x0; x <= x1; x += 0.45) for (let y = y0; y <= y1; y += 0.45) put3(x, y, z1, topFn(x, y, z1), id, baseZ, baseC, baseO);
    for (let x = x0; x <= x1; x += 0.45) for (let z = z0; z <= z1; z += 0.45) put3(x, y1, z, leftFn(x, y1, z), id, baseZ, baseC, baseO);
    for (let y = y0; y <= y1; y += 0.45) for (let z = z0; z <= z1; z += 0.45) put3(x1, y, z, rightFn(x1, y, z), id, baseZ, baseC, baseO);
  }

  baseZ.fill(-1e9); baseC.fill(0); baseO.fill(0);

  // Bright yellow taxi chassis with iconic checkerboard band
  fillBox(-10.8, 10.8, -21.0, 21.0, 4.2, 12.8,
    (x, y) => (y > 19.2 || y < -19.2 ? C.y3 : C.y2),
    (x, y, z) => {
      if (z < 6.4) return Math.abs(x) < 9.8 ? C.tr1 : C.tr2;
      if (z > 7.2 && z < 10.4 && Math.abs(x) < 4.5) return Math.floor(z * 1.5) % 2 === 0 ? C.tr0 : C.tr2;
      if (z > 7.6 && z < 10.6 && Math.abs(x) > 5.4 && Math.abs(x) < 9.6) return C.hl0;
      if (z > 10.8 && z < 12.4) return ((Math.floor((x + 20) / 1.8) + Math.floor(z / 0.8)) & 1) ? C.chkB : C.chkW;
      return C.y2;
    },
    (x, y, z) => {
      if (z < 9.0 && (Math.abs(y - 11.8) < 4.8 || Math.abs(y + 11.8) < 4.8)) return C.shd;
      if (z < 6.2) return C.tr0;
      // Black & white taxi checkerboard stripe down the side
      if (z >= 9.0 && z <= 11.6) {
        return ((Math.floor((y + 24) / 2.2) + Math.floor((z - 9.0) / 1.3)) & 1) ? C.chkB : C.chkW;
      }
      if (Math.abs(y) > 19.5 && z > 7.4 && z < 9.2 && y < 0) return C.tl;
      if (Math.abs(y - 0.5) < 0.45 && z > 6.5) return C.y0;
      return z > 11.6 ? C.y2 : C.y1;
    }, 1);

  // Cabin greenhouse
  for (let z = 12.6; z <= 21.8; z += 0.42) {
    const u = (z - 12.6) / 9.2;
    const yFront = 10.4 - u * 4.4;
    const yBack = -13.0 + u * 3.6;
    const hw = 10.0 - u * 1.3;
    if (z > 21.2) {
      for (let x = -hw; x <= hw; x += 0.45) {
        for (let y = yBack; y <= yFront; y += 0.45) {
          put3(x, y, z, (x < -4 || y > 2) ? C.y4 : C.y3, 2, baseZ, baseC, baseO);
        }
      }
      continue;
    }
    for (let x = -hw; x <= hw; x += 0.45) {
      const pillar = Math.abs(x) > hw - 1.3 || z > 20.3;
      const glint = (x + z * 0.8) > 10 && (x + z * 0.8) < 12.6;
      put3(x, yFront, z, pillar ? C.y2 : (glint ? C.g3 : C.g2), 2, baseZ, baseC, baseO);
    }
    for (let y = yBack; y <= yFront; y += 0.45) {
      const pillar = y > yFront - 1.3 || y < yBack + 1.3 || Math.abs(y + 1.0) < 0.9 || z > 20.3;
      const glint = ((y + z * 1.1) > 14 && (y + z * 1.1) < 16.5);
      put3(hw, y, z, pillar ? C.y1 : (glint ? C.g2 : C.g0), 2, baseZ, baseC, baseO);
    }
  }

  // Roof beacon mount base
  fillBox(-4.6, 4.6, -2.5, 2.5, 21.8, 22.8, () => C.tr2, () => C.tr1, () => C.tr0, 3);

  function wheel(cx, cy, cz, phase) {
    const [sx, sy, d] = proj(cx, cy, cz);
    const rx = 4.5, ry = 5.0;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const u = dx / rx, v = dy / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        const px_ = Math.round(sx + dx), py_ = Math.round(sy + dy);
        if (px_ < 2 || px_ > N - 3 || py_ < 2 || py_ > N - 3) continue;
        const i = py_ * N + px_;
        if (d + 3 > zbuf[i]) {
          zbuf[i] = d + 3; oid[i] = 4;
          if (rr < 0.34) {
            const ang = Math.atan2(v, u) + phase;
            col[i] = Math.cos(ang * 2) > 0.35 || (rr < 0.08 && Math.sin(ang) > 0) ? C.hb1 : C.hb0;
          } else col[i] = dx < -1 ? C.ty2 : dx > 1.5 ? C.ty0 : C.ty1;
        }
      }
    }
    const [tx, ty] = proj(cx - 2.6, cy, cz);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -4; dx <= 2; dx++) {
        if ((dx / 3.8) ** 2 + (dy / 4.8) ** 2 > 1.0) continue;
        const i = Math.round(ty + dy) * N + Math.round(tx + dx);
        if (d + 1 > zbuf[i]) { zbuf[i] = d + 1; col[i] = C.ty0; oid[i] = 4; }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    const bounce = Math.sin(ph * 4) > 0.35 ? 1 : 0;
    zbuf.fill(-1e9); col.fill(0); oid.fill(0);

    for (let y = 0; y < N; y++) {
      const sy = y + bounce;
      if (sy < 2 || sy > N - 3) continue;
      for (let x = 0; x < N; x++) {
        const si = sy * N + x;
        if (baseC[si]) {
          const i = y * N + x;
          zbuf[i] = baseZ[si]; col[i] = baseC[si]; oid[i] = baseO[si];
        }
      }
    }

    // Glowing roof taxi lantern sign pulsing brightly
    const beaconLit = Math.sin(ph * 2) > 0.1;
    const bc = beaconLit ? C.sgOn : C.sgOff;
    for (let x = -3.8; x <= 3.8; x += 0.5) {
      for (let y = -1.8; y <= 1.8; y += 0.5) {
        for (let z = 22.8; z <= 26.2; z += 0.5) {
          put3(x, y, z - bounce, z > 25.5 ? C.hl1 : (beaconLit && Math.abs(x) < 2.2 ? C.hl1 : bc), 5, zbuf, col, oid, 1.5);
        }
      }
    }

    // Sparkling roof sign glint star
    if (beaconLit) {
      const [gx, gy] = proj(0, 2.0, 27.2 - bounce);
      const ix = Math.round(gx), iy = Math.round(gy);
      const r = f % 6 === 2 || f % 6 === 3 ? 2 : 1;
      for (let k = -r; k <= r; k++) {
        if (ix + k >= 2 && ix + k < N - 2) { col[iy * N + ix + k] = C.hl1; zbuf[iy * N + ix + k] = 999; }
        if (iy + k >= 2 && iy + k < N - 2) { col[(iy + k) * N + ix] = C.hl1; zbuf[(iy + k) * N + ix] = 999; }
      }
    }

    // Spinning wheels
    const spin = ph;
    wheel(10.8, 11.8, 4.6, spin);
    wheel(10.8, -11.8, 4.6, spin);
    wheel(-8.8, 11.8, 4.6, spin);

    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (oid[i] && x > 0 && x < N - 1 && y > 0 && y < N - 1) {
            if ((oid[i - 1] && oid[i - 1] !== oid[i] && zbuf[i - 1] > zbuf[i] + 5) ||
                (oid[i - N] && oid[i - N] !== oid[i] && zbuf[i - N] > zbuf[i] + 5)) {
              c = C.out;
            }
          }
          px[i] = c;
        } else {
          const hit = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
                      (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_yellow_taxi_iso;
},
function(){
const veh_delivery_van_iso = (() => {
  const N = 80;
  const F = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const baseZ = new Float32Array(N * N);
  const baseC = new Uint32Array(N * N);
  const baseO = new Uint8Array(N * N);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const oid = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#202438"),
    w0: abgr("#aeb9cc"), w1: abgr("#d6dfed"), w2: abgr("#f2f6fc"), w3: abgr("#ffffff"),
    bl0: abgr("#1f4d99"), bl1: abgr("#3274d9"), bl2: abgr("#64a6ff"),
    g0: abgr("#31658f"), g1: abgr("#5ba4d6"), g2: abgr("#a8e0ff"), g3: abgr("#ffffff"),
    bx0: abgr("#9c6b3b"), bx1: abgr("#d49b5c"), bx2: abgr("#f2c788"),
    tr0: abgr("#363a4d"), tr1: abgr("#646b82"), tr2: abgr("#9aa2b8"),
    hl0: abgr("#ffe875"), hl1: abgr("#ffffff"), tl: abgr("#e63946"),
    ty0: abgr("#1f1d29"), ty1: abgr("#363345"), ty2: abgr("#535066"),
    hb0: abgr("#8d94a8"), hb1: abgr("#dce2f0"),
    shd: abgr("#313447"),
    sm0: abgr("#aeb6cc"), sm1: abgr("#dfe4f2"), sm2: abgr("#ffffff")
  };

  const OX = 40;
  const OY = 48;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function put3(x, y, z, c, id, bZ, bC, bO, bias) {
    const [sx, sy, d] = proj(x, y, z);
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > N - 3 || iy < 2 || iy > N - 3) return;
    const i = iy * N + ix;
    const dv = d + (bias || 0);
    if (dv >= bZ[i]) {
      bZ[i] = dv; bC[i] = c; bO[i] = id;
    }
  }

  function fillBox(x0, x1, y0, y1, z0, z1, topFn, leftFn, rightFn, id) {
    for (let x = x0; x <= x1; x += 0.45) for (let y = y0; y <= y1; y += 0.45) put3(x, y, z1, topFn(x, y, z1), id, baseZ, baseC, baseO);
    for (let x = x0; x <= x1; x += 0.45) for (let z = z0; z <= z1; z += 0.45) put3(x, y1, z, leftFn(x, y1, z), id, baseZ, baseC, baseO);
    for (let y = y0; y <= y1; y += 0.45) for (let z = z0; z <= z1; z += 0.45) put3(x1, y, z, rightFn(x1, y, z), id, baseZ, baseC, baseO);
  }

  baseZ.fill(-1e9); baseC.fill(0); baseO.fill(0);

  // Tall boxy white cargo van body with blue delivery stripe
  fillBox(-10.5, 10.5, -20.5, 15.0, 4.2, 24.5,
    (x, y) => (x < -3 || y > 8 ? C.w3 : C.w2),
    (x, y, z) => (z < 6.4 ? C.tr1 : (z > 11.2 && z < 13.8 ? C.bl2 : C.w2)),
    (x, y, z) => {
      if (z < 9.0 && (Math.abs(y - 11.8) < 4.8 || Math.abs(y + 11.8) < 4.8)) return C.shd;
      if (z < 6.2) return C.tr0;
      if (z > 10.8 && z < 13.6) return C.bl1;
      if (z > 13.6 && z < 14.5) return C.bl2;
      // Side cardboard parcel emblem hatch
      if (y > -12.5 && y < -3.0 && z > 15.4 && z < 21.8) {
        if (y < -11.7 || y > -3.8 || z < 16.2 || z > 21.0) return C.bx0;
        if (Math.abs(y + 7.75) < 0.55 && z > 18.2) return C.w1;
        return z > 18.5 ? C.bx2 : C.bx1;
      }
      // Cab door seam & tinted front-side glass pane
      if (Math.abs(y - 5.2) < 0.45 && z > 6.5 && z < 23.0) return C.w0;
      if (y > 6.2 && y < 14.0 && z > 14.8 && z < 21.8) {
        return (y + z * 0.9) > 25.5 && (y + z * 0.9) < 27.6 ? C.g2 : C.g0;
      }
      if (z > 23.6) return C.w2;
      return C.w1;
    }, 1);

  // Sloped front cab nose (+Y front) with wide windshield & bumper
  fillBox(-10.5, 10.5, 15.0, 20.5, 4.2, 13.6,
    () => C.w3,
    (x, y, z) => {
      if (z < 6.4) return C.tr1;
      if (z > 7.4 && z < 10.0 && Math.abs(x) < 4.5) return Math.floor(z * 1.5) % 2 === 0 ? C.tr0 : C.tr2;
      if (z > 7.6 && z < 10.4 && Math.abs(x) > 5.4 && Math.abs(x) < 9.5) return C.hl0;
      if (z > 10.8 && z < 13.2) return C.bl2;
      return C.w2;
    },
    (x, y, z) => {
      if (z < 9.0 && Math.abs(y - 11.8) < 4.8) return C.shd;
      if (z < 6.2) return C.tr0;
      return z > 10.8 && z < 13.2 ? C.bl1 : C.w1;
    }, 1);

  // Sloped wide front windshield joining hood to cargo roof
  for (let z = 13.6; z <= 24.0; z += 0.42) {
    const u = (z - 13.6) / 10.4;
    const yf = 20.2 - u * 5.2;
    for (let x = -10.2; x <= 10.2; x += 0.45) {
      const pillar = Math.abs(x) > 8.8 || z > 22.8 || z < 14.5;
      const glint = (x + z * 0.9) > 14 && (x + z * 0.9) < 16.5;
      put3(x, yf, z, pillar ? C.w2 : (glint ? C.g3 : C.g2), 2, baseZ, baseC, baseO);
    }
    for (let y = 15.0; y <= yf; y += 0.45) {
      put3(10.5, y, z, z > 15.2 && z < 21.8 && y > 14.8 ? C.g0 : C.w1, 2, baseZ, baseC, baseO);
    }
  }

  function wheel(cx, cy, cz, phase) {
    const [sx, sy, d] = proj(cx, cy, cz);
    const rx = 4.5, ry = 5.0;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const u = dx / rx, v = dy / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        const px_ = Math.round(sx + dx), py_ = Math.round(sy + dy);
        if (px_ < 2 || px_ > N - 3 || py_ < 2 || py_ > N - 3) continue;
        const i = py_ * N + px_;
        if (d + 3 > zbuf[i]) {
          zbuf[i] = d + 3; oid[i] = 4;
          if (rr < 0.34) {
            const ang = Math.atan2(v, u) + phase;
            col[i] = Math.cos(ang * 2) > 0.35 || (rr < 0.08 && Math.sin(ang) > 0) ? C.hb1 : C.hb0;
          } else col[i] = dx < -1 ? C.ty2 : dx > 1.5 ? C.ty0 : C.ty1;
        }
      }
    }
    const [tx, ty] = proj(cx - 2.6, cy, cz);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -4; dx <= 2; dx++) {
        if ((dx / 3.8) ** 2 + (dy / 4.8) ** 2 > 1.0) continue;
        const i = Math.round(ty + dy) * N + Math.round(tx + dx);
        if (d + 1 > zbuf[i]) { zbuf[i] = d + 1; col[i] = C.ty0; oid[i] = 4; }
      }
    }
  }

  function smokePuff(x, y, z, r) {
    const [sx, sy, d] = proj(x, y, z);
    const rr = r * r;
    for (let py = Math.floor(sy - r); py <= Math.ceil(sy + r); py++) {
      for (let px_ = Math.floor(sx - r); px_ <= Math.ceil(sx + r); px_++) {
        if (px_ < 2 || px_ > N - 3 || py < 2 || py > N - 3) continue;
        const dx = px_ - sx, dy = py - sy;
        if (dx * dx + dy * dy > rr) continue;
        const i = py * N + px_;
        if (d > zbuf[i]) {
          zbuf[i] = d; oid[i] = 9;
          col[i] = (-dx - dy) > r * 0.2 ? C.sm2 : dy > r * 0.35 ? C.sm0 : C.sm1;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    const bounce = Math.sin(ph * 4) > 0.35 ? 1 : 0;
    zbuf.fill(-1e9); col.fill(0); oid.fill(0);

    for (let y = 0; y < N; y++) {
      const sy = y + bounce;
      if (sy < 2 || sy > N - 3) continue;
      for (let x = 0; x < N; x++) {
        const si = sy * N + x;
        if (baseC[si]) {
          const i = y * N + x;
          zbuf[i] = baseZ[si]; col[i] = baseC[si]; oid[i] = baseO[si];
        }
      }
    }

    // Puffing cute white exhaust clouds trailing from rear tailpipe
    for (let k = 0; k < 3; k++) {
      const u = ((f / F) + k * 0.333) % 1;
      smokePuff(4.0 + u * 1.5, -21.0 - u * 4.8, 4.5 + u * 4.8, 2.0 + Math.sin(u * Math.PI) * 1.7);
    }

    // Grounded spinning wheels
    const spin = ph;
    wheel(10.5, 11.8, 4.6, spin);
    wheel(10.5, -11.8, 4.6, spin);
    wheel(-8.8, 11.8, 4.6, spin);

    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (oid[i] && x > 0 && x < N - 1 && y > 0 && y < N - 1) {
            if ((oid[i - 1] && oid[i - 1] !== oid[i] && zbuf[i - 1] > zbuf[i] + 5) ||
                (oid[i - N] && oid[i - N] !== oid[i] && zbuf[i - N] > zbuf[i] + 5)) {
              c = C.out;
            }
          }
          px[i] = c;
        } else {
          const hit = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
                      (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_delivery_van_iso;
},
function(){
const veh_city_bus_iso = (() => {
  const N = 80;
  const F = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const baseZ = new Float32Array(N * N);
  const baseC = new Uint32Array(N * N);
  const baseO = new Uint8Array(N * N);
  const zbuf = new Float32Array(N * N);
  const col = new Uint32Array(N * N);
  const oid = new Uint8Array(N * N);

  function abgr(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    out: abgr("#1d263b"),
    w0: abgr("#b6c2d6"), w1: abgr("#dce5f2"), w2: abgr("#f5f8fc"), w3: abgr("#ffffff"),
    b0: abgr("#1f609e"), b1: abgr("#328ee0"), b2: abgr("#64bff7"),
    yl: abgr("#ffd447"), ylD: abgr("#d9a21f"),
    g0: abgr("#2f638f"), g1: abgr("#5ba4d6"), g2: abgr("#a8e0ff"), g3: abgr("#ffffff"),
    tr0: abgr("#363a4d"), tr1: abgr("#646b82"), tr2: abgr("#a3abbf"),
    hl0: abgr("#ffe875"), hl1: abgr("#ffffff"), tl: abgr("#e83846"),
    ty0: abgr("#1f1d29"), ty1: abgr("#363345"), ty2: abgr("#535066"),
    hb0: abgr("#8d94a8"), hb1: abgr("#dce2f0"),
    shd: abgr("#2e3347")
  };

  const OX = 40;
  const OY = 49;

  function proj(x, y, z) {
    return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z];
  }

  function put3(x, y, z, c, id, bZ, bC, bO, bias) {
    const [sx, sy, d] = proj(x, y, z);
    const ix = Math.round(sx), iy = Math.round(sy);
    if (ix < 2 || ix > N - 3 || iy < 2 || iy > N - 3) return;
    const i = iy * N + ix;
    const dv = d + (bias || 0);
    if (dv >= bZ[i]) {
      bZ[i] = dv; bC[i] = c; bO[i] = id;
    }
  }

  function fillBox(x0, x1, y0, y1, z0, z1, topFn, leftFn, rightFn, id) {
    for (let x = x0; x <= x1; x += 0.45) for (let y = y0; y <= y1; y += 0.45) put3(x, y, z1, topFn(x, y, z1), id, baseZ, baseC, baseO);
    for (let x = x0; x <= x1; x += 0.45) for (let z = z0; z <= z1; z += 0.45) put3(x, y1, z, leftFn(x, y1, z), id, baseZ, baseC, baseO);
    for (let y = y0; y <= y1; y += 0.45) for (let z = z0; z <= z1; z += 0.45) put3(x1, y, z, rightFn(x1, y, z), id, baseZ, baseC, baseO);
  }

  baseZ.fill(-1e9); baseC.fill(0); baseO.fill(0);

  // Sleek long two-tone sky-blue & white city bus body
  fillBox(-9.5, 9.5, -22.8, 22.8, 4.2, 23.6,
    (x, y) => {
      // Roof AC pods & light panel
      if (Math.abs(y + 4) < 5.5 && Math.abs(x) < 5.8) return C.w0;
      return x < -3 || y > 12 ? C.w3 : C.w2;
    },
    (x, y, z) => {
      if (z < 6.4) return C.tr1;
      if (z > 6.8 && z < 9.4 && Math.abs(x) > 4.6 && Math.abs(x) < 8.4) return C.hl0;
      if (z > 6.8 && z < 9.0 && Math.abs(x) < 3.6) return C.tr0;
      if (z > 10.6 && z < 12.2) return C.yl;
      if (z > 12.2 && z < 19.6 && Math.abs(x) < 8.4) {
        const glint = (x + z * 0.8) > 11 && (x + z * 0.8) < 13.5;
        return glint ? C.g3 : C.g2;
      }
      // Upper destination display color block (no text)
      if (z > 20.4 && z < 22.6 && Math.abs(x) < 6.8) return C.yl;
      return z < 10.6 ? C.b2 : C.w2;
    },
    (x, y, z) => {
      if (z < 9.0 && (Math.abs(y - 13.6) < 4.8 || Math.abs(y + 13.6) < 4.8)) return C.shd;
      if (z < 6.0) return C.tr0;
      if (z > 10.6 && z < 12.2) return C.ylD;
      // Folding passenger door near front (+Y side)
      if (y > 14.5 && y < 20.2 && z > 6.0 && z < 20.2) {
        if (Math.abs(y - 17.35) < 0.45) return C.tr0;
        return z > 12.6 && z < 19.4 ? C.g0 : C.b0;
      }
      // Row of 4 crisp tinted passenger windows along bus side
      if (z > 13.4 && z < 19.8 && y > -20.5 && y < 13.0) {
        const pane = ((y + 21.0) % 8.4);
        if (pane < 1.2) return C.w1;
        const glint = ((y + z * 1.1) > 14 && (y + z * 1.1) < 16.2) || ((y + z * 1.1) > -4 && (y + z * 1.1) < -1.8);
        return glint ? C.g2 : C.g0;
      }
      if (y < -21.2 && z > 6.8 && z < 9.2) return C.tl;
      return z < 10.6 ? C.b1 : C.w1;
    }, 1);

  // Rooftop air-conditioner unit bump
  fillBox(-5.2, 5.2, -9.5, 2.5, 23.6, 25.6, () => C.w3, () => C.w2, () => C.w0, 2);

  function wheel(cx, cy, cz, phase) {
    const [sx, sy, d] = proj(cx, cy, cz);
    const rx = 4.5, ry = 5.0;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const u = dx / rx, v = dy / ry;
        const rr = u * u + v * v;
        if (rr > 1.0) continue;
        const px_ = Math.round(sx + dx), py_ = Math.round(sy + dy);
        if (px_ < 2 || px_ > N - 3 || py_ < 2 || py_ > N - 3) continue;
        const i = py_ * N + px_;
        if (d + 3 > zbuf[i]) {
          zbuf[i] = d + 3; oid[i] = 4;
          if (rr < 0.34) {
            const ang = Math.atan2(v, u) + phase;
            col[i] = Math.cos(ang * 2) > 0.35 || (rr < 0.08 && Math.sin(ang) > 0) ? C.hb1 : C.hb0;
          } else col[i] = dx < -1 ? C.ty2 : dx > 1.5 ? C.ty0 : C.ty1;
        }
      }
    }
    const [tx, ty] = proj(cx - 2.6, cy, cz);
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -4; dx <= 2; dx++) {
        if ((dx / 3.8) ** 2 + (dy / 4.8) ** 2 > 1.0) continue;
        const i = Math.round(ty + dy) * N + Math.round(tx + dx);
        if (d + 1 > zbuf[i]) { zbuf[i] = d + 1; col[i] = C.ty0; oid[i] = 4; }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % F) + F) % F;
    const ph = (f / F) * Math.PI * 2;
    const bounce = Math.sin(ph * 2) > 0.45 ? 1 : 0;
    zbuf.fill(-1e9); col.fill(0); oid.fill(0);

    for (let y = 0; y < N; y++) {
      const sy = y + bounce;
      if (sy < 2 || sy > N - 3) continue;
      for (let x = 0; x < N; x++) {
        const si = sy * N + x;
        if (baseC[si]) {
          const i = y * N + x;
          zbuf[i] = baseZ[si]; col[i] = baseC[si]; oid[i] = baseO[si];
        }
      }
    }

    // Pulsing headlights
    const hlC = Math.sin(ph * 2) > 0.2 ? C.hl1 : C.hl0;
    for (const hx of [-6.5, 6.5]) {
      put3(hx, 23.0, 8.2 - bounce, hlC, 5, zbuf, col, oid, 2.0);
      put3(hx + 0.8, 23.0, 8.2 - bounce, hlC, 5, zbuf, col, oid, 2.0);
    }

    // Grounded spinning bus wheels
    const spin = ph;
    wheel(9.5, 13.6, 4.6, spin);
    wheel(9.5, -13.6, 4.6, spin);
    wheel(-7.8, 13.6, 4.6, spin);

    px.fill(0);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (oid[i] && x > 0 && x < N - 1 && y > 0 && y < N - 1) {
            if ((oid[i - 1] && oid[i - 1] !== oid[i] && zbuf[i - 1] > zbuf[i] + 5) ||
                (oid[i - N] && oid[i - N] !== oid[i] && zbuf[i - N] > zbuf[i] + 5)) {
              c = C.out;
            }
          }
          px[i] = c;
        } else {
          const hit = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) ||
                      (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]);
          if (hit) px[i] = C.out;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_city_bus_iso;
}
]);
