/* SLK Explorer: body hardware and body structure (research/body.json), ids prefixed body_.
   Load AFTER model_exterior.js and model_cabin.js. Everything sits just inside the exterior skin, so the
   car looks the same from outside; explode offsets follow the parent panel a little less far than the panel.
   Metres, +x front, +y up, +z right. Shapes, sizes and positions are illustrative, not measurements. */
(window.SLK_MODELS = window.SLK_MODELS || []).push(function (THREE) {
  'use strict';
  var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
  var PI = Math.PI, parts = {}, both = [-1, 1];
  function side(s) { return s < 0 ? '_left' : '_right'; }

  /* ---------- rough copies of the exterior's curves, only to keep parts inside the skin ---------- */
  function lin(k) {
    return function (x) {
      if (x <= k[0][0]) return k[0][1];
      for (var i = 1; i < k.length; i++) if (x <= k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * (x - k[i - 1][0]) / (k[i][0] - k[i - 1][0]);
      return k[k.length - 1][1];
    };
  }
  var topY = lin([[-2, 0.76], [-1.96, 0.885], [-1.7, 0.975], [-1.35, 0.985], [-0.5, 0.945], [0, 0.93], [0.45, 0.945], [0.9, 0.9], [1.3, 0.835], [1.6, 0.76], [1.8, 0.69], [1.92, 0.625], [1.995, 0.47]]);
  var shY = lin([[-2, 0.72], [-1.85, 0.915], [-1.5, 0.945], [-0.5, 0.92], [0, 0.9], [0.45, 0.89], [0.9, 0.842], [1.3, 0.775], [1.6, 0.7], [1.8, 0.63], [1.995, 0.44]]);
  // plan view: x of the nose / tail skin at a given |z|
  function noseX(z) { return 1.3 + 0.695 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z) / 0.857, 1 / 0.42)), 1 / 3); }
  function tailX(z) { return -1.4 - 0.6 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z) / 0.857, 1 / 0.36)), 1 / 3.4); }
  // underside of the hood
  function hoodY(x, z) { var v = Math.max(0, 1 - Math.abs(z) / 0.72); return shY(x) + (topY(x) - shY(x)) * Math.pow(Math.sin(v * PI / 2), 0.85) - 0.02; }

  /* ---------- part and mesh helpers ---------- */
  var COL = {
    steel: [0x8f969d, 0.7, 0.4], zinc: [0xb9b7a6, 0.7, 0.4], dark: [0x4a4f55, 0.55, 0.55], black: [0x232528, 0.2, 0.7],
    rubber: [0x303236, 0, 0.95], plastic: [0x3b3e43, 0.1, 0.75], white: [0xd8d6cc, 0.1, 0.6], foam: [0x6f7377, 0, 0.95],
    alu: [0xc5cbd1, 0.65, 0.4], red: [0x8c2a2e, 0.3, 0.55], felt: [0x77705c, 0, 0.95], brass: [0xc0a060, 0.6, 0.4],
    struct: [0x8b7f86, 0.35, 0.6], paint: [0xad0f19, 0.3, 0.38], bulk: [0x2c2d2f, 0.1, 0.85], under: [0x66696d, 0.15, 0.85], underrib: [0x7c8084, 0.2, 0.8]
  };
  function part(id, explode, build) {
    var o = new THREE.Group(), cache = {}; o.name = 'body_' + id;
    function M(n) {
      if (!cache[n]) {
        var c = COL[n], p = { color: c[0], metalness: c[1], roughness: c[2], side: THREE.DoubleSide };
        // welded structure is see-through so the drivetrain underneath stays readable
        if (n === 'struct') { p.transparent = true; p.opacity = 0.45; p.depthWrite = false; }
        cache[n] = new THREE.MeshStandardMaterial(p);
      }
      return cache[n];
    }
    function add(geo, n, x, y, z) { var m = new THREE.Mesh(geo, M(n)); m.position.set(x || 0, y || 0, z || 0); o.add(m); return m; }
    var k = {
      o: o,
      box: function (n, w, h, d, x, y, z, rz) { var m = add(new THREE.BoxGeometry(w, h, d), n, x, y, z); if (rz) m.rotation.z = rz; return m; },
      // cylinder between two points
      rod: function (n, a, b, r, seg) {
        var p = V(a[0], a[1], a[2]), q = V(b[0], b[1], b[2]), d = q.clone().sub(p), m = add(new THREE.CylinderGeometry(r, r, d.length(), seg || 10), n);
        m.position.copy(p).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m;
      },
      tube: function (n, pts, r, closed) {
        var c = new THREE.CatmullRomCurve3(pts.map(function (p) { return V(p[0], p[1], p[2]); }), !!closed, 'centripetal');
        return add(new THREE.TubeGeometry(c, Math.max(8, pts.length * 4), r, 6, !!closed), n);
      },
      ball: function (n, x, y, z, r) { return add(new THREE.SphereGeometry(r, 10, 8), n, x, y, z); },
      ring: function (n, x, y, z, r, t, axis) {
        var m = add(new THREE.TorusGeometry(r, t, 6, 18), n, x, y, z);
        if (axis === 'x') m.rotation.y = PI / 2; else if (axis === 'y') m.rotation.x = PI / 2; return m;
      },
      // sheet through rows of points (each row the same length)
      sheet: function (n, rows) {
        var pos = [], idx = [], w = rows[0].length, i, j;
        rows.forEach(function (r) { r.forEach(function (p) { pos.push(p[0], p[1], p[2]); }); });
        for (i = 0; i < rows.length - 1; i++) for (j = 0; j < w - 1; j++) { var a = i * w + j, b = a + w; idx.push(a, b, a + 1, b, b + 1, a + 1); }
        var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
        return add(g, n);
      }
    };
    build(k);
    parts['body_' + id] = { object: o, explode: explode };
  }
  // same part on both sides, one id each: ex(s) gives the explode offset
  function pair(id, ex, build) { both.forEach(function (s) { part(id + side(s), ex(s), function (k) { build(k, s); }); }); }
  function E(x, y, zs) { return function (s) { return V(x, y, s * zs); }; }
  // curved strip across the nose or tail, following the plan view
  function across(k, n, xf, z0, z1, y, h, inset, steps) {
    var a = [], b = [], i;
    for (i = 0; i <= steps; i++) { var z = z0 + (z1 - z0) * i / steps, x = xf(z) + inset; a.push([x, y - h / 2, z]); b.push([x, y + h / 2, z]); }
    k.sheet(n, [a, b]);
  }

  /* ================= front bumper ================= */
  var FB = E(0.65, 0, 0.12);
  pair('front_bumper_bracket', FB, function (k, s) {
    k.sheet('steel', [[[1.58, 0.50, s * 0.775], [1.68, 0.50, s * 0.745], [1.76, 0.50, s * 0.69]], [[1.58, 0.46, s * 0.775], [1.68, 0.46, s * 0.745], [1.76, 0.46, s * 0.69]]]);
    [1.61, 1.72].forEach(function (x) { k.ball('zinc', x, 0.48, s * (x < 1.65 ? 0.772 : 0.722), 0.009); });
  });
  part('front_impact_absorber_center', V(0.72, 0, 0), function (k) {
    for (var i = -3; i <= 3; i++) k.box('foam', 0.05, 0.065, 0.085, noseX(i * 0.092) - 0.06, 0.41, i * 0.092);
  });
  pair('front_impact_absorber', FB, function (k, s) {
    [0.42, 0.50, 0.58].forEach(function (z) { k.box('foam', 0.05, 0.065, 0.075, noseX(z) - 0.07, 0.41, s * z); });
  });
  part('front_air_deflector', V(0.8, -0.28, 0), function (k) { across(k, 'black', noseX, -0.6, 0.6, 0.215, 0.05, -0.07, 24); });
  part('front_license_mount', V(1.2, -0.05, 0), function (k) {
    k.box('black', 0.012, 0.09, 0.32, 1.958, 0.385, 0);
    both.forEach(function (s) { k.ball('zinc', 1.966, 0.385, s * 0.12, 0.008); });
  });
  pair('front_bumper_cap', function (s) { return V(1.2, 0.12, s * 0.15); }, function (k, s) {
    k.box('plastic', 0.012, 0.035, 0.055, noseX(0.56) - 0.02, 0.45, s * 0.56);
  });

  /* ================= rear bumper ================= */
  var RB = E(-0.65, 0, 0.1);
  part('rear_bumper_stay', V(-0.55, 0.12, 0), function (k) { across(k, 'steel', tailX, -0.55, 0.55, 0.60, 0.03, 0.09, 20); });
  part('rear_bumper_mount_plate_center', V(-0.5, -0.12, 0), function (k) {
    k.box('steel', 0.015, 0.06, 0.32, -1.905, 0.50, 0);
    both.forEach(function (s) { k.rod('zinc', [-1.90, 0.50, s * 0.12], [-1.935, 0.50, s * 0.12], 0.008); });
  });
  pair('rear_bumper_mount_plate', RB, function (k, s) {
    k.box('steel', 0.015, 0.06, 0.12, tailX(0.6) + 0.085, 0.50, s * 0.6);
    k.rod('zinc', [tailX(0.6) + 0.085, 0.50, s * 0.6], [tailX(0.6) + 0.045, 0.50, s * 0.6], 0.008);
  });
  pair('rear_bumper_guide', E(-0.55, 0.14, 0.3), function (k, s) {
    k.sheet('plastic', [[[-1.62, 0.64, s * 0.80], [-1.72, 0.64, s * 0.775], [-1.82, 0.64, s * 0.73]], [[-1.62, 0.605, s * 0.80], [-1.72, 0.605, s * 0.775], [-1.82, 0.605, s * 0.73]]]);
  });
  pair('rear_impact_absorber', E(-0.72, -0.06, 0.06), function (k, s) {
    [0.42, 0.50, 0.58].forEach(function (z) { k.box('foam', 0.05, 0.075, 0.075, tailX(z) + 0.055, 0.44, s * z); });
  });
  part('rear_impact_absorber_center', V(-0.78, -0.06, 0), function (k) {
    for (var i = -3; i <= 3; i++) k.box('foam', 0.05, 0.075, 0.085, tailX(i * 0.092) + 0.05, 0.44, i * 0.092);
  });
  part('rear_bumper_protector', V(-1.1, 0.1, 0), function (k) { across(k, 'rubber', function (z) { return tailX(z) + 0.02; }, -0.45, 0.45, 0.59, 0.012, 0.012, 16); });

  /* ================= grille and front structure ================= */
  pair('grille_mount_bracket', E(0.9, 0.25, 0.1), function (k, s) {
    k.box('plastic', 0.05, 0.02, 0.05, 1.88, 0.56, s * 0.34); k.box('plastic', 0.012, 0.07, 0.04, 1.858, 0.53, s * 0.34);
  });
  part('upper_tie_bar', V(0.4, 0.32, 0), function (k) {
    k.box('paint', 0.07, 0.035, 0.92, 1.70, 0.62, 0);
    both.forEach(function (s) {
      k.box('paint', 0.14, 0.03, 0.06, 1.65, 0.615, s * 0.485);
      [0.20, 0.30, 0.42].forEach(function (z) { k.rod('black', [1.688, 0.6355, s * z], [1.688, 0.6385, s * z], 0.011, 14); });
    });
  });
  part('lower_tie_bar', V(0.4, -0.28, 0), function (k) { k.rod('struct', [1.648, 0.1915, -0.5], [1.648, 0.1915, 0.5], 0.0145); }); // under the radiator, between the belly shield and the lower air baffle
  part('front_reinforcement', V(0.55, 0.05, 0), function (k) {
    across(k, 'struct', noseX, -0.56, 0.56, 0.41, 0.09, -0.125, 20);
    both.forEach(function (s) { k.box('struct', 0.12, 0.06, 0.07, 1.74, 0.41, s * 0.44); });
  });
  part('reinforcement_cover', V(0.6, 0.18, 0), function (k) { across(k, 'plastic', noseX, -0.5, 0.5, 0.465, 0.018, -0.12, 16); });
  part('radiator_support_cover', V(0.45, 0.48, 0), function (k) { k.box('plastic', 0.09, 0.008, 0.72, 1.745, 0.595, 0); });
  part('tie_support_brace', V(0.6, 0.02, 0), function (k) {
    k.rod('steel', [1.74, 0.60, 0.175], [1.80, 0.45, 0.175], 0.012); k.box('steel', 0.04, 0.012, 0.05, 1.73, 0.605, 0.175); k.box('steel', 0.012, 0.04, 0.05, 1.805, 0.45, 0.175); // beside the high horn
  });
  part('front_inner_structure', V(0.5, -0.05, 0), function (k) {
    // bay side walls: outboard of the battery and ABS block at the back, narrower past the strut towers
    var wallZ = lin([[0.515, 0.715], [0.85, 0.715], [1.0, 0.676], [1.62, 0.676]]);
    var railY = lin([[0.515, 0.832], [0.8, 0.828], [1.1, 0.80], [1.4, 0.765], [1.6, 0.70]]);
    var footY = lin([[0.515, 0.56], [0.86, 0.56], [0.98, 0.645], [1.1, 0.668], [1.3, 0.668], [1.42, 0.645], [1.52, 0.56], [1.6, 0.56]]); // just above the arch opening
    var XS = [0.515, 0.64, 0.75, 0.85, 0.92, 1.0, 1.1, 1.2, 1.3, 1.42, 1.52, 1.6];
    both.forEach(function (s) {
      k.tube('struct', [[0.66, 0.34, s * 0.44], [0.85, 0.42, s * 0.46], [1.2, 0.46, s * 0.47], [1.7, 0.43, s * 0.45]], 0.04);
      function row(y, dz) { return XS.map(function (x) { return [x, y(x), s * (wallZ(x) + dz)]; }); }
      k.sheet('paint', [row(footY, 0), row(function (x) { return railY(x) - 0.028; }, 0), row(railY, 0.012), row(function (x) { return railY(x) + 0.001; }, 0.045)]);
      // swage line, stamped holes and flange bolts
      k.tube('paint', XS.slice(1).map(function (x) { return [x, railY(x) - 0.06, s * (wallZ(x) - 0.002)]; }), 0.006);
      [[0.70, 0.66], [0.93, 0.70], [1.40, 0.69], [1.52, 0.63]].forEach(function (q) {
        k.rod('black', [q[0], q[1], s * (wallZ(q[0]) - 0.0015)], [q[0], q[1], s * (wallZ(q[0]) + 0.002)], 0.013, 16);
        k.ring('paint', q[0], q[1], s * (wallZ(q[0]) - 0.003), 0.017, 0.003);
      });
      [0.68, 0.90, 1.18, 1.44].forEach(function (x) { k.rod('zinc', [x, railY(x) - 0.002, s * (wallZ(x) + 0.026)], [x, railY(x) + 0.006, s * (wallZ(x) + 0.026)], 0.007, 6); });
      // strut tower: domed pressing, open at the top where the strut mount sits
      var rings = [ // centre x, y, centre |z|, radius along x, radius along z
        [1.17, 0.600, 0.560, 0.172, 0.114], [1.162, 0.665, 0.558, 0.164, 0.112], [1.150, 0.722, 0.556, 0.146, 0.106],
        [1.1345, 0.762, 0.552, 0.106, 0.090], [1.1345, 0.783, 0.551, 0.082, 0.074], [1.1345, 0.786, 0.551, 0.031, 0.031]
      ];
      function ring(r, i) { // the two lowest rings are flattened towards the tyre (|z| 0.632)
        var t = i / 28 * PI * 2, z = s * r[2] + Math.sin(t) * r[4];
        if (r[1] < 0.67) z = s * Math.min(s * z, 0.632);
        return [r[0] + Math.cos(t) * r[3], r[1], z];
      }
      function arc(rr, n, i0, i1) { k.sheet(n, rr.map(function (r) { var out = [], i; for (i = i0; i <= i1; i++) out.push(ring(r, i)); return out; })); }
      // the lowest band shows in the wheel well below the arch, so its outer half is dark underseal rather than paint
      var o0 = s > 0 ? 0 : 14;
      arc(rings.slice(0, 2), 'bulk', o0, o0 + 14);
      arc(rings.slice(0, 2), 'paint', 14 - o0, 28 - o0);
      arc(rings.slice(1), 'paint', 0, 28);
      // ledge tying the tower to the side wall
      k.sheet('paint', [[[0.98, 0.69, s * 0.63], [1.15, 0.705, s * 0.645], [1.33, 0.69, s * 0.63]], [[0.95, 0.70, s * 0.688], [1.15, 0.718, s * 0.676], [1.36, 0.69, s * 0.676]]]);
      // two mount nuts on the tower crown, stiffening ridges down its inner face
      [[1.19, 0.551], [1.08, 0.551]].forEach(function (q) {
        k.rod('zinc', [q[0], 0.772, s * q[1]], [q[0], 0.793, s * q[1]], 0.008, 6);
      });
      [-0.55, 0.55].forEach(function (a) {
        k.tube('paint', rings.slice(0, 4).map(function (r) { return [r[0] + Math.sin(a) * r[3], r[1], s * r[2] - s * Math.cos(a) * r[4]]; }), 0.006);
      });
      // floor of the battery / control box / fuse box bays
      var zi = s > 0 ? 0.155 : 0.44;
      k.sheet('paint', [[[0.515, 0.596, s * zi], [0.62, 0.596, s * zi], [0.735, 0.596, s * zi]], [[0.515, 0.596, s * 0.715], [0.62, 0.596, s * 0.715], [0.735, 0.596, s * 0.715]]]);
      k.sheet('paint', [[[0.735, 0.596, s * zi], [0.735, 0.596, s * 0.715]], [[0.75, 0.565, s * zi], [0.75, 0.565, s * 0.715]]]);
    });
  });

  /* ================= front wings ================= */
  pair('fender_rear_cover', E(0.2, -0.05, 0.55), function (k, s) {
    k.sheet('plastic', [[[0.66, 0.72, s * 0.675], [0.64, 0.72, s * 0.78]], [[0.74, 0.55, s * 0.675], [0.72, 0.55, s * 0.80]], [[0.76, 0.34, s * 0.675], [0.74, 0.34, s * 0.80]]]); // outboard of the battery and its tray (|z| 0.669)
  });

  /* ================= hood ================= */
  var HD = function (dx, dy, z) { return V(0.35 + (dx || 0), 0.75 + (dy || 0), z || 0); };
  pair('hood_hinge', function (s) { return HD(-0.15, -0.3, s * 0.15); }, function (k, s) {
    k.box('steel', 0.16, 0.012, 0.035, 0.66, 0.868, s * 0.655, -0.08);
    k.box('steel', 0.10, 0.035, 0.012, 0.59, 0.848, s * 0.678, 0.25);
    k.rod('zinc', [0.60, 0.85, s * 0.645], [0.60, 0.85, s * 0.712], 0.011);
    [0.65, 0.72].forEach(function (x) { k.ball('zinc', x, 0.858, s * 0.655, 0.008); });
  });
  part('hood_strut', HD(0, -0.28, -0.35), function (k) {
    var a = [0.82, 0.66, -0.64], b = [1.30, 0.715, -0.55], m = [1.08, 0.688, -0.591];
    k.rod('black', a, m, 0.015); k.rod('alu', m, b, 0.007); k.ball('zinc', a[0], a[1], a[2], 0.014); k.ball('zinc', b[0], b[1], b[2], 0.014);
  });
  part('hood_latch_upper', HD(0.1, -0.18), function (k) {
    k.box('steel', 0.06, 0.008, 0.09, 1.70, 0.683, 0);
    k.tube('zinc', [[1.70, 0.677, -0.025], [1.70, 0.650, -0.015], [1.70, 0.650, 0.015], [1.70, 0.677, 0.025]], 0.005);
    k.tube('steel', [[1.72, 0.677, 0.04], [1.745, 0.70, 0.04], [1.73, 0.643, 0.04]], 0.005);
  });
  part('hood_latch_lower', V(0.55, 0.45, 0), function (k) {
    k.box('dark', 0.05, 0.028, 0.10, 1.70, 0.624, 0); k.box('zinc', 0.02, 0.012, 0.035, 1.71, 0.643, 0.018); k.ball('zinc', 1.70, 0.641, -0.035, 0.007);
  });
  part('hood_release_cable', V(0.2, 0.62, -0.55), function (k) {
    k.tube('black', [[1.69, 0.63, -0.05], [1.685, 0.693, -0.08], [1.63, 0.70, -0.28], [1.56, 0.69, -0.42], [1.45, 0.678, -0.54], [1.0, 0.68, -0.60], [0.66, 0.64, -0.56], [0.52, 0.55, -0.62], [0.50, 0.46, -0.67]], 0.006);
    k.box('plastic', 0.03, 0.02, 0.02, 0.66, 0.64, -0.56);
  });
  part('hood_insulator', HD(0, -0.14), function (k) {
    var rows = [], i, j;
    for (i = 0; i <= 8; i++) {
      var x = 0.72 + 0.85 * i / 8, w = 0.55 - 0.17 * i / 8, r = [];
      for (j = 0; j <= 10; j++) { var z = -w + 2 * w * j / 10; r.push([x, hoodY(x, z) - 0.008, z]); }
      rows.push(r);
    }
    k.sheet('felt', rows);
  });
  part('hood_seal_rear', V(0.2, 0.5, 0), function (k) {
    var p = [], i; for (i = 0; i <= 14; i++) { var z = -0.62 + 1.24 * i / 14, x = 0.60 - 0.17 * Math.pow(Math.abs(z) / 0.72, 2.2); p.push([x, hoodY(x, z) - 0.028, z]); }
    k.tube('rubber', p, 0.008);
  });
  part('hood_seal_front', HD(0.35, -0.1), function (k) {
    var p = [], i; for (i = 0; i <= 14; i++) { var z = -0.36 + 0.72 * i / 14, x = 1.87 - 0.15 * z * z; p.push([x, hoodY(x, z) - 0.008, z]); }
    k.tube('rubber', p, 0.007);
  });
  part('hood_bumper_stops', V(0.45, 0.6, 0), function (k) {
    [[1.66, 0.36], [1.55, 0.52], [0.9, 0.6], [1.82, 0.2]].forEach(function (a) {
      both.forEach(function (s) { var y = hoodY(a[0], a[1]); k.rod('rubber', [a[0], y - 0.035, s * a[1]], [a[0], y - 0.008, s * a[1]], 0.012); });
    });
  });
  pair('hood_corner_shield', E(0.2, 0.35, 0.35), function (k, s) {
    k.sheet('plastic', [[[0.62, 0.84, s * 0.62], [0.62, 0.84, s * 0.72]], [[0.74, 0.815, s * 0.62], [0.76, 0.81, s * 0.70]]]);
  });

  /* ================= cowl and firewall ================= */
  // cowl line: the rear edge of the hood, about x = 0.62 in the middle
  function cowlStrip(k, n, x0, x1, y0, y1, hw) {
    var a = [], b = [], i;
    for (i = 0; i <= 12; i++) { var z = -hw + 2 * hw * i / 12, bend = 0.16 * Math.pow(Math.abs(z) / 0.72, 2); a.push([x0 - bend, y0, z]); b.push([x1 - bend, y1, z]); }
    k.sheet(n, [a, b]);
  }
  part('cowl_cover', V(0.2, 0.95, 0), function (k) {
    cowlStrip(k, 'black', 0.525, 0.585, 0.902, 0.886, 0.66);
    function bend(z) { return 0.16 * Math.pow(Math.abs(z) / 0.72, 2); }
    for (var i = -5; i <= 5; i++) if (i > -3) k.box('plastic', 0.06, 0.004, 0.012, 0.555 - bend(i * 0.1), 0.897, i * 0.1, -0.23);
    // turned-down front lip over the firewall
    cowlStrip(k, 'black', 0.585, 0.572, 0.886, 0.866, 0.66);
    // fresh-air intake mesh on the driver side: a framed strip of fine bars
    for (var j = 0; j < 15; j++) { var z = -0.27 - j * 0.019; k.box('bulk', 0.064, 0.004, 0.006, 0.555 - bend(z), 0.8975, z, -0.23); }
    [0.532, 0.578].forEach(function (x) {
      var p = [], n; for (n = 0; n <= 8; n++) { var z = -0.26 - 0.29 * n / 8; p.push([x - bend(z), 0.900 - (x - 0.525) * 0.267, z]); }
      k.tube('plastic', p, 0.0035);
    });
    [-0.58, -0.16, 0.16, 0.58].forEach(function (z) { k.rod('zinc', [0.574 - bend(z), 0.887, z], [0.574 - bend(z), 0.893, z], 0.006, 8); });
  });
  part('cowl_cover_seals', V(0.2, 1.08, 0), function (k) {
    [[0.528, 0.904], [0.588, 0.886]].forEach(function (a) {
      var p = [], i; for (i = 0; i <= 12; i++) { var z = -0.66 + 1.32 * i / 12; p.push([a[0] - 0.16 * Math.pow(Math.abs(z) / 0.72, 2), a[1], z]); }
      k.tube('rubber', p, 0.005);
    });
  });
  part('cowl_air_duct', V(0.35, 0.8, 0), function (k) {
    both.forEach(function (s) { k.box('plastic', 0.07, 0.05, 0.20, 0.465, 0.845, s * 0.27); k.rod('plastic', [0.465, 0.84, s * 0.27], [0.45, 0.78, s * 0.20], 0.028); });
  });
  part('cowl_drains', V(0.45, 0.6, 0), function (k) {
    k.rod('black', [0.495, 0.838, -0.5], [0.495, 0.838, 0.5], 0.008);
    both.forEach(function (s) { k.tube('rubber', [[0.495, 0.838, s * 0.50], [0.56, 0.76, s * 0.66], [0.66, 0.56, s * 0.60], [0.70, 0.42, s * 0.58]], 0.011); });
  });
  part('windshield_cowl_panel_upper', V(0, 0.85, 0), function (k) { cowlStrip(k, 'struct', 0.54, 0.62, 0.868, 0.852, 0.66); });
  part('windshield_cowl_panel_lower', V(0.1, 0.62, 0), function (k) { cowlStrip(k, 'struct', 0.50, 0.55, 0.852, 0.848, 0.66); cowlStrip(k, 'struct', 0.50, 0.50, 0.852, 0.87, 0.66); });
  part('dash_panel_upper', V(-0.05, 0.55, 0), function (k) {
    k.sheet('struct', [[[0.498, 0.845, -0.62], [0.498, 0.845, -0.3], [0.498, 0.845, 0], [0.498, 0.845, 0.3], [0.498, 0.845, 0.62]], [[0.508, 0.57, -0.62], [0.508, 0.57, -0.3], [0.508, 0.57, 0], [0.508, 0.57, 0.3], [0.508, 0.57, 0.62]]]);
  });
  pair('dash_panel_lower', E(-0.05, 0.08, 0.25), function (k, s) {
    k.sheet('struct', [[[0.508, 0.57, s * 0.20], [0.508, 0.57, s * 0.53]], [[0.64, 0.42, s * 0.20], [0.64, 0.42, s * 0.53]], [[0.54, 0.27, s * 0.20], [0.54, 0.27, s * 0.53]]]);
  });
  part('firewall_insulation', V(-0.35, 0.65, 0), function (k) {
    function wall(n, x, y0, y1, z0, z1) { k.sheet(n, [[[x, y0, z0], [x, y0, z1]], [[x, y1, z0], [x, y1, z1]]]); }
    // centre panel; the top steps back to clear the wiper motor
    wall('felt', 0.525, 0.57, 0.773, -0.16, 0.16); // behind the control module box, which starts at x 0.53
    k.sheet('bulk', [[[0.525, 0.773, -0.16], [0.525, 0.773, 0.16]], [[0.505, 0.773, -0.16], [0.505, 0.773, 0.16]]]);
    wall('bulk', 0.505, 0.773, 0.848, -0.16, 0.16);
    both.forEach(function (s) {
      wall('bulk', 0.515, 0.596, 0.848, s * 0.16, s * 0.715);
      k.sheet('bulk', [[[0.515, 0.57, s * 0.16], [0.525, 0.57, s * 0.16]], [[0.515, 0.773, s * 0.16], [0.525, 0.773, s * 0.16]]]);
      // pressed ribs and the sealing bead along the top
      [0.63, 0.80].forEach(function (y) { k.rod('bulk', [0.518, y, s * 0.18], [0.518, y, s * 0.69], 0.006, 8); });
      k.rod('rubber', [0.52, 0.848, s * 0.17], [0.52, 0.848, s * 0.70], 0.008, 8);
    });
    // quilted pad seams on the centre panel
    [-0.11, 0.11].forEach(function (z) { k.rod('bulk', [0.526, 0.59, z], [0.526, 0.76, z], 0.002, 6); });
    // hose grommets
    [[0.524, 0.66, -0.05, 0.022], [0.524, 0.70, 0.12, 0.02], [0.517, 0.80, -0.02, 0.019], [0.517, 0.72, -0.24, 0.022]].forEach(function (q) {
      k.ring('rubber', q[0], q[1], q[2], q[3], 0.006, 'x');
    });
  });
  part('windshield_header', V(0.2, 1.35, 0), function (k) {
    // stays under the glass top and the roof panel's front edge, ends inside the pillars
    var p = [], i; for (i = 0; i <= 10; i++) { var q = i / 5 - 1, a = Math.abs(q); p.push([-0.108 - 0.04 * a * a, 1.228 - 0.04 * a * a * a, 0.54 * q]); }
    k.tube('struct', p, 0.011);
  });
  part('windshield_support_dam', V(0.75, 0.65, 0), function (k) {
    function screen(t, q) { // same surface as the exterior's glass, so the dam stays inside the frame
      var a = Math.abs(q), bx = 0.615 - 0.2 * a * a, by = 0.938 - 0.022 * a * a, hx = -0.085 - 0.075 * a * a, hy = 1.248 - 0.04 * a * a * a, bow = Math.sin(PI * t) * 0.016;
      return [bx + (hx - bx) * t + bow - 0.006, by + (hy - by) * t + bow * 1.6 - 0.012, (0.725 + (0.575 - 0.725) * t) * q]; // just under the glass
    }
    var p = [], i;
    for (i = -4; i < 4; i++) p.push(screen(0, i / 4));
    for (i = 0; i < 4; i++) p.push(screen(i / 4, 1));
    for (i = 4; i > -4; i--) p.push(screen(1, i / 4));
    for (i = 4; i > 0; i--) p.push(screen(i / 4, -1));
    k.tube('rubber', p, 0.005, true);
  });

  /* ================= doors ================= */
  var DR = E(0, 0, 0.6);
  pair('door_hinge', E(0.2, 0, 0.42), function (k, s) {
    [0.45, 0.72].forEach(function (y) {
      k.rod('zinc', [0.405, y - 0.04, s * 0.765], [0.405, y + 0.04, s * 0.765], 0.014);
      k.box('steel', 0.07, 0.035, 0.012, 0.365, y, s * 0.765); k.box('steel', 0.055, 0.06, 0.012, 0.435, y, s * 0.755);
    });
  });
  pair('door_check_strap', E(0.12, -0.12, 0.45), function (k, s) {
    k.box('steel', 0.11, 0.012, 0.022, 0.39, 0.585, s * 0.752); k.ball('rubber', 0.34, 0.585, s * 0.752, 0.014); k.rod('zinc', [0.44, 0.56, s * 0.752], [0.44, 0.61, s * 0.752], 0.009);
  });
  pair('door_check_bracket_seal', E(0.05, -0.25, 0.55), function (k, s) {
    k.box('steel', 0.012, 0.07, 0.035, 0.375, 0.585, s * 0.753); k.ring('rubber', 0.384, 0.585, s * 0.753, 0.018, 0.005, 'x');
  });
  pair('door_latch', E(-0.28, 0, 0.55), function (k, s) {
    k.box('dark', 0.04, 0.10, 0.04, -0.775, 0.66, s * 0.76); k.box('zinc', 0.012, 0.11, 0.05, -0.80, 0.66, s * 0.76);
    k.box('black', 0.014, 0.014, 0.052, -0.803, 0.655, s * 0.76);
  });
  pair('door_latch_striker', E(-0.45, 0, 0.42), function (k, s) {
    k.box('zinc', 0.008, 0.07, 0.04, -0.875, 0.655, s * 0.765);
    k.tube('steel', [[-0.87, 0.68, s * 0.765], [-0.838, 0.677, s * 0.765], [-0.838, 0.63, s * 0.765], [-0.87, 0.628, s * 0.765]], 0.006);
  });
  pair('door_handle_outer_hardware', E(0, 0.1, 0.72), function (k, s) {
    k.box('plastic', 0.24, 0.025, 0.012, -0.65, 0.79, s * 0.772); k.rod('zinc', [-0.55, 0.79, s * 0.768], [-0.53, 0.77, s * 0.768], 0.006);
    [-0.75, -0.55].forEach(function (x) { k.box('rubber', 0.035, 0.035, 0.006, x, 0.79, s * 0.783); });
  });
  part('door_lock_cylinder', V(-0.1, -0.15, -0.95), function (k) {
    k.rod('alu', [-0.75, 0.735, -0.75], [-0.75, 0.735, -0.805], 0.015); k.ring('zinc', -0.75, 0.735, -0.806, 0.014, 0.003);
    k.box('steel', 0.03, 0.012, 0.006, -0.75, 0.735, -0.748);
  });
  pair('door_pull_rod', E(0, -0.08, 0.34), function (k, s) {
    k.tube('zinc', [[-0.775, 0.69, s * 0.748], [-0.70, 0.76, s * 0.748], [-0.55, 0.785, s * 0.752]], 0.004);
    k.tube('zinc', [[-0.77, 0.70, s * 0.742], [-0.77, 0.84, s * 0.742]], 0.004);
    k.tube('zinc', [[-0.76, 0.64, s * 0.743], [-0.45, 0.69, s * 0.743], [-0.08, 0.74, s * 0.743]], 0.003);
  });
  pair('door_lock_knob', E(0, 0.22, 0.34), function (k, s) { k.rod('black', [-0.77, 0.84, s * 0.742], [-0.77, 0.875, s * 0.742], 0.008); });
  pair('door_support_bracket', E(0.05, 0.02, 0.22), function (k, s) {
    k.box('steel', 0.035, 0.34, 0.008, 0.17, 0.57, s * 0.772, -0.18); k.box('steel', 0.07, 0.03, 0.01, 0.20, 0.74, s * 0.772); k.box('steel', 0.07, 0.03, 0.01, 0.14, 0.40, s * 0.772);
  });
  pair('door_insulation', E(0, 0, 0.16), function (k, s) {
    k.sheet('felt', [[[-0.42, 0.66, s * 0.738], [-0.12, 0.66, s * 0.738]], [[-0.45, 0.45, s * 0.738], [-0.12, 0.45, s * 0.738]]]);
  });
  pair('door_speaker_aperture_cover', E(0.05, -0.15, 0.3), function (k, s) {
    k.rod('plastic', [0.20, 0.52, s * 0.739], [0.20, 0.52, s * 0.747], 0.095, 20);
  });
  pair('door_weatherstrip', E(0, 0, 0.3), function (k, s) {
    var z = s * 0.738;
    k.tube('rubber', [[0.37, 0.86, z], [0.43, 0.76, z], [0.47, 0.6, z], [0.41, 0.42, z], [0.36, 0.33, z], [-0.1, 0.32, z], [-0.55, 0.33, z], [-0.70, 0.45, z], [-0.82, 0.65, z], [-0.86, 0.86, z]], 0.011);
  });

  /* door glass lift */
  pair('window_regulator_front', E(0, -0.05, 0.75), function (k, s) {
    var z = s * 0.757;
    k.rod('steel', [-0.54, 0.38, z], [-0.44, 0.76, z], 0.010); k.rod('steel', [0.00, 0.38, z], [0.08, 0.76, z], 0.010);
    k.rod('steel', [-0.50, 0.53, z], [0.02, 0.45, z], 0.006); k.rod('steel', [-0.47, 0.64, z], [0.04, 0.56, z], 0.006);
    k.box('steel', 0.62, 0.025, 0.014, -0.22, 0.39, z);
    k.box('plastic', 0.09, 0.035, 0.02, -0.455, 0.70, z); k.box('plastic', 0.09, 0.035, 0.02, 0.064, 0.69, z);
  });
  pair('window_motor_front', E(0.05, -0.35, 0.8), function (k, s) {
    var z = s * 0.755;
    k.rod('dark', [-0.20, 0.445, z - s * 0.008], [-0.20, 0.445, z + s * 0.012], 0.045, 16);
    k.rod('black', [-0.21, 0.45, z], [-0.34, 0.48, z], 0.024); k.box('white', 0.035, 0.025, 0.018, -0.16, 0.48, z);
  });
  pair('door_glass_retainers_2000', E(0, 0.28, 0.8), function (k, s) {
    [-0.45, 0.07].forEach(function (x) { k.box('alu', 0.11, 0.04, 0.016, x, 0.77, s * 0.752); k.ball('rubber', x, 0.77, s * 0.764, 0.009); });
  });
  pair('door_glass_slides_1998_99', E(-0.05, 0.42, 0.7), function (k, s) {
    [-0.6, -0.3, 0.2].forEach(function (x) { k.box('white', 0.05, 0.028, 0.012, x, 0.80, s * 0.748); });
  });
  pair('door_glass_front_guide', E(0.3, -0.05, 0.7), function (k, s) { k.rod('steel', [0.27, 0.36, s * 0.764], [0.33, 0.84, s * 0.748], 0.011); });
  pair('door_glass_rear_guide', E(-0.14, -0.05, 0.7), function (k, s) { k.rod('steel', [-0.66, 0.46, s * 0.762], [-0.70, 0.85, s * 0.746], 0.011); });
  pair('door_glass_front_seal', E(0.25, 0.3, 0.75), function (k, s) { k.tube('rubber', [[0.33, 0.86, s * 0.735], [0.29, 0.89, s * 0.722], [0.21, 0.95, s * 0.69]], 0.009); });

  /* ================= door mirror motors ================= */
  pair('mirror_motor', function (s) { return V(0.55, 0.35, s * 1.05); }, function (k, s) {
    k.box('dark', 0.035, 0.055, 0.06, 0.232, 0.938, s * 0.89); k.ball('zinc', 0.212, 0.955, s * 0.905, 0.008); k.ball('zinc', 0.212, 0.92, s * 0.875, 0.008);
    k.box('white', 0.02, 0.018, 0.022, 0.255, 0.92, s * 0.875);
  });

  /* ================= quarter windows and seals ================= */
  pair('quarter_regulator', E(-0.35, 0.35, 0.8), function (k, s) {
    var z = s * 0.70;
    k.rod('steel', [-0.945, 0.62, z], [-0.93, 0.91, z], 0.009); k.rod('steel', [-0.875, 0.66, z], [-0.87, 0.905, z], 0.009); // both behind the door's rear edge
    k.box('steel', 0.12, 0.025, 0.012, -0.905, 0.63, z); k.box('alu', 0.08, 0.03, 0.018, -0.91, 0.89, z);
    k.rod('dark', [-0.87, 0.70, z - s * 0.012], [-0.87, 0.70, z + s * 0.014], 0.04, 14); k.rod('black', [-0.87, 0.70, z], [-0.96, 0.74, z], 0.020);
  });
  pair('quarter_belt_seal_outer', E(-0.3, 0.55, 0.95), function (k, s) { k.tube('rubber', [[-0.95, 0.928, s * 0.715], [-0.89, 0.925, s * 0.716], [-0.835, 0.922, s * 0.716]], 0.006); });
  pair('quarter_belt_seal_inner', E(-0.3, 0.55, 0.55), function (k, s) { k.tube('rubber', [[-0.95, 0.915, s * 0.69], [-0.89, 0.912, s * 0.692], [-0.84, 0.91, s * 0.692]], 0.006); });
  pair('quarter_end_cap', E(-0.55, 0.5, 0.8), function (k, s) { k.box('plastic', 0.035, 0.03, 0.035, -0.975, 0.915, s * 0.70); });

  /* ================= trunk ================= */
  var TK = function (dx, dy, z) { return V(-0.55 + (dx || 0), 0.55 + (dy || 0), z || 0); };
  part('trunk_weatherstrip', V(-0.35, 0.45, 0), function (k) {
    k.tube('rubber', [[-1.20, 0.915, -0.45], [-1.19, 0.915, 0], [-1.20, 0.915, 0.45], [-1.26, 0.915, 0.59], [-1.55, 0.91, 0.60], [-1.84, 0.865, 0.55], [-1.90, 0.66, 0.42], [-1.91, 0.65, 0], [-1.90, 0.66, -0.42], [-1.84, 0.865, -0.55], [-1.55, 0.91, -0.60], [-1.26, 0.915, -0.59]], 0.010, true);
  });
  pair('trunk_hinge_buffer', E(-0.4, 0.3, 0.3), function (k, s) { k.rod('rubber', [-1.28, 0.91, s * 0.56], [-1.28, 0.945, s * 0.56], 0.016); });
  pair('trunk_strut', E(-0.3, 0.3, 0.35), function (k, s) {
    var a = [-1.32, 0.68, s * 0.615], m = [-1.45, 0.78, s * 0.612], b = [-1.60, 0.895, s * 0.605];
    k.rod('black', a, m, 0.014); k.rod('alu', m, b, 0.0065); k.ball('zinc', a[0], a[1], a[2], 0.013); k.ball('zinc', b[0], b[1], b[2], 0.013);
  });
  part('trunk_striker', V(-0.6, 0.1, 0), function (k) {
    k.box('rubber', 0.05, 0.006, 0.10, -1.885, 0.615, 0); k.box('steel', 0.04, 0.01, 0.07, -1.885, 0.623, 0);
    k.tube('zinc', [[-1.885, 0.628, -0.022], [-1.885, 0.655, -0.016], [-1.885, 0.655, 0.016], [-1.885, 0.628, 0.022]], 0.005);
  });
  part('trunk_lock_cylinder', TK(-0.4, 0, 0.45), function (k) {
    k.rod('alu', [-1.962, 0.8, 0.377], [-1.905, 0.8, 0.377], 0.015); k.ring('rubber', -1.955, 0.8, 0.377, 0.017, 0.004, 'x'); k.box('steel', 0.006, 0.035, 0.012, -1.902, 0.785, 0.377);
  });
  part('trunk_lock_rod', TK(0.05, -0.2), function (k) { k.tube('zinc', [[-1.902, 0.775, 0.377], [-1.90, 0.685, 0.22], [-1.89, 0.688, 0.05]], 0.004); });
  part('trunk_lock_actuator', TK(0.15, -0.25, -0.25), function (k) {
    k.rod('black', [-1.87, 0.755, -0.11], [-1.87, 0.755, -0.19], 0.032, 14); k.rod('zinc', [-1.875, 0.74, -0.11], [-1.885, 0.705, -0.04], 0.005); k.rod('white', [-1.87, 0.755, -0.19], [-1.87, 0.755, -0.215], 0.006);
  });
  part('trunk_recessed_handle', TK(-0.55, -0.2), function (k) { k.box('black', 0.025, 0.022, 0.16, -1.948, 0.772, 0); k.box('plastic', 0.012, 0.04, 0.18, -1.93, 0.787, 0); });
  pair('trunk_mount_bracket', E(-0.3, -0.2, 0.3), function (k, s) { k.box('steel', 0.09, 0.012, 0.045, -1.33, 0.66, s * 0.60); k.box('steel', 0.012, 0.07, 0.045, -1.375, 0.63, s * 0.60); });
  part('locking_vacuum_tank', V(-0.5, 0.6, -0.5), function (k) {
    k.rod('black', [-1.55, 0.52, -0.62], [-1.75, 0.52, -0.60], 0.055, 16); k.ball('black', -1.55, 0.52, -0.62, 0.05); k.ball('black', -1.75, 0.52, -0.60, 0.05); k.rod('white', [-1.65, 0.57, -0.61], [-1.65, 0.60, -0.61], 0.008);
  });
  part('fuel_door_actuator', V(-0.2, 0.55, 0.45), function (k) {
    k.rod('black', [-1.195, 0.855, 0.66], [-1.195, 0.855, 0.73], 0.022); k.rod('white', [-1.195, 0.855, 0.73], [-1.195, 0.855, 0.775], 0.008); k.box('plastic', 0.06, 0.05, 0.015, -1.195, 0.855, 0.70);
    k.tube('white', [[-1.195, 0.855, 0.66], [-1.25, 0.80, 0.62], [-1.35, 0.70, 0.60]], 0.004);
  });

  /* ================= underbody shields ================= */
  function panel(k, n, x0, x1, z0, z1, y0, y1, ribs) {
    k.sheet(n, [[[x0, y0, z0], [x0, y0, z1]], [[x1, y1, z0], [x1, y1, z1]]]);
    for (var i = 1; i <= (ribs || 0); i++) { var z = z0 + (z1 - z0) * i / (ribs + 1); k.rod(n, [x0, y0, z], [x1, y1, z], 0.006, 6); }
  }
  // Solid moulding in the outline seen in underside photos: wide under the nose, narrow between the front arms,
  // with a pointed raised duct slightly right of centre. Sizes are estimates.
  function slab(k, n, pts, y, t) {         // pts: plan outline [x, z]
    var s = new THREE.Shape();
    pts.forEach(function (p, i) { if (i) s.lineTo(p[0], -p[1]); else s.moveTo(p[0], -p[1]); });
    var g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    var m = k.sheet(n, [[[0, 0, 0], [0.001, 0, 0]], [[0, 0, 0.001], [0.001, 0, 0.001]]]);
    m.geometry.dispose(); m.geometry = g; m.position.set(0, y, 0);
  }
  part('engine_lower_shield', V(0.3, -0.55, 0), function (k) {
    slab(k, 'black', [[1.20, -0.30], [1.20, 0.30], [1.30, 0.36], [1.45, 0.40], [1.55, 0.60], [1.80, 0.56], [1.84, 0.30], [1.84, -0.30], [1.80, -0.56], [1.55, -0.60], [1.45, -0.40], [1.30, -0.36]], 0.168, 0.008);
    slab(k, 'plastic', [[1.63, 0.08], [1.38, 0.035], [1.38, 0.125]], 0.158, 0.011);
    k.box('black', 0.05, 0.012, 0.10, 1.33, 0.165, 0.08);
    both.forEach(function (s) { k.rod('plastic', [1.24, 0.168, s * 0.26], [1.76, 0.168, s * 0.40], 0.007, 6); });
    [1.24, 1.78].forEach(function (x) { both.forEach(function (s) { k.ball('zinc', x, 0.164, s * (x > 1.5 ? 0.36 : 0.26), 0.01); }); });
  });
  pair('underbody_side_shield', E(0.3, -0.45, 0.3), function (k, s) { panel(k, 'black', 1.52, 1.80, s * 0.58, s * 0.68, 0.176, 0.19, 1); });
  part('underbody_air_duct', V(0.75, -0.45, 0), function (k) { panel(k, 'plastic', 1.82, 1.91, -0.26, 0.26, 0.17, 0.215, 3); });
  part('fuel_tank_cover', V(-0.45, 0.85, 0), function (k) { panel(k, 'struct', -1.04, -0.90, -0.55, 0.55, 0.80, 0.83, 3); });
  // Four flat diagonal struts (170-524-00-47 front pair, -01-47 and -02-47 rear), placed from underside photos:
  // front pair from the front axle carrier out to the sills, rear pair from the sills in to the rear floor.
  part('floor_reinforcement_braces', V(0, -0.75, 0), function (k) {
    function strut(a, b) {
      var d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length();
      var m = k.box('dark', L, 0.009, 0.042, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize());
      [a, b].forEach(function (p) { k.rod('dark', [p[0], p[1] - 0.006, p[2]], [p[0], p[1] + 0.006, p[2]], 0.030, 14); k.ball('zinc', p[0], p[1] - 0.008, p[2], 0.011); });
    }
    both.forEach(function (s) {
      strut([1.12, 0.150, s * 0.055], [0.57, 0.205, s * 0.66]);
      strut([-0.70, 0.205, s * 0.68], [-1.45, 0.225, s * 0.27]);
    });
  });

  /* ================= structure: quarters and tail ================= */
  pair('quarter_lower_bracket', E(-0.3, -0.2, 0.6), function (k, s) { k.box('struct', 0.10, 0.04, 0.09, -1.62, 0.40, s * 0.70); });
  pair('quarter_support_brace', E(-0.25, 0.35, 0.5), function (k, s) { k.rod('struct', [-0.90, 0.72, s * 0.70], [-1.18, 0.89, s * 0.66], 0.018); });
  pair('quarter_stop', E(-0.4, 0.4, 0.6), function (k, s) { k.rod('rubber', [-1.45, 0.87, s * 0.69], [-1.45, 0.905, s * 0.69], 0.015); });
  pair('body_pressure_vent', E(-0.6, 0.15, 0.45), function (k, s) {
    var x = s > 0 ? -1.55 : -1.74, y = 0.56, z = s * 0.66; // right one sits ahead of the pump reservoir
    k.box('plastic', 0.10, 0.065, 0.018, x, y, z); [-0.018, 0, 0.018].forEach(function (d) { k.box('black', 0.08, 0.008, 0.022, x, y + d, z); });
  });
  pair('quarter_rear_seal', E(-0.55, 0.3, 0.55), function (k, s) { k.tube('rubber', [[-1.78, 0.89, s * 0.64], [-1.81, 0.78, s * 0.68], [-1.80, 0.68, s * 0.70]], 0.008); });
  pair('drip_channel', E(-0.3, 0.55, 0.2), function (k, s) {
    var z = s * 0.625;
    k.sheet('struct', [[[-1.20, 0.92, z], [-1.55, 0.915, z + s * 0.01], [-1.86, 0.87, z - s * 0.03]], [[-1.20, 0.89, z + s * 0.02], [-1.55, 0.885, z + s * 0.03], [-1.86, 0.84, z - s * 0.01]], [[-1.20, 0.915, z + s * 0.045], [-1.55, 0.91, z + s * 0.055], [-1.86, 0.865, z + s * 0.015]]]);
  });
  part('rear_body_panel', V(-0.45, 0.05, 0), function (k) {
    across(k, 'struct', tailX, -0.55, 0.55, 0.52, 0.17, 0.115, 20);
  });
  part('rear_end_filler', V(-0.5, 0.35, 0), function (k) { across(k, 'struct', tailX, -0.5, 0.5, 0.625, 0.03, 0.075, 16); });

  /* ================= structure: pillars, sills, floor ================= */
  pair('hinge_pillar', E(0.22, -0.05, 0.28), function (k, s) { k.sheet('struct', [[[0.45, 0.30, s * 0.74], [0.54, 0.30, s * 0.74]], [[0.49, 0.62, s * 0.75], [0.60, 0.62, s * 0.74]], [[0.42, 0.87, s * 0.72], [0.56, 0.86, s * 0.70]]]); });
  pair('hinge_pillar_inner', E(0.1, -0.05, 0.1), function (k, s) { k.sheet('struct', [[[0.44, 0.28, s * 0.66], [0.55, 0.28, s * 0.66]], [[0.47, 0.62, s * 0.67], [0.59, 0.62, s * 0.66]], [[0.43, 0.84, s * 0.65], [0.55, 0.84, s * 0.64]]]); });
  pair('rocker_panel', E(0, -0.3, 0.5), function (k, s) {
    k.box('struct', 1.62, 0.065, 0.022, 0.0, 0.25, s * 0.76);
    [0.52, -0.74].forEach(function (x) { k.rod('rubber', [x, 0.196, s * 0.735], [x, 0.222, s * 0.735], 0.038, 16); });   // jacking points
  });
  pair('rocker_assembly', E(0, -0.3, 0.28), function (k, s) { k.box('struct', 1.62, 0.065, 0.07, 0.0, 0.252, s * 0.70); });
  pair('cable_case', E(0, 0.3, 0.12), function (k, s) { k.box('plastic', 1.20, 0.03, 0.04, -0.15, 0.335, s * 0.66); });
  pair('front_floor_pan', E(0, -0.42, 0.12), function (k, s) {
    // outer floor is solid and ribbed (as photographed); the tunnel side stays see-through
    var zi = s > 0 ? 0.31 : 0.24;
    // on the right the back of the pan steps up into a pocket over the fuel filter, pump and charcoal canister
    var run = [[0.54, 0.27], [0.1, 0.255], [-0.45, 0.265]].concat(s > 0 ? [[-0.65, 0.283], [-0.665, 0.41], [-0.78, 0.41]] : [[-0.78, 0.30]]);
    k.sheet('struct', run.map(function (q) { return [[q[0], q[1], s * 0.20], [q[0], q[1], s * zi]]; }));
    k.sheet('under', run.map(function (q) { return [[q[0], q[1], s * zi], [q[0], q[1], s * 0.68]]; }));
    [zi + 0.02, 0.40, 0.45, 0.61].forEach(function (z) {
      k.tube('underrib', [[0.50, 0.265, s * z], [0.1, 0.250, s * z], [-0.45, 0.260, s * z], s > 0 ? [-0.63, 0.275, s * z] : [-0.75, 0.292, s * z]], 0.008);
    });
    k.sheet('struct', [[[0.54, 0.27, s * 0.20], [-0.78, 0.30, s * 0.20]], [[0.54, 0.40, s * 0.14], [-0.78, 0.40, s * 0.14]]]);
  });
  pair('sidemember_inner', E(0, -0.62, 0.06), function (k, s) { k.box('struct', 1.20, 0.045, 0.06, -0.05, 0.232, s * 0.27); });
  pair('sidemember_outer', E(0, -0.62, 0.22), function (k, s) { k.box('struct', 1.20, 0.045, 0.055, -0.05, 0.232, s * 0.52); });
  [['front', -0.12], ['rear', -0.55]].forEach(function (a) {
    pair('seat_crossmember_' + a[0], E(a[1] > -0.3 ? 0.1 : -0.1, 0.25, 0.1), function (k, s) { k.box('struct', 0.07, 0.055, 0.44, a[1], 0.292, s * 0.44); });
  });
  part('floor_stiffeners', V(0, -0.28, 0), function (k) {
    both.forEach(function (s) { k.box('struct', 0.34, 0.022, 0.05, 0.3, 0.24, s * 0.40); k.box('struct', s > 0 ? 0.11 : 0.26, 0.022, 0.05, s > 0 ? -0.595 : -0.68, 0.262, s * 0.40); }); // the right one stops short of the fuel filter
  });
  pair('floor_mount_bracket', E(0, -0.5, 0.4), function (k, s) { k.box('steel', 0.08, 0.015, 0.06, 0.38, 0.218, s * 0.40); k.ball('zinc', 0.38, 0.207, s * 0.40, 0.01); });

  /* ================= structure: rear floor and rails ================= */
  part('rear_floor_pan', V(-0.5, -0.3, 0), function (k) {
    var zs = [-0.53, -0.3, -0.1, -0.085, 0, 0.085, 0.1, 0.18, 0.2, 0.3, 0.53];
    function row(x, y) { return zs.map(function (z) { return [x, typeof y === 'function' ? y(z) : y, z]; }); }
    // front edge: a tunnel over the propshaft and a pocket over the fuel pump; then a flat shelf under the tank
    var front = function (z) { return Math.abs(z) < 0.09 ? 0.43 : z > 0.19 ? 0.41 : 0.30; };
    k.sheet('struct', [row(-0.78, front), row(-0.90, 0.46), row(-1.14, 0.46), row(-1.22, 0.55), row(-1.35, 0.55), row(-1.45, 0.40)]);
    k.sheet('under', [row(-1.45, 0.40), row(-1.62, 0.41), row(-1.85, 0.42)]);      // moulded trunk floor seen from below
    // stamped underside of the spare wheel well and the two strut pressings
    var ring = [];
    for (var i = 0; i <= 24; i++) ring.push([-1.66 + 0.19 * Math.cos(i * Math.PI / 12), 0.402, 0.04 + 0.21 * Math.sin(i * Math.PI / 12)]);
    k.tube('underrib', ring, 0.012);
    both.forEach(function (s) { k.tube('underrib', [[-1.45, 0.30, s * 0.27], [-1.55, 0.385, s * 0.22], [-1.72, 0.405, s * 0.15]], 0.018); });
  });
  part('rear_floor_brackets', V(-0.4, -0.55, 0), function (k) {
    k.box('steel', 0.10, 0.012, 0.07, -1.62, 0.405, 0.38); k.box('steel', 0.012, 0.06, 0.05, -0.93, 0.47, -0.22); k.box('steel', 0.06, 0.012, 0.06, -1.55, 0.405, -0.12);
  });
  part('rear_crossmember', V(-0.35, -0.55, 0), function (k) { both.forEach(function (s) { k.rod('struct', [-1.60, 0.442, s * 0.50], [-1.60, 0.442, s * 0.30], 0.027); }); }); // over the muffler, broken at the spare well
  pair('rear_sidemember', E(-0.35, -0.45, 0.25), function (k, s) { k.tube('struct', [[-0.80, 0.27, s * 0.50], [-1.02, 0.52, s * 0.47], [-1.35, 0.52, s * 0.47], [-1.60, 0.447, s * 0.49]], 0.034); });
  pair('rear_sidemember_ext', E(-0.65, -0.35, 0.25), function (k, s) { k.rod('struct', [-1.60, 0.445, s * 0.49], [-1.83, 0.445, s * 0.49], 0.029); });
  pair('rear_rail_end_plate', E(-0.9, -0.3, 0.28), function (k, s) { k.box('steel', 0.012, 0.056, 0.09, -1.84, 0.442, s * 0.49); [-0.018, 0.018].forEach(function (d) { k.ball('zinc', -1.848, 0.442 + d, s * 0.49 + d * 1.7, 0.007); }); });
  part('rear_axle_mount_plate', V(-0.15, -0.55, 0), function (k) { both.forEach(function (s) { k.box('steel', 0.11, 0.014, 0.11, -0.99, 0.50, s * 0.40); k.ball('zinc', -0.99, 0.49, s * 0.40, 0.014); }); });

  /* ---------- follow the trunk lid and door glass in the vario roof animation ---------- */
  var LID_PARTS = ['body_trunk_lock_cylinder', 'body_trunk_lock_rod', 'body_trunk_lock_actuator', 'body_trunk_recessed_handle'];
  var GLASS_PARTS = ['body_door_glass_retainers_2000_left', 'body_door_glass_retainers_2000_right'];
  (window.SLK_ANIMATIONS || []).forEach(function (a) {
    if (a.id !== 'vario_roof' || a.bodyHardware) return;
    a.bodyHardware = true;
    var set = a.set;
    a.set = function (t, all) {
      set.apply(this, arguments);
      var lid = all && all.ext_trunk_lid && all.ext_trunk_lid.object, win = all && all.ext_window_left && all.ext_window_left.object;
      if (lid && lid.userData.slkHome) {
        var h = lid.userData.slkHome, move = lid.rotation.z - h.rz, c = Math.cos(move), s = Math.sin(move);
        LID_PARTS.forEach(function (id) {
          var o = all[id] && all[id].object; if (!o) return;
          // rigid motion of the lid applied to a group whose own origin is the car origin
          o.rotation.z = move;
          o.position.set(lid.position.x - (c * h.p.x - s * h.p.y), lid.position.y - (s * h.p.x + c * h.p.y), 0);
        });
      }
      if (win && win.userData.slkHome) GLASS_PARTS.forEach(function (id) {
        var o = all[id] && all[id].object; if (o) o.position.y = Math.max(-0.33, win.position.y - win.userData.slkHome.p.y);
      });
    };
  });

  return { parts: parts };
});
