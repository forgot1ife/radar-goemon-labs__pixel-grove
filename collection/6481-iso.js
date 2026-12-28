window.pixelBatch("6481-iso",[
function(){
const brass_glass_cutter_iso = (() => {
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

  const BRASS = hex("#e6b23e"), STEEL = hex("#c2d3e8"), GLASS = hex("#99e0ff");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, sl = Math.sin(t / 36 * Math.PI * 2) * 5;
    // Translucent glass sheet slab lying flat at 2:1 iso angle!
    box3(b, -18, -12, -3, 18, 12, 1, GLASS, 1, (u, v) => Math.abs(v - 0.5) < 0.06 ? hex("#ffffff") : shade(GLASS, 1.1));
    // Diagonal sleek brass cutter handle resting above scored line!
    rod3(b, -10 + sl, 2, 4, 14 + sl, -6, 28, 3.0, BRASS, 2);
    sph3(b, 14 + sl, -6, 28, 4.2, shade(BRASS, 1.15), 2);
    // Steel wheel tip touching glass surface!
    cyl3(b, -12 + sl, 3, 1, 5, 3.2, 3.2, STEEL, 3);
    star2(b, 28 + sl, 46, 3, hex("#d4f7ff"), hex("#ffffff"));
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return brass_glass_cutter_iso;
},
function(){
const clockwork_moth_doll_iso = (() => {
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

  const PORC = hex("#f0f5fc"), BRASS = hex("#e6b23e"), TEAL = hex("#3896a3");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 24, ph = t / 24 * Math.PI * 2;
    const bob = Math.sin(ph) * 2.5, flap = Math.sin(ph * 4) * 5;
    // Bell-shaped teal clockwork skirt body!
    cyl3(b, 0, 0, 4 + bob, 20 + bob, 11, 5.5, TEAL, 1);
    sph3(b, 0, 5, 13 + bob, 3.0, BRASS, 2);
    // Round porcelain doll head + cute teal bow!
    sph3(b, 0, 0, 27 + bob, 8.8, PORC, 3);
    sph3(b, -3, 7, 27 + bob, 1.4, TEAL, 3); sph3(b, 3, 7, 27 + bob, 1.4, TEAL, 3);
    // Flapping brass mechanical moth wings angled in 3D!
    rod3(b, -6, -2, 16 + bob, -19, -8, 22 + bob + flap, 3.8, BRASS, 4);
    rod3(b, 6, -2, 16 + bob, 19, -8, 22 + bob + flap, 3.8, BRASS, 4);
    // Turning wind-up key behind back
    rod3(b, 0, -9, 17 + bob, 0, -16, 17 + bob, 1.6, BRASS, 2);
    ring3(b, 0, -17, 17 + bob, 4.0, 1.4, shade(BRASS, 1.15), 2);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return clockwork_moth_doll_iso;
},
function(){
const woodblock_printmaker_iso = (() => {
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

  const WOOD = hex("#c78549"), BLUE = hex("#325282"), SKIN = hex("#f2ba96"), RED = hex("#d93c34");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, cv = Math.sin(t / 36 * Math.PI * 2) * 4;
    // Angled wooden printing block slab front-right!
    box3(b, -4, -12, 0, 20, 12, 7, WOOD, 1, (u, v) => Math.abs(v - 0.5) < 0.12 ? shade(WOOD, 0.55) : shade(WOOD, 1.1));
    // Craftsman kneeling back-left in indigo kimono + hachimaki!
    box3(b, -18, -8, 0, -5, 6, 18, BLUE, 2);
    sph3(b, -11, -1, 25, 7.5, SKIN, 3);
    cyl3(b, -11, -1, 28, 31, 7.8, 7.8, hex("#f7f9fc"), 3);
    cyl3(b, -11, -1, 29, 30.2, 8.0, 8.0, RED, 3);
    // Gouge tool carving block + hopping wood curl!
    rod3(b, -2 + cv, 0, 16, 9 + cv, 0, 8, 1.8, shade(WOOD, 1.3), 4);
    const cp = (t % 18) / 18;
    sph3(b, 12 + cp * 6, 2, 10 + Math.sin(cp * Math.PI) * 9, 2.0, hex("#fff5dc"), 9);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return woodblock_printmaker_iso;
},
function(){
const filter_slider_bars_iso = (() => {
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

  const CARD = hex("#eef3fa"), BAR = hex("#8c97ab"), BLUE = hex("#2e7ee0");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48, ph = t / 48 * Math.PI * 2;
    // Thick isometric white UI card panel slab!
    box3(b, -18, -16, 0, 18, 16, 6, CARD, 1);
    const ys = [-9, 0, 9];
    for (let i = 0; i < 3; i++) {
      const p = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(ph + i * 2.1));
      const kx = -12 + p * 24;
      // Track slot & active blue fill
      box3(b, -13, ys[i] - 1.6, 6, 13, ys[i] + 1.6, 7.5, BAR, 2);
      box3(b, -13, ys[i] - 1.6, 6, kx, ys[i] + 1.6, 7.8, BLUE, 2);
      // Raised glossy cylindrical blue slider knob!
      cyl3(b, kx, ys[i], 6, 12, 3.8, 3.8, shade(BLUE, 1.15), 3);
    }
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return filter_slider_bars_iso;
},
function(){
const climbing_sugar_glider_iso = (() => {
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

  const FUR = hex("#99a0b8"), CREAM = hex("#f0f4fa"), PINK = hex("#f2a4ae"), DARK = hex("#2d2a38");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2, gz = Math.sin(ph) * 4;
    // Soaring curved membrane body tilted in 3D iso glide!
    box3(b, -12, -14, 14 + gz, 12, 14, 17 + gz, [shade(FUR, 0.72), FUR, CREAM], 1);
    rod3(b, -12, 0, 15 + gz, -23, -3, 18 + gz, 3.2, FUR, 2); // fluffy tail
    sph3(b, -23, -3, 18 + gz, 3.0, DARK, 2);
    sph3(b, 12, -14, 16 + gz, 2.5, PINK, 2); sph3(b, 12, 14, 16 + gz, 2.5, PINK, 2);
    sph3(b, -12, -14, 16 + gz, 2.5, PINK, 2); sph3(b, -12, 14, 16 + gz, 2.5, PINK, 2);
    // Cute oversized round head facing front-right!
    ell3(b, 11, 0, 22 + gz, 8, 7.5, 7, FUR, 3);
    sph3(b, 17, -3, 23 + gz, 1.8, DARK, 3); sph3(b, 17, 3, 23 + gz, 1.8, DARK, 3);
    sph3(b, 9, -7, 28 + gz, 2.6, FUR, 3); sph3(b, 9, 7, 28 + gz, 2.6, FUR, 3);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return climbing_sugar_glider_iso;
},
function(){
const sesame_ball_plate_iso = (() => {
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

  const b = mkIso(sz, 40, 54);

  const PLATE = hex("#eef4fc"), GOLD = hex("#d98a2e"), SES = hex("#fff6dc");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 48;
    // Small porcelain isometric saucer dish!
    cyl3(b, 0, 0, -2, 3, 18, 22, PLATE, 1);
    cyl3(b, 0, 0, 3, 4, 16, 16, shade(PLATE, 0.85), 1);
    // 3 plump golden stacked sesame balls studded with white seeds!
    function ball(x, y, z) {
      sph3(b, x, y, z, 7.5, GOLD, 2, (nx, ny, nz, l) => {
        if ((Math.abs(Math.sin(nx * 14 + ny * 9 + nz * 11)) > 0.92)) return SES;
        return l > 0.5 ? shade(GOLD, 1.2) : l > 0.05 ? GOLD : shade(GOLD, 0.65);
      });
    }
    ball(-7, -3, 9); ball(7, -3, 9); ball(0, 6, 9); ball(0, 0, 19);
    const sp = (t / 48) % 1;
    sph3(b, -4, 0, 30 + sp * 10, 2.2, hex("#eef5fc"), 9);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return sesame_ball_plate_iso;
},
function(){
const wiggling_toes_foot_iso = (() => {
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

  const SKIN = hex("#f2be9e"), NAIL = hex("#fff0ea"), GOLD = hex("#ffd86b");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2;
    // Plump 3D isometric rounded bare foot pad!
    ell3(b, -4, 0, 5, 16, 13, 6.2, SKIN, 1);
    // 5 adorable wiggling toes rippling in sequence!
    const tys = [-10, -5, 0, 5, 10], trs = [4.4, 3.2, 2.9, 2.6, 2.2];
    for (let i = 0; i < 5; i++) {
      const w = Math.max(0, Math.sin(ph * 2 - i * 0.9)) * 4.5;
      sph3(b, 13 - i * 1.4, tys[i], 6 + w, trs[i], SKIN, 2);
      sph3(b, 14 - i * 1.4, tys[i], 8.5 + w, trs[i] * 0.45, NAIL, 2);
      if (w > 2.5) star2(b, 50 - i * 3, 28 + i * 2, 2, GOLD, hex("#ffffff"));
    }
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return wiggling_toes_foot_iso;
},
function(){
const ice_pack_wrap_band_iso = (() => {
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

  const b = mkIso(sz, 40, 50);

  const BELT = hex("#2c68b8"), PACK = hex("#78d4f5"), WHITE = hex("#ffffff");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, fy = Math.sin(t / 36 * Math.PI * 2) * 3;
    // Curved wrap belt band looping in true 3D iso!
    ring3(b, 0, 0, 12, 16, 4.8, BELT, 1);
    // Thick cool aqua gel pack seated cleanly on front strap!
    box3(b, -8, 12, 6, 8, 20, 20, PACK, 2);
    sph3(b, 0, 20.5, 13, 2.6, WHITE, 3);
    star2(b, 26, 20 + fy, 3, PACK, WHITE);
    star2(b, 56, 24 - fy, 3, WHITE, WHITE);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return ice_pack_wrap_band_iso;
},
function(){
const compact_shoe_deodorizer_iso = (() => {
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

  const SHELL = hex("#e6eef7"), AQUA = hex("#5ce0ff"), WHITE = hex("#ffffff");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, p = (t % 18) / 18;
    for (const py of [-9, 9]) {
      // Sleek white curved egg-shaped shoe sanitizer pods side by side!
      ell3(b, 0, py, 9, 13, 6.2, 6.5, SHELL, 1);
      sph3(b, 11, py, 9, 4.2, AQUA, 2);
      // Expanding cyan UV pulse ring projecting forward!
      ring3(b, 15 + p * 8, py, 9, 3 + p * 5, 1.0, p < 0.5 ? WHITE : AQUA, 9);
    }
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return compact_shoe_deodorizer_iso;
},
function(){
const wooden_ring_toss_peg_iso = (() => {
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

  const WOOD = hex("#c27e46"), RED = hex("#d93235"), BLUE = hex("#2c78cf");
  return function(frame = 0) {
    clrI(b);
    const t = frame % 36, bp = t / 36;
    const bz = bp < 0.5 ? (36 - (bp / 0.5) ** 2 * 26) : 10 + Math.sin((bp - 0.5) / 0.5 * Math.PI) * 3;
    // Wooden round cross base & turned upright center peg!
    cyl3(b, 0, 0, -2, 3, 18, 18, shade(WOOD, 0.85), 1);
    cyl3(b, 0, 0, 3, 29, 3.6, 3.6, WOOD, 2);
    sph3(b, 0, 0, 30, 4.2, shade(WOOD, 1.15), 2);
    // Tossed red ring sitting at base & flying blue ring landing on peg!
    ring3(b, 0, 0, 5.5, 11, 2.5, RED, 3);
    ring3(b, 0, 0, bz, 10.5, 2.4, BLUE, 4);
    isoOutline(b); data.set(b.c); ctx.putImageData(img, 0, 0); return canvas;
  };
})();
return wooden_ring_toss_peg_iso;
}
]);
