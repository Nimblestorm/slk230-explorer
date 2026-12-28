/* SLK Explorer: removable exterior of the R170 (pre-facelift look).
   Shapes are lofted from profile and cross-section curves. Nose and tail profiles, lamps and
   openings are read off the factory dimension drawing (about 190 px per metre, so +/-1 cm);
   grille and front intake details follow the car. A likeness, not factory surface data.
   Units metres, +x front, +y up, +z right. */
(window.SLK_MODELS = window.SLK_MODELS || []).push(function (THREE) {
  'use strict';
  var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };

  /* ---------- curves ---------- */
  // monotone-ish Catmull-Rom through [x,value] knots (x ascending)
  function curve(k) {
    return function (x) {
      var n = k.length;
      if (x <= k[0][0]) return k[0][1];
      if (x >= k[n - 1][0]) return k[n - 1][1];
      var i = 0; while (x > k[i + 1][0]) i++;
      var p1 = k[i], p2 = k[i + 1], p0 = k[i - 1] || p1, p3 = k[i + 2] || p2;
      var h = p2[0] - p1[0], t = (x - p1[0]) / h;
      var s = (p2[1] - p1[1]) / h;
      var m1 = (p2[1] - p0[1]) / ((p2[0] - p0[0]) || 1), m2 = (p3[1] - p1[1]) / ((p3[0] - p1[0]) || 1);
      if (s === 0) { m1 = m2 = 0; } else {
        m1 = Math.max(0, Math.min(3, m1 / s)) * s; m2 = Math.max(0, Math.min(3, m2 / s)) * s;
      }
      var t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * h * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * h * m2;
    };
  }
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  var XF = 2.02, XR = -2.0;
  // remember results: building the faces asks for the same x many thousands of times
  function memo(f) { var c = new Map(); return function (x) { var v = c.get(x); if (v === undefined) { v = f(x); c.set(x, v); } return v; }; }
  // plan view half width: rounded nose and tail
  var baseW = curve([[-2, 0.857], [-1.2, 0.857], [-0.6, 0.85], [0.2, 0.835], [0.8, 0.84], [1.2, 0.857], [2, 0.857]]);
  var halfW = memo(function (x) {
    var base = baseW(x);
    if (x > 1.3) return base * Math.pow(Math.max(0, 1 - Math.pow((x - 1.3) / (XF - 1.3), 2.9)), 0.29);
    if (x < -1.4) return base * Math.pow(Math.max(0, 1 - Math.pow((-1.4 - x) / (-1.4 - XR), 3.4)), 0.36);
    return base;
  });
  // centreline top (hood / deck)
  var topY = memo(curve([[-2, 0.55], [-1.97, 0.66], [-1.955, 0.78], [-1.94, 0.855], [-1.91, 0.915], [-1.87, 0.945], [-1.7, 0.975], [-1.35, 0.985], [-1.0, 0.97], [-0.5, 0.945], [0, 0.93], [0.45, 0.945], [0.69, 0.932], [0.9, 0.904], [1.1, 0.883], [1.3, 0.863], [1.5, 0.841], [1.7, 0.804], [1.84, 0.739], [1.915, 0.685], [1.95, 0.62], [1.975, 0.56], [2.0, 0.49], [2.02, 0.43]]));
  // shoulder line (where side turns into top)
  var shY = memo(curve([[-2, 0.546], [-1.97, 0.63], [-1.95, 0.76], [-1.92, 0.855], [-1.85, 0.91], [-1.5, 0.945], [-1.0, 0.952], [-0.85, 0.945], [-0.5, 0.912], [0, 0.877], [0.45, 0.885], [0.9, 0.841], [1.3, 0.787], [1.5, 0.751], [1.6, 0.724], [1.8, 0.66], [1.86, 0.64], [1.92, 0.605], [1.975, 0.53], [2.02, 0.41]]));
  var botY = memo(curve([[-2, 0.33], [-1.97, 0.30], [-1.94, 0.285], [-1.85, 0.275], [-1.72, 0.26], [-1.2, 0.22], [-0.8, 0.2], [0.8, 0.19], [1.5, 0.175], [1.85, 0.17], [1.96, 0.183], [1.995, 0.215], [2.02, 0.33]]));

  var ARCH_R = 0.368, ARCH_Y = 0.315;
  // wheel arch openings measured from the car video (egg shaped, not circles): [x, y]
  var ARCHES = [
    { c: 1.2, k: [[0.864, 0.306], [0.904, 0.451], [0.945, 0.514], [0.997, 0.567], [1.058, 0.61], [1.126, 0.641], [1.201, 0.659], [1.279, 0.661], [1.356, 0.645], [1.43, 0.611], [1.494, 0.561], [1.545, 0.496], [1.565, 0.4], [1.572, 0.3]] },
    { c: -1.2, k: [[-1.625, 0.3], [-1.613, 0.392], [-1.556, 0.504], [-1.499, 0.569], [-1.431, 0.62], [-1.356, 0.657], [-1.275, 0.676], [-1.193, 0.678], [-1.113, 0.662], [-1.039, 0.63], [-0.975, 0.582], [-0.923, 0.522], [-0.887, 0.453], [-0.867, 0.379], [-0.866, 0.3]] }
  ];
  ARCHES.forEach(function (A) {
    A.top = curve(A.k);
    var pol = A.k.map(function (q) { return [Math.atan2(q[1] - ARCH_Y, q[0] - A.c), Math.hypot(q[0] - A.c, q[1] - ARCH_Y)]; });
    pol.sort(function (a, b) { return a[0] - b[0]; });
    A.r = curve(pol);
  });
  function archR(c, a) { return ARCHES[c > 0 ? 0 : 1].r(a); } // opening radius seen from the hub, a = angle from +x
  function lowY(x) {
    var y = botY(x);
    ARCHES.forEach(function (A) { if (x > A.k[0][0] && x < A.k[A.k.length - 1][0]) y = Math.max(y, A.top(x)); });
    return Math.min(y, shY(x) - 0.01);
  }
  // side section: z at height y (y below shoulder)
  var topF = curve([[-2, 0.895], [-1.6, 0.89], [-1.2, 0.865], [-0.85, 0.852], [-0.5, 0.873], [0, 0.915], [0.42, 0.94], [0.9, 0.895], [2, 0.895]]); // the waist pinches in going back
  var lowF = curve([[0.14, 0.93], [0.24, 0.962], [0.38, 0.988], [0.55, 1.0], [0.66, 0.996]]);
  function sideZ(x, y) {
    var w = halfW(x), s = shY(x), f;
    var knee = Math.min(0.6, s - 0.08);
    if (y <= knee) f = lowF(y);
    else {
      var t = clamp((y - knee) / (s - knee), 0, 1);
      f = lowF(knee) - (lowF(knee) - topF(x)) * Math.pow(t, 2.4);
    }
    // wheel-arch flare
    var fl = 0;
    [1.2, -1.2].forEach(function (c) {
      if (Math.abs(x - c) > 0.52 || y > 0.8) return;
      var d = Math.hypot(x - c, y - ARCH_Y) - archR(c, Math.atan2(y - ARCH_Y, x - c));
      if (d > -0.01 && d < 0.09) fl = Math.max(fl, 0.008 * (1 - Math.max(0, d) / 0.09));
    });
    return w * f + fl;
  }
  var shZ = memo(function (x) { return sideZ(x, shY(x)); });
  // hood / front wing shut line, half width, measured from the car video
  var seamHalf = curve([[0.45, 0.732], [0.8, 0.735], [1.0, 0.732], [1.2, 0.728], [1.4, 0.719], [1.5, 0.712], [1.6, 0.701], [1.65, 0.69], [1.672, 0.632], [1.72, 0.572], [1.765, 0.516], [1.82, 0.475], [1.893, 0.444], [2.02, 0.42]]);
  var ribZ = curve([[0.87, 0.27], [0.95, 0.25], [1.1, 0.23], [1.25, 0.22], [1.45, 0.24], [1.6, 0.25], [1.68, 0.28]]);
  // hood power bulges
  function bulge(x, z) {
    if (x < 0.75 || x > 1.7) return 0;
    var e = Math.pow(Math.sin(Math.PI * clamp((x - 0.75) / 0.95, 0, 1)), 0.45);
    var d = (Math.abs(z) - ribZ(x)) / 0.06;
    return 0.011 * e * Math.exp(-d * d);
  }
  // top surface height at z
  function topAt(x, z) {
    var zs = shZ(x), v = zs > 0 ? clamp(1 - Math.abs(z) / zs, 0, 1) : 1;
    var g = Math.pow(Math.sin(v * Math.PI / 2), 0.85);
    var y = shY(x) + (topY(x) - shY(x)) * g;
    var w = clamp((x - 0.45) / 0.2, 0, 1) * clamp((1.85 - x) / 0.2, 0, 1);
    if (w > 0) { // measured section: hood out to the seam, then the wing rolls gently down
      var H = Math.min(seamHalf(x), zs - 0.012), a = Math.abs(z), ys = Math.min(shY(x) + 0.02, topY(x));
      var m = a <= H ? ys + (topY(x) - ys) * (1 - Math.pow(a / H, 2.6)) : ys - 0.02 * Math.pow(clamp((a - H) / Math.max(0.005, zs - H), 0, 1), 2);
      y += (m - y) * w;
    }
    return y + bulge(x, z);
  }

  /* ---------- mesh helpers ---------- */
  function mat(color, rough, metal, extra) {
    var o = { color: color, roughness: rough, metalness: metal, side: THREE.DoubleSide };
    for (var k in extra) o[k] = extra[k];
    return new THREE.MeshStandardMaterial(o);
  }
  // one set of materials per part (never shared between parts)
  function kit() {
    var c = {};
    function get(n, f) { return c[n] || (c[n] = f()); }
    return {
      paint: function () { return get('p', function () { return mat(0xcc0c18, 0.3, 0.12); }); },
      roof: function () { return get('rf', function () { return mat(0x07080a, 0.12, 0.45); }); },
      wheel: function () { return get('wh', function () { return mat(0x17181b, 0.34, 0.45); }); },
      wing: function () { return get('wg', function () { return mat(0x5d5f62, 0.32, 0.8); }); }, // gunmetal blade, not black
      tailBand: function () { return get('tsm', function () { return mat(0x52101a, 0.2, 0.25); }); }, // tail lamp bands: smoked red, not black
      slat: function () { return get('sl', function () { return mat(0x2b0a0e, 0.25, 0.2); }); }, // smoked lamp bands and lamp edges
      valance: function () { return get('vl', function () { return mat(0x47494c, 0.75, 0.05); }); },
      housing: function () { return get('hs', function () { return mat(0x14161a, 0.35, 0.3); }); },
      cover: function () { return get('cv', function () { return mat(0xbfc8d0, 0.05, 0.2, { transparent: true, opacity: 0.13, depthWrite: false }); }); },
      frit: function () { return get('fr', function () { return mat(0x06080a, 0.08, 0.35); }); },
      pad: function () { return get('pd', function () { return mat(0x1b1c1e, 0.82, 0.05); }); },
      reflector: function () { return get('rf', function () { return mat(0x9a9fa3, 0.2, 0.85); }); },
      bowl: function () { return get('bw', function () { return mat(0x383d44, 0.25, 0.55); }); },
      trim: function () { return get('t', function () { return mat(0x25272a, 0.7, 0.1); }); },
      black: function () { return get('k', function () { return mat(0x0b0c0d, 0.55, 0.1); }); },
      chrome: function () { return get('c', function () { return mat(0xe4e7ea, 0.2, 0.75); }); },
      glass: function () { return get('g', function () { return mat(0x7fa4b4, 0.08, 0.2, { transparent: true, opacity: 0.32, depthWrite: false }); }); },
      lens: function () { return get('l', function () { return mat(0xdfe8ee, 0.1, 0.35, { transparent: true, opacity: 0.35, depthWrite: false }); }); },
      red: function () { return get('r', function () { return mat(0xa80f12, 0.18, 0.2); }); },
      amber: function () { return get('a', function () { return mat(0xd8780f, 0.25, 0.2); }); },
      smoke: function () { return get('s', function () { return mat(0xb59a9d, 0.2, 0.3); }); },
      white: function () { return get('w', function () { return mat(0xd9dde0, 0.3, 0.2); }); },
      rubber: function () { return get('u', function () { return mat(0x141414, 0.92, 0); }); }
    };
  }
  function mesh(g, m) { return new THREE.Mesh(g, m); }
  // grid surface from f(u,v) -> Vector3
  function surf(f, nu, nv, m) {
    var p = [], idx = [], i, j;
    for (i = 0; i <= nu; i++) for (j = 0; j <= nv; j++) { var q = f(i / nu, j / nv); p.push(q.x, q.y, q.z); }
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) {
      var a = i * (nv + 1) + j, b = a + nv + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(idx); g.computeVertexNormals();
    var nn = g.attributes.normal; // keep centreline normals from tipping sideways (seamless nose and tail)
    for (i = 0; i < nn.count; i++) if (Math.abs(p[i * 3 + 2]) < 1e-4) {
      var nx = nn.getX(i), ny = nn.getY(i), l = Math.hypot(nx, ny) || 1;
      nn.setXYZ(i, nx / l, ny / l, 0);
    }
    return mesh(g, m);
  }
  // non-uniform sampling that packs points at the ends (nose, tail)
  function ease(t) { return 0.5 - 0.5 * Math.cos(Math.PI * t); }
  // side patch between x0(y)..x1(y) and y0(x)..y1(x) on side sign s
  function sidePatch(s, x0, x1, y0, y1, m, off, nu, nv) {
    return surf(function (u, v) {
      // solve for y then x (edges may depend on each other)
      var x = 0, y = 0.55, k, a, b, lo, hi;
      for (k = 0; k < 6; k++) {
        a = x0(y); b = x1(y);
        var w = u; // pack samples into the rounded nose and tail
        if (a <= -1.999) w = Math.pow(u, 2.2); else if (b >= XF - 0.001) w = 1 - Math.pow(1 - u, 2.2);
        x = a + (b - a) * w;
        lo = y0(x); hi = Math.max(lo, y1(x)); y = lo + (hi - lo) * v;
      }
      // at the nose an edge can rise above the shoulder: follow the top surface instead of leaving a fin
      var z = null;
      if (x > 1.7 && y > shY(x) + 1e-4) {
        x = Math.min(x, faceX(1, 0, y));
        if (y > shY(x) + 1e-4) {
          var za = 0, zb = shZ(x), i;
          for (i = 0; i < 16; i++) { var zm = (za + zb) / 2; if (topAt(x, zm) > y) za = zm; else zb = zm; }
          z = za;
        }
      }
      if (z === null) z = sideZ(x, y);
      // no offset at the tips, so the two sides stay joined
      return V(x, y, s * (z + (off || 0) * Math.min(1, halfW(x) / 0.4)));
    }, nu || 60, nv || 22, m);
  }
  // top patch between x0(z)..x1(z), z0(x)..z1(x)
  function topPatch(x0, x1, z0, z1, m, nu, nv, off) {
    return surf(function (u, v) {
      var x = 0, z = 0, k, a, b;
      for (k = 0; k < 6; k++) {
        a = x0(z); b = x1(z); x = a + (b - a) * u;
        z = z0(x) + (z1(x) - z0(x)) * v;
      }
      return V(x, topAt(x, z) + (off || 0), z);
    }, nu || 60, nv || 30, m);
  }
  function C(v) { return function () { return v; }; }

  // Project from the front (dir=1) or rear (dir=-1) onto the body.
  function inside(x, y, z) {
    if (x < XR || x > XF) return false; // past the tips halfW is 0, which still let z = 0 through and made a centre nick
    if (y < botY(x) - 0.002 || y > topAt(x, z) + 0.0005) return false;
    return Math.abs(z) <= (y <= shY(x) ? sideZ(x, y) : shZ(x));
  }
  function faceX(dir, z, y) {
    var x = dir > 0 ? XF + 0.006 : -2.006, step = -dir * 0.012, i;
    for (i = 0; i < 90 && !inside(x, y, z); i++) x += step;
    var out = x - step;
    for (i = 0; i < 12; i++) { var mid = (x + out) / 2; if (inside(mid, y, z)) x = mid; else out = mid; }
    return x;
  }
  // patch laid on the front/rear face; outline given as bottom(z) and top(z) over z range
  function facePatch(dir, za, zb, yb, yt, m, off, nu, nv) {
    return surf(function (u, v) {
      var z = za + (zb - za) * u, y = yb(z) + (yt(z) - yb(z)) * v;
      return V(faceX(dir, z, y) + dir * off, y + off * 0.4, z);
    }, nu || 30, nv || 12, m);
  }
  // rounded outline helper: superellipse in (z,y) with shear
  function blob(dir, cz, cy, hz, hy, tilt, n, m, off, bend) {
    return surf(function (u, v) {
      var a = v * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      var ex = Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * u;
      var ey = Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * u;
      var z = cz + ex * hz, y = cy + ey * hy + ex * (tilt || 0);
      return V(faceX(dir, z, y) + dir * (off + (bend || 0) * (1 - u * u)), y + off * 0.5, z);
    }, 8, 40, m);
  }
  // point on the front (dir=1) or rear (dir=-1) face, lifted along the surface normal
  function onFace(dir, z, y, off) {
    var h = 0.008, x = faceX(dir, z, y);
    var dy = clamp((faceX(dir, z, y + h) - faceX(dir, z, y - h)) / (2 * h), -4, 4);
    var dz = clamp((faceX(dir, z + h, y) - faceX(dir, z - h, y)) / (2 * h), -4, 4);
    var n = V(dir, -dir * dy, -dir * dz).normalize();
    return V(x, y, z).addScaledVector(n, off);
  }
  function loop(pts, n) { // smooth closed outline in (z,y)
    var c = new THREE.CatmullRomCurve3(pts.map(function (q) { return V(q[0], q[1], 0); }), true, 'centripetal'), o = [], i;
    for (i = 0; i < n; i++) { var q = c.getPoint(i / n); o.push([q.x, q.y]); }
    return o;
  }
  function circle(z, y, r) { var o = [], i; for (i = 0; i < 48; i++) o.push([z + Math.cos(i / 48 * Math.PI * 2) * r, y + Math.sin(i / 48 * Math.PI * 2) * r]); return o; }
  // fill an outline, flush with the bodywork
  function inlay(dir, b, m, off, dome) {
    var cz = 0, cy = 0, n = b.length;
    b.forEach(function (q) { cz += q[0] / n; cy += q[1] / n; });
    return surf(function (u, v) {
      var q = b[Math.round(v * n) % n];
      return onFace(dir, cz + (q[0] - cz) * u, cy + (q[1] - cy) * u, off + (dome || 0) * (1 - u * u));
    }, 20, n, m);
  }
  function seam(dir, b, r, m, off) { return tube(b.map(function (q) { return onFace(dir, q[0], q[1], off); }), r, m, true, b.length * 2); }
  function line(dir, pts, r, m, off) { // polyline in (z,y), subdivided so it follows the surface
    var o = [], i, t;
    for (i = 0; i < pts.length - 1; i++) for (t = 0; t < 8; t++) o.push(onFace(dir, pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t / 8, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t / 8, off));
    var e = pts[pts.length - 1]; o.push(onFace(dir, e[0], e[1], off));
    return tube(o, r, m, false, o.length * 2);
  }
  function mirrorZ(b, s) { return b.map(function (q) { return [q[0] * s, q[1]]; }); }
  function tube(pts, r, m, closed, seg) {
    var cv = new THREE.CatmullRomCurve3(pts, !!closed, 'centripetal');
    return mesh(new THREE.TubeGeometry(cv, seg || Math.max(16, pts.length * 8), r, 8, !!closed), m);
  }
  function box(w, h, d, m, x, y, z) { var b = mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; }

  /* ---------- part registry ---------- */
  var parts = {};
  function part(id, explode, pivot, build) {
    var o = new THREE.Group(); o.name = id;
    build(o, kit());
    if (pivot) {
      o.children.forEach(function (ch) { ch.position.sub(pivot); });
      o.position.copy(pivot);
    }
    parts[id] = { object: o, explode: explode };
  }
  var both = [1, -1];
  // dark inner wheel-arch liner
  function liner(cx, s, m) {
    var g = new THREE.Group();
    var R0 = function (a) { return archR(cx, a) + 0.004; }, Rin = function (a) { return cx < 0 ? 0.323 : R0(a); }; // the rear tub sits close round the tyre, with the trunk side behind it
    g.add(surf(function (u, v) { // back wall
      var a = Math.PI * (1.04 - 1.08 * u), r = Rin(a) * v;
      return V(cx + Math.cos(a) * r, ARCH_Y + Math.sin(a) * r, s * 0.55);
    }, 36, 3, m));
    g.add(surf(function (u, v) { // tub, then the step out to the painted arch lip
      var a = Math.PI * (1.04 - 1.08 * u), x = cx + Math.cos(a) * R0(a), y = ARCH_Y + Math.sin(a) * R0(a);
      var zo = sideZ(x, y) - 0.002, t = v * 5;
      var r = t <= 4 ? Rin(a) : Rin(a) + (R0(a) - Rin(a)) * (t - 4);
      var z = t <= 4 ? 0.55 + (zo - 0.012 - 0.55) * t / 4 : zo - 0.012 + 0.012 * (t - 4);
      return V(cx + Math.cos(a) * r, ARCH_Y + Math.sin(a) * r, s * z);
    }, 36, 5, m));
    return g;
  }

  /* ---------- hood ---------- */
  var cowl = function (z) { return 0.688 - 0.214 * Math.pow(Math.abs(z) / 0.732, 2.25); };
  var hoodHalf = function (x) { return Math.min(seamHalf(x), shZ(x) - 0.012); };
  var hoodFront = function (z) { return 1.915 - 0.125 * z * z; };
  part('ext_hood', V(0.35, 0.75, 0), V(0.52, 0.915, 0), function (o, k) {
    o.add(topPatch(cowl, hoodFront,
      function (x) { return -hoodHalf(x) + 0.002; }, function (x) { return hoodHalf(x) - 0.002; }, k.paint(), 80, 72));
    // small star badge on the nose
    var st = mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.008, 24), k.chrome());
    st.position.set(1.832, topAt(1.833, 0) + 0.004, 0); st.rotation.z = -0.6; o.add(st);
  });

  /* ---------- front wings ---------- */
  var doorF = curve([[0.2, 0.381], [0.25, 0.381], [0.33, 0.42], [0.42, 0.454], [0.5, 0.478], [0.6, 0.491], [0.72, 0.476], [0.78, 0.451], [0.84, 0.412], [0.9, 0.352], [0.93, 0.33]]);
  var doorR = curve([[0.2, -0.56], [0.275, -0.603], [0.35, -0.647], [0.42, -0.69], [0.5, -0.736], [0.6, -0.79], [0.72, -0.842], [0.81, -0.862], [0.88, -0.855], [0.93, -0.814]]);
  var BF = 1.51, BUMP_TOP = 0.548;
  part('ext_front_wings', V(0.25, 0.15, 0.7), null, function (o, k) {
    var grp = [new THREE.Group(), new THREE.Group()];
    both.forEach(function (s, i) {
      // rear of the arch to the door, then over the arch
      o.add(sidePatch(s, function (y) { return doorF(y) + 0.004; }, C(0.838), function (x) { return Math.max(lowY(x), 0.318); }, shY, k.paint()));
      o.add(sidePatch(s, C(0.838), C(BF), lowY, shY, k.paint(), 0, 90, 22));
      o.add(sidePatch(s, C(BF), C(XF), function () { return BUMP_TOP + 0.003; }, shY, k.paint(), 0, 60, 14));
      // top shoulder strip beside the hood
      o.add(topPatch(C(0.35), C(1.99), function (x) { return s * (Math.min(hoodHalf(x), x < 0.47 ? 0.712 : 1) + 0.002); }, function (x) { return s * shZ(x); }, k.paint(), 80, 8));
      o.add(topPatch(C(0.43), C(1.65), function (x) { return s * (hoodHalf(x) - 0.012); }, function (x) { return s * (hoodHalf(x) + 0.012); }, k.black(), 80, 3, -0.005));
      // wheel-arch lip
      var lip = [], t;
      for (t = 0.04; t <= 0.961; t += 0.04) {
        var a = Math.PI * (1 - t), rr = archR(1.2, a), x = 1.2 + Math.cos(a) * rr, y = ARCH_Y + Math.sin(a) * rr;
        lip.push(V(x, y, s * sideZ(x, y)));
      }
      o.add(tube(lip, 0.006, k.paint(), false, 70));
      o.add(liner(1.2, s, k.black()));
      // lettering reads front-to-back on the left, back-to-front in x on the right
      'KOMPRESSOR'.split('').forEach(function (c, n) {
        var G = { K: [[0, 1], [0, 0], [0, 0.45], [1, 1], [0.3, 0.6], [1, 0]], O: [[0, 0], [0, 1], [1, 1], [1, 0], [0, 0]], M: [[0, 0], [0, 1], [0.5, 0.45], [1, 1], [1, 0]], P: [[0, 0], [0, 1], [1, 1], [1, 0.5], [0, 0.5]], R: [[0, 0], [0, 1], [1, 1], [1, 0.5], [0, 0.5], [1, 0]], E: [[1, 1], [0, 1], [0, 0.5], [0.8, 0.5], [0, 0.5], [0, 0], [1, 0]], S: [[1, 1], [0, 1], [0, 0.5], [1, 0.5], [1, 0], [0, 0]] };
        var pts = [], i, t, g = G[c];
        var at = function (q) { var u = n * 0.028 + q[0] * 0.019 + q[1] * 0.006, x = s < 0 ? 0.815 - u : 0.54 + u, y = 0.526 + q[1] * 0.018; return V(x, y, s * (sideZ(x, y) + 0.004)); };
        for (i = 0; i < g.length - 1; i++) for (t = 0; t < 4; t++) pts.push(at([g[i][0] + (g[i + 1][0] - g[i][0]) * t / 4, g[i][1] + (g[i + 1][1] - g[i][1]) * t / 4]));
        pts.push(at(g[g.length - 1]));
        var path = new THREE.CurvePath();
        for (i = 0; i < pts.length - 1; i++) if (pts[i].distanceTo(pts[i + 1]) > 1e-5) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
        o.add(mesh(new THREE.TubeGeometry(path, path.curves.length * 2, 0.0027, 6, false), k.chrome()));
      });
    });
    return grp;
  });

  /* ---------- doors ---------- */
  var DOOR_Y = 0.325;
  both.forEach(function (s) {
    var id = s > 0 ? 'ext_door_right' : 'ext_door_left';
    part(id, V(0, 0, s * 0.85), V(0.43, 0.6, s * 0.8), function (o, k) {
      o.add(sidePatch(s, function (y) { return doorR(y) + 0.003; }, function (y) { return doorF(y) - 0.003; }, C(DOOR_Y), shY, k.paint(), 0.001, 60, 34));
      // waist seal: it stops at the rear of the mirror mount
      var p = [], i, x;
      for (i = 0; i <= 20; i++) { x = -0.82 + 1.022 * i / 20; p.push(V(x, shY(x), s * shZ(x))); }
      o.add(tube(p, 0.009, k.black()));
      // handle and recess
      var hx = -0.687, hy = 0.81;
      var rec = mesh(new THREE.SphereGeometry(1, 20, 12), k.paint()); rec.scale.set(0.058, 0.053, 0.005); rec.position.set(hx + 0.012, hy, s * (sideZ(hx + 0.012, hy) - 0.001)); o.add(rec);
      var h = mesh(new THREE.CapsuleGeometry(0.016, 0.22, 4, 10), k.black()); h.rotation.z = Math.PI / 2; h.position.set(hx, hy, s * (sideZ(hx, hy) - 0.004)); o.add(h);
      // inner door skin, so an open door has some depth
      o.add(sidePatch(s, function (y) { return doorR(y) - 0.012; }, function (y) { return doorF(y) + 0.012; }, C(DOOR_Y - 0.012), function (x) { return shY(x) - 0.03; }, k.trim(), -0.05, 20, 10));
    });
  });

  /* ---------- sills ---------- */
  part('ext_sills', V(0, -0.1, 0.55), null, function (o, k) {
    both.forEach(function (s) {
      var a = curve([[0.2, -0.866], [0.3, -0.866], [0.38, -0.867], [0.45, -0.887]]), b = curve([[0.2, 0.864], [0.306, 0.864], [0.451, 0.904]]);
      o.add(sidePatch(s, a, b, botY, C(DOOR_Y - 0.006), k.trim(), 0.006, 70, 8));
      var p = [], i, x;
      for (i = 0; i <= 16; i++) { x = -0.83 + 1.66 * i / 16; p.push(V(x, botY(x), s * (sideZ(x, botY(x)) - 0.02))); }
      o.add(tube(p, 0.024, k.trim()));
    });
  });

  /* ---------- rear quarters ---------- */
  var TAIL_SPLIT = -1.9, BR = -1.56, RB_TOP = 0.625, TAIL_END = -1.975; // the bumper steps out behind the lid's face
  // filler opening: a wide rounded rectangle high on the right quarter, just ahead of the rear axle
  var FUEL = { x0: -1.168, x1: -0.963, y0: 0.787, y1: 0.911, r: 0.036, deep: 0.085 };
  var fuelCorner = function (x) {
    var d = Math.max(0, FUEL.r - Math.min(x - FUEL.x0, FUEL.x1 - x));
    return FUEL.r - Math.sqrt(Math.max(0, FUEL.r * FUEL.r - d * d));
  };
  var fuelLow = function (x) { return FUEL.y0 + fuelCorner(x); };
  var fuelHigh = function (x) { return FUEL.y1 - fuelCorner(x); };
  // lid outline measured from the car video: it reaches almost to the fender edge, and its front runs under the rear window
  var lidSide = curve([[-1.9, 0.655], [-1.86, 0.668], [-1.81, 0.678], [-1.74, 0.692], [-1.6, 0.715], [-1.5, 0.725], [-1.36, 0.74], [-1.2, 0.742], [-1.115, 0.737]]);
  var lidHalf = function (x) { return Math.min(shZ(x) - 0.006, lidSide(x)); };
  var lidFrontX = curve([[0, -1.352], [0.15, -1.349], [0.3, -1.336], [0.45, -1.308], [0.59, -1.261], [0.614, -1.234], [0.65, -1.195], [0.69, -1.14], [0.737, -1.09]]);
  var LID_CORNER = 0.737;
  function smooth01(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
  function crown(x, z) { // lid centre stands a little above its edges
    return 0.003 + 0.011 * smooth01((lidHalf(x) - Math.abs(z)) / 0.11) * smooth01((x - TAIL_SPLIT) / 0.12);
  }
  // point of the lid: u 0 tail .. 1 front edge, v -1 left .. 1 right
  function lidPt(u, v) {
    var fz = v * LID_CORNER, fx = lidFrontX(Math.abs(fz)), x = TAIL_SPLIT + (fx - TAIL_SPLIT) * u;
    var z = v * lidHalf(x) + (fz - v * lidHalf(fx)) * smooth01((u - 0.55) / 0.45);
    return V(x, topAt(x, z) + crown(x, z), z);
  }

  /* ---------- the rounded tail corner ---------- */
  // where a level ray from inside the tail leaves the bodywork: th 0 straight back, growing towards side s
  var TCX = -1.6;
  function tailPt(th, y, s) {
    var c = Math.cos(th), n = Math.sin(th), lo = 0, hi = 1.3, i, m;
    for (i = 0; i < 18; i++) { m = (lo + hi) / 2; if (inside(TCX - m * c, y, s * m * n)) lo = m; else hi = m; }
    return V(TCX - lo * c, y, s * lo * n);
  }
  function tailOff(th, y, s, off) { // lifted along the surface normal
    var a = tailPt(th + 0.012, y, s).sub(tailPt(th - 0.012, y, s)), b = tailPt(th, y + 0.005, s).sub(tailPt(th, y - 0.005, s));
    var p = tailPt(th, y, s), nr = a.cross(b).normalize();
    if (nr.dot(V(p.x - TCX, 0.25, p.z)) < 0) nr.negate();
    return p.addScaledVector(nr, off);
  }
  function thFor(y, key, val) { // the ray angle that reaches |z| = val or x = val
    var lo = 0, hi = 1.56, i, m, p;
    for (i = 0; i < 16; i++) { m = (lo + hi) / 2; p = tailPt(m, y, 1); if ((key === 'z' ? p.z : p.x) < val) lo = m; else hi = m; }
    return lo;
  }
  var lampIn = curve([[0.667, 0.417], [0.69, 0.441], [0.737, 0.485], [0.785, 0.529], [0.833, 0.572], [0.878, 0.615], [0.9, 0.637], [0.918, 0.659], [0.93, 0.672]]);
  var lampOut = curve([[0.644, -1.658], [0.684, -1.692], [0.719, -1.719], [0.75, -1.738], [0.78, -1.753], [0.833, -1.777], [0.885, -1.806], [0.912, -1.828], [0.93, -1.846]]);
  var thIn = memo(function (y) { return thFor(y, 'z', lampIn(y)); });
  var thOut = memo(function (y) { return Math.max(thIn(y) + 0.02, thFor(y, 'x', lampOut(y))); });

  // the shoulder beside the lid: a rounded hump from the roof pillar back to the lamps
  function shoulder(s, x0, x1, inner, m) {
    return surf(function (u, v) {
      var x = x0 + (x1 - x0) * u, b = shZ(x), a = Math.min(inner(x), b), z = a + (b - a) * v;
      return V(x, topAt(x, z), s * z);
    }, 40, 12, m);
  }
  var quarterFront = memo(function (y) { // x of the arch's front edge at height y, no further back than -0.9
    var lo = -0.9, hi = -0.866, i, m;
    if (y >= lowY(lo)) return lo;
    for (i = 0; i < 20; i++) { m = (lo + hi) / 2; if (lowY(m) > y) lo = m; else hi = m; }
    return hi;
  });
  part('ext_rear_quarters', V(-0.2, 0.2, 0.75), null, function (o, k) {
    both.forEach(function (s) {
      // ahead of -0.9 the left edge runs down the front of the wheel arch (following lowY there folded the panel into stripes)
      o.add(sidePatch(s, quarterFront, function (y) { return doorR(y) - 0.004; }, C(0.318), shY, k.paint()));
      // black jamb behind the door's rear shut line, so the gap does not look into the body
      o.add(sidePatch(s, function (y) { return doorR(y) - 0.02; }, function (y) { return doorR(y) + 0.014; }, C(0.33), function (x) { return shY(x) - 0.004; }, k.black(), -0.007, 4, 34));
      if (s < 0) o.add(sidePatch(s, C(BR), C(-0.9), lowY, shY, k.paint(), 0, 80, 22));
      else { // the same panel, leaving the filler opening
        o.add(sidePatch(s, C(BR), C(FUEL.x0), lowY, shY, k.paint(), 0, 64, 22));
        o.add(sidePatch(s, C(FUEL.x1), C(-0.9), lowY, shY, k.paint(), 0, 20, 22));
        o.add(sidePatch(s, C(FUEL.x0), C(FUEL.x1), lowY, fuelLow, k.paint(), 0, 48, 14));
        o.add(sidePatch(s, C(FUEL.x0), C(FUEL.x1), fuelHigh, shY, k.paint(), 0, 48, 6));
      }
      o.add(sidePatch(s, C(TAIL_SPLIT), C(BR), function () { return RB_TOP + 0.003; }, shY, k.paint(), 0, 36, 14));
      // tail corner outboard of the lid: the lamps sit on this
      o.add(surf(function (u, v) {
        var y = RB_TOP + (0.93 - RB_TOP) * v, a = thIn(y), b = Math.max(a, thFor(y, 'x', TAIL_SPLIT + 0.006));
        return tailPt(a + (b - a) * u, y, s);
      }, 14, 30, k.paint()));
      // fender top: ahead of the lid, then the narrow margin beside it
      o.add(shoulder(s, -1.125, -0.87, function () { return 0.735; }, k.paint()));
      o.add(shoulder(s, TAIL_SPLIT, -1.125, function (x) { return lidHalf(x) + 0.004; }, k.paint()));
      // the channel under the shut gap
      o.add(surf(function (u, v) {
        var x = TAIL_SPLIT + (-1.14 - TAIL_SPLIT) * u, z = lidHalf(x) - 0.022 + 0.03 * v;
        return V(x, topAt(x, z) - 0.02, s * z);
      }, 40, 3, k.black()));
      var lip = [], t;
      for (t = 0.04; t <= 0.961; t += 0.04) {
        var a = Math.PI * (1 - t), rr = archR(-1.2, a), x = -1.2 + Math.cos(a) * rr, y = ARCH_Y + Math.sin(a) * rr;
        lip.push(V(x, y, s * sideZ(x, y)));
      }
      o.add(tube(lip, 0.006, k.paint(), false, 70));
      o.add(liner(-1.2, s, k.black()));
    });
    // trim strips either side of the folding cover
    both.forEach(function (s) { o.add(topPatch(C(-1.17), C(-1.07), C(s * 0.485), C(s * 0.69), k.trim(), 4, 6, -0.012)); });
    // fuel filler, right side: a recess in the quarter with the flap over it, hinged at its front edge
    var around = function (u) { // the outline of the opening, anticlockwise from the front lower corner
      var cx = (FUEL.x0 + FUEL.x1) / 2, cy = (FUEL.y0 + FUEL.y1) / 2;
      var hw = (FUEL.x1 - FUEL.x0) / 2 - FUEL.r, hh = (FUEL.y1 - FUEL.y0) / 2 - FUEL.r;
      var q = Math.floor(u * 4) % 4, t = u * 4 - Math.floor(u * 4), a;
      var sx = [1, -1, -1, 1][q], sy = [1, 1, -1, -1][q];
      if (t < 0.5) a = (q + t * 2) * Math.PI / 2; // corner arc
      else {
        var f = (t - 0.5) * 2, nq = (q + 1) % 4, e = (q + 1) * Math.PI / 2;
        var from = [cx + sx * hw + Math.cos(e) * FUEL.r, cy + sy * hh + Math.sin(e) * FUEL.r];
        var to = [cx + [1, -1, -1, 1][nq] * hw + Math.cos(e) * FUEL.r, cy + [1, 1, -1, -1][nq] * hh + Math.sin(e) * FUEL.r];
        return [from[0] + (to[0] - from[0]) * f, from[1] + (to[1] - from[1]) * f];
      }
      return [cx + sx * hw + Math.cos(a) * FUEL.r, cy + sy * hh + Math.sin(a) * FUEL.r];
    };
    var at = function (x, y, depth) { return V(x, y, sideZ(x, y) - depth); };
    o.add(surf(function (u, v) { var p = around(u % 1); return at(p[0], p[1], v * FUEL.deep); }, 64, 4, k.paint()));
    o.add(surf(function (u, v) {
      var p = around(u % 1), cx = (FUEL.x0 + FUEL.x1) / 2, cy = (FUEL.y0 + FUEL.y1) / 2;
      return at(p[0] + (cx - p[0]) * v, p[1] + (cy - p[1]) * v, FUEL.deep);
    }, 64, 6, k.paint()));
    var gap = [], n; // the shut line around the flap
    for (n = 0; n < 48; n++){ var g = around(n / 48); gap.push(at(g[0], g[1], -0.001)); }
    o.add(tube(gap, 0.0022, k.black(), true, 96));
    // rubber boot around the filler neck, in the rear half, and the drain hole below it
    var boot = mesh(new THREE.RingGeometry(0.031, 0.057, 32), k.black()); boot.position.set(-1.11, 0.848, 0.749); o.add(boot);
    var drain = mesh(new THREE.CircleGeometry(0.008, 16), k.black()); drain.position.copy(at(-1.145, 0.802, FUEL.deep - 0.003)); o.add(drain);
    // the flap and everything on its inner side
    var flap = function (m) { m.userData.fuelFlap = true; o.add(m); return m; };
    var plate = function (x0, x1, y0, y1, m, off, nu, nv) { return flap(sidePatch(1, C(x0), C(x1), C(y0), C(y1), m, off, nu || 6, nv || 4)); };
    var face = function (off) { return flap(sidePatch(1, C(FUEL.x0), C(FUEL.x1), fuelLow, fuelHigh, k.paint(), off, 48, 12)); };
    face(0.001); face(-0.007);
    plate(-1.07, -0.992, 0.848, 0.89, k.black(), -0.009); // tyre pressure label
    plate(-1.065, -0.997, 0.868, 0.87, k.white(), -0.01);
    plate(-1.08, -0.99, 0.806, 0.824, k.black(), -0.009); // fuel grade label
    plate(-1.07, -1.0, 0.813, 0.817, k.white(), -0.01);
    var holder = flap(mesh(new THREE.TorusGeometry(0.03, 0.006, 8, 24, Math.PI * 1.5), k.black())); // where the cap clips while filling
    holder.position.copy(at(-0.999, 0.838, 0.03)); holder.rotation.z = -Math.PI / 4;
    [0.83, 0.868].forEach(function (y) { // hinge arms
      var arm = flap(box(0.016, 0.01, 0.045, k.chrome(), 0, 0, 0)); arm.position.copy(at(-0.974, y, 0.03));
    });
  });

  /* ---------- trunk lid ---------- */
  part('ext_trunk_lid', V(-0.55, 0.55, 0), V(-1.9, 0.86, 0), function (o, k) {
    o.add(surf(function (u, v) { return lidPt(u, v * 2 - 1); }, 70, 56, k.paint()));
    // turned-down edge of the lid: sides and front
    var edge = [], i, n = 40;
    for (i = 0; i <= n; i++) edge.push(lidPt(i / n, -1));
    for (i = 1; i < 2 * n; i++) edge.push(lidPt(1, i / n - 1));
    for (i = n; i >= 0; i--) edge.push(lidPt(i / n, 1));
    o.add(surf(function (u, v) { var e = edge[Math.round(u * (edge.length - 1))]; return V(e.x, e.y - 0.02 * v, e.z); }, edge.length - 1, 2, k.paint()));
    // the single shut line: round the lid and down the inner edge of each lamp
    var shut = [];
    for (i = 0; i <= 12; i++) { var ya = 0.677 + 0.25 * i / 12; shut.push(tailOff(thIn(ya), ya, -1, 0.003)); }
    edge.forEach(function (p) { if (p.x > -1.822) shut.push(V(p.x, p.y + 0.0015, p.z)); });
    for (i = 12; i >= 0; i--) { var yb = 0.677 + 0.25 * i / 12; shut.push(tailOff(thIn(yb), yb, 1, 0.003)); }
    o.add(tube(shut, 0.0024, k.black(), false, 260));
    // underside of the lid: black trim panel, pressed ribs and the catch plate
    var under = function (x0, x1, half, drop, m, nu, nv) {
      o.add(surf(function (u, v) { var x = x0 + (x1 - x0) * u, z = (v * 2 - 1) * half(x); return V(x, topAt(x, z) - drop, z); }, nu, nv, m));
    };
    under(-1.86, -1.3, function (x) { return lidHalf(x) - 0.07; }, 0.03, k.trim(), 24, 24);
    [-1.80, -1.55, -1.34].forEach(function (x) { under(x - 0.015, x + 0.015, function () { return 0.50; }, 0.04, k.black(), 2, 20); });
    [-0.36, 0.36].forEach(function (z) { o.add(tube([V(-1.84, topAt(-1.84, z) - 0.04, z), V(-1.55, topAt(-1.55, z) - 0.042, z), V(-1.3, topAt(-1.3, z) - 0.04, z)], 0.012, k.black())); });
    o.add(box(0.06, 0.012, 0.13, k.black(), -1.88, topAt(-1.88, 0) - 0.042, 0));
    // rear face between the lamps, down to the bumper
    o.add(surf(function (u, v) {
      var y = RB_TOP + 0.003 + (0.93 - RB_TOP) * v, a = thIn(y), t = -a + 2 * a * u;
      return tailPt(Math.abs(t), y, t < 0 ? -1 : 1);
    }, 60, 30, k.paint()));
    var tailHalf = function (x) { return Math.min(shZ(x), lampIn(Math.min(0.93, shY(x)))); };
    o.add(topPatch(C(TAIL_END), C(TAIL_SPLIT), function (x) { return -tailHalf(x); }, tailHalf, k.paint(), 24, 30));
    o.add(facePatch(-1, -0.5, 0.5, function () { return 0.88; }, function () { return 0.94; }, k.paint(), -0.004, 50, 6));
    // plate recess, plate and body-colour handle strip
    var rc = loop([[-0.232, 0.825], [0, 0.855], [0.232, 0.825], [0.232, 0.769], [0.214, 0.713], [0.192, 0.674], [0.155, 0.65], [0, 0.642], [-0.155, 0.65], [-0.192, 0.674], [-0.214, 0.713], [-0.232, 0.769]], 64);
    o.add(line(-1, [[-0.43, 0.652], [-0.36, 0.633], [-0.22, 0.628], [0, 0.628], [0.22, 0.628], [0.36, 0.633], [0.43, 0.652]], 0.0022, k.black(), 0.001));
    var plate = [], pi; for (pi = 0; pi < 96; pi++) { var pa = pi / 96 * Math.PI * 2, pc = Math.cos(pa), ps = Math.sin(pa); plate.push([Math.sign(pc) * Math.pow(Math.abs(pc), 0.2) * 0.152, 0.7505 + Math.sign(ps) * Math.pow(Math.abs(ps), 0.2) * 0.0725]); }
    o.add(inlay(-1, plate, k.white(), 0.013));
    o.add(inlay(-1, circle(0.376, 0.82, 0.025), k.black(), 0.008));
    // model badge on the left of the lid
    var G = { S: [[1, 1], [0, 1], [0, 0.5], [1, 0.5], [1, 0], [0, 0]], L: [[0, 1], [0, 0], [1, 0]], K: [[0, 1], [0, 0], [0, 0.5], [1, 1], [0, 0.5], [1, 0]], 2: [[0, 1], [1, 1], [1, 0.5], [0, 0.5], [0, 0], [1, 0]], 3: [[0, 1], [1, 1], [1, 0.5], [0, 0.5], [1, 0.5], [1, 0], [0, 0]], 0: [[0, 0], [0, 1], [1, 1], [1, 0], [0, 0]] };
    'SLK 230'.split('').forEach(function (c, i) {
      if (G[c]) o.add(line(-1, G[c].map(function (q) { return [-0.558 + i * 0.0345 + q[0] * 0.021, 0.871 + q[1] * 0.028]; }), 0.0028, k.chrome(), 0.006));
    });
    // star and high-level brake light
    var ring = mesh(new THREE.TorusGeometry(0.033, 0.005, 8, 28), k.chrome()); ring.rotation.y = Math.PI / 2; ring.position.set(faceX(-1, 0, 0.91) - 0.012, 0.91, 0); o.add(ring);
    [0, 1, 2].forEach(function (i) {
      var sp = box(0.006, 0.033, 0.006, k.chrome(), 0, 0, 0), a = i * Math.PI * 2 / 3;
      sp.position.set(ring.position.x, 0.91 + Math.cos(a) * 0.0155, Math.sin(a) * 0.0165); sp.rotation.x = a; o.add(sp);
    });
    // high-level brake light: smoked lens bar on top of the lid, under the wing
    var bl = [], bn; for (bn = 0; bn <= 12; bn++) { var bz = -0.18 + 0.36 * bn / 12; /* length from the factory rear view */ bl.push(V(-1.855, topAt(-1.855, bz) + 0.008, bz)); }
    o.add(tube(bl, 0.013, k.slat()));
    [bl[0], bl[12]].forEach(function (q) { var e = mesh(new THREE.SphereGeometry(0.013, 10, 8), k.slat()); e.position.copy(q); o.add(e); });
  });

  /* ---------- front bumper ---------- */
  part('ext_bumper_front', V(0.95, 0, 0), null, function (o, k) {
    both.forEach(function (s) {
      o.add(sidePatch(s, C(BF), C(XF), function (x) { return Math.max(lowY(x), 0.262); }, function () { return BUMP_TOP; }, k.paint(), 0, 70, 16));
      o.add(sidePatch(s, C(BF), C(XF), lowY, function (x) { return Math.max(lowY(x), 0.26); }, k.paint(), 0.002, 70, 6));
      // headlamp washer caps and the short side marker low on the corner
      var cap = loop(mirrorZ([[0.52, 0.48], [0.578, 0.482], [0.58, 0.528], [0.522, 0.53]], s), 32);
      o.add(seam(1, cap, 0.0018, k.slat(), 0.001));
      var rs = [], n; for (n = 0; n <= 6; n++) { var sx = 1.646 + 0.147 * n / 6, sy = 0.47 - 0.02 * n / 6; rs.push(V(sx, sy, s * (sideZ(sx, sy) - 0.002))); }
      o.add(tube(rs, 0.016, k.black()));
      // fog lamps at the outer ends of the lower intake
      var fog = loop(mirrorZ([[0.515, 0.288], [0.517, 0.343], [0.59, 0.35], [0.662, 0.342], [0.69, 0.317], [0.668, 0.29], [0.59, 0.282]], s), 40);
      o.add(inlay(1, fog, k.bowl(), 0.005));
      o.add(seam(1, fog, 0.006, k.black(), 0.006));
      o.add(inlay(1, fog, k.lens(), 0.01, 0.008));
    });
    // black backing behind the shut line under the wings and headlamps (the washer reservoir showed through it)
    both.forEach(function (s) { o.add(sidePatch(s, C(BF), C(1.9), C(BUMP_TOP - 0.012), C(BUMP_TOP + 0.014), k.black(), -0.005, 40, 2)); });
    // nose panel between the hood's front edge and the tip
    o.add(topPatch(hoodFront, C(XF), function (x) { return -Math.min(shZ(x), hoodHalf(x)); }, function (x) { return Math.min(shZ(x), hoodHalf(x)); }, k.paint(), 24, 40));
    // the crease across the middle of the bumper
    o.add(line(1, [[-0.72, 0.452], [-0.5, 0.445], [-0.25, 0.44], [0, 0.44], [0.25, 0.44], [0.5, 0.445], [0.72, 0.452]], 0.002, k.slat(), 0.001));
    // closing strip under the nose
    o.add(surf(function (u, v) { var x = BF + (XF - 0.005 - BF) * u; return V(x, botY(x) + 0.001, (v * 2 - 1) * sideZ(x, botY(x))); }, 24, 12, k.trim()));
    // lower air intake: a wide black slot, no front number plate on this car
    var duct = loop([[0, 0.25], [0.3, 0.253], [0.49, 0.268], [0.528, 0.309], [0.49, 0.345], [0.3, 0.348], [0, 0.35], [-0.3, 0.348], [-0.49, 0.345], [-0.528, 0.309], [-0.49, 0.268], [-0.3, 0.253]], 64);
    o.add(inlay(1, duct, k.black(), 0.005));
    o.add(line(1, [[-0.485, 0.3], [-0.25, 0.3], [0, 0.3], [0.25, 0.3], [0.485, 0.3]], 0.006, k.trim(), 0.008));
  });

  /* ---------- rear bumper ---------- */
  part('ext_bumper_rear', V(-0.95, 0, 0), null, function (o, k) {
    both.forEach(function (s) {
      o.add(sidePatch(s, C(-2.0), C(BR), function (x) { return Math.max(lowY(x), 0.342); }, function (x) { return Math.min(RB_TOP + 0.0035, shY(x)); }, k.paint(), 0.0012, 70, 14));
      o.add(sidePatch(s, C(-2.0), C(BR), lowY, function (x) { return Math.max(lowY(x), 0.34); }, k.valance(), 0.0012, 70, 10));
      // moulded rubber strip, traced from the car video: rounded ends, round the corner and along the side
      var P = [['z', 0.375, 0.572, 0.514], ['z', 0.42, 0.586, 0.505], ['z', 0.47, 0.594, 0.502], ['z', 0.55, 0.589, 0.495], ['z', 0.65, 0.58, 0.485], ['z', 0.72, 0.578, 0.482], ['x', -1.845, 0.582, 0.49], ['x', -1.8, 0.59, 0.505], ['x', -1.73, 0.603, 0.537]];
      var K = P.map(function (q) { var y = (q[2] + q[3]) / 2; return [thFor(y, q[0], q[1]), q[2], q[3]]; });
      var top = curve(K.map(function (q) { return [q[0], q[1]]; })), bot = curve(K.map(function (q) { return [q[0], q[2]]; }));
      var a0 = K[0][0], a1 = K[K.length - 1][0], len = [0], n, prev = tailPt(a0, 0.52, s);
      for (n = 1; n <= 80; n++) { var p = tailPt(a0 + (a1 - a0) * n / 80, 0.52, s); len.push(len[n - 1] + p.distanceTo(prev)); prev = p; }
      var L = len[80], thAt = function (d) { var i = 1; while (i < 80 && len[i] < d) i++; return a0 + (a1 - a0) * (i - 1 + clamp((d - len[i - 1]) / (len[i] - len[i - 1]), 0, 1)) / 80; };
      var strip = function (u, v) {
        var d = L * ease(u), th = thAt(d), hi = top(th), lo = bot(th), mid = (hi + lo) / 2, half = (hi - lo) / 2;
        var e = Math.min(d / Math.min(0.05, half), (L - d) / Math.min(0.035, half), 1), round = Math.sqrt(Math.max(0, 1 - (1 - e) * (1 - e)));
        var w = v * 2 - 1, proud = 0.002 + 0.012 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(w), 6))) * Math.min(1, e * 2);
        return tailOff(th, mid + w * half * round, s, proud);
      };
      o.add(surf(strip, 70, 12, k.pad()));
    });
    // top ledge of the bumper behind the lid
    o.add(facePatch(-1, -0.56, 0.56, function () { return 0.48; }, function () { return RB_TOP + 0.004; }, k.paint(), -0.003, 70, 8));
    o.add(topPatch(C(-2.0), C(TAIL_END), function (x) { return -shZ(x); }, shZ, k.paint(), 6, 30));
    o.add(surf(function (u, v) { var x = -1.995 + (BR + 1.995) * u; return V(x, botY(x) + 0.001, (v * 2 - 1) * sideZ(x, botY(x))); }, 24, 12, k.valance()));
  });

  /* ---------- grille ---------- */
  // pre-facelift R170: one low rounded mesh opening with a large star, no chrome bars
  part('ext_grille', V(1.35, 0.25, 0), null, function (o, k) {
    var half = [[0.2, 0.68], [0.33, 0.678], [0.391, 0.663], [0.378, 0.581], [0.3, 0.56], [0.22, 0.56], [0.12, 0.558]];
    var pts = [[0, 0.684]].concat(half, [[0, 0.555]], half.slice().reverse().map(function (q) { return [-q[0], q[1]]; }));
    var b = loop(pts, 72);
    o.add(inlay(1, b, k.trim(), 0.008));
    // perforations: staggered rows of dark holes, one merged geometry
    function within(z, y) {
      var i, j, hit = false;
      for (i = 0, j = b.length - 1; i < b.length; j = i++) if ((b[i][1] > y) !== (b[j][1] > y) && z < (b[j][0] - b[i][0]) * (y - b[i][1]) / (b[j][1] - b[i][1]) + b[i][0]) hit = !hit;
      return hit;
    }
    var pos = [], row = 0, y, z, i, R0 = 0.0062;
    for (y = 0.565; y < 0.675; y += 0.0135, row++) for (z = -0.36 + (row % 2) * 0.0078; z <= 0.36; z += 0.0156) {
      if (!within(z - R0, y) || !within(z + R0, y)) continue;
      var c = onFace(1, z, y, 0.0105);
      for (i = 0; i < 6; i++) {
        var a0 = i * Math.PI / 3, a1 = a0 + Math.PI / 3;
        [[z, y], [z + Math.cos(a0) * R0, y + Math.sin(a0) * R0], [z + Math.cos(a1) * R0, y + Math.sin(a1) * R0]].forEach(function (q, n) {
          var v = n ? onFace(1, q[0], q[1], 0.0105) : c; pos.push(v.x, v.y, v.z);
        });
      }
    }
    var hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.computeVertexNormals();
    o.add(mesh(hg, k.black()));
    var cy = 0.598, R = 0.063;
    // the nose is raked here, so the badge leans back with it instead of sinking in at the bottom
    var x = 0;
    var star = new THREE.Group(); star.name = 'grille_star'; star.position.set(1.902, cy, 0); star.rotation.z = 0.6; o.add(star); // measured
    var disc = mesh(new THREE.CircleGeometry(R, 40), k.bowl()); disc.rotation.y = Math.PI / 2; disc.position.set(-0.008, 0, 0); star.add(disc);
    var ring = mesh(new THREE.TorusGeometry(R, 0.0085, 12, 48), k.chrome()); ring.rotation.y = Math.PI / 2; star.add(ring);
    [0, 1, 2].forEach(function (n) {
      var a = n * Math.PI * 2 / 3;
      var c = mesh(new THREE.ConeGeometry(0.012, R, 4), k.chrome());
      c.position.set(x, Math.cos(a) * R / 2, Math.sin(a) * R / 2); c.rotation.x = a; star.add(c);
    });
  });

  /* ---------- lights ---------- */
  // The owner's aftermarket headlamps. Rim: triangulated from the video and smoothed. Inside: traced from their
  // front photo (reference: SLK/photos/my-slk-front.webp) and laid on the lamp. Depths inside are shallow reliefs,
  // not measured. Coordinates below are (a, b) metres in the lamp's own plane: a = outboard, b = up the slope.
  var LAMP = {
    c: [1.7842, 0.6358, -0.5885], n: [0.6542, 0.6675, -0.3557], a: [-0.249, -0.2541, -0.9346], b: [-0.7142, 0.7, 0], // driver side
    rim: [[-0.144, 0.001], [-0.129, 0.029], [-0.110, 0.056], [-0.086, 0.083], [-0.060, 0.105], [-0.033, 0.123], [-0.005, 0.138], [0.024, 0.153], [0.057, 0.167], [0.091, 0.175], [0.123, 0.171], [0.146, 0.153], [0.159, 0.124], [0.163, 0.090], [0.161, 0.055], [0.155, 0.022], [0.147, -0.010], [0.136, -0.040], [0.120, -0.069], [0.098, -0.094], [0.070, -0.112], [0.038, -0.125], [0.006, -0.133], [-0.025, -0.139], [-0.057, -0.147], [-0.092, -0.154], [-0.126, -0.157], [-0.155, -0.150], [-0.172, -0.128], [-0.176, -0.097], [-0.169, -0.061], [-0.157, -0.028]],
    window: [[0.086, 0.128], [0.109, 0.120], [0.126, 0.100], [0.135, 0.075], [0.135, 0.042], [0.124, 0.005], [0.107, -0.028], [0.086, -0.057], [0.063, -0.079], [0.037, -0.098], [0.013, -0.105], [-0.008, -0.098], [-0.025, -0.079], [-0.033, -0.053], [-0.034, -0.022], [-0.028, 0.010], [-0.017, 0.036], [0.001, 0.067], [0.021, 0.095], [0.048, 0.117]],
    mirror: [[-0.002, 0.037], [0.008, 0.064], [0.029, 0.092], [0.056, 0.114], [0.086, 0.124], [0.109, 0.115], [0.124, 0.094], [0.132, 0.073], [0.078, 0.054], [0.026, 0.038]],
    prism: [[-0.024, -0.066], [0.014, -0.060], [0.051, -0.054], [0.098, -0.032], [0.084, -0.057], [0.061, -0.078], [0.037, -0.095], [0.013, -0.102], [-0.006, -0.096], [-0.019, -0.082]],
    bar: [[-0.015, 0.026], [0.025, 0.035], [0.078, 0.051], [0.137, 0.071]],
    step: [[-0.145, -0.009], [-0.120, 0.034], [-0.085, 0.068], [-0.049, 0.102], [-0.013, 0.128], [0.027, 0.148], [0.056, 0.162]]
  };
  // the part is filled in at the end, once the nose has its final shape
  part('ext_headlights', V(0.95, 0.35, 0), null, function () {});
  // outline and dark bands triangulated from the car video; one surface wrapped round each corner
  // dark bands of the lamp lenses: 3D points (x, y, |z|), outer end first
  var B1T = [[-1.843, 0.842, 0.743], [-1.873, 0.834, 0.703], [-1.895, 0.829, 0.653], [-1.914, 0.828, 0.603], [-1.93, 0.828, 0.551]];
  var B1B = [[-1.803, 0.808, 0.759], [-1.853, 0.800, 0.723], [-1.894, 0.797, 0.674], [-1.922, 0.798, 0.612], [-1.933, 0.801, 0.543]];
  var B2T = [[-1.715, 0.760, 0.772], [-1.802, 0.753, 0.742], [-1.871, 0.752, 0.693], [-1.922, 0.755, 0.621], [-1.956, 0.760, 0.528]];
  var B2B = [[-1.693, 0.722, 0.77], [-1.798, 0.716, 0.741], [-1.874, 0.716, 0.69], [-1.922, 0.720, 0.607], [-1.944, 0.726, 0.482]];
  function along(P, u) { var t = clamp(u, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(t)), f = t - i; return P[i].map(function (q, j) { return q + (P[i + 1][j] - q) * f; }); }
  part('ext_taillights', V(-0.95, 0.4, 0), null, function (o, k) {
    both.forEach(function (s) {
      var ybot = function (u) { return 0.677 - 0.033 * Math.pow(u, 0.8); };
      var at = function (u, y, off) { var a = thIn(y), b = thOut(y); return tailOff(a + (b - a) * u, y, s, off); };
      var patch = function (u0, u1, lo, hi, m, off, nu, nv) {
        o.add(surf(function (u, v) { var w = u0 + (u1 - u0) * u, a = lo(w), y = a + (hi(w) - a) * v; return at(w, y, off); }, nu, nv, m));
      };
      patch(0, 1, ybot, C(0.928), k.red(), 0.006, 40, 30);
      [[B1T, B1B], [B2T, B2B]].forEach(function (b) {
        o.add(surf(function (u, v) {
          var w = 0.03 + 0.92 * u, a = along(b[0], w), c = along(b[1], w), y = a[1] + (c[1] - a[1]) * v;
          return tailOff(Math.atan2(a[2] + (c[2] - a[2]) * v, TCX - (a[0] + (c[0] - a[0]) * v)), y, s, 0.009);
        }, 32, 4, k.tailBand()));
      });
      var p = [], i;
      for (i = 0; i <= 14; i++) p.push(at(i / 14, ybot(i / 14), 0.007));
      for (i = 1; i <= 14; i++) p.push(at(1, ybot(1) + (0.928 - ybot(1)) * i / 14, 0.007));
      for (i = 13; i >= 0; i--) p.push(at(0, ybot(0) + (0.928 - ybot(0)) * i / 14, 0.007));
      o.add(tube(p, 0.0018, k.tailBand(), false, 130));
    });
  });

  // Seal along the foot of the side of each pillar, triangulated from three frames of the car video (2 mm rays):
  // from its blunt tip on the door's front edge, up past the mirror mount, to the roof joint.
  var sealLow = crv([[0.415, 0.829, 0.789], [0.391, 0.855, 0.777], [0.365, 0.879, 0.765], [0.343, 0.899, 0.755], [0.315, 0.921, 0.746], [0.283, 0.946, 0.737], [0.253, 0.969, 0.727], [0.224, 0.99, 0.712], [0.198, 1.009, 0.697], [0.13, 1.055, 0.668], [0.05, 1.104, 0.641], [-0.04, 1.153, 0.614], [-0.142, 1.198, 0.578]]);
  function sealAt(x) { // point of that seal at a given x
    var lo = 0, hi = 1, i; for (i = 0; i < 22; i++) { var m = (lo + hi) / 2; if (sealLow.getPoint(m).x > x) lo = m; else hi = m; }
    return sealLow.getPoint(lo);
  }
  /* ---------- mirrors ---------- */
  part('ext_mirrors', V(0.2, 0.45, 0.95), null, function (o, k) {
    both.forEach(function (s) {
      var g = new THREE.SphereGeometry(1, 28, 18), p = g.attributes.position, i;
      for (i = 0; i < p.count; i++) if (p.getX(i) < -0.3) p.setX(i, -0.3 - (p.getX(i) + 0.3) * 0.08); // flat glass side
      for (i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i), Math.sign(p.getY(i)) * Math.pow(Math.abs(p.getY(i)), 0.72), Math.sign(p.getZ(i)) * Math.pow(Math.abs(p.getZ(i)), 0.75)); // squarer housing
      g.computeVertexNormals();
      // position and angle of the rim fitted in 3D to four frames of the car video
      var m = new THREE.Group(); m.position.set(0.169, 0.916, s * 0.862); m.rotation.order = 'YZX'; m.rotation.set(0, -s * 0.352, -0.29); o.add(m);
      var h = mesh(g, k.paint()); h.scale.set(0.11, 0.064, 0.118); h.position.set(0.033, 0, 0); m.add(h);
      var cg = new THREE.CircleGeometry(1, 36), c = cg.attributes.position;
      for (i = 0; i < c.count; i++) c.setXY(i, Math.sign(c.getX(i)) * Math.pow(Math.abs(c.getX(i)), 0.78), Math.sign(c.getY(i)) * Math.pow(Math.abs(c.getY(i)), 0.78));
      var gl = mesh(cg, k.chrome()); gl.rotation.y = -Math.PI / 2; gl.scale.set(0.102, 0.055, 1); gl.position.set(0.0012, 0, 0); m.add(gl);
      o.add(tube([V(0.27, 0.872, s * 0.765), V(0.232, 0.886, s * 0.795), V(0.21, 0.902, s * 0.83)], 0.024, k.paint()));
      // red triangular mount in the front corner of the door window, between the shoulder and the pillar seal
      var mount = function (u, v) { // u 0 rear .. 1 front, v 0 shoulder .. 1 seal
        var xb = 0.204 + 0.158 * u, b = V(xb, shY(xb), shZ(xb)), t = sealAt(0.183 + 0.179 * u);
        t.y -= 0.004; t.z -= 0.003; b.lerp(t, v); b.z *= s; return b;
      };
      o.add(surf(mount, 10, 6, k.paint()));
      var edge = [], j; for (j = 0; j <= 6; j++) edge.push(mount(0, j / 6));
      o.add(tube(edge, 0.005, k.black()));
    });
  });

  /* ---------- windscreen and frame ---------- */
  // t: 0 base .. 1 header ; q: -1 left .. 1 right
  // windshield pillar edges, fitted in 3D to four frames of the car video (base to roof joint)
  function crv(pts) { return new THREE.CatmullRomCurve3(pts.map(function (q) { return V(q[0], q[1], q[2]); }), false, 'centripetal'); }
  var aIn = crv([[0.447, 0.93, 0.665], [0.373, 0.977, 0.62], [0.279, 1.036, 0.575], [0.175, 1.1, 0.537], [0.067, 1.16, 0.51], [-0.036, 1.21, 0.502], [-0.127, 1.239, 0.514]]); // straight pillars, as in the factory front view
  var aOut = crv([[0.376, 0.895, 0.744], [0.307, 0.948, 0.704], [0.232, 1.005, 0.667], [0.151, 1.063, 0.633], [0.062, 1.119, 0.604], [-0.036, 1.169, 0.585], [-0.142, 1.21, 0.572]]);
  function screenRaw(t, q) {
    var a = Math.abs(q);
    var bx = 0.615 - 0.2 * a * a, by = 0.938 - 0.022 * a * a, bz = 0.713 * q;
    var hx = -0.085 - 0.042 * a * a, hy = 1.248 - 0.009 * a * a * a, hz = 0.52 * q;
    var bow = Math.sin(Math.PI * t) * 0.004; // nearly flat in the factory side view
    return V(bx + (hx - bx) * t + bow, by + (hy - by) * t + bow * 1.6, bz + (hz - bz) * t);
  }
  function screen(t, q) { // the two side edges are pulled onto the measured pillar edge, fading out towards the middle
    var sg = q < 0 ? -1 : 1, e = aIn.getPoint(t); e.z *= sg;
    return screenRaw(t, q).add(e.sub(screenRaw(t, sg)).multiplyScalar(Math.pow(Math.abs(q), 4)));
  }
  part('ext_windscreen', V(0.55, 0.85, 0), null, function (o, k) {
    o.add(surf(function (u, v) { return screen(u, v * 2 - 1); }, 14, 30, k.glass()));
    function line(f, n) { var p = [], i; for (i = 0; i <= n; i++) p.push(f(i / n)); return p; }
    both.forEach(function (s) { // broad rounded pillar running from the fender into the roof rail
      var side = function (c, u) { var p = c.getPoint(u); p.y += 0.004; p.z = s * (p.z + 0.004); return p; }; // 4 mm clear of the structure under it
      var skin = function (u, v) {
        var p = side(aIn, u).lerp(side(aOut, u), v), h = Math.pow(Math.sin(Math.PI * Math.min(v, 0.999)), 0.8) * 0.014 * clamp((1 - u) / 0.2, 0, 1);
        p.y += 0.7 * h; p.z += s * 0.7 * h; return p;
      };
      o.add(surf(skin, 36, 12, k.paint()));
      o.add(surf(function (u, v) { // side face of the pillar, down to the seal
        var p = side(aOut, u), q = sealAt(p.x - 0.028 * (1 - u)); q.z = s * q.z;
        return p.lerp(q, v);
      }, 36, 3, k.paint()));
      // foot: flows down to the corner of the hood and out to the seal, with the shut line against the wing
      var footEnd = function (v) {
        var x, z;
        if (v < 0.45) { x = 0.474 + 0.014 * v / 0.45; z = 0.665 + 0.049 * v / 0.45; return V(x, topAt(x, z) + 0.001, s * z); }
        var t = (v - 0.45) / 0.55; x = 0.488 - 0.138 * t; z = 0.714 + 0.041 * t; // back along the wing top to the seal
        return V(x, topAt(x, z) + 0.002, s * z);
      };
      o.add(surf(function (u, v) { return skin(0, v).lerp(footEnd(v), u); }, 24, 4, k.paint()));
      o.add(tube(line(function (t) { return footEnd(0.47 + 0.53 * t); }, 8), 0.0025, k.black()));
      o.add(tube(line(function (t) { var p = side(aIn, 0.07 + 0.93 * t); p.y -= 0.001; return p; }, 24), 0.006, k.black()));
      o.add(tube(line(function (t) { var p = sealLow.getPoint(t); p.z *= s; return p; }, 40), 0.011, k.black()));
    });
    o.add(tube(line(function (t) { var p = screen(1, (t * 2 - 1) * 0.93); p.y -= 0.008; return p; }, 14), 0.009, k.roof())); // tucked under the roof panel
    o.add(tube(line(function (t) { return screen(0, (t * 2 - 1) * 0.88); }, 14), 0.012, k.black()));
    // scuttle panel between hood and glass
    o.add(surf(function (u, v) {
      var z = (v * 2 - 1) * 0.73, x0 = screen(0, z / 0.743).x, x1 = cowl(z), x = x0 + (x1 - x0) * u;
      var y0 = screen(0, z / 0.743).y - 0.004, y1 = topAt(x1, z) - 0.003;
      return V(x, y0 + (y1 - y0) * u, z);
    }, 4, 30, k.black()));
    // parked wipers
    [-0.34, 0.16].forEach(function (z) {
      o.add(tube([screen(0.04, z - 0.14), screen(0.1, z + 0.1), screen(0.09, z + 0.46)].map(function (p) { p.y += 0.012; p.x += 0.008; return p; }), 0.008, k.black()));
    });
  });

  /* ---------- roof ---------- */
  var glassZ = function (y) { return 0.742 - (y - 0.91) * 0.56; };
  var roofTop = curve([[-1.3, 0.975], [-1.2, 1.02], [-1.05, 1.115], [-0.9, 1.2], [-0.75, 1.255], [-0.6, 1.283], [-0.45, 1.289], [-0.3, 1.28], [-0.085, 1.253]]);
  var RJ = -0.76; // joint between front shell and rear window section
  var frontEdge = curve([[-0.76, 1.198], [-0.5, 1.222], [-0.3, 1.214], [-0.16, 1.195]]);
  function archPt(x, v, yEdge, zEdge, yTop) { // cross-section: v -1..1 across the car
    var a = Math.abs(v), sg = v < 0 ? -1 : 1;
    var z = zEdge * Math.sin(a * Math.PI / 2 * 0.96) / Math.sin(Math.PI / 2 * 0.96);
    var y = yEdge + (yTop - yEdge) * Math.pow(Math.max(0, Math.cos(a * Math.PI / 2)), 0.42);
    return V(x, y, sg * z);
  }
  // front side rails: both edges fitted in 3D to the car video. Columns: x, y, half width
  var railIn = [[-0.774, 1.258, 0.511], [-0.677, 1.269, 0.502], [-0.58, 1.273, 0.499], [-0.481, 1.273, 0.5], [-0.38, 1.267, 0.505], [-0.276, 1.257, 0.511], [-0.17, 1.243, 0.518], [-0.06, 1.225, 0.522]];
  var railOut = [[-0.786, 1.196, 0.601], [-0.718, 1.213, 0.588], [-0.646, 1.223, 0.578], [-0.569, 1.229, 0.571], [-0.49, 1.231, 0.568], [-0.407, 1.229, 0.567], [-0.322, 1.223, 0.569], [-0.235, 1.215, 0.573], [-0.146, 1.205, 0.58]];
  railOut[0] = [-0.775, 1.175, 0.598];
  function col(t, c) { return curve(t.map(function (r) { return [r[0], r[c]]; })); }
  var inY = col(railIn, 1), inZ = col(railIn, 2), outY = col(railOut, 1), outZ = col(railOut, 2);
  function crownPt(x, q) { // black centre panel cross-section, q -1..1 between the rails
    var y = inY(x); return V(x, y + (roofTop(x) + 0.002 - y) * Math.pow(Math.max(0, 1 - q * q), 0.6), q * inZ(x));
  }
  function railPt(x, s, v) { // v 0 at the black panel .. 1 at the window edge
    var h = Math.sin(Math.PI * v) * 0.012 * clamp((x - RJ) / 0.12, 0, 1) * clamp((-0.127 - x) / 0.14, 0, 1); // no ledge where it meets either pillar
    return V(x, inY(x) + (outY(x) - inY(x)) * v + 0.6 * h, s * (inZ(x) + (outZ(x) - inZ(x)) * v + 0.8 * h));
  }
  part('ext_roof_front', V(0, 1.25, 0), V(RJ, 1.21, 0), function (o, k) {
    o.add(surf(function (u, v) {
      var q = v * 2 - 1, x0 = RJ + 0.003, x1 = -0.135 + 0.05 * (1 - q * q);
      return crownPt(x0 + (x1 - x0) * u, q);
    }, 26, 30, k.roof()));
    both.forEach(function (s) {
      var x = function (u) { return RJ + (-0.14 - RJ) * u; };
      o.add(surf(function (u, v) { return railPt(RJ + (-0.127 - 0.015 * v - RJ) * u, s, v); }, 26, 8, k.paint()));
      o.add(surf(function (u, v) { // turned-in edge down to the side glass
        var p = railPt(x(u), s, 1), y = p.y - 0.014;
        return p.lerp(V(p.x, y, s * (0.742 - (y - 0.91) * 0.56)), v); // glassZ, not yet defined here
      }, 26, 2, k.paint()));
      var seal = [], i; for (i = 0; i <= 12; i++) { var p = railPt(x(i / 12), s, 1); p.y -= 0.009; p.z -= s * 0.006; if (i > 9) { var j = sealLow.getPoint(1); j.z *= s; p.lerp(j, [0.25, 0.65, 1][i - 10]); } seal.push(p); } // ends exactly on the pillar seal
      o.add(tube(seal, 0.011, k.black()));
    });
  });
  // rear section, corner points triangulated from the car video
  var deckY = function (x, z) { return topAt(x, z) + 0.017; };
  function winBase(q) { var q2 = q * q; return V(-1.352 + 0.054 * q2 + 0.038 * q2 * q2, 0.996 - 0.031 * q2 + 0.017 * q2 * q2, 0.588 * q); }
  function winHead(q) { var q2 = q * q; return V(-0.824 + 0.007 * q2 + 0.033 * q2 * q2, 1.246 - 0.004 * q2, 0.497 * q); } // corners meet the roof rail without a step
  function winPt(t, q) { // t 0 sill .. 1 head, slightly domed
    var p = winBase(q).lerp(winHead(q), t), bow = Math.sin(Math.PI * t) * (1 - q * q * q * q); // the side edges stay straight
    p.x -= 0.014 * bow; p.y += 0.014 * bow; return p;
  }
  // flush dark glass with a black surround and rounded corners, as in the car video
  var WIN_H = 0.58;
  function winW(t) { return 0.588 - 0.1 * t; } // half width in metres
  function inset(d, R) { if (d >= R) return 0; var e = R - Math.max(0, d); return R - Math.sqrt(Math.max(0, R * R - e * e)); }
  function winEdge(t) { return 1 - (inset(t * WIN_H, 0.022) + inset((1 - t) * WIN_H, 0.012)) / winW(t); }
  var T0 = 0.062 / WIN_H, T1 = 1 - 0.028 / WIN_H; // clear area, bottom and top
  function clearEdge(t) { return 1 - (0.012 + inset(t * WIN_H - 0.062, 0.02) + inset((1 - t) * WIN_H - 0.028, 0.012)) / winW(t); }
  function lifted(p, d) { p.x -= 0.58 * d; p.y += 0.82 * d; return p; }
  function clearPt(u, v) { var t = T0 + (T1 - T0) * ease(u); return lifted(winPt(t, (v * 2 - 1) * clearEdge(t)), 0.002); }
  window.SLK_REAR_WINDOW = clearPt; // model_roofmech.js builds its clickable pane on the same surface
  // front edge of the sail panel, fitted in 3D to three frames of the car video
  var pillarFront = new THREE.CatmullRomCurve3([V(-1.075, 0.954, 0.686), V(-1.006, 1.003, 0.66), V(-0.948, 1.043, 0.642), V(-0.886, 1.086, 0.624), V(-0.819, 1.135, 0.606), V(-0.775, 1.17, 0.595)], false, 'centripetal');
  function pillarAt(y) { // point of that edge at a given height
    var lo = 0, hi = 1, i; for (i = 0; i < 24; i++) { var m = (lo + hi) / 2; if (pillarFront.getPoint(m).y < y) lo = m; else hi = m; }
    return pillarFront.getPoint(lo);
  }
  part('ext_roof_rear', V(-0.55, 1.15, 0), V(-1.08, 0.86, 0), function (o, k) {
    both.forEach(function (s) { // sail panels: one rounded band from the roof joint down to the lid
      var edge = function (u) { var b = pillarFront.getPoint(u); b.z *= s; return b; };
      var skin = function (u, v) {
        var p = winPt(u, s).lerp(edge(u), v), h = Math.pow(Math.sin(Math.PI * Math.min(v, 0.999)), 0.8) * 0.024 * clamp((1 - u) / 0.2, 0, 1); // flat where it meets the roof joint
        p.y += 0.55 * h; p.z += s * 0.83 * h;
        p.z += s * 0.025 * Math.sin(Math.PI * Math.min(v, 0.999)) * (1 - u); // the foot bulges outward in plan view
        return p;
      };
      o.add(surf(skin, 40, 20, k.paint()));
      o.add(surf(function (u, v) { // turned-in edge against the side glass
        var p = edge(u); p.y -= 0.014 * v; p.z -= s * 0.02 * v; return p;
      }, 40, 2, k.paint()));
      var seal = [], foot = [], n;
      for (n = 0; n <= 30; n++) { var q = edge(n / 30); q.y -= 0.004; q.z += s * 0.001; seal.push(q); }
      o.add(tube(seal, 0.007, k.black()));
      for (n = 0; n <= 20; n++) foot.push(skin(0, n / 20));
      o.add(tube(foot, 0.0035, k.black()));
      o.add(surf(function (u, v) { // closes the foot down to the curved front edge of the lid
        var p = skin(0, v), x = lidFrontX(Math.abs(p.z)) - 0.006;
        return p.lerp(V(x, topAt(x, p.z) + crown(x, p.z), p.z), u);
      }, 3, 24, k.paint()));
    });
    // header of the rear section: black in the middle, red over the pillars
    o.add(surf(function (u, v) { var q = v * 2 - 1; return winHead(q).lerp(crownPt(RJ + 0.006, q), u); }, 6, 30, k.roof()));
    both.forEach(function (s) {
      var a = winHead(s), c = pillarFront.getPoint(1); c.z *= s;
      o.add(surf(function (u, v) { return a.clone().lerp(c, v).lerp(railPt(RJ + 0.006, s, v), u); }, 6, 12, k.paint()));
      o.add(surf(function (u, v) { // carries the turned-in edge across the joint
        var p = c.clone().lerp(railPt(RJ + 0.006, s, 1), u); p.y -= 0.014 * v; p.z -= s * 0.02 * v; return p;
      }, 4, 2, k.paint()));
    });
    // black surround of the rear window
    var band = function (t0, t1, q0, q1, m, nu, nv) {
      o.add(surf(function (u, v) { var t = t0 + (t1 - t0) * ease(u), a = q0(t), b = q1(t); return winPt(t, a + (b - a) * v); }, nu, nv, m));
    };
    var neg = function (f) { return function (t) { return -f(t); }; };
    band(0, T0, neg(winEdge), winEdge, k.frit(), 14, 40);
    band(T1, 1, neg(winEdge), winEdge, k.frit(), 6, 40);
    band(T0, T1, clearEdge, winEdge, k.frit(), 30, 3);
    band(T0, T1, neg(winEdge), neg(clearEdge), k.frit(), 30, 3);
    both.forEach(function (s) { // paint fills the rounded corners
      var out = function (t) { return s * winEdge(t); }, full = C(s);
      band(0, 0.022 / WIN_H, out, full, k.paint(), 14, 3);
      band(1 - 0.012 / WIN_H, 1, out, full, k.paint(), 8, 3);
    });
    o.add(surf(clearPt, 20, 32, k.glass()));
    var p = [], i, t;
    for (i = -16; i <= 16; i++) p.push(winPt(0, i / 16 * winEdge(0)));
    for (i = 1; i < 30; i++) { t = ease(i / 30); p.push(winPt(t, winEdge(t))); }
    for (i = 16; i >= -16; i--) p.push(winPt(1, i / 16 * winEdge(1)));
    for (i = 29; i >= 1; i--) { t = ease(i / 30); p.push(winPt(t, -winEdge(t))); }
    o.add(tube(p, 0.0035, k.black(), true, 260));
  });

  /* ---------- side glass ---------- */
  // the glass stands a little further out towards the sail panels
  function sideGlassZ(x, y) { var r = clamp((-0.45 - x) / 0.35, 0, 1); return glassZ(y) - 0.022 * r; }
  var divider = curve([[0.9, -0.805], [0.933, -0.795], [0.953, -0.789], [0.996, -0.779], [1.045, -0.772], [1.1, -0.769], [1.15, -0.77], [1.172, -0.772]]); // door glass | small window
  function beltPt(x, v, s) { // strip from the foot of the glass (v 0) out to the body shoulder (v 1)
    var zi = sideGlassZ(x, shY(x) + 0.012) - 0.006, zo = Math.max(zi + 0.004, shZ(x) + 0.002);
    return V(x, shY(x) + 0.012 - 0.006 * v, s * (zi + (zo - zi) * v));
  }
  function doorRear(y) { return y < 1.172 ? divider(y) : divider(1.172) + 1.15 * (y - 1.172); }
  var winTop = curve([[-0.93, 1.168], [-0.84, 1.176], [-0.745, 1.19], [-0.62, 1.208], [-0.5, 1.215], [-0.3, 1.208], [-0.162, 1.192], [0.0, 1.118], [0.2, 0.99], [0.3, 0.916], [0.34, 0.885]]);
  both.forEach(function (s) {
    var id = s > 0 ? 'ext_window_right' : 'ext_window_left';
    part(id, V(0, 0.55, s * 0.95), V(-0.2, 0.91, s * 0.74), function (o, k) {
      var rear = doorRear;
      var f = function (u, v) {
        var x = 0, y = 1, k2, lo, hi;
        for (k2 = 0; k2 < 6; k2++) { x = rear(y) + (0.204 - 0.177 * Math.max(0, y - 0.872) - rear(y)) * u; lo = shY(x) + 0.008; hi = Math.max(lo, winTop(x)); y = lo + (hi - lo) * v; }
        var z = sideGlassZ(x, y) - 0.004;
        if (x > -0.15) { // the top of the glass runs into the seal at the foot of the windshield pillar
          var e = sealAt(x), w = clamp((y - 0.93) / Math.max(0.02, e.y - 0.93), 0, 1);
          z += (Math.min(z, e.z - 0.006) - z) * w;
        }
        return V(x, y, s * z);
      };
      o.add(surf(f, 40, 10, k.glass()));
      var p = [], i; for (i = 0; i <= 20; i++) p.push(f(i / 20, 1));
      o.add(tube(p, 0.007, k.black()));
      var e = []; for (i = 0; i <= 10; i++) e.push(f(0, i / 10));
      o.add(tube(e, 0.011, k.black()));
      o.add(surf(function (u, v) { return beltPt(-0.8 + 1.004 * u, v, s); }, 34, 2, k.black())); // ends at the mirror mount
    });
  });
  part('ext_quarter_glass', V(-0.45, 0.75, 0.9), null, function (o, k) {
    both.forEach(function (s) {
      var y0 = 0.96, y1 = 1.168;
      var P = function (u, v) { // u: divider to sail panel, v: belt line to apex
        var y = y0 + (y1 - y0) * v, xf = doorRear(y), e = pillarAt(Math.max(0.956, y));
        var xr = Math.min(xf, e.x), zf = sideGlassZ(xf, y) - 0.003;
        return V(xf + (xr - xf) * u, y, s * (zf + (e.z - 0.008 - zf) * u));
      };
      o.add(surf(P, 10, 16, k.glass()));
      o.add(surf(function (u, v) { return beltPt(-1.15 + 0.35 * u, v, s); }, 10, 2, k.black()));
      o.add(surf(function (u, v) { // the trim's outer edge turns down onto the body: open, it showed the roof gear as a pale sliver
        var x = -1.15 + 0.35 * u, p = beltPt(x, 1, s); return p.lerp(V(x, shY(x) - 0.003, p.z), v);
      }, 20, 1, k.black()));
      var p = [], i;
      for (i = 0; i <= 10; i++) p.push(P(i / 10, 0));
      o.add(tube(p, 0.009, k.black()));
      p = []; for (i = 0; i <= 10; i++) p.push(P(0, i / 10));
      o.add(tube(p, 0.01, k.black()));
    });
  });

  /* ---------- wheels ---------- */
  part('ext_wheels', V(0, 0, 1.15), null, function (o, k) {
    var R = 0.316, W;
    function lathe(pr, m) { // pr: [radius, axial] ; axis becomes z
      var g = new THREE.LatheGeometry(pr.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 56);
      g.rotateX(Math.PI / 2); return mesh(g, m);
    }
    [[1.2, 0.744, 0.205], [-1.2, 0.7425, 0.225]].forEach(function (a) { // 205/55 R16 front, 225/50 R16 rear
      W = a[2];
      both.forEach(function (s) {
        var w = new THREE.Group(), h = W / 2;
        w.add(lathe([[0.215, -h * 0.85], [0.27, -h], [0.303, -h * 0.92], [R, -h * 0.68], [R, h * 0.68], [0.303, h * 0.92], [0.27, h], [0.215, h * 0.85]], k.rubber()));
        w.add(lathe([[0.224, -h * 0.85], [0.205, -h * 0.7], [0.2, h * 0.75], [0.226, h * 0.87], [0.214, h * 0.9], [0.19, h * 0.72]], k.wheel()));
        var d = mesh(new THREE.CircleGeometry(0.2, 48), k.black()); d.position.z = 0.005; w.add(d);
        var hub = mesh(new THREE.CylinderGeometry(0.066, 0.078, 0.04, 32), k.wheel()); hub.rotation.x = Math.PI / 2; hub.position.z = h * 0.7; w.add(hub);
        var cap = mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.008, 24), k.black()); cap.rotation.x = Math.PI / 2; cap.position.z = h * 0.7 + 0.023; w.add(cap);
        var cr = mesh(new THREE.TorusGeometry(0.027, 0.0035, 8, 32), k.chrome()); cr.position.z = h * 0.7 + 0.028; w.add(cr);
        [0, 1, 2].forEach(function (n) { var a = n * Math.PI * 2 / 3, ray = mesh(new THREE.ConeGeometry(0.0045, 0.025, 4), k.chrome()); ray.position.set(-Math.sin(a) * 0.0125, Math.cos(a) * 0.0125, h * 0.7 + 0.028); ray.rotation.z = a; w.add(ray); });
        for (var i = 0; i < 7; i++) {
          var sh = new THREE.Shape(); sh.moveTo(-0.021, 0.05); sh.lineTo(0.021, 0.05); sh.lineTo(0.029, 0.2); sh.lineTo(-0.029, 0.2); sh.closePath();
          var sp = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.018, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.006, bevelSegments: 2 }), k.wheel());
          sp.rotation.z = i * Math.PI * 2 / 7; sp.position.z = h * 0.6; w.add(sp);
          var b = i * Math.PI * 2 / 5;
          if (i < 5) { var n = mesh(new THREE.CircleGeometry(0.011, 12), k.black()); n.position.set(Math.sin(b) * 0.051, Math.cos(b) * 0.051, h * 0.7 + 0.021); w.add(n); }
        }
        w.position.set(a[0], R, s * a[1]); if (s < 0) w.rotation.y = Math.PI;
        o.add(w);
      });
    });
  });

  /* ---------- trunk spoiler ---------- */
  var LID_PIVOT = V(-1.9, 0.86, 0);
  part('ext_spoiler', V(-0.15, 0.4, 0), LID_PIVOT, function (o, k) {
    // traced from the car video (camera positions solved, licence plate as the ruler), good to about 2 cm
    var HW = 0.675;
    var bx = function (q) { return -1.82 + 0.0425 * q * q + 0.0235 * q * q * q * q; }; // swept: tips further forward
    var by = function (q) { return 1.028 - 0.016 * q * q - 0.009 * q * q * q * q; };
    // blade: elliptical section lofted across the car
    o.add(surf(function (u, v) {
      var q = u * 2 - 1, a = v * Math.PI * 2, tip = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(q), 10)), 0.5);
      var ch = Math.max(0.008, 0.077 - 0.0065 * q * q - 0.0745 * q * q * q * q), th = 0.017 * (0.3 + 0.7 * tip);
      return V(bx(q) + Math.cos(a) * ch, by(q) + Math.sin(a) * th + Math.cos(a) * (-0.008 + 0.017 * q * q), q * HW);
    }, 48, 20, k.wing()));
    // raised ends: feet from the deck up to the blade
    both.forEach(function (s) {
      var z = s * 0.46, q = 0.46 / HW;
      o.add(surf(function (u, v) {
        var a = v * Math.PI * 2, x = bx(q) + Math.cos(a) * (0.07 - 0.02 * u), zz = z + Math.sin(a) * (0.034 - 0.012 * u);
        var y0 = topAt(x, zz) - 0.004;
        return V(x, y0 + (by(q) - y0) * u, zz);
      }, 5, 28, k.wing()));
    });
  });
  parts.ext_spoiler.object.position.sub(parts.ext_trunk_lid.object.position);
  parts.ext_trunk_lid.object.add(parts.ext_spoiler.object); // so it rides with the lid in the roof animation

  /* ---------- mast antenna, left rear quarter ---------- */
  var ax = -1.623, az = -0.763, ay = 0.825; // base position triangulated from the car video
  part('ext_antenna', V(-0.2, 0.55, -0.45), V(ax, ay, az), function (o, k) {
    var dir = V(-0.146, 0.989, 0).normalize(), at = function (d) { return V(ax, ay, az).addScaledVector(dir, d); };
    o.add(tube([at(-0.01), at(0.09), at(0.185)], 0.012, k.black()));
    o.add(tube([at(0.18), at(0.36), at(0.53)], 0.0038, k.black()));
    var tip = mesh(new THREE.SphereGeometry(0.008, 10, 8), k.black()); tip.position.copy(at(0.53)); o.add(tip);
  });

  // the measured rear profile: how far to shift the tail at each height (+ is forward)
  // factory side view: above the bumper the nose falls back towards the hood
  var noseRake = curve([[0.2, 0], [0.48, 0], [0.56, -0.055], [0.615, -0.07], [0.68, -0.078], [0.74, -0.035], [0.8, 0]]);
  var rake = curve([[0.2, 0.04], [0.39, 0.04], [0.48, 0], [0.56, -0.02], [0.68, -0.008], [0.82, -0.015], [0.91, -0.03], [0.99, 0]]);
  ['ext_bumper_rear', 'ext_trunk_lid', 'ext_rear_quarters', 'ext_taillights'].forEach(function (id) {
    var g = parts[id].object, done = [];
    g.updateMatrixWorld(true);
    g.traverse(function (m) {
      var q = m; while (q !== g) { if (q.name === 'ext_spoiler') return; q = q.parent; }
      if (!m.isMesh || done.indexOf(m.geometry) >= 0) return;
      done.push(m.geometry);
      var back = m.matrixWorld.clone().invert(); m.geometry.applyMatrix4(m.matrixWorld);
      var a = m.geometry.attributes.position, i;
      for (i = 0; i < a.count; i++) if (a.getX(i) < -1.6) a.setX(i, a.getX(i) + rake(a.getY(i)) * smooth01((-1.6 - a.getX(i)) / 0.4));
      a.needsUpdate = true; m.geometry.applyMatrix4(back); m.geometry.computeBoundingSphere(); m.geometry.computeBoundingBox();
    });
  });

  ['ext_hood', 'ext_front_wings', 'ext_bumper_front', 'ext_grille'].forEach(function (id) {
    var g = parts[id].object, done = [];
    g.updateMatrixWorld(true);
    g.traverse(function (m) {
      if (!m.isMesh || done.indexOf(m.geometry) >= 0) return;
      for (var q = m.parent; q && q !== g; q = q.parent) if (q.name === 'grille_star') return; // the star stays round
      done.push(m.geometry);
      var back = m.matrixWorld.clone().invert(); m.geometry.applyMatrix4(m.matrixWorld);
      var a = m.geometry.attributes.position, i;
      for (i = 0; i < a.count; i++) if (a.getX(i) > 1.6) a.setX(i, a.getX(i) + noseRake(a.getY(i)) * smooth01((a.getX(i) - 1.6) / 0.25));
      a.needsUpdate = true; m.geometry.applyMatrix4(back); m.geometry.computeBoundingSphere(); m.geometry.computeBoundingBox();
    });
  });

  /* ---------- headlamps (built last, on the finished nose) ---------- */
  (function () {
    var o = parts.ext_headlights.object, k = kit();
    var G0 = -0.2, H0 = -0.18, D = 0.005, NA = 81, NB = 77;
    var smoked = mat(0x6d737a, 0.25, 0.65), dark = mat(0x56616c, 0.08, 0.45), silver = mat(0xc3c9ce, 0.28, 0.45);
    var halo = mat(0xe6eef4, 0.08, 0.3, { transparent: true, opacity: 0.55, depthWrite: false });
    both.forEach(function (s) {
      var z = s < 0 ? 1 : -1; // the numbers are for the driver side
      var C = V(LAMP.c[0], LAMP.c[1], LAMP.c[2] * z), N = V(LAMP.n[0], LAMP.n[1], LAMP.n[2] * z);
      var A = V(LAMP.a[0], LAMP.a[1], LAMP.a[2] * z), B = V(LAMP.b[0], LAMP.b[1], LAMP.b[2] * z);
      // height of the painted body over the lamp plane, on a 5 mm grid
      var body = new Float32Array(NA * NB).fill(-1);
      ['ext_hood', 'ext_front_wings', 'ext_bumper_front'].forEach(function (id) {
        var g = parts[id].object;
        g.updateMatrixWorld(true);
        g.traverse(function (m) {
          if (!m.isMesh || m.material.color.getHex() !== 0xcc0c18) return;
          var p = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : p.count, i, t;
          for (i = 0; i < n; i += 3) {
            var q = [], near = true;
            for (t = 0; t < 3; t++) {
              var w = new THREE.Vector3().fromBufferAttribute(p, ix ? ix.getX(i + t) : i + t).applyMatrix4(m.matrixWorld);
              if (w.x < 1.4 || w.z * s < 0.15) { near = false; break; }
              w.sub(C);
              q.push([(w.dot(A) - G0) / D, (w.dot(B) - H0) / D, w.dot(N)]);
            }
            if (!near) continue;
            var a = q[0], b = q[1], c = q[2], det = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
            if (Math.abs(det) < 1e-9) continue;
            var ia, ib;
            for (ib = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]))); ib <= Math.min(NB - 1, Math.max(a[1], b[1], c[1])); ib++)
              for (ia = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]))); ia <= Math.min(NA - 1, Math.max(a[0], b[0], c[0])); ia++) {
                var l1 = ((b[1] - c[1]) * (ia - c[0]) + (c[0] - b[0]) * (ib - c[1])) / det;
                var l2 = ((c[1] - a[1]) * (ia - c[0]) + (a[0] - c[0]) * (ib - c[1])) / det, l3 = 1 - l1 - l2;
                if (l1 < -1e-4 || l2 < -1e-4 || l3 < -1e-4) continue;
                var h = l1 * a[2] + l2 * b[2] + l3 * c[2], e = ib * NA + ia;
                if (h > body[e] && h < 0.12) body[e] = h;
              }
          }
        });
      });
      // the shut lines leave slots in the paint: fill them from the sides so the lamp does not dip into them
      var pass, i, j;
      for (pass = 0; pass < 10; pass++) {
        var full = body.slice();
        for (j = 1; j < NB - 1; j++) for (i = 1; i < NA - 1; i++) {
          var f0 = j * NA + i, tot = 0, num = 0;
          if (body[f0] > -0.5) continue;
          [f0 - 1, f0 + 1, f0 - NA, f0 + NA].forEach(function (q) { if (body[q] > -0.5) { tot += body[q]; num++; } });
          if (num > 1) full[f0] = tot / num;
        }
        body = full;
      }
      // smooth it so body creases do not print through the lamp, but never let it sink under the paint
      var soft = body.slice();
      for (pass = 0; pass < 12; pass++) {
        var next = soft.slice();
        for (j = 1; j < NB - 1; j++) for (i = 1; i < NA - 1; i++) {
          var e = j * NA + i, sum = 0, cnt = 0;
          [e, e - 1, e + 1, e - NA, e + NA].forEach(function (q) { if (soft[q] > -0.5) { sum += soft[q]; cnt++; } });
          if (cnt && soft[e] > -0.5) next[e] = Math.max(sum / cnt, body[e]);
        }
        soft = next;
      }
      function at(a, b, lift) {
        var x = clamp((a - G0) / D, 0, NA - 1.001), y = clamp((b - H0) / D, 0, NB - 1.001), ix = x | 0, iy = y | 0, u = x - ix, v = y - iy;
        var f = function (p, q) { var h = soft[q * NA + p]; return h > -0.5 ? h : -0.02; };
        var h = (f(ix, iy) * (1 - u) + f(ix + 1, iy) * u) * (1 - v) + (f(ix, iy + 1) * (1 - u) + f(ix + 1, iy + 1) * u) * v;
        return C.clone().addScaledVector(A, a).addScaledVector(B, b).addScaledVector(N, h + lift);
      }
      function fill(pts, m, lift, dome, n) { // smooth closed outline, filled from its middle
        var b = loop(pts, n || 64), ca = 0, cb = 0;
        b.forEach(function (q) { ca += q[0] / b.length; cb += q[1] / b.length; });
        o.add(surf(function (u, v) {
          var q = b[Math.round(v * b.length) % b.length];
          return at(ca + (q[0] - ca) * u, cb + (q[1] - cb) * u, lift + (dome ? dome(u) : 0));
        }, 16, b.length, m));
      }
      function oval(a, b, ra, rb) { var p = [], t; for (t = 0; t < 24; t++) p.push([a + ra * Math.cos(t / 24 * 2 * Math.PI), b + rb * Math.sin(t / 24 * 2 * Math.PI)]); return p; }
      function edge(pts, r, m, lift) { var b = loop(pts, 120); o.add(tube(b.map(function (q) { return at(q[0], q[1], lift); }), r, m, true, 240)); }
      function path(pts, r, m, lift) {
        var c = new THREE.CatmullRomCurve3(pts.map(function (q) { return V(q[0], q[1], 0); }), false, 'centripetal'), p = [], t;
        for (t = 0; t <= 30; t++) { var q = c.getPoint(t / 30); p.push(at(q.x, q.y, lift)); }
        o.add(tube(p, r, m, false, 60));
      }
      // black housing
      fill(LAMP.rim, k.housing(), 0.0025, null, 160);
      // outboard: the tall clear window with its bright edge
      fill(LAMP.window, smoked, 0.004);
      fill(LAMP.mirror, silver, 0.0052);
      fill(LAMP.prism, k.white(), 0.0052);
      edge(LAMP.window, 0.0028, k.chrome(), 0.01);
      path(LAMP.bar, 0.0036, k.chrome(), 0.011);
      // slanted flutes in the mirror above the bar
      for (i = 0; i < 9; i++) path([[-0.001 + i * 0.0105, 0.045 + i * 0.0044], [0.014 + i * 0.0105, 0.066 + i * 0.0044]], 0.0017, i % 2 ? k.white() : smoked, 0.0068);
      // fine horizontal ribs in the lower glass
      [[-0.066, -0.020, 0.084], [-0.073, -0.022, 0.066], [-0.080, -0.019, 0.052], [-0.087, -0.012, 0.038], [-0.094, -0.004, 0.022]].forEach(function (r) {
        path([[r[1], r[0]], [(r[1] + r[2]) / 2, r[0] - 0.001], [r[2], r[0] + 0.003]], 0.0011, k.chrome(), 0.0066);
      });
      // amber indicator showing at the top of the window
      fill(oval(0.072, 0.111, 0.018, 0.009), k.amber(), 0.0066, function (u) { return 0.002 * (1 - u * u); });
      // main projector: bright collar, dark throat, domed lens
      var pa = 0.022, pb = -0.007;
      fill(oval(pa, pb, 0.048, 0.044), smoked, 0.007);
      edge(oval(pa, pb, 0.047, 0.043), 0.0025, k.chrome(), 0.01);
      edge(oval(pa, pb, 0.039, 0.036), 0.0062, halo, 0.01);
      fill(oval(pa, pb, 0.033, 0.030), k.black(), 0.0085);
      edge(oval(pa, pb, 0.031, 0.028), 0.0022, k.chrome(), 0.01);
      fill(oval(pa, pb + 0.001, 0.025, 0.022), dark, 0.0095, function (u) { return 0.01 * Math.sqrt(Math.max(0, 1 - u * u)); });
      // inboard lamp: clear collar round a faceted chrome bowl
      var ra = -0.096, rb = -0.013;
      edge(oval(ra, rb, 0.048, 0.044), 0.0028, smoked, 0.009);
      edge(oval(ra, rb, 0.040, 0.037), 0.006, halo, 0.009);
      fill(oval(ra, rb, 0.035, 0.032), smoked, 0.0055);
      for (i = 0; i < 4; i++) { // the bright facets sit in the lower half
        var t = Math.PI * (1.08 + i * 0.27);
        path([[ra - 0.004, rb - 0.007], [ra + 0.031 * Math.cos(t), rb + 0.028 * Math.sin(t)]], 0.001, k.reflector(), 0.0068);
      }
      fill([[ra - 0.026, rb - 0.006], [ra - 0.008, rb - 0.008], [ra + 0.012, rb - 0.014], [ra + 0.004, rb - 0.025], [ra - 0.016, rb - 0.022]], silver, 0.0072);
      fill(oval(ra - 0.005, rb - 0.012, 0.009, 0.006), k.white(), 0.008, function (u) { return 0.004 * (1 - u * u); });
      // small round boss above, between the two
      fill(oval(-0.027, 0.071, 0.012, 0.012), smoked, 0.004, function (u) { return 0.004 * (1 - u * u); });
      edge(oval(-0.027, 0.071, 0.013, 0.013), 0.0018, k.trim(), 0.006);
      // moulded line across the clear cover, its domed face, and the rubber edge
      var dome = function (u) { return 0.022 * Math.pow(Math.max(0, 1 - u * u), 0.6); };
      path(LAMP.step, 0.0012, halo, 0.014);
      fill(LAMP.rim, k.cover(), 0.0045, dome, 160);
      edge(LAMP.rim, 0.0062, k.rubber(), 0.0035);
    });
  })();

  return { parts: parts };
});
