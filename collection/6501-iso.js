window.pixelBatch("6501-iso",[
function(){
const rowing_oar_pair_iso = (() => {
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

  const WOOD = hex("#cf8d4f"), BLUE = hex("#2b72bd"), WATER = hex("#5ee0ff");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, sw = Math.sin(t / 36 * Math.PI * 2) * 3;
    // Sparkling isometric water base slab!
    box3(b, -18, -14, -3, 18, 14, 1, WATER, 1);
    // Two crossed long wooden oars with blue-white racing blades!
    rod3(b, -14 + sw, -8, 34, 12, 6, 3, 1.8, WOOD, 2);
    box3(b, 9, 4, 1, 16, 9, 6, BLUE, 2, undefined, () => hex("#ffffff"));
    rod3(b, 14 - sw, -8, 34, -12, 6, 3, 1.8, WOOD, 3);
    box3(b, -16, 4, 1, -9, 9, 6, BLUE, 3, undefined, () => hex("#ffffff"));
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return rowing_oar_pair_iso;
},
function(){
const ceramic_moon_vase_iso = (() => {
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

  const PORC = hex("#eef4fc"), STEM = hex("#4aa654"), YEL = hex("#ffd038");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48, sw = Math.sin(t / 48 * Math.PI * 2) * 2.5;
    // Flat ceramic foot + sculpted thick crescent-moon porcelain arch!
    box3(b, -12, -6, -2, 12, 6, 3, shade(PORC, 0.85), 1);
    for (let a = 0.5; a <= Math.PI * 1.55; a += 0.19) {
      sph3(b, Math.cos(a) * 16 - 2, 0, 20 + Math.sin(a) * 16, 5.8, PORC, 2);
    }
    // Single swaying yellow blossom emerging from crescent nook!
    rod3(b, 5, 0, 9, 10 + sw, 0, 29, 1.4, STEM, 3);
    sph3(b, 10 + sw, 0, 29, 5.2, YEL, 4);
    sph3(b, 10 + sw, 4.2, 30, 1.9, hex("#965214"), 4);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return ceramic_moon_vase_iso;
},
function(){
const mini_thumb_harp_iso = (() => {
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

  const b = mkIso(sz, 40, 52);

  const WOOD = hex("#c78246"), STEEL = hex("#d8e4f5"), NOTE = hex("#5ee0ff");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, pl = Math.floor(t / 7) % 5;
    // Thick isometric wooden kalimba soundbox!
    box3(b, -16, -12, 0, 16, 12, 10, WOOD, 1, (u, v) => {
      if (Math.hypot(u - 0.65, v - 0.5) < 0.22) return hex("#26130b");
      return shade(WOOD, 1.15);
    });
    // Crossbar bridge & 5 silver thumb-harp tines!
    box3(b, -12, -10, 10, -9, 10, 13, shade(STEEL, 0.8), 2);
    for (let i = 0; i < 5; i++) {
      const y = -8 + i * 4, len = 11 + (2 - Math.abs(i - 2)) * 3.2;
      box3(b, -10, y - 0.8, 12 + (i === pl ? 1.5 : 0), -10 + len, y + 0.8, 13.5 + (i === pl ? 1.5 : 0), i === pl ? NOTE : STEEL, 3);
    }
    const np = (t % 18) / 18;
    sph3(b, 4, 0, 18 + np * 14, 2.5, NOTE, 9);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return mini_thumb_harp_iso;
},
function(){
const raw_malachite_slice_iso = (() => {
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

  const GREEN = hex("#2e9954"), DARK = hex("#123d24"), LIGHT = hex("#9ef098");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48, sh = -18 + (t / 48) * 36;
    // Thick isometric oval slab of banded green malachite stone!
    cyl3(b, 0, 0, -2, 11, 21, 20, hex("#2b2e33"), 1, undefined, (u, v) => {
      if (Math.abs(u * 20 - sh) < 3) return hex("#f0fff2");
      const ring = Math.floor(Math.hypot((u - 0.2) * 14, v * 14)) % 3;
      return [DARK, GREEN, LIGHT][ring];
    });
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return raw_malachite_slice_iso;
},
function(){
const bamboo_rice_paddle_stand_iso = (() => {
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

  const BAMB = hex("#e3b963"), PORC = hex("#eef4fc");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, sw = Math.sin(t / 36 * Math.PI * 2) * 2.5;
    // Round white ceramic stand saucer!
    cyl3(b, 0, 0, -2, 4, 15, 16, PORC, 1);
    cyl3(b, 0, 0, 4, 8, 8, 9, shade(PORC, 1.05), 1);
    // Upright standing bamboo rice paddle rocking softly!
    rod3(b, 0, 0, 6, sw * 0.5, 0, 23, 3.0, BAMB, 2);
    ell3(b, sw, 0, 30, 8.0, 2.8, 10.2, shade(BAMB, 1.15), 2);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return bamboo_rice_paddle_stand_iso;
},
function(){
const ember_phoenix_spiral_iso = (() => {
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

  const EMBER = [hex("#bd2e14"), hex("#f06e1e"), hex("#ffdc4a"), hex("#fffbe0")];
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2;
    for (let s = 0; s < 2; s++) for (let k = 0; k < 34; k++) {
      const v = k / 33, a = v * Math.PI * 4.5 - ph * 2 + s * Math.PI;
      const r = (1 - v * 0.68) * 16;
      sph3(b, Math.cos(a) * r, Math.sin(a) * r, v * 36, 2.8 - v * 1.1, EMBER[Math.min(3, Math.floor(v * 3.5))], 1);
    }
    star2(b, 40, 14, 4, EMBER[2], EMBER[3]);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return ember_phoenix_spiral_iso;
},
function(){
const vintage_milk_float_iso = (() => {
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

  const WHITE = hex("#f2f6fc"), BLUE = hex("#2e75cc"), TIRE = hex("#252938"), GLASS = hex("#9ad6f5");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 24, bob = Math.sin(t / 24 * Math.PI * 4) * 1.0;
    // Flatbed truck chassis + 4 tires!
    box3(b, -18, -10, 3 + bob, 18, 10, 8 + bob, BLUE, 1);
    cyl3(b, -11, -10, 0, 4, 4.5, 4.5, TIRE, 2); cyl3(b, -11, 10, 0, 4, 4.5, 4.5, TIRE, 2);
    cyl3(b, 11, -10, 0, 4, 4.5, 4.5, TIRE, 2); cyl3(b, 11, 10, 0, 4, 4.5, 4.5, TIRE, 2);
    // Rear milk crate with little glass bottles!
    box3(b, -16, -8, 8 + bob, 1, 8, 15 + bob, shade(BLUE, 0.8), 2);
    for (const bx of [-12, -7, -2]) for (const by of [-4, 4]) cyl3(b, bx, by, 15 + bob, 21 + bob, 2.0, 1.5, WHITE, 3);
    // Vintage white rounded electric cab right!
    box3(b, 2, -9, 8 + bob, 17, 9, 25 + bob, WHITE, 3);
    box3(b, 16, -7, 15 + bob, 18, 7, 22 + bob, GLASS, 4);
    sph3(b, 18, -5, 11 + bob, 2.2, hex("#ffcf4a"), 4); sph3(b, 18, 5, 11 + bob, 2.2, hex("#ffcf4a"), 4);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return vintage_milk_float_iso;
},
function(){
const mana_flask_slot_iso = (() => {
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

  const b = mkIso(sz, 40, 52);

  const FRAME = hex("#3a3452"), MANA = hex("#2e92f0"), GLASS = hex("#c7e2f5");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2;
    // Heavy dark-stone isometric RPG 3-slot shelf tray!
    box3(b, -22, -9, 0, 22, 9, 6, FRAME, 1);
    box3(b, -22, -9, 6, 22, -6, 15, shade(FRAME, 0.85), 1);
    const xs = [-13, 0, 13];
    for (let i = 0; i < 3; i++) {
      const bob = i === 0 ? Math.sin(ph) * 2.2 : 0;
      sph3(b, xs[i], 2, 11 + bob, 5.2, i === 0 ? shade(MANA, 1.2) : MANA, 2);
      cyl3(b, xs[i], 2, 14 + bob, 19 + bob, 2.6, 2.8, GLASS, 2);
      cyl3(b, xs[i], 2, 19 + bob, 21.5 + bob, 2.8, 2.8, hex("#c28e54"), 2);
    }
    const mp = (t % 18) / 18;
    star2(b, 27, 26 - mp * 7, 3, hex("#8ce0ff"), hex("#ffffff"));
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return mana_flask_slot_iso;
},
function(){
const timber_watch_gate_iso = (() => {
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

  const WOOD = hex("#a86a38"), FLAG = hex("#db3434"), GLOW = hex("#ffe67d");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 24, sw = Math.sin(t / 24 * Math.PI * 2) * 2;
    // Two sturdy log watchtowers flanking dark gate arch!
    box3(b, -19, -8, 0, -8, 8, 30, WOOD, 1);
    box3(b, 8, -8, 0, 19, 8, 30, WOOD, 1);
    box3(b, -9, -6, 15, 9, 6, 25, shade(WOOD, 1.1), 2);
    box3(b, -4.5, 5.5, 18, 4.5, 7, 23, (t % 12 < 6) ? GLOW : hex("#ffaa2b"), 3);
    // Arch gate doors below
    box3(b, -8, -2, 0, 8, 2, 15, hex("#2b180e"), 1);
    // Tall flagpole + fluttering red pennant!
    rod3(b, 0, 0, 25, 0, 0, 42, 1.4, shade(WOOD, 0.7), 3);
    box3(b, 1, -1, 35 + sw * 0.4, 15, 1, 41 + sw * 0.4, FLAG, 3);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return timber_watch_gate_iso;
},
function(){
const amber_bead_rosary_iso = (() => {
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

  const AMBER = hex("#f59e24"), CORD = hex("#c72c2e"), HI = hex("#fff4a8");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48, gl = Math.floor(t / 4) % 12, sw = Math.sin(t / 48 * Math.PI * 2) * 2.5;
    // 12 glistening translucent honey-amber prayer beads lying in 2:1 iso circle!
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * Math.PI * 2;
      sph3(b, Math.cos(a) * 17, Math.sin(a) * 17, 5, 4.5, k === gl ? HI : AMBER, 2);
    }
    // Red silk hanging tassel draping off front corner!
    rod3(b, 17, 0, 5, 25 + sw, 4, 0, 2.4, CORD, 3);
    ell3(b, 26 + sw, 5, 0, 4.2, 3.2, 2.2, shade(CORD, 1.15), 3);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return amber_bead_rosary_iso;
}
]);
