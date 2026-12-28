/* SLK Explorer geometry: Mercedes-Benz R170 SLK 230, pre-facelift (1996-2000), procedural, three.js r160+ core only.
   Metres. +x front, +y up, +z right. Part layout follows factory exploded drawings, parts-catalogue
   drawings and photos; sizes and positions are estimates for orientation, not measurements.
   root children: body (body.shell, body.wheels), chassis (context, not selectable), one group per part id. */
window.buildModel = function (THREE) {
  'use strict';

  var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
  var PI = Math.PI;
  var WB = 1.2;          // axle x positions are +/- WB
  var TYRE_R = 0.31;

  /* ---------------------------------------------------------------- helpers */

  // Material set private to one part (or chassis), so highlighting never leaks.
  function palette() {
    var cache = {};
    var defs = {
      alu:    [0xaeb4ba, 0.55, 0.45],
      cast:   [0x7d838a, 0.50, 0.60],
      steel:  [0x9aa0a6, 0.75, 0.35],
      dark:   [0x44494f, 0.55, 0.55],
      black:  [0x26282b, 0.30, 0.65],
      rubber: [0x2b2b2e, 0.00, 0.90],
      zinc:   [0xc4c2b4, 0.70, 0.40],
      exh:    [0x8d7a66, 0.65, 0.45],
      heat:   [0xb9bdc0, 0.80, 0.30],
      accent: [0x5b6670, 0.50, 0.50]
    };
    return function (name) {
      if (!cache[name]) {
        var d = defs[name];
        cache[name] = new THREE.MeshStandardMaterial({ color: d[0], metalness: d[1], roughness: d[2], side: THREE.DoubleSide });
      }
      return cache[name];
    };
  }

  function mesh(parent, geo, mat, x, y, z) {
    var m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    parent.add(m);
    return m;
  }

  // Cylinder along a given axis ('x', 'y' or 'z'), centred at (x,y,z).
  function cyl(parent, mat, r, len, axis, x, y, z, r2, seg) {
    var g = new THREE.CylinderGeometry(r2 === undefined ? r : r2, r, len, seg || 24);
    if (axis === 'x') g.rotateZ(-PI / 2);   // r = rear end, r2 = front end
    else if (axis === 'z') g.rotateX(PI / 2);
    return mesh(parent, g, mat, x, y, z);
  }

  // Cylinder between two arbitrary points.
  function rod(parent, mat, a, b, r, seg) {
    var d = b.clone().sub(a);
    var m = mesh(parent, new THREE.CylinderGeometry(r, r, d.length(), seg || 12), mat);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    return m;
  }

  function box(parent, mat, sx, sy, sz, x, y, z) {
    return mesh(parent, new THREE.BoxGeometry(sx, sy, sz), mat, x, y, z);
  }

  // Surface of revolution about the x axis. profile = [[radius, x], ...]
  function latheX(parent, mat, profile, x, y, z, seg) {
    var pts = profile.map(function (p) { return new THREE.Vector2(p[0], p[1]); });
    var g = new THREE.LatheGeometry(pts, seg || 40);
    g.rotateZ(-PI / 2);
    return mesh(parent, g, mat, x, y, z);
  }

  function tube(parent, mat, pts, r, seg, radial) {
    var c = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    var g = new THREE.TubeGeometry(c, seg || Math.max(16, pts.length * 14), r, radial || 14, false);
    return mesh(parent, g, mat);
  }

  // Sleeve-in-rubber bushing: outer shell, rubber annulus, inner steel sleeve.
  function bushing(parent, m, x, y, z, axis, R, len) {
    var g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    function ring(mat, ro, ri, h) {
      var p = [[ri, -h / 2], [ro, -h / 2], [ro, h / 2], [ri, h / 2], [ri, -h / 2]];
      latheX(g, mat, p, 0, 0, 0, 24);
    }
    ring(m('zinc'), R, R * 0.86, len);
    ring(m('rubber'), R * 0.86, R * 0.42, len * 0.86);
    ring(m('steel'), R * 0.42, R * 0.22, len * 1.3);
    if (axis === 'y') g.rotation.z = PI / 2;
    else if (axis === 'z') g.rotation.y = PI / 2;
    return g;
  }

  function circlePath(cx, cy, r) {
    var p = new THREE.Path();
    p.absarc(cx, cy, r, 0, PI * 2, true);
    return p;
  }

  // Extruded flat plate facing along x. Shape coords (u,v) map to (-z, y).
  function plateX(parent, mat, shape, depth, x, y, z, bevel) {
    var g = new THREE.ExtrudeGeometry(shape, {
      depth: depth, curveSegments: 16,
      bevelEnabled: !!bevel, bevelSize: bevel || 0, bevelThickness: bevel || 0, bevelSegments: 2
    });
    g.translate(0, 0, -depth / 2);
    g.rotateY(PI / 2);
    return mesh(parent, g, mat, x, y, z);
  }

  function interp(table, x) {
    var n = table.length;
    if (x <= table[0][0]) return table[0][1];
    if (x >= table[n - 1][0]) return table[n - 1][1];
    var i = 0;
    while (x > table[i + 1][0]) i++;
    var p0 = table[Math.max(i - 1, 0)], p1 = table[i], p2 = table[i + 1], p3 = table[Math.min(i + 2, n - 1)];
    var h = p2[0] - p1[0], t = (x - p1[0]) / h;
    var m1 = (p2[1] - p0[1]) / (p2[0] - p0[0]) * h;
    var m2 = (p3[1] - p1[1]) / (p3[0] - p1[0]) * h;
    var t2 = t * t, t3 = t2 * t;
    var v = (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2;
    return Math.min(Math.max(v, Math.min(p1[1], p2[1]) - 0.005), Math.max(p1[1], p2[1]) + 0.005);
  }

  // Skin a list of equally long point rings.
  function loft(rings) {
    var n = rings[0].length, pos = [], idx = [];
    rings.forEach(function (r) { r.forEach(function (p) { pos.push(p.x, p.y, p.z); }); });
    for (var i = 0; i < rings.length - 1; i++) {
      for (var j = 0; j < n - 1; j++) {
        var a = i * n + j, b = a + n;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  // When parts_mechanical.js is loaded its parts replace the stand-ins drawn here.
  function loaded(id) { return (window.PARTS || []).some(function (q) { return q.id === id; }); }

  var root = new THREE.Group(); root.name = 'slk';
  var body = new THREE.Group(); body.name = 'body';
  var shellGroup = new THREE.Group(); shellGroup.name = 'shell';
  var wheelGroup = new THREE.Group(); wheelGroup.name = 'wheels';   // viewer may keep these visible
  root.add(body);
  body.add(shellGroup, wheelGroup);
  var parts = {};

  function part(id, ex, ey, ez) {
    var g = new THREE.Group();
    g.name = id;
    root.add(g);
    parts[id] = { object: g, explode: V(ex, ey, ez) };
    return { g: g, m: palette() };
  }

  /* ---------------------------------------------------------------- body */
  (function buildBody() {
    var shell = new THREE.MeshStandardMaterial({ color: 0x8fb4d8, metalness: 0.3, roughness: 0.35, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false });
    var glass = new THREE.MeshStandardMaterial({ color: 0x5d88a8, metalness: 0.4, roughness: 0.15, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false });
    var line = new THREE.LineBasicMaterial({ color: 0x6f9cc4, transparent: true, opacity: 0.65, depthWrite: false });
    var lampW = new THREE.MeshStandardMaterial({ color: 0xe8eef2, roughness: 0.2, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
    var lampA = new THREE.MeshStandardMaterial({ color: 0xe08a1e, roughness: 0.3, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide });
    var lampR = new THREE.MeshStandardMaterial({ color: 0xb02a2a, roughness: 0.3, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });

    function addLine(pts) {
      var l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), line);
      shellGroup.add(l);
    }

    // Side-view and plan-view profiles: [x, value]
    var TOP = [[-1.997, 0.66], [-1.95, 0.85], [-1.82, 0.925], [-1.55, 0.962], [-1.15, 0.968], [-0.6, 0.925], [0.0, 0.915], [0.40, 0.925], [0.65, 0.905], [0.95, 0.865], [1.30, 0.805], [1.62, 0.725], [1.83, 0.640], [1.94, 0.555], [1.998, 0.47]];
    var BOT = [[-1.997, 0.385], [-1.90, 0.345], [-1.62, 0.27], [-0.85, 0.185], [0.0, 0.175], [0.85, 0.180], [1.62, 0.20], [1.85, 0.215], [1.95, 0.26], [1.998, 0.35]];
    var HW = [[-1.997, 0.52], [-1.94, 0.69], [-1.78, 0.79], [-1.45, 0.850], [-1.15, 0.857], [-0.4, 0.838], [0.45, 0.838], [1.15, 0.852], [1.50, 0.825], [1.75, 0.755], [1.90, 0.655], [1.96, 0.54], [1.998, 0.34]];

    // Pre-facelift overall length 3.995: nose +1.960, tail -2.035.
    function mapX(x) {
      if (x > WB) return WB + (x - WB) * 0.953;
      if (x < -WB) return -WB + (x + WB) * 1.048;
      return x;
    }
    [TOP, BOT, HW].forEach(function (t) { t.forEach(function (q) { q[0] = mapX(q[0]); }); });

    var ARCH_R = 0.375;
    function archY(x) {
      var y = 0;
      [-WB, WB].forEach(function (a) {
        var d = x - a;
        if (Math.abs(d) < ARCH_R) y = Math.max(y, TYRE_R + Math.sqrt(ARCH_R * ARCH_R - d * d));
      });
      return y;
    }

    // Half cross-section from sill (j=0) over the side to the centreline of hood/deck.
    function halfSection(x) {
      var w = interp(HW, x), yt = interp(TOP, x), yb = interp(BOT, x), a = archY(x);
      var h = yt - yb;
      var p = [
        [0.90, yb], [0.955, yb + 0.05 * h], [0.985, yb + 0.20 * h], [1.000, yb + 0.45 * h],
        [0.988, yb + 0.66 * h], [0.955, yb + 0.82 * h], [0.900, yb + 0.93 * h], [0.790, yt - 0.008],
        [0.560, yt + 0.004], [0.300, yt + 0.016], [0.000, yt + 0.022]
      ];
      return p.map(function (q, j) {
        var y = q[1];
        if (a && j <= 7) y = Math.max(y, Math.min(a + j * 0.004, yt - 0.01));
        return [q[0] * w, y];
      });
    }

    function surfaceY(x, z) {                     // height of the shell at plan position (x, |z|)
      var h = halfSection(x);
      for (var j = h.length - 1; j > 3; j--) {
        var a = h[j], b = h[j - 1];               // a is nearer the centreline
        if (z >= a[0] && z <= b[0]) return a[1] + (b[1] - a[1]) * (z - a[0]) / (b[0] - a[0] || 1);
      }
      return h[3][1];
    }

    var xs = [];
    var N = 170;
    for (var i = 0; i <= N; i++) xs.push(mapX(-1.997) + (mapX(1.998) - mapX(-1.997)) * i / N);

    var rings = xs.map(function (x) {
      var h = halfSection(x);
      var ring = h.map(function (q) { return V(x, q[1], q[0]); });
      for (var j = h.length - 2; j >= 0; j--) ring.push(V(x, h[j][1], -h[j][0]));
      return ring;
    });
    mesh(shellGroup, loft(rings), shell);

    // Nose and tail caps (no floor, so the underside stays open).
    [rings[0], rings[rings.length - 1]].forEach(function (r) {
      var c = V(0, 0, 0);
      r.forEach(function (p) { c.add(p); });
      c.divideScalar(r.length);
      var pos = [];
      for (var j = 0; j < r.length; j++) {
        var a = r[j], b = r[(j + 1) % r.length];
        pos.push(c.x, c.y, c.z, a.x, a.y, a.z, b.x, b.y, b.z);
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.computeVertexNormals();
      mesh(shellGroup, g, shell);
      addLine(r.concat([r[0]]));
    });

    // Character lines
    [0, 3, 7].forEach(function (j) {
      [1, -1].forEach(function (s) {
        addLine(xs.map(function (x) { var q = halfSection(x)[j]; return V(x, q[1], s * q[0]); }));
      });
    });

    // Hardtop: windscreen, roof and rear window
    var ROOF = [[-1.16, 0.975], [-1.00, 1.095], [-0.82, 1.212], [-0.62, 1.270], [-0.42, 1.289], [-0.18, 1.262], [-0.08, 1.235], [0.14, 1.095], [0.42, 0.93]];
    function roofSection(x) {
      var top = interp(ROOF, x);
      var base = interp(TOP, x) - 0.005;
      var wb = interp(HW, x) * 0.885;
      var k = Math.max(0, Math.min(1, (top - base) / 0.33));
      var wr = wb - 0.165 * k;
      var h = Math.max(top - base, 0.001);
      return [
        [wb, base], [wb + (wr - wb) * 0.45, base + h * 0.50], [wr, base + h * 0.87],
        [wr * 0.88, base + h * 0.96], [wr * 0.55, top - 0.004], [0, top]
      ];
    }
    function roofLoft(x0, x1, mat) {
      var out = [];
      for (var i = 0; i <= 24; i++) {
        var x = x0 + (x1 - x0) * i / 24, h = roofSection(x);
        var ring = h.map(function (q) { return V(x, q[1], q[0]); });
        for (var j = h.length - 2; j >= 0; j--) ring.push(V(x, h[j][1], -h[j][0]));
        out.push(ring);
      }
      mesh(shellGroup, loft(out), mat);
    }
    roofLoft(-1.16, -0.80, glass);  // rear window
    roofLoft(-0.80, -0.10, shell);  // roof panel
    roofLoft(-0.10, 0.42, glass);   // windscreen
    var roofXs = [];
    for (var r = 0; r <= 48; r++) roofXs.push(-1.16 + 1.58 * r / 48);
    [1, -1].forEach(function (s) {
      addLine(roofXs.map(function (x) { var q = roofSection(x)[2]; return V(x, q[1], s * q[0]); }));
      addLine(roofXs.map(function (x) { var q = roofSection(x)[0]; return V(x, q[1], s * q[0]); }));
      // B-pillar, door shut lines and fuel flap
      addLine(roofSection(-0.80).slice(0, 3).map(function (q) { return V(-0.80, q[1], s * q[0]); }));
      addLine([V(0.50, 0.91, s * 0.79), V(0.52, 0.62, s * 0.848), V(0.45, 0.29, s * 0.82), V(-0.62, 0.29, s * 0.82), V(-0.82, 0.50, s * 0.855), V(-0.88, 0.92, s * 0.78)]);
      if (s > 0) addLine([V(-1.00, 0.89, 0.83), V(-1.16, 0.89, 0.84), V(-1.16, 0.78, 0.862), V(-1.00, 0.78, 0.862), V(-1.00, 0.89, 0.83)]);
      // mirrors
      var mir = mesh(shellGroup, new THREE.SphereGeometry(1, 16, 10), shell, 0.30, 0.985, s * 0.88);
      mir.scale.set(0.055, 0.052, 0.10);
      rod(shellGroup, shell, V(0.34, 0.93, s * 0.77), V(0.31, 0.97, s * 0.84), 0.016);
      // headlamps: large teardrop lenses, round at the nose, swept back up the wing
      var lens = [[1.875, 0.350, 0.430], [1.845, 0.300, 0.540], [1.790, 0.285, 0.630], [1.720, 0.330, 0.690],
                  [1.640, 0.450, 0.725], [1.560, 0.590, 0.745], [1.500, 0.700, 0.750]];   // [x, |z| inner, |z| outer]
      var strips = lens.map(function (q) {
        var row = [];
        for (var k = 0; k <= 6; k++) {
          var z = q[1] + (q[2] - q[1]) * k / 6;
          row.push(V(q[0], surfaceY(q[0], z) + 0.007, s * z));
        }
        return row;
      });
      mesh(shellGroup, loft(strips), lampW);
      addLine(strips.map(function (r) { return r[0]; }));
      addLine(strips.map(function (r) { return r[6]; }));
      addLine(strips[0]);
      // amber side marker on the bumper corner and small repeater on the wing
      var amber = mesh(shellGroup, new THREE.SphereGeometry(1, 16, 8), lampA, 1.700, 0.435, s * (interp(HW, 1.700) + 0.002));
      amber.scale.set(0.085, 0.022, 0.014);
      amber.rotation.y = s * 0.30;
      var rpt = mesh(shellGroup, new THREE.SphereGeometry(1, 12, 8), lampA, 0.70, 0.66, s * (interp(HW, 0.70) + 0.001));
      rpt.scale.set(0.030, 0.015, 0.008);
      // fog lamp
      var fog = mesh(shellGroup, new THREE.SphereGeometry(1, 16, 8), lampW, 1.875, 0.315, s * 0.56);
      fog.scale.set(0.045, 0.038, 0.085);
      fog.rotation.y = s * 0.55;
      // triangular tail lamp with its clear middle band
      var tl = new THREE.BufferGeometry().setFromPoints([
        V(-1.70, 0.945, s * 0.775), V(-2.005, 0.860, s * 0.640), V(-2.010, 0.660, s * 0.660),
        V(-1.70, 0.945, s * 0.775), V(-2.010, 0.660, s * 0.660), V(-1.93, 0.650, s * 0.775)]);
      tl.computeVertexNormals();
      mesh(shellGroup, tl, lampR);
      addLine([V(-1.70, 0.945, s * 0.775), V(-2.005, 0.860, s * 0.640), V(-2.010, 0.660, s * 0.660), V(-1.93, 0.650, s * 0.775), V(-1.70, 0.945, s * 0.775)]);
      addLine([V(-2.012, 0.780, s * 0.652), V(-1.875, 0.782, s * 0.790)]);
      addLine([V(-2.012, 0.735, s * 0.655), V(-1.900, 0.737, s * 0.788)]);
    });
    [-1.16, -0.80, -0.10, 0.42].forEach(function (x) {
      var h = roofSection(x), pts = h.map(function (q) { return V(x, q[1], q[0]); });
      for (var j = h.length - 2; j >= 0; j--) pts.push(V(x, h[j][1], -h[j][0]));
      addLine(pts);
    });
    // Pre-facelift nose: oval-ended mesh grille with large star, slatted lower intake
    function noseX(y, z) {                       // follows the lofted nose face
      return interp([[0.25, 1.905], [0.285, 1.928], [0.32, 1.944], [0.35, 1.958], [0.47, 1.958], [0.55, 1.922]], y) -
             interp([[0, 0], [0.20, 0.004], [0.34, 0.012], [0.46, 0.030], [0.54, 0.045], [0.60, 0.072]], Math.abs(z));
    }
    function nosePt(y, z) { return V(noseX(y, z) + 0.002, y, z); }
    function span(y, half) {
      var pts = [];
      for (var i = -8; i <= 8; i++) pts.push(nosePt(y, half * i / 8));
      addLine(pts);
    }
    var grille = [[0.530, -0.270], [0.545, -0.150], [0.550, 0], [0.545, 0.150], [0.530, 0.270], [0.490, 0.305], [0.440, 0.270], [0.405, 0.200], [0.398, 0], [0.405, -0.200], [0.440, -0.270], [0.490, -0.305], [0.530, -0.270]];
    addLine(grille.map(function (q) { return nosePt(q[0], q[1]); }));
    [0.425, 0.450, 0.475, 0.500, 0.525].forEach(function (y) { span(y, 0.262); });
    [0.250, 0.285, 0.320].forEach(function (y) { span(y, 0.46); });
    span(0.365, 0.60);
    var star = new THREE.Group();
    star.position.set(noseX(0.474, 0) + 0.004, 0.474, 0);
    shellGroup.add(star);
    var badge = new THREE.MeshStandardMaterial({ color: 0xcfd6dc, metalness: 0.8, roughness: 0.25, transparent: true, opacity: 0.75 });
    var ringG = new THREE.TorusGeometry(0.070, 0.007, 8, 32);
    ringG.rotateY(PI / 2);
    mesh(star, ringG, badge);
    for (var s3 = 0; s3 < 3; s3++) {
      var an = s3 * PI * 2 / 3;
      rod(star, badge, V(0, 0, 0), V(0, 0.067 * Math.cos(an), 0.067 * Math.sin(an)), 0.007);
    }

    // Wheels: tyre, five-spoke alloy, brake disc
    var tyreM = new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.9, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
    var rimM = new THREE.MeshStandardMaterial({ color: 0xc6cbd0, metalness: 0.7, roughness: 0.35, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
    var discM = new THREE.MeshStandardMaterial({ color: 0x777d83, metalness: 0.6, roughness: 0.5, transparent: true, opacity: 0.5, depthWrite: false });
    function latheZ(parent, mat, prof) {
      var g = new THREE.LatheGeometry(prof.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 48);
      g.rotateX(PI / 2);   // lathe axis -> +z
      return mesh(parent, g, mat);
    }
    [[WB, 0.744, 0.205], [-WB, 0.7425, 0.225]].forEach(function (a) {
      [1, -1].forEach(function (s) {
        var w = new THREE.Group();
        w.position.set(a[0], TYRE_R, s * a[1]);
        if (s < 0) w.rotation.y = PI;    // local +z is always outboard
        wheelGroup.add(w);
        var h = a[2] / 2;
        latheZ(w, tyreM, [[0.208, -h * 0.85], [0.255, -h], [0.295, -h * 0.92], [0.310, -h * 0.6], [0.310, h * 0.6], [0.295, h * 0.92], [0.255, h], [0.208, h * 0.85]]);
        latheZ(w, rimM, [[0.208, -h * 0.85], [0.195, -h * 0.7], [0.190, h * 0.6], [0.212, h * 0.86]]);
        latheZ(w, rimM, [[0.0, h * 0.72], [0.045, h * 0.72], [0.062, h * 0.5], [0.062, h * 0.2]]);
        for (var k = 0; k < 7; k++) {
          var an = k * PI * 2 / 7 + PI / 2;
          var sp = box(w, rimM, 0.150, 0.036, 0.024, 0.125 * Math.cos(an), 0.125 * Math.sin(an), h * 0.62);
          sp.rotation.z = an;
        }
        cyl(w, discM, 0.14, 0.022, 'z', 0, 0, -h * 0.35, undefined, 40);
      });
    });
  })();

  /* ---------------------------------------------------------------- chassis context (not selectable) */
  var chassis = new THREE.Group();
  chassis.name = 'chassis';
  root.add(chassis);
  var cm = palette();
  (function buildChassis() {
    var k = cm('accent');
    var links = new THREE.Group();
    links.name = 'links';
    links.visible = !loaded('mech_front_arms');
    // Front axle carrier: one beam under the engine with raised mount ears
    [-0.028, 0.028].forEach(function (dx) {
      tube(chassis, k, [V(1.14 + dx, 0.300, -0.37), V(1.13 + dx, 0.285, -0.27), V(1.15 + dx * 1.8, 0.190, -0.13), V(1.15 + dx * 1.8, 0.185, 0.13), V(1.13 + dx, 0.285, 0.27), V(1.14 + dx, 0.300, 0.37)], 0.020, 80, 10);
    });
    [1, -1].forEach(function (s) {
      box(chassis, k, 0.16, 0.022, 0.09, 1.13, 0.283, s * 0.265);
      tube(chassis, k, [V(1.38, 0.265, s * 0.33), V(1.17, 0.285, s * 0.29), V(1.00, 0.265, s * 0.33)], 0.022);
      rod(chassis, k, V(1.17, 0.285, s * 0.29), V(1.19, 0.57, s * 0.45), 0.020);
    });
    // Rear subframe: saddle with two arched cross bridges and four corner ears
    [1, -1].forEach(function (s) {
      tube(chassis, k, [V(-0.93, 0.44, s * 0.50), V(-1.06, 0.455, s * 0.39), V(-1.20, 0.465, s * 0.36), V(-1.35, 0.475, s * 0.38), V(-1.48, 0.47, s * 0.46)], 0.032, 60);
    });
    var f = tube(chassis, k, [V(-1.02, 0.445, -0.42), V(-1.04, 0.490, -0.20), V(-1.04, 0.497, 0.20), V(-1.02, 0.445, 0.42)], 0.036, 60);
    f.name = 'frontBridge';
    tube(chassis, k, [V(-1.42, 0.47, -0.41), V(-1.45, 0.520, -0.18), V(-1.45, 0.520, 0.18), V(-1.42, 0.47, 0.41)], 0.028, 60);
    [[-0.93, 0.50, 0.440, 0.062], [-1.48, 0.46, 0.470, 0.057]].forEach(function (q) {
      [1, -1].forEach(function (s) {
        var t = new THREE.TorusGeometry(q[3], 0.012, 8, 28);
        t.rotateX(PI / 2);
        mesh(chassis, t, k, q[0], q[2], s * q[1]);
      });
    });
    chassis.add(links);
    [1, -1].forEach(function (s) {
      var dk = cm('dark'), st = cm('steel');
      function arm(a, b, r, mat) { rod(links, mat || dk, V(a[0], a[1], s * a[2]), V(b[0], b[1], s * b[2]), r); }
      function coil(x, y0, y1) {
        var pts = [];
        for (var i = 0; i <= 120; i++) {
          var an = i / 120 * PI * 12;
          pts.push(V(x + 0.052 * Math.cos(an), y0 + (y1 - y0) * i / 120, s * 0.48 + 0.052 * Math.sin(an)));
        }
        tube(links, dk, pts, 0.009, 180, 6);
      }
      // front double wishbone
      arm([1.38, 0.24, 0.36], [1.20, 0.21, 0.645], 0.026);
      arm([1.00, 0.24, 0.36], [1.20, 0.21, 0.645], 0.026);
      arm([1.31, 0.57, 0.47], [1.20, 0.55, 0.62], 0.016);
      arm([1.07, 0.57, 0.47], [1.20, 0.55, 0.62], 0.016);
      arm([1.20, 0.21, 0.645], [1.20, 0.55, 0.62], 0.024, cm('cast'));
      coil(1.20, 0.23, 0.60);
      arm([1.12, 0.23, 0.56], [1.135, 0.80, 0.55], 0.022, st);
      // rear multilink
      arm([-1.11, 0.27, 0.33], [-1.19, 0.21, 0.62], 0.024);
      arm([-1.30, 0.27, 0.33], [-1.21, 0.21, 0.62], 0.024);
      arm([-0.90, 0.33, 0.44], [-1.12, 0.37, 0.62], 0.018);
      arm([-0.96, 0.43, 0.39], [-1.14, 0.43, 0.62], 0.015);
      arm([-1.14, 0.47, 0.36], [-1.17, 0.45, 0.62], 0.016);
      arm([-1.40, 0.31, 0.34], [-1.32, 0.29, 0.62], 0.012);
      arm([-1.17, 0.45, 0.62], [-1.19, 0.21, 0.62], 0.028, cm('cast'));
      arm([-1.12, 0.37, 0.62], [-1.32, 0.29, 0.62], 0.022, cm('cast'));
      coil(-1.205, 0.24, 0.53);
      arm([-1.27, 0.23, 0.57], [-1.33, 0.80, 0.55], 0.022, st);
    });
    tube(links, cm('steel'), [V(1.22, 0.24, -0.55), V(1.40, 0.28, -0.50), V(1.48, 0.28, -0.36), V(1.48, 0.28, 0.36), V(1.40, 0.28, 0.50), V(1.22, 0.24, 0.55)], 0.012, 90, 10);
    tube(links, cm('steel'), [V(-1.22, 0.23, -0.56), V(-1.35, 0.40, -0.52), V(-1.40, 0.45, -0.36), V(-1.40, 0.45, 0.36), V(-1.35, 0.40, 0.52), V(-1.22, 0.23, 0.56)], 0.010, 90, 10);
  })();

  /* ---------------------------------------------------------------- driveline axis */
  var CRANK = V(0.73, 0.420, 0);     // engine rear face on crank axis
  var OUT = V(0.040, 0.388, 0);      // transmission output flange face
  var slope = Math.atan2(CRANK.y - OUT.y, CRANK.x - OUT.x);
  function axisY(x) { return OUT.y + (x - OUT.x) * Math.tan(slope); }

  /* ---------------------------------------------------------------- engine */
  (function () {
    var p = part('engine', 0.55, 0.10, 0), m = p.m;
    var e = new THREE.Group();                 // local origin: crank axis at rear face
    e.position.copy(CRANK);
    e.rotation.x = 15 * PI / 180;              // lean toward the right side
    p.g.add(e);
    function rrect(w0, w1, y0, y1) {           // tapered rounded cross-section
      var s = new THREE.Shape(), r = 0.018;
      s.moveTo(-w0 + r, y0); s.lineTo(w0 - r, y0); s.quadraticCurveTo(w0, y0, w0, y0 + r);
      s.lineTo(w1, y1 - r); s.quadraticCurveTo(w1, y1, w1 - r, y1); s.lineTo(-w1 + r, y1);
      s.quadraticCurveTo(-w1, y1, -w1, y1 - r); s.lineTo(-w0, y0 + r); s.quadraticCurveTo(-w0, y0, -w0 + r, y0);
      return s;
    }
    plateX(e, m('cast'), rrect(0.095, 0.125, -0.075, 0.165), 0.47, 0.255, 0, 0, 0.006);   // block
    plateX(e, m('alu'), rrect(0.115, 0.105, 0.172, 0.270), 0.47, 0.255, 0, 0, 0.006);     // head
    plateX(e, m('black'), rrect(0.098, 0.060, 0.278, 0.340), 0.44, 0.255, 0, 0, 0.008);   // cam cover
    plateX(e, m('alu'), rrect(0.085, 0.102, -0.115, -0.082), 0.46, 0.255, 0, 0, 0.004);   // upper oil pan
    box(e, m('dark'), 0.22, 0.065, 0.15, 0.14, -0.150, 0);                                // rear sump
    for (var i = 0; i < 4; i++) {
      var x = 0.085 + i * 0.113;
      box(e, m('dark'), 0.052, 0.03, 0.05, x, 0.355, 0);                                  // coil covers
      cyl(e, m('cast'), 0.012, 0.21, 'y', x + 0.055, 0.04, 0.118);                        // block ribs
      tube(e, m('alu'), [V(x, 0.215, -0.11), V(x, 0.265, -0.19), V(x, 0.215, -0.235)], 0.028); // intake runners
    }
    cyl(e, m('alu'), 0.048, 0.40, 'x', 0.255, 0.205, -0.235);                             // plenum
    plateX(e, m('dark'), rrect(0.17, 0.17, -0.09, 0.20), 0.012, 0.004, 0, 0);             // rear flange
    // front timing cover and belt drive
    box(e, m('alu'), 0.045, 0.34, 0.20, 0.515, 0.085, 0);
    var pulleys = [[0.0, 0.0, 0.085], [0.155, 0.11, 0.050], [0.19, -0.13, 0.055], [0.20, 0.02, 0.040], [0.0, -0.17, 0.045]];
    pulleys.forEach(function (q) { cyl(e, m('steel'), q[2], 0.028, 'x', 0.565, q[0], q[1]); });
    var belt = [[0.0, -0.215], [-0.085, 0.0], [-0.01, 0.075], [0.155, 0.162], [0.24, 0.03], [0.245, -0.14], [0.19, -0.186], [0.0, -0.215]];
    tube(e, m('rubber'), belt.map(function (q) { return V(0.566, q[0], q[1]); }), 0.007, 90, 8);
    var acc = new THREE.Group();           // stand-ins replaced by mech_ parts when loaded
    acc.name = 'accessories';
    acc.visible = !loaded('mech_supercharger');
    e.add(acc);
    // Roots supercharger with ribbed case, pulley snout and outlet duct
    plateX(acc, m('alu'), rrect(0.064, 0.064, -0.015, 0.110), 0.19, 0.450, 0, 0.225, 0.012);
    for (var r = 0; r < 5; r++) box(acc, m('cast'), 0.010, 0.115, 0.158, 0.385 + r * 0.033, 0.048, 0.225);
    cyl(acc, m('steel'), 0.030, 0.06, 'x', 0.575, 0.05, 0.22);
    tube(acc, m('black'), [V(0.42, 0.10, 0.23), V(0.56, 0.17, 0.20), V(0.63, 0.20, 0.0), V(0.56, 0.20, -0.19), V(0.45, 0.205, -0.235)], 0.028);
    // alternator, filler cap
    cyl(acc, m('alu'), 0.062, 0.12, 'x', 0.50, -0.14, 0.215);
    cyl(e, m('black'), 0.030, 0.025, 'y', 0.40, 0.355, 0.035);
    // engine side brackets for the mounts
    box(e, m('dark'), 0.09, 0.035, 0.09, 0.40, 0.000, 0.140);
    box(e, m('dark'), 0.09, 0.035, 0.09, 0.40, -0.01, -0.140);
  })();

  /* ---------------------------------------------------------------- engine mounts */
  (function () {
    var p = part('engine_mounts', 0.55, -0.38, 0), m = p.m;
    [[0.265, 0.385], [-0.265, 0.435]].forEach(function (q) {
      var z = q[0], s = z > 0 ? 1 : -1, x = 1.13, y = 0.294;
      var prof = [[0.0, 0], [0.040, 0], [0.047, 0.008], [0.036, 0.020], [0.049, 0.032], [0.049, 0.038], [0.037, 0.050], [0.043, 0.058], [0.030, 0.066], [0.0, 0.066]];
      var g = new THREE.LatheGeometry(prof.map(function (v) { return new THREE.Vector2(v[0], v[1]); }), 32);
      mesh(p.g, g, m('rubber'), x, y, z);
      cyl(p.g, m('zinc'), 0.034, 0.008, 'y', x, y + 0.069, z);
      cyl(p.g, m('zinc'), 0.051, 0.006, 'y', x, y + 0.035, z);
      rod(p.g, m('steel'), V(x, y + 0.07, z), V(x, y + 0.095, z), 0.009);
      // cast arm from the block down to the top of the mount
      var top = y + 0.082;
      var inner = V(x, q[1] + 0.02, s * 0.140);
      [-0.045, 0.045].forEach(function (dx) { rod(p.g, m('alu'), V(x + dx, inner.y, inner.z), V(x + dx * 0.3, top, z), 0.014); });
      rod(p.g, m('alu'), V(x, inner.y - 0.06, inner.z), V(x, top, z), 0.016);
      box(p.g, m('alu'), 0.13, 0.11, 0.016, x, inner.y - 0.02, inner.z);
      box(p.g, m('alu'), 0.070, 0.016, 0.070, x, top, z);
    });
  })();

  /* ---------------------------------------------------------------- flex plate */
  (function () {
    var p = part('flex_plate', 0.34, -0.55, 0), m = p.m;
    var x = 0.718, y = axisY(x);
    var disc = new THREE.Shape();
    disc.absarc(0, 0, 0.138, 0, PI * 2, false);
    disc.holes.push(circlePath(0, 0, 0.030));
    var i, a;
    for (i = 0; i < 8; i++) { a = i * PI / 4; disc.holes.push(circlePath(0.047 * Math.cos(a), 0.047 * Math.sin(a), 0.0062)); }
    for (i = 0; i < 4; i++) {                 // kidney windows
      a = i * PI / 2 + PI / 4;
      var win = new THREE.Path();
      win.absarc(0, 0, 0.100, a - 0.45, a + 0.45, false);
      win.absarc(0.084 * Math.cos(a + 0.45), 0.084 * Math.sin(a + 0.45), 0.016, a + 0.45, a + 0.45 + PI, false);
      win.absarc(0, 0, 0.068, a + 0.45, a - 0.45, true);
      win.absarc(0.084 * Math.cos(a - 0.45), 0.084 * Math.sin(a - 0.45), 0.016, a - 0.45 + PI, a - 0.45 + PI * 2, false);
      disc.holes.push(win);
    }
    for (i = 0; i < 6; i++) { a = i * PI / 3; disc.holes.push(circlePath(0.114 * Math.cos(a), 0.114 * Math.sin(a), 0.008)); }
    plateX(p.g, m('steel'), disc, 0.004, x, y, 0);
    var step = new THREE.TorusGeometry(0.130, 0.004, 8, 64);
    step.rotateY(PI / 2);
    mesh(p.g, step, m('steel'), x + 0.001, y, 0);
    var gear = new THREE.Shape(), T = 110;
    for (i = 0; i <= T * 4; i++) {
      a = i / (T * 4) * PI * 2;
      var rr = (i % 4 === 1 || i % 4 === 2) ? 0.1590 : 0.1525;
      if (i === 0) gear.moveTo(rr * Math.cos(a), rr * Math.sin(a));
      else gear.lineTo(rr * Math.cos(a), rr * Math.sin(a));
    }
    gear.holes.push(circlePath(0, 0, 0.136));
    plateX(p.g, m('dark'), gear, 0.012, x, y, 0);
    var hub = new THREE.Shape();
    hub.absarc(0, 0, 0.058, 0, PI * 2, false);
    hub.holes.push(circlePath(0, 0, 0.030));
    for (i = 0; i < 8; i++) { a = i * PI / 4; hub.holes.push(circlePath(0.047 * Math.cos(a), 0.047 * Math.sin(a), 0.0062)); }
    plateX(p.g, m('zinc'), hub, 0.005, x + 0.0048, y, 0);
    plateX(p.g, m('zinc'), hub, 0.005, x - 0.0048, y, 0);
  })();

  /* ---------------------------------------------------------------- torque converter */
  (function () {
    var p = part('torque_converter', 0.11, -0.55, 0), m = p.m;
    var x = 0.660, y = axisY(x), i, a;
    latheX(p.g, m('zinc'), [[0.030, -0.078], [0.050, -0.066], [0.085, -0.058], [0.125, -0.036], [0.138, -0.008], [0.135, 0.022], [0.118, 0.040], [0.070, 0.046], [0.020, 0.048], [0.0, 0.050]], x, y, 0);
    latheX(p.g, m('steel'), [[0.029, -0.12], [0.029, -0.076]], x, y, 0);
    var seam = new THREE.TorusGeometry(0.138, 0.0045, 8, 48);
    seam.rotateY(PI / 2);
    mesh(p.g, seam, m('dark'), x - 0.006, y, 0);
    for (i = 0; i < 6; i++) {
      a = i * PI / 3;
      cyl(p.g, m('steel'), 0.011, 0.016, 'x', x + 0.046, y + 0.114 * Math.sin(a), 0.114 * Math.cos(a));
    }
    cyl(p.g, m('steel'), 0.022, 0.022, 'x', x + 0.050, y, 0);
  })();

  /* ---------------------------------------------------------------- transmission (722.6) */
  (function () {
    var p = part('transmission', -0.12, -0.55, 0), m = p.m;
    var t = new THREE.Group();               // local origin: output flange, +x toward engine
    t.position.copy(OUT);
    t.rotation.z = slope;
    p.g.add(t);
    // bell housing (hollow), main case, tail housing
    latheX(t, m('alu'), [[0.205, 0.672], [0.205, 0.648], [0.185, 0.630], [0.172, 0.575], [0.150, 0.520], [0.128, 0.485], [0.122, 0.470]], 0, 0, 0, 48);
    latheX(t, m('alu'), [[0.122, 0.470], [0.130, 0.455], [0.130, 0.425], [0.118, 0.415], [0.116, 0.235], [0.124, 0.225], [0.124, 0.200], [0.105, 0.185], [0.092, 0.110], [0.082, 0.070], [0.070, 0.040], [0.045, 0.030]], 0, 0, 0, 48);
    var i, a;
    for (i = 0; i < 10; i++) {               // bell bolt lugs
      a = i * PI / 5 + 0.31;
      cyl(t, m('cast'), 0.014, 0.032, 'x', 0.656, 0.210 * Math.sin(a), 0.210 * Math.cos(a));
    }
    for (i = 0; i < 8; i++) {                // case ribs
      a = i * PI / 4 + PI / 8;
      rod(t, m('cast'), V(0.19, 0.108 * Math.sin(a), 0.108 * Math.cos(a)), V(0.455, 0.122 * Math.sin(a), 0.122 * Math.cos(a)), 0.006, 8);
      rod(t, m('cast'), V(0.485, 0.130 * Math.sin(a), 0.130 * Math.cos(a)), V(0.645, 0.190 * Math.sin(a), 0.190 * Math.cos(a)), 0.006, 8);
    }
    // ribbed oil pan with bolts and drain plug
    function panShape(l, w, r) {
      var s = new THREE.Shape(), hl = l / 2, hw = w / 2;
      s.moveTo(-hl + r, -hw); s.lineTo(hl - r, -hw); s.quadraticCurveTo(hl, -hw, hl, -hw + r);
      s.lineTo(hl, hw - r); s.quadraticCurveTo(hl, hw, hl - r, hw); s.lineTo(-hl + r, hw);
      s.quadraticCurveTo(-hl, hw, -hl, hw - r); s.lineTo(-hl, -hw + r); s.quadraticCurveTo(-hl, -hw, -hl + r, -hw);
      return s;
    }
    function slab(mat, shape, h, x, y) {
      var g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 8 });
      g.rotateX(-PI / 2);
      mesh(t, g, mat, x, y, 0);
    }
    var cx = 0.325;
    slab(m('cast'), panShape(0.300, 0.230, 0.035), 0.045, cx, -0.138);  // valve body flange
    slab(m('dark'), panShape(0.330, 0.262, 0.045), 0.010, cx, -0.148);  // gasket rail
    slab(m('black'), panShape(0.290, 0.222, 0.045), 0.028, cx, -0.176); // pan
    for (i = -3; i <= 3; i++) box(t, m('black'), 0.240, 0.007, 0.011, cx, -0.179, i * 0.029);
    for (i = 0; i < 4; i++) [1, -1].forEach(function (s) {
      cyl(t, m('zinc'), 0.008, 0.008, 'y', cx - 0.13 + i * 0.087, -0.152, s * 0.120);
    });
    cyl(t, m('zinc'), 0.013, 0.012, 'y', cx - 0.09, -0.184, 0.0725);
    // electrical connector, selector lever, cooler pipes
    cyl(t, m('black'), 0.022, 0.05, 'z', 0.40, -0.095, 0.130);
    cyl(t, m('steel'), 0.012, 0.035, 'z', 0.27, -0.060, -0.130);
    rod(t, m('steel'), V(0.27, -0.060, -0.145), V(0.245, -0.135, -0.150), 0.008);
    [0.035, 0.070].forEach(function (dy) {
      tube(t, m('zinc'), [V(0.44, dy - 0.02, 0.125), V(0.55, dy, 0.195), V(0.70, dy + 0.01, 0.235), V(0.80, dy + 0.01, 0.245)], 0.008, 40, 8);
    });
    // mount pad and output flange
    box(t, m('alu'), 0.070, 0.035, 0.090, 0.140, -0.092, 0);     // boss for the two mount bolts
    cyl(t, m('steel'), 0.028, 0.030, 'x', 0.022, 0, 0);
    for (i = 0; i < 3; i++) {
      a = i * PI * 2 / 3 + PI / 2;
      rod(t, m('steel'), V(0.006, 0, 0), V(0.006, 0.058 * Math.sin(a), 0.058 * Math.cos(a)), 0.012);
    }
  })();

  /* ---------------------------------------------------------------- transmission mount and crossmember */
  var TM_X = 0.135;
  var PAD_Y = axisY(TM_X) - 0.110;           // underside of the gearbox mount pad
  (function () {
    var p = part('transmission_mount', -0.12, -0.88, 0), m = p.m;
    var y0 = PAD_Y - 0.060;                    // base, sits on the crossmember plate
    // base flange with four holes
    var base = new THREE.Shape();
    base.moveTo(-0.040, -0.082); base.lineTo(0.040, -0.082); base.lineTo(0.040, 0.082); base.lineTo(-0.040, 0.082); base.lineTo(-0.040, -0.082);
    [[-0.022, -0.067], [0.022, -0.067], [-0.022, 0.067], [0.022, 0.067]].forEach(function (h) { base.holes.push(circlePath(h[0], h[1], 0.007)); });
    var bg = new THREE.ExtrudeGeometry(base, { depth: 0.008, bevelEnabled: false });
    bg.rotateX(-PI / 2);
    mesh(p.g, bg, m('zinc'), TM_X, y0, 0);
    // arched saddle (U-shaped steel shell, rubber inside), open along the car
    function arch(ro, ri, h) {
      var s = new THREE.Shape();
      s.moveTo(-ro, 0); s.lineTo(-ro, h); s.absellipse(0, h, ro, ro * 0.62, PI, 0, true); s.lineTo(ro, 0);
      if (ri) { s.lineTo(ri, 0); s.lineTo(ri, h); s.absellipse(0, h, ri, ri * 0.62, 0, PI, false); s.lineTo(-ri, 0); }
      s.lineTo(-ro, 0);
      return s;
    }
    plateX(p.g, m('zinc'), arch(0.057, 0.048, 0.020), 0.064, TM_X, y0 + 0.008, 0);
    var core = arch(0.048, 0, 0.020);
    core.holes.push(circlePath(-0.024, 0.026, 0.009), circlePath(0.024, 0.026, 0.009));
    plateX(p.g, m('rubber'), core, 0.058, TM_X, y0 + 0.008, 0);
    // two horizontal bolts from the rear into the gearbox tail
    [1, -1].forEach(function (k) {
      rod(p.g, m('steel'), V(TM_X - 0.060, y0 + 0.034, k * 0.024), V(TM_X + 0.040, y0 + 0.034, k * 0.024), 0.0065);
      cyl(p.g, m('steel'), 0.012, 0.012, 'x', TM_X - 0.064, y0 + 0.034, k * 0.024, undefined, 6);
    });
  })();
  (function () {
    var p = part('crossmember', -0.12, -1.15, 0), m = p.m;
    var y = PAD_Y - 0.072;                     // flat stamped plate, tapered, with holes
    var s = new THREE.Shape();                 // plan view: (x, -z)
    var o = [[-0.045, -0.340], [0.045, -0.340], [0.050, -0.200], [0.088, -0.085], [0.088, 0.085], [0.050, 0.200], [0.045, 0.340], [-0.045, 0.340], [-0.052, 0.150], [-0.060, 0], [-0.052, -0.150]];
    o.forEach(function (q, i) { if (i) s.lineTo(q[0], q[1]); else s.moveTo(q[0], q[1]); });
    [[0, -0.305, 0.012], [0, 0.305, 0.012], [0.012, -0.225, 0.020], [0.012, 0.225, 0.020], [0.048, -0.066, 0.010], [0.048, 0.066, 0.010], [0, -0.125, 0.026], [0, 0.125, 0.026]].forEach(function (h) {
      s.holes.push(circlePath(h[0], h[1], h[2]));
    });
    var g = new THREE.ExtrudeGeometry(s, { depth: 0.010, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.002, bevelSegments: 1 });
    g.rotateX(-PI / 2);
    mesh(p.g, g, m('dark'), TM_X, y, 0);
    [-0.040, 0.040].forEach(function (dx) {    // stiffening flanges
      rod(p.g, m('dark'), V(TM_X + dx, y + 0.012, -0.33), V(TM_X + dx, y + 0.012, -0.21), 0.006);
      rod(p.g, m('dark'), V(TM_X + dx, y + 0.012, 0.21), V(TM_X + dx, y + 0.012, 0.33), 0.006);
    });
    [1, -1].forEach(function (k) {
      cyl(p.g, m('zinc'), 0.016, 0.012, 'y', TM_X, y - 0.008, k * 0.305, undefined, 6);
      cyl(p.g, m('zinc'), 0.010, 0.040, 'y', TM_X, y + 0.014, k * 0.305);
    });
  })();

  /* ---------------------------------------------------------------- flex discs */
  function flexDisc(p, x, y) {
    var m = p.m, i, a;
    var s = new THREE.Shape(), N = 96;
    for (i = 0; i <= N; i++) {
      a = i / N * PI * 2;
      var r = 0.066 + 0.010 * Math.cos(6 * a);
      if (i === 0) s.moveTo(r * Math.cos(a), r * Math.sin(a)); else s.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
    s.holes.push(circlePath(0, 0, 0.027));
    for (i = 0; i < 6; i++) { a = i * PI / 3; s.holes.push(circlePath(0.053 * Math.cos(a), 0.053 * Math.sin(a), 0.010)); }
    plateX(p.g, m('rubber'), s, 0.022, x, y, 0, 0.004);
    latheX(p.g, m('zinc'), [[0.014, -0.022], [0.022, -0.022], [0.022, 0.022], [0.014, 0.022], [0.014, -0.022]], x, y, 0);
    for (i = 0; i < 6; i++) {
      a = i * PI / 3;
      var yy = y + 0.053 * Math.sin(a), zz = 0.053 * Math.cos(a);
      cyl(p.g, m('zinc'), 0.010, 0.034, 'x', x, yy, zz);
      cyl(p.g, m('steel'), 0.0065, 0.008, 'x', x + (i % 2 ? 0.021 : -0.021), yy, zz);
    }
  }
  // Three-arm flange on a shaft or housing end.
  function yoke(parent, mat, x, y, phase) {
    cyl(parent, mat, 0.026, 0.016, 'x', x, y, 0);
    for (var i = 0; i < 3; i++) {
      var a = i * PI * 2 / 3 + phase;
      var end = V(x, y + 0.053 * Math.sin(a), 0.053 * Math.cos(a));
      rod(parent, mat, V(x, y, 0), end, 0.012);
      cyl(parent, mat, 0.016, 0.012, 'x', end.x, end.y, end.z);
    }
  }

  var FD1 = -0.002, FD2 = -0.975, CB = -0.530;
  var Y1 = axisY(FD1), YC = 0.366, Y2 = 0.338;

  (function () { flexDisc(part('flex_disc_front', -0.25, -0.55, 0), FD1, Y1); })();
  (function () { flexDisc(part('flex_disc_rear', -0.72, -0.55, 0), FD2, Y2); })();

  /* ---------------------------------------------------------------- propshaft and centre bearing */
  (function () {
    var p = part('propshaft_front', -0.38, -0.55, 0), m = p.m;
    yoke(p.g, m('cast'), -0.034, Y1, -PI / 2);
    var a = V(-0.040, Y1, 0), b = V(CB + 0.040, YC, 0);
    rod(p.g, m('cast'), a, V(-0.10, Y1 - 0.002, 0), 0.025);
    rod(p.g, m('black'), V(-0.09, Y1 - 0.0015, 0), b, 0.033, 24);
    rod(p.g, m('steel'), b, V(CB - 0.045, YC, 0), 0.017);
  })();
  (function () {
    var p = part('center_bearing', -0.46, -0.90, 0), m = p.m;
    latheX(p.g, m('steel'), [[0.019, -0.017], [0.034, -0.017], [0.034, 0.017], [0.019, 0.017], [0.019, -0.017]], CB, YC, 0);
    latheX(p.g, m('rubber'), [[0.034, -0.014], [0.048, -0.022], [0.043, 0], [0.048, 0.022], [0.060, 0.016], [0.060, -0.016], [0.048, -0.022]], CB, YC, 0);
    latheX(p.g, m('zinc'), [[0.060, -0.020], [0.068, -0.020], [0.068, 0.020], [0.060, 0.020], [0.060, -0.020]], CB, YC, 0);
    box(p.g, m('zinc'), 0.040, 0.012, 0.250, CB, YC + 0.070, 0);
    [1, -1].forEach(function (s) { cyl(p.g, m('steel'), 0.010, 0.022, 'y', CB, YC + 0.072, s * 0.108); });
  })();
  (function () {
    var p = part('propshaft_rear', -0.56, -0.55, 0), m = p.m;
    var a = V(CB - 0.048, YC, 0), b = V(FD2 + 0.040, Y2, 0);
    rod(p.g, m('steel'), a, V(CB - 0.085, YC - 0.002, 0), 0.027);
    // universal joint just behind the centre bearing
    cyl(p.g, m('cast'), 0.011, 0.080, 'z', CB - 0.092, YC - 0.003, 0);
    cyl(p.g, m('cast'), 0.011, 0.080, 'y', CB - 0.092, YC - 0.003, 0);
    rod(p.g, m('black'), V(CB - 0.10, YC - 0.003, 0), b, 0.031, 24);
    yoke(p.g, m('cast'), FD2 + 0.032, Y2, PI / 2);
  })();

  /* ---------------------------------------------------------------- differential */
  var DX = -1.190, DY = 0.335;
  (function () {
    var p = part('differential', -0.88, -0.55, 0), m = p.m;
    var bowl = mesh(p.g, new THREE.SphereGeometry(1, 40, 24), m('cast'), DX - 0.015, DY, 0);
    bowl.scale.set(0.115, 0.105, 0.115);
    latheX(p.g, m('cast'), [[0.040, -1.008], [0.050, -1.022], [0.048, -1.050], [0.062, -1.075], [0.092, -1.150]], 0, Y2, 0);
    yoke(p.g, m('steel'), -1.000, Y2, -PI / 2);
    // finned rear cover
    var cover = new THREE.Shape();
    cover.absellipse(0, 0, 0.112, 0.100, 0, PI * 2, false, 0);
    plateX(p.g, m('alu'), cover, 0.028, -1.312, DY, 0, 0.006);
    var dome = mesh(p.g, new THREE.SphereGeometry(1, 32, 16), m('alu'), -1.320, DY, 0);
    dome.scale.set(0.035, 0.080, 0.090);
    for (var i = -3; i <= 3; i++) box(p.g, m('alu'), 0.045, 0.008, 0.180 - Math.abs(i) * 0.016, -1.342, DY + i * 0.024, 0);
    for (var k = 0; k < 10; k++) {
      var a = k * PI / 5;
      cyl(p.g, m('steel'), 0.008, 0.012, 'x', -1.332, DY + 0.090 * Math.sin(a), 0.102 * Math.cos(a));
    }
    [1, -1].forEach(function (s) {
      cyl(p.g, m('cast'), 0.048, 0.035, 'z', DX, DY, s * 0.115);
      cyl(p.g, m('steel'), 0.052, 0.016, 'z', DX, DY, s * 0.138);
    });
    cyl(p.g, m('zinc'), 0.014, 0.014, 'z', DX - 0.06, DY - 0.02, 0.100);   // fill plug
    // mounting ears
    [1, -1].forEach(function (s) { box(p.g, m('cast'), 0.050, 0.030, 0.060, -1.085, DY + 0.060, s * 0.080); });
    box(p.g, m('alu'), 0.040, 0.035, 0.080, -1.350, DY + 0.085, 0);
  })();
  (function () {
    var p = part('diff_mounts', -0.88, -0.22, 0), m = p.m;
    [1, -1].forEach(function (s) {
      bushing(p.g, m, -1.075, 0.420, s * 0.135, 'x', 0.034, 0.055);
      rod(p.g, m('dark'), V(-1.075, 0.450, s * 0.135), V(-1.030, 0.470, s * 0.160), 0.012);
    });
    bushing(p.g, m, -1.388, 0.435, 0, 'z', 0.038, 0.090);
    rod(p.g, m('dark'), V(-1.40, 0.465, 0), V(-1.450, 0.505, 0), 0.016);
  })();

  /* ---------------------------------------------------------------- axle shafts */
  (function () {
    var p = part('axle_shafts', -0.88, -0.95, 0), m = p.m;
    [1, -1].forEach(function (s) {
      var a = V(DX, DY, s * 0.150), b = V(-WB, TYRE_R, s * 0.660);
      var dir = b.clone().sub(a).normalize();
      var q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir);
      rod(p.g, m('steel'), a, b, 0.017);
      function revolve(mat, origin, prof) {
        var g = new THREE.LatheGeometry(prof.map(function (v) { return new THREE.Vector2(v[0], v[1]); }), 28);
        var o = mesh(p.g, g, mat);
        o.position.copy(origin);
        o.quaternion.copy(q);
      }
      var cv = [[0.0, 0], [0.046, 0.002], [0.048, 0.045], [0.034, 0.055]];
      var boot = [[0.036, 0.052], [0.046, 0.062], [0.032, 0.070], [0.041, 0.080], [0.027, 0.088], [0.034, 0.097], [0.019, 0.108]];
      revolve(m('cast'), a, cv);
      revolve(m('rubber'), a, boot);
      var L = a.distanceTo(b);
      revolve(m('cast'), a, cv.map(function (v) { return [v[0], L - v[1]]; }).reverse());
      revolve(m('rubber'), a, boot.map(function (v) { return [v[0], L - v[1]]; }).reverse());
      rod(p.g, m('steel'), b, V(-WB, TYRE_R, s * 0.715), 0.020);
    });
  })();

  /* ---------------------------------------------------------------- exhaust */
  (function () {
    var p = part('exhaust', 0.0, -0.35, 0.85), m = p.m;
    // manifold: four runners on the right of the tilted head into one outlet (one downpipe)
    var tilt = 15 * PI / 180;
    function eng(x, y, z) {                     // engine-local -> world
      return V(CRANK.x + x, CRANK.y + y * Math.cos(tilt) - z * Math.sin(tilt), y * Math.sin(tilt) + z * Math.cos(tilt));
    }
    var col = V(0.900, 0.405, 0.305);
    for (var i = 0; i < 4; i++) {
      var x = 0.085 + i * 0.113;
      tube(p.g, m('exh'), [eng(x, 0.215, 0.112), eng(x, 0.220, 0.165), V((CRANK.x + x + col.x) / 2, 0.492, 0.305), col], 0.022, 30, 10);
      box(p.g, m('exh'), 0.085, 0.060, 0.012, 0, 0, 0).position.copy(eng(x, 0.215, 0.122));
    }
    rod(p.g, m('exh'), V(col.x, 0.425, col.z), V(col.x, 0.345, col.z), 0.042);
    cyl(p.g, m('dark'), 0.056, 0.016, 'y', col.x, 0.345, col.z);          // manifold to front pipe flange
    // front pipe
    tube(p.g, m('exh'), [V(0.900, 0.340, 0.305), V(0.860, 0.285, 0.303), V(0.740, 0.220, 0.280), V(0.560, 0.188, 0.245), V(0.330, 0.180, 0.232), V(0.120, 0.172, 0.230), V(0.000, 0.180, 0.225), V(-0.080, 0.198, 0.220)], 0.031, 90);
    function can(mat, prof, x, y, z, flat) {
      var o = latheX(p.g, mat, prof, x, y, z);
      o.scale.set(1, flat, 1);
      return o;
    }
    // catalytic converter: one housing with a narrower leading section
    can(m('heat'), [[0.031, -0.060], [0.050, -0.035], [0.050, 0.045], [0.031, 0.070]], -0.135, 0.205, 0.215, 0.80);
    can(m('heat'), [[0.040, -0.175], [0.074, -0.130], [0.074, 0.125], [0.040, 0.170]], -0.370, 0.208, 0.215, 0.72);
    [-0.290, -0.450].forEach(function (x) { can(m('exh'), [[0.076, -0.007], [0.079, 0], [0.076, 0.007]], x, 0.208, 0.215, 0.72); });
    tube(p.g, m('exh'), [V(-0.525, 0.208, 0.215), V(-0.650, 0.212, 0.215)], 0.031);
    // oxygen sensors: upstream of the converter and downstream of it
    function sensor(x, y, z) {
      cyl(p.g, m('zinc'), 0.011, 0.040, 'y', x, y + 0.046, z);
      cyl(p.g, m('black'), 0.008, 0.030, 'y', x, y + 0.078, z);
    }
    sensor(0.650, 0.202, 0.262);
    sensor(-0.575, 0.210, 0.215);
    [-0.648, -0.668].forEach(function (x) { cyl(p.g, m('dark'), 0.052, 0.014, 'x', x, 0.212, 0.215, undefined, 3); });
    // rear pipe: along the right, over the half shaft, then across behind the differential
    tube(p.g, m('exh'), [V(-0.668, 0.212, 0.215), V(-0.900, 0.222, 0.225), V(-1.020, 0.295, 0.250), V(-1.110, 0.385, 0.270), V(-1.220, 0.418, 0.270), V(-1.340, 0.408, 0.245), V(-1.440, 0.395, 0.140), V(-1.480, 0.388, -0.040), V(-1.480, 0.380, -0.170), V(-1.540, 0.386, -0.262)], 0.027, 130);
    // one rear muffler, oval section, lying fore-and-aft on the left, angled slightly outward
    var from = V(-1.520, 0.388, -0.252), to = V(-1.860, 0.386, -0.411);
    var len = from.distanceTo(to);
    var shape = new THREE.Shape();
    shape.absellipse(0, 0, 0.135, 0.072, 0, PI * 2, false, 0);
    var g = new THREE.ExtrudeGeometry(shape, { depth: len - 0.050, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 32 });
    g.translate(0, 0, -(len - 0.050) / 2);       // extrusion axis = local z
    var muff = mesh(p.g, g, m('heat'));
    muff.position.copy(from).add(to).multiplyScalar(0.5);
    muff.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
    // single tailpipe with oval end
    tube(p.g, m('exh'), [to, V(-1.915, 0.353, -0.440), V(-1.972, 0.327, -0.455)], 0.028, 30);
    var tip = latheX(p.g, m('steel'), [[0.033, -0.055], [0.043, -0.045], [0.044, 0.035], [0.038, 0.035]], -1.962, 0.328, -0.453);
    tip.scale.set(1, 0.85, 1.14);
    tip.rotation.set(0, 0.16, 0.16);
  })();

  /* ---------------------------------------------------------------- exhaust hangers */
  (function () {
    var p = part('exhaust_hangers', 0.0, 0.10, 1.10), m = p.m;
    // front pipe bracket to the gearbox tail
    box(p.g, m('steel'), 0.055, 0.010, 0.085, 0.060, 0.219, 0.180);
    rod(p.g, m('steel'), V(0.060, 0.219, 0.140), V(0.075, 0.315, 0.085), 0.008);
    box(p.g, m('rubber'), 0.060, 0.020, 0.050, 0.060, 0.208, 0.205);
    function loop(x, y, z, side) {               // rubber loop with pipe hook and body hook
      var zz = z + side * 0.070;
      var o = mesh(p.g, new THREE.TorusGeometry(0.028, 0.011, 10, 28), m('rubber'), x, y + 0.030, zz);
      o.scale.set(1.3, 1.3, 1.4);
      rod(p.g, m('steel'), V(x, y + 0.008, zz - 0.035), V(x, y + 0.008, zz + 0.035), 0.007);
      rod(p.g, m('steel'), V(x, y + 0.008, zz - side * 0.030), V(x, y - 0.005, z + side * 0.020), 0.007);
      rod(p.g, m('steel'), V(x, y + 0.052, zz - 0.035), V(x, y + 0.052, zz + 0.035), 0.007);
      rod(p.g, m('steel'), V(x, y + 0.052, zz), V(x, y + 0.130, zz), 0.007);
    }
    loop(-0.860, 0.222, 0.222, 1);               // rear pipe
    loop(-1.840, 0.405, -0.540, -1);             // muffler, outer
    loop(-1.840, 0.405, -0.290, 1);              // muffler, inner
  })();

  /* ---------------------------------------------------------------- bushings */
  (function () {
    var p = part('subframe_bushings', 0, -0.35, 0), m = p.m;
    [1, -1].forEach(function (s) {
      bushing(p.g, m, -0.930, 0.440, s * 0.500, 'y', 0.050, 0.070);
      bushing(p.g, m, -1.480, 0.470, s * 0.460, 'y', 0.046, 0.065);
    });
  })();
  (function () {
    var p = part('control_arm_bushings_front', 0, -0.55, 0), m = p.m;
    [1, -1].forEach(function (s) {
      bushing(p.g, m, 1.380, 0.240, s * 0.360, 'x', 0.036, 0.062);    // lower arm
      bushing(p.g, m, 1.000, 0.240, s * 0.360, 'x', 0.040, 0.066);
      bushing(p.g, m, 1.310, 0.570, s * 0.470, 'x', 0.034, 0.058);    // upper arm
      bushing(p.g, m, 1.070, 0.570, s * 0.470, 'x', 0.034, 0.058);
    });
  })();
  (function () {
    var p = part('control_arm_bushings_rear', 0, -0.75, 0), m = p.m;
    [1, -1].forEach(function (s) {
      bushing(p.g, m, -1.110, 0.270, s * 0.330, 'x', 0.032, 0.055);   // spring link
      bushing(p.g, m, -1.300, 0.270, s * 0.330, 'x', 0.032, 0.055);
      bushing(p.g, m, -0.900, 0.330, s * 0.440, 'x', 0.031, 0.052);   // thrust arm
      bushing(p.g, m, -0.960, 0.430, s * 0.390, 'x', 0.031, 0.052);   // pull arm
      bushing(p.g, m, -1.140, 0.470, s * 0.360, 'x', 0.024, 0.042);   // camber strut
      bushing(p.g, m, -1.400, 0.310, s * 0.340, 'x', 0.022, 0.040);   // track rod
    });
  })();
  (function () {
    var p = part('sway_bar_bushings', 0, -1.0, 0), m = p.m;
    function clampBush(x, y, z, r) {
      bushing(p.g, m, x, y, z, 'z', r, 0.045);
      box(p.g, m('zinc'), 0.070, 0.007, 0.028, x, y + r + 0.003, z);
      [-0.030, 0.030].forEach(function (dx) { cyl(p.g, m('steel'), 0.007, 0.020, 'y', x + dx, y + r + 0.008, z); });
    }
    [1, -1].forEach(function (s) {
      clampBush(1.480, 0.280, s * 0.300, 0.026);
      clampBush(-1.400, 0.450, s * 0.170, 0.022);
    });
  })();

  return { root: root, body: body, parts: parts };
};
