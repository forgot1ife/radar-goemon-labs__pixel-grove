window.pixelBatch("6451-iso",[
function(){
const teapot_steam_cat_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 58);

  const CLAY = hex("#c94b2b"), CAT = hex("#f2f7fc"), PINK = hex("#f59ca8"), GOLD = hex("#f4be55");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48, ph = t / 48 * Math.PI * 2;
    const pop = 0.5 + 0.5 * Math.sin(ph), lift = pop * 7;
    // Teapot base foot & plump round clay body (true 3D iso sphere!)
    cyl3(b, 0, 0, -4, 0, 11, 12, shade(CLAY, 0.72), 1);
    ell3(b, 0, 0, 10, 17, 17, 13, CLAY, 1, (nx, ny, nz, l) => {
      if (Math.abs(nz + 0.1) < 0.1) return GOLD;
      return l > 0.55 ? shade(CLAY, 1.25) : l > 0.05 ? CLAY : shade(CLAY, 0.62);
    });
    // Spout pointing down-right (+x) & handle loop back-left (-x)
    rod3(b, 14, 0, 8, 26, 0, 20, 3.4, CLAY, 2);
    ring3(b, -17, 0, 12, 7.5, 2.5, shade(CLAY, 0.85), 2);
    // Open rim dark inside
    cyl3(b, 0, 0, 20, 22, 11, 11, shade(CLAY, 0.7), 1, undefined, (_u, _v, r) => r < 0.78 ? hex("#3b1210") : shade(CLAY, 1.1));
    // Cute fluffy white steam kitten popping out of opening!
    const cz = 22 + pop * 6;
    ell3(b, 0, 0, cz, 9.5, 9.5, 8.2, CAT, 3);
    rod3(b, -5, -3, cz + 5, -7, -4, cz + 13, 2.5, CAT, 3);
    rod3(b, 5, -3, cz + 5, 7, -4, cz + 13, 2.5, CAT, 3);
    sph3(b, -5, 4, cz + 1, 1.4, PINK, 3); sph3(b, 5, 4, cz + 1, 1.4, PINK, 3);
    sph3(b, -2, 8, cz + 2, 1.2, hex("#251728"), 3); sph3(b, 3, 7, cz + 2, 1.2, hex("#251728"), 3);
    // Popped-up clay lid tilted above cat!
    cyl3(b, 0, -2, 33 + lift, 36 + lift, 11, 8, CLAY, 4);
    sph3(b, 0, -2, 38 + lift, 3.2, shade(CLAY, 1.15), 4);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return teapot_steam_cat_iso;
},
function(){
const harbor_net_mender_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 56);

  const WOOD = hex("#9e6232"), BLUE = hex("#2e66b8"), SKIN = hex("#f0b592"), HAT = hex("#cc3432"), NET = hex("#3e9968");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2, sew = Math.sin(ph) * 5;
    // Wooden pier crate & dock plank slab (true iso!)
    box3(b, -18, -13, -4, 18, 13, 0, hex("#805330"), 1);
    box3(b, -15, -10, 0, -2, 4, 11, WOOD, 2);
    // Craftsman sitting on crate (torso, head, red knit beanie!)
    box3(b, -13, -8, 11, -3, 3, 25, BLUE, 3);
    sph3(b, -8, -2, 32, 7.2, SKIN, 4);
    ell3(b, -8, -3, 37, 7.5, 7.5, 4.5, HAT, 4);
    // Large draped green fishing net spreading forward-right across dock!
    box3(b, -2, -8, 0, 18, 12, 5, NET, 5, (u, v) => ((Math.floor(u * 6) + Math.floor(v * 6)) % 2 ? shade(NET, 0.55) : shade(NET, 1.2)),
         (u, v) => ((Math.floor(u * 6) + Math.floor(v * 3)) % 2 ? shade(NET, 0.5) : NET),
         (u, v) => ((Math.floor(u * 6) + Math.floor(v * 3)) % 2 ? shade(NET, 0.4) : shade(NET, 0.8)));
    // Animated wooden net needle stitching above mesh!
    rod3(b, 2 + sew, 2, 16, 12 + sew, -4, 22, 1.7, hex("#e6b06e"), 6);
    sph3(b, 2 + sew, 2, 16, 2.5, SKIN, 6);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return harbor_net_mender_iso;
},
function(){
const pin_note_toggle_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 56);

  const PAPER = hex("#eef4fc"), RED = hex("#db3438"), STEEL = hex("#a6b8d1"), AQUA = hex("#47d4ff");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36;
    const press = t < 10 ? t / 10 : t < 24 ? 1 : t < 32 ? 1 - (t - 24) / 8 : 0;
    const lift = (1 - press * press * (3 - 2 * press)) * 11;
    // Thick isometric white memo note slab!
    box3(b, -18, -14, -4, 18, 14, 1, PAPER, 1, (u, v) => {
      if (v > 0.35 && v < 0.44 && u > 0.15 && u < 0.72) return hex("#a2b2cc");
      if (v > 0.62 && v < 0.71 && u > 0.15 && u < 0.56) return hex("#bccae0");
      return hex("#ffffff");
    });
    // Expanding aqua lock-in pulse ring flat on iso note surface!
    if (t >= 10 && t < 24) {
      const rp = (t - 10) / 14;
      ring3(b, 0, 0, 1.6, 4 + rp * 12, 1.1, rp < 0.5 ? hex("#c9fbff") : AQUA, 9);
    }
    // Red upright/tilted pushpin pressing straight down onto center!
    rod3(b, 0, 0, 1.5 + lift, lift * 0.4, 0, 15 + lift, 1.5, STEEL, 2);
    cyl3(b, lift * 0.4, 0, 14 + lift, 18 + lift, 8.5, 8.5, RED, 3);
    cyl3(b, lift * 0.6, 0, 18 + lift, 28 + lift, 5.2, 6.2, RED, 3);
    cyl3(b, lift * 0.8, 0, 27 + lift, 34 + lift, 10.5, 9.5, shade(RED, 1.08), 4);
    sph3(b, lift * 0.8 - 2, 2, 33 + lift, 2.0, hex("#ffbbb0"), 4);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return pin_note_toggle_iso;
},
function(){
const curious_meerkat_pup_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 58);

  const FUR = hex("#d4a068"), BELLY = hex("#f5e2c2"), DARK = hex("#452b22"), SAND = hex("#c29b6c");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48, ph = t / 48 * Math.PI * 2;
    const look = t < 16 ? -0.35 : t < 24 ? 0 : t < 40 ? 0.35 : 0;
    const paw = Math.sin(ph * 4) * 2;
    // Sandy isometric mound disc!
    cyl3(b, 0, 0, -4, 1, 18, 16, SAND, 1);
    // Prop tail extending back-left
    rod3(b, -4, -6, 6, -12, -12, 1, 2.8, shade(FUR, 0.8), 2);
    // Standing body & cream belly!
    ell3(b, 0, 0, 14, 9, 8.5, 13, FUR, 3);
    ell3(b, 2, 4, 14, 6.2, 5.2, 10.5, BELLY, 3);
    // Bobbing front paws
    sph3(b, -4, 7, 17 + paw, 2.5, DARK, 4);
    sph3(b, 6, 4, 17 - paw, 2.5, DARK, 4);
    // Turning head & iconic dark eye patches
    ell3(b, look * 4, look * 2, 31, 9.2, 8.6, 8.2, FUR, 5);
    sph3(b, -8, -2, 33, 2.8, DARK, 5); sph3(b, 8, -2, 33, 2.8, DARK, 5);
    sph3(b, 2 + look * 4, 6.5, 32, 2.6, DARK, 5); sph3(b, 6 + look * 2, 4.5, 32, 2.6, DARK, 5);
    sph3(b, 4 + look * 3, 6.5, 29, 1.8, hex("#211412"), 5);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return curious_meerkat_pup_iso;
},
function(){
const warm_melon_pan_butter_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 56);

  const CRUST = hex("#db8d39"), BREAD = hex("#ecd099"), BUTTER = hex("#ffd438");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48, ph = t / 48 * Math.PI * 2;
    const drip = Math.sin(ph) * 2;
    // Plump lower bread base
    cyl3(b, 0, 0, 0, 7, 18, 19, BREAD, 1);
    // Thick melting square slab of bright yellow butter sticking out!
    box3(b, -10, -10, 7, 14, 14, 12, BUTTER, 2);
    rod3(b, 8, 12, 9, 8, 12, 4 - drip * 0.6, 1.6, shade(BUTTER, 1.05), 2);
    // Crispy crosshatched melon pan cookie dome tilted slightly open!
    ell3(b, -1, -1, 16, 19, 19, 12, CRUST, 3, (nx, ny, nz, l) => {
      const grid = (Math.abs((nx * 6 + ny * 6) % 1.2) < 0.2) || (Math.abs((nx * 6 - ny * 6) % 1.2) < 0.2);
      return grid ? shade(CRUST, 0.58) : (l > 0.55 ? shade(CRUST, 1.2) : l > 0.05 ? CRUST : shade(CRUST, 0.68));
    });
    // Rising soft steam spheres!
    const sp = (t / 48) % 1;
    sph3(b, -6, 0, 29 + sp * 14, 2.8 - sp * 1.2, hex("#eef5fc"), 9);
    sph3(b, 7, -4, 31 + ((sp + 0.5) % 1) * 12, 2.5, hex("#ffffff"), 9);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return warm_melon_pan_butter_iso;
},
function(){
const smiling_dimple_cheek_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 56);

  const SKIN = hex("#f2be9e"), HAIR = hex("#6b3c2c"), BLUSH = hex("#f594a2"), MOUTH = hex("#8a3438");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, puff = Math.round((0.5 + 0.5 * Math.sin(t / 36 * Math.PI * 2)) * 2);
    // Isometric bust/plinth pedestal holding plump 3D smiling head!
    cyl3(b, 0, 0, -4, 0, 17, 17, hex("#dbe4f0"), 1);
    ell3(b, 0, 0, 17, 17, 16, 16 + puff * 0.5, SKIN, 2);
    ell3(b, -2, -2, 23, 18, 17, 11, HAIR, 3);
    // Cute rosy cheeks + happy smile + dimple dot!
    sph3(b, -6, 13, 14 + puff, 3.8, BLUSH, 2);
    sph3(b, 11, 8, 14 + puff, 3.8, BLUSH, 2);
    sph3(b, -3, 15, 19, 1.5, hex("#251728"), 2);
    sph3(b, 8, 12, 19, 1.5, hex("#251728"), 2);
    rod3(b, 1, 16, 11, 7, 13, 10 + puff * 0.5, 1.2, MOUTH, 2);
    sph3(b, 10, 12, 12 + puff * 0.5, 1.3, MOUTH, 2); // dimple!
    if (puff) star2(b, 60, 26, 3, hex("#ffdc59"), hex("#ffffff"));
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return smiling_dimple_cheek_iso;
},
function(){
const wooden_pill_counting_tray_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 46);

  const TRAY = hex("#2e7ec7"), PILL = hex("#f7faff");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48, ph = t / 48;
    // True 3D triangular blue pharmacy counting tray slab!
    for (let z = 0; z <= 6; z += 0.5) {
      for (let x = -18; x <= 18; x += 0.6) {
        for (let y = -18; y <= 18; y += 0.6) {
          if (x + y <= 16 && x >= -16 && y >= -16) {
            const rim = (x < -13.5 || y < -13.5 || x + y > 13.5);
            if (z < 3 || rim) put3(b, x, y, z, rim && z > 4 ? shade(TRAY, 1.2) : (z < 3 ? shade(TRAY, 0.72) : TRAY), 1);
          }
        }
      }
    }
    // Chute spout on left edge (-18..-24, -14..-6)
    box3(b, -23, -15, 0, -15, -8, 6, shade(TRAY, 1.05), 1);
    // White round tablets rolling neatly toward spout!
    for (let i = 0; i < 4; i++) cyl3(b, -10 + i * 5, -10, 3.2, 5.8, 2.7, 2.7, PILL, 2);
    for (let k = 0; k < 3; k++) {
      const p = (ph + k * 0.33) % 1;
      cyl3(b, 6 - p * 12 + k * 2, 6 - p * 12 - k * 3, 3.2, 5.8, 2.7, 2.7, PILL, 2);
    }
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return wooden_pill_counting_tray_iso;
},
function(){
const electric_butter_churner_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 58);

  const BODY = hex("#a7c9c4"), GLASS = hex("#c7e3f2"), CREAM = hex("#f7edd0"), BUTTER = hex("#f7cf3a"), METAL = hex("#9eb0c9");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2;
    // Sturdy mint motor base block (true iso!)
    box3(b, -15, -15, 0, 15, 15, 11, BODY, 1);
    sph3(b, 15, 6, 6, 2.2, (t % 12 < 6) ? hex("#ff9e8e") : hex("#e6443d"), 1);
    // Glass jar cylinder holding creamy milk + golden butter clumps!
    cyl3(b, 0, 0, 11, 24, 12, 12, CREAM, 2);
    cyl3(b, 0, 0, 24, 34, 12.5, 12.5, GLASS, 2);
    for (let k = 0; k < 4; k++) {
      const a = ph * 3 + k * Math.PI / 2;
      sph3(b, Math.cos(a) * 6.5, Math.sin(a) * 6.5, 25, 3.4, BUTTER, 3);
    }
    // Lid motor cap + spinning rod
    cyl3(b, 0, 0, 34, 39, 13.5, 13.5, shade(BODY, 1.08), 4);
    cyl3(b, 0, 0, 39, 44, 6.2, 6.2, METAL, 4);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return electric_butter_churner_iso;
},
function(){
const bamboo_dragonfly_launcher_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 58);

  const WOOD = hex("#c27b42"), GREEN = hex("#45b353"), CORD = hex("#d93636");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2;
    const lift = Math.max(0, Math.sin(ph)) * 13, a = t * 0.9;
    // Wooden handle cylinder
    cyl3(b, 0, 0, -2, 18, 7.2, 7.2, WOOD, 1);
    cyl3(b, 0, 0, 15, 19, 8.2, 8.2, shade(WOOD, 0.72), 1);
    // Pull cord & red ring extending front-right
    rod3(b, 7, 2, 10, 18 + lift * 0.4, 2, 10, 1.4, CORD, 2);
    ring3(b, 22 + lift * 0.4, 2, 10, 3.6, 1.5, CORD, 2);
    // Lifting spinning bamboo dragonfly rotor!
    const rz = 20 + lift;
    rod3(b, 0, 0, rz, 0, 0, rz + 14, 1.8, hex("#e8be7d"), 3);
    rod3(b, -Math.cos(a) * 19, -Math.sin(a) * 19, rz + 14, Math.cos(a) * 19, Math.sin(a) * 19, rz + 14, 2.8, GREEN, 4);
    sph3(b, 0, 0, rz + 15, 2.8, shade(GREEN, 1.25), 4);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return bamboo_dragonfly_launcher_iso;
},
function(){
const glass_dip_pen_rest_iso = (() => {
  const sz = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function shade(col, f) {
    const r = Math.min(255, Math.max(0, Math.round((col & 255) * f)));
    const g = Math.min(255, Math.max(0, Math.round(((col >>> 8) & 255) * f)));
    const bl = Math.min(255, Math.max(0, Math.round(((col >>> 16) & 255) * f)));
    return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
  }
  function mkIso(sz, cx = sz * 0.5, cy = sz * 0.56) {
    return {
      sz, cx, cy,
      c: new Uint32Array(sz * sz),
      z: new Float32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrI(b) { b.c.fill(0); b.z.fill(-9999); b.g.fill(0); }

  // Project world (x = forward-right, y = forward-left, z = up) -> screen (sx, sy) and depth!
  // At 2:1 iso: +x moves down-right (+1, +0.5), +y moves down-left (-1, +0.5), +z moves up (0, -1).
  function put3(b, wx, wy, wz, col, grp = 1, bias = 0) {
    if (!col) return;
    const sx = Math.round(b.cx + (wx - wy));
    const sy = Math.round(b.cy + (wx + wy) * 0.5 - wz);
    if (sx < 2 || sx >= b.sz - 2 || sy < 2 || sy >= b.sz - 2) return;
    const depth = wx + wy + wz * 0.12 + bias;
    const i = sy * b.sz + sx;
    if (depth >= b.z[i]) {
      b.z[i] = depth;
      b.c[i] = col;
      b.g[i] = grp;
    }
  }
  // 2D direct pixel overlay for sparkles/effects
  function put2(b, sx, sy, col, grp = 9) {
    const xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 2 || xi >= b.sz - 2 || yi < 2 || yi >= b.sz - 2 || !col) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp; b.z[i] = 9999;
  }
  // Classic 3-face isometric shading helper:
  // topC = brightest (1.12), leftC = medium (0.94, facing +y down-left), rightC = shaded (0.68, facing +x down-right)
  function box3(b, x0, y0, z0, x1, y1, z1, baseCol, grp = 1, topFn, leftFn, rightFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.14) : baseCol[2];
    const cLeft = typeof baseCol === 'number' ? shade(baseCol, 0.90) : baseCol[1];
    const cRight = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cEdge = shade(cTop, 1.15);
    const step = 0.45;
    // Top face (+z)
    for (let x = x0; x <= x1; x += step) {
      for (let y = y0; y <= y1; y += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (y - y0) / Math.max(0.1, y1 - y0);
        let col = topFn ? topFn(u, v, x, y) : cTop;
        if (!topFn && (u > 0.92 || v > 0.92)) col = cEdge;
        if (col) put3(b, x, y, z1, col, grp, 0.05);
      }
    }
    // Front-left face (+y)
    for (let x = x0; x <= x1; x += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (x - x0) / Math.max(0.1, x1 - x0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = leftFn ? leftFn(u, v, x, z) : cLeft;
        if (col) put3(b, x, y1, z, col, grp);
      }
    }
    // Front-right face (+x)
    for (let y = y0; y <= y1; y += step) {
      for (let z = z0; z <= z1; z += step) {
        const u = (y - y0) / Math.max(0.1, y1 - y0);
        const v = (z - z0) / Math.max(0.1, z1 - z0);
        const col = rightFn ? rightFn(u, v, y, z) : cRight;
        if (col) put3(b, x1, y, z, col, grp);
      }
    }
  }
  // True 2:1 isometric cylinder (standing upright along z axis!)
  function cyl3(b, cx, cy, z0, z1, rBot, rTop, baseCol, grp = 1, sideFn, topFn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.12) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.64) : baseCol[0];
    const cHi  = shade(cTop, 1.18);
    // Lateral wall
    const zSteps = Math.max(1, Math.ceil((z1 - z0) * 1.8));
    for (let kz = 0; kz <= zSteps; kz++) {
      const vt = kz / zSteps;
      const z = z0 + (z1 - z0) * vt;
      const r = rBot + (rTop - rBot) * vt;
      const aSteps = Math.max(24, Math.ceil(r * 10));
      for (let ka = 0; ka < aSteps; ka++) {
        const a = (ka / aSteps) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        if (ca + sa < -0.15) continue; // skip far back occluded wall
        // Directional shading: left-front brightest, right-front shaded!
        const l = -0.35 * ca + 0.72 * sa;
        let col = sideFn ? sideFn(a, vt, l) : (l > 0.35 ? cHi : l > -0.1 ? cMid : cShd);
        if (col) put3(b, cx + ca * r, cy + sa * r, z, col, grp);
      }
    }
    // Top cap disc
    if (rTop > 0.3) {
      for (let dy = -rTop; dy <= rTop; dy += 0.45) {
        for (let dx = -rTop; dx <= rTop; dx += 0.45) {
          const rr = Math.hypot(dx, dy);
          if (rr <= rTop) {
            const col = topFn ? topFn(dx / rTop, dy / rTop, rr / rTop) : cTop;
            if (col) put3(b, cx + dx, cy + dy, z1, col, grp, 0.06);
          }
        }
      }
    }
  }
  // True 3D isometric ellipsoid / sphere!
  function ell3(b, cx, cy, cz, rx, ry, rz, baseCol, grp = 1, fn) {
    const cTop = typeof baseCol === 'number' ? shade(baseCol, 1.15) : baseCol[2];
    const cMid = typeof baseCol === 'number' ? baseCol : baseCol[1];
    const cShd = typeof baseCol === 'number' ? shade(baseCol, 0.62) : baseCol[0];
    // Solid 3D voxel-aligned ellipsoid fill guarantees zero polar/ring gaps!
    const mr = Math.max(rx, ry, rz);
    const sx = Math.ceil(rx + 1), sy = Math.ceil(ry + 1), sz = Math.ceil(rz + 1);
    const step = mr > 14 ? 0.92 : 0.78;
    for (let z = -sz; z <= sz; z += step) {
      const nz = z / Math.max(0.1, rz);
      const zz = nz * nz;
      if (zz > 1.02) continue;
      for (let y = -sy; y <= sy; y += step) {
        const ny = y / Math.max(0.1, ry);
        const yy = zz + ny * ny;
        if (yy > 1.02) continue;
        const maxX = Math.sqrt(Math.max(0, 1.0 - yy));
        for (let x = -maxX * rx; x <= maxX * rx; x += step) {
          const nx = x / Math.max(0.1, rx);
          if (nx * nx + yy > 1.02) continue;
          const r = Math.hypot(nx, ny, nz) || 1;
          if (r < 0.80) continue; // skip deeply interior voxels for crisp speed!
          const unx = nx / r, uny = ny / r, unz = nz / r;
          if (unx + uny + unz * 0.8 < -0.22) continue;
          const l = -0.35 * unx + 0.35 * uny + 0.78 * unz;
          const col = fn ? fn(unx, uny, unz, l) : (l > 0.52 ? cTop : l > 0.02 ? cMid : cShd);
          if (col) put3(b, cx + x, cy + y, cz + z, col, grp);
        }
      }
    }
  }
  function sph3(b, cx, cy, cz, r, baseCol, grp = 1, fn) {
    ell3(b, cx, cy, cz, r, r, r, baseCol, grp, fn);
  }
  // True 3D ring / torus lying horizontally in iso XY plane!
  function ring3(b, cx, cy, cz, rMaj, rMin, baseCol, grp = 1) {
    const cHi = shade(baseCol, 1.15), cShd = shade(baseCol, 0.68);
    const majSteps = Math.max(32, Math.ceil(rMaj * 11));
    for (let i = 0; i < majSteps; i++) {
      const a = (i / majSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let j = 0; j < 10; j++) {
        const p = (j / 10) * Math.PI * 2;
        const rr = rMaj + Math.cos(p) * rMin;
        const zz = cz + Math.sin(p) * rMin;
        put3(b, cx + ca * rr, cy + sa * rr, zz, Math.sin(p) > 0.35 ? cHi : (ca + sa < 0 ? cShd : baseCol), grp);
      }
    }
  }
  // True 3D angled beam / rod connecting 2 world points!
  function rod3(b, x0, y0, z0, x1, y1, z1, r, baseCol, grp = 1) {
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const steps = Math.max(2, Math.ceil(len / Math.max(0.7, r * 0.55)));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      sph3(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r, baseCol, grp);
    }
  }
  // Isometric 4-point sparkle in screen space
  function star2(b, sx, sy, r, col, core) {
    const ri = Math.round(r);
    for (let d = -ri; d <= ri; d++) { put2(b, sx + d, sy, col, 9); put2(b, sx, sy + d, col, 9); }
    if (core) put2(b, sx, sy, core, 9);
  }
  // Close any 1px internal surface pinholes on steep curved domes before drawing crisp 1px dark outline
  function isoOutline(b, inkCol = hex("#291b26")) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sc[i + 1]) && (sc[i - sz] || sc[i + sz]) && sg[i - 1] !== 9 && sg[i + 1] !== 9) {
          bc[i] = sc[i - 1]; bg[i] = sg[i - 1];
        } else if ((sc[i - sz] && sc[i + sz]) && (sc[i - 1] || sc[i + 1]) && sg[i - sz] !== 9 && sg[i + sz] !== 9) {
          bc[i] = sc[i - sz]; bg[i] = sg[i - sz];
        }
      }
    }
    sc.set(bc); sg.set(bg);
    for (let y = 1; y < sz - 1; y++) {
      let i = y * sz + 1;
      for (let x = 1; x < sz - 1; x++, i++) {
        if (sc[i]) continue;
        if ((sc[i - 1] && sg[i - 1] !== 9) || (sc[i + 1] && sg[i + 1] !== 9) ||
            (sc[i - sz] && sg[i - sz] !== 9) || (sc[i + sz] && sg[i + sz] !== 9)) {
          bc[i] = inkCol; bg[i] = 255;
        }
      }
    }
  }
  // Thin dark contact shadow rim under ground-level iso objects? Skip alpha shadows (strict alpha 0/255!).
  // Add a subtle isometric floor plinth/slab option when motifs are flat UI/sports/scene icons!
  function plinth(b, rx, ry, h, col) {
    box3(b, -rx, -ry, -h, rx, ry, 0, col, 1);
  }

  const b = mkIso(sz, 40, 48);

  const GLASS = hex("#59b3d9");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48, sh = -22 + (t / 48) * 44;
    // Elongated wave-shaped clear aqua glass prism block!
    for (let x = -22; x <= 22; x += 0.55) {
      const h = 11 - Math.cos(x * 0.28) * 4.5;
      const lit = Math.abs(x - sh) < 4.5;
      box3(b, x, -6, 0, x + 0.7, 6, h, lit ? hex("#f0fcff") : [shade(GLASS, 0.65), GLASS, shade(GLASS, 1.25)], 1);
    }
    star2(b, 40 + sh, 32, 3, hex("#d4f7ff"), hex("#ffffff"));
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return glass_dip_pen_rest_iso;
}
]);
