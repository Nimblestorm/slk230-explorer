/* SLK Explorer: electrical parts, one clickable part per entry of research/electrical.json
   (except those already modelled elsewhere; see parts_electrical.js).
   Load AFTER all other model_*.js files and flows.js.
   Metres. +x front, +y up, +z right. Shapes, sizes and positions are estimates for finding parts,
   not measurements. No web images are used. */
(function () {
  'use strict';

  var ext = {}; // exterior objects, used to fit lamp internals behind the car lamp shapes
  function strip(result) {
    if (!result || !result.parts) return result;
    Object.keys(result.parts).forEach(function (id) {
      if (id.indexOf('ext_') === 0) ext[id] = result.parts[id].object;
    });
    Object.keys(window.SLK_ELEC_REPLACED || {}).forEach(function (id) {
      var p = result.parts[id];
      if (!p) return;
      if (p.object && p.object.parent) p.object.parent.remove(p.object);
      delete result.parts[id];
    });
    return result;
  }
  if (typeof window.buildModel === 'function') {
    var base = window.buildModel;
    window.buildModel = function (THREE) { return strip(base(THREE)); };
  }
  window.SLK_MODELS = (window.SLK_MODELS || []).map(function (f) {
    return typeof f === 'function' ? function (THREE) { return strip(f(THREE)); } : f;
  });

  function retargetFlows() {
    var map = window.SLK_ELEC_REPLACED || {};
    (window.SLK_FLOWS || []).forEach(function (flow) {
      function swap(list) { return list && list.map(function (id) { return map[id] || id; }); }
      flow.keep = swap(flow.keep);
      (flow.steps || []).forEach(function (s) { if (s.parts) s.parts = swap(s.parts); });
    });
  }

  window.SLK_MODELS.push(function (THREE) {
    retargetFlows();
    var PI = Math.PI, parts = {}, skip = window.SLK_ELEC_SKIP || {};
    var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
    var COL = {
      alu: [0xaeb4ba, 0.55, 0.45], steel: [0x9aa0a6, 0.75, 0.35], dark: [0x44494f, 0.55, 0.55], black: [0x222428, 0.2, 0.6],
      rubber: [0x2b2b2e, 0, 0.9], zinc: [0xc4c2b4, 0.7, 0.4], copper: [0xb87333, 0.7, 0.4], red: [0xb3261e, 0.2, 0.5],
      amber: [0xd98a1f, 0.1, 0.4], white: [0xdedcd2, 0.1, 0.6], grey: [0x777c83, 0.2, 0.6], green: [0x3f7d52, 0.2, 0.6],
      blue: [0x3f6188, 0.3, 0.5], glass: [0xd5e4ee, 0.1, 0.15], chrome: [0xd9dde2, 0.9, 0.2], tan: [0xbfae86, 0, 0.8], yellow: [0xd7b32b, 0.2, 0.5]
    };

    // make(name, [explode], build): a part with its own materials; skipped if modelled elsewhere
    function make(name, ex, build) {
      var id = 'elec_' + name;
      if (skip[id]) return;
      var group = new THREE.Group(), cache = {};
      group.name = id;
      function mat(n) {
        if (!cache[n]) cache[n] = new THREE.MeshStandardMaterial({ color: COL[n][0], metalness: COL[n][1], roughness: COL[n][2], side: THREE.DoubleSide });
        return cache[n];
      }
      var k = {
        g: group,
        mat: mat,
        mesh: function (geo, n, x, y, z) { var m = new THREE.Mesh(geo, mat(n)); m.position.set(x || 0, y || 0, z || 0); group.add(m); return m; },
        box: function (n, sx, sy, sz, x, y, z) { return k.mesh(new THREE.BoxGeometry(sx, sy, sz), n, x, y, z); },
        cyl: function (n, r, len, axis, x, y, z, seg, r2, open) {
          var g = new THREE.CylinderGeometry(r2 === undefined ? r : r2, r, len, seg || 14, 1, !!open);
          if (axis === 'x') g.rotateZ(-PI / 2); else if (axis === 'z') g.rotateX(PI / 2);
          return k.mesh(g, n, x, y, z);
        },
        ring: function (n, R, r, axis, x, y, z) {
          var g = new THREE.TorusGeometry(R, r, 6, 24);
          if (axis === 'x') g.rotateY(PI / 2); else if (axis === 'y') g.rotateX(PI / 2);
          return k.mesh(g, n, x, y, z);
        },
        tube: function (n, pts, r, closed) {
          var c = new THREE.CatmullRomCurve3(pts.map(function (q) { return V(q[0], q[1], q[2]); }), !!closed, 'centripetal');
          return k.mesh(new THREE.TubeGeometry(c, Math.min(60, pts.length * 8), r, 6, !!closed), n);
        },
        ball: function (n, r, x, y, z) { return k.mesh(new THREE.SphereGeometry(r, 10, 8), n, x, y, z); },
        // bolt or nut head with a short shank pointing along dir on the given axis
        bolt: function (x, y, z, axis, dir, r, len) {
          var o = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[axis], h = len / 2 * dir;
          k.cyl('zinc', r * 1.8, r, axis, x, y, z, 6);
          k.cyl('zinc', r, len, axis, x + o[0] * h, y + o[1] * h, z + o[2] * h, 8);
        },
        // control unit: case, lid seam and connector strip on top
        module: function (sx, sy, sz, x, y, z, n) {
          k.box(n || 'alu', sx, sy, sz, x, y, z);
          k.box('black', sx * 0.7, sy * 0.12, sz * 0.75, x, y + sy * 0.55, z);
          k.box('white', sx * 1.04, sy * 0.25, sz * 0.5, x, y - sy * 0.1, z);
        },
        // sticker lying flat: print lines stand just proud of it so nothing shares a plane
        label: function (x, y, z, sx, sz, lines, base, ink) {
          k.box(base || 'black', sx, 0.0012, sz, x, y + 0.0006, z);
          for (var i = 0; i < lines; i++) k.box(ink || 'white', sx * 0.07, 0.0008, sz * (i % 3 ? 0.82 : 0.6), x - sx * 0.38 + sx * 0.76 * i / Math.max(1, lines - 1), y + 0.0018, z - (i % 3 ? 0 : sz * 0.1));
        },
        // corrugated wiring conduit with tape bands
        loom: function (pts, r) {
          var c = new THREE.CatmullRomCurve3(pts.map(function (q) { return V(q[0], q[1], q[2]); }), false, 'centripetal');
          k.mesh(new THREE.TubeGeometry(c, 48, r, 7, false), 'rubber');
          var n = Math.round(c.getLength() / 0.022);
          for (var i = 1; i < n; i++) {
            var m = k.mesh(new THREE.TorusGeometry(r, r * 0.22, 4, 9), i % 7 ? 'black' : 'dark');
            m.position.copy(c.getPointAt(i / n)); m.quaternion.setFromUnitVectors(V(0, 0, 1), c.getTangentAt(i / n));
          }
        },
        bulb: function (x, y, z, dir, r) { // dir: +1 glass toward +x
          k.cyl('zinc', r * 0.75, r * 1.6, 'x', x - dir * r, y, z);
          k.ball('glass', r, x + dir * r * 0.4, y, z);
        }
      };
      build(k);
      parts[id] = { object: group, explode: V(ex[0], ex[1], ex[2]) };
    }
    var both = [-1, 1]; // left, right
    function side(s) { return s < 0 ? 'l' : 'r'; }

    /* ---------------- fitting to the exterior ---------------- */
    var ray = new THREE.Raycaster();
    function hit(id, from, dir, fallback) {
      var o = ext[id];
      if (!o) return fallback;
      o.updateMatrixWorld(true);
      ray.set(from, dir);
      var h = ray.intersectObject(o, true);
      return h.length ? h[0].point : fallback;
    }
    function frontX(id, y, z) { return hit(id, V(3, y, z), V(-1, 0, 0), V(1.86, y, z)).x; }
    function rearX(id, y, z) { return hit(id, V(-3, y, z), V(1, 0, 0), V(-1.95, y, z)).x; }
    function sideAbs(id, x, y, s, fb) { return Math.abs(hit(id, V(x, y, 2 * s), V(0, 0, -s), V(x, y, s * fb)).z); }

    /* ================================================== battery, cables, grounds */
    make('battery', [-0.15, 1.0, 0.6], function (k) {
      k.box('black', 0.175, 0.175, 0.278, 0.66, 0.70, 0.52);
      k.box('dark', 0.168, 0.016, 0.268, 0.66, 0.795, 0.52);
      for (var i = 0; i < 6; i++) k.cyl('black', 0.012, 0.008, 'y', 0.645, 0.807, 0.47 + i * 0.026);
      [0.43, 0.61].forEach(function (z) { // terminal posts and clamps
        k.cyl('zinc', 0.010, 0.028, 'y', 0.715, 0.815, z);
        k.box('zinc', 0.026, 0.016, 0.034, 0.715, 0.822, z);
        k.cyl('zinc', 0.0045, 0.02, 'x', 0.737, 0.822, z + 0.01, 6);
      });
      k.label(0.605, 0.8032, 0.545, 0.038, 0.11, 4, 'white', 'black');
      k.label(0.69, 0.8032, 0.55, 0.026, 0.05, 2, 'yellow', 'black');
    });
    make('battery_tray', [-0.2, 0.5, 0.75], function (k) {
      k.box('black', 0.19, 0.012, 0.29, 0.66, 0.606, 0.52);
      [-1, 1].forEach(function (s) { k.box('black', 0.19, 0.028, 0.008, 0.66, 0.622, 0.52 + s * 0.145); });
    });
    make('battery_hold_down', [0.1, 0.62, 0.75], function (k) {
      k.box('zinc', 0.02, 0.014, 0.12, 0.756, 0.618, 0.52);
      k.bolt(0.758, 0.63, 0.52, 'y', -1, 0.006, 0.03);
    });
    make('battery_positive_cover', [-0.1, 1.35, 0.4], function (k) {
      k.box('black', 0.05, 0.022, 0.056, 0.715, 0.843, 0.43);
      k.box('red', 0.022, 0.003, 0.022, 0.715, 0.8555, 0.43);
    });
    make('positive_battery_cable', [0.25, 0.85, 0.35], function (k) {
      k.tube('red', [[0.715, 0.825, 0.43], [0.76, 0.80, 0.37], [0.74, 0.58, 0.33], [0.80, 0.45, 0.24], [0.815, 0.37, 0.19]], 0.009);
      k.ring('zinc', 0.012, 0.004, 'y', 0.715, 0.822, 0.43);
      k.tube('black', [[0.705, 0.828, 0.43], [0.63, 0.86, 0.40], [0.55, 0.872, 0.345], [0.535, 0.872, 0.24], [0.53, 0.868, 0.10], [0.53, 0.868, -0.20], [0.54, 0.868, -0.42], [0.58, 0.855, -0.53], [0.615, 0.775, -0.537], [0.635, 0.762, -0.575]], 0.008);
      [0.06, -0.24].forEach(function (z) { k.ring('dark', 0.010, 0.003, 'z', 0.53, 0.87, z); });
    });
    make('ground_cable_battery', [0.15, 0.95, 0.85], function (k) {
      k.tube('black', [[0.715, 0.825, 0.61], [0.69, 0.84, 0.66], [0.62, 0.76, 0.68], [0.60, 0.70, 0.68]], 0.009);
      k.ring('zinc', 0.012, 0.004, 'y', 0.715, 0.822, 0.61);
    });
    make('ground_point_w10', [-0.2, 0.75, 1.0], function (k) {
      k.box('zinc', 0.035, 0.04, 0.006, 0.60, 0.695, 0.710);
      k.bolt(0.60, 0.70, 0.703, 'z', 1, 0.007, 0.025);
      k.loom([[0.61, 0.695, 0.695], [0.70, 0.745, 0.69], [0.84, 0.75, 0.695], [1.02, 0.745, 0.66], [1.25, 0.735, 0.655], [1.45, 0.72, 0.655], [1.57, 0.665, 0.66]], 0.010);
      [0.84, 1.25, 1.45].forEach(function (x) { k.box('dark', 0.016, 0.026, 0.016, x, x > 1 ? 0.735 : 0.75, x > 1 ? 0.664 : 0.705); });
    });
    make('relay_crash_shutoff_k56', [-0.3, 1.15, 0.6], function (k) {
      k.box('black', 0.04, 0.045, 0.045, 0.545, 0.80, 0.455);
      k.bolt(0.545, 0.828, 0.44, 'y', -1, 0.004, 0.012);
      k.bolt(0.545, 0.828, 0.47, 'y', -1, 0.004, 0.012);
    });
    make('engine_ground_strap', [0.1, -0.45, 0.5], function (k) {
      k.tube('copper', [[0.72, 0.31, 0.13], [0.69, 0.27, 0.22], [0.63, 0.34, 0.30]], 0.007);
      k.bolt(0.72, 0.31, 0.13, 'z', -1, 0.006, 0.02);
      k.bolt(0.63, 0.34, 0.30, 'x', -1, 0.006, 0.02);
    });

    /* ================================================== charging and starting */
    var AY = 0.27, AZ = 0.22; // same axis as the belt layout
    make('alternator', [0.55, -0.05, 0.75], function (k) {
      k.cyl('alu', 0.066, 0.05, 'x', 1.305, AY, AZ, 24);
      k.cyl('dark', 0.062, 0.035, 'x', 1.262, AY, AZ, 24);
      k.cyl('alu', 0.066, 0.045, 'x', 1.222, AY, AZ, 24);
      for (var i = 0; i < 10; i++) { var a = i * PI / 5; k.box('black', 0.03, 0.004, 0.016, 1.222, AY + 0.067 * Math.cos(a), AZ + 0.067 * Math.sin(a)).rotation.x = a; }
      k.cyl('steel', 0.011, 0.06, 'x', 1.35, AY, AZ);
      [0.082, -0.082].forEach(function (d) { // two long mounting bolts through the ears
        k.box('alu', 0.03, 0.035, 0.02, 1.30, AY + d * 0.85, AZ);
        k.bolt(1.338, AY + d, AZ, 'x', -1, 0.006, 0.10);
      });
    });
    make('voltage_regulator', [-0.25, -0.2, 0.95], function (k) {
      k.box('black', 0.022, 0.075, 0.06, 1.188, AY - 0.012, AZ);
      k.box('copper', 0.012, 0.008, 0.012, 1.204, AY - 0.012, AZ - 0.012);
      k.box('copper', 0.012, 0.008, 0.012, 1.204, AY - 0.012, AZ + 0.012);
      [[0.03, 0], [-0.04, -0.022], [-0.04, 0.022]].forEach(function (q) { k.bolt(1.175, AY + q[0], AZ + q[1], 'x', 1, 0.004, 0.015); });
    });
    make('alternator_b_plus_cable', [0.3, -0.35, 0.55], function (k) {
      k.tube('red', [[1.19, 0.315, 0.245], [1.10, 0.33, 0.25], [0.95, 0.31, 0.235], [0.845, 0.36, 0.205]], 0.008);
      k.bolt(1.19, 0.315, 0.245, 'x', 1, 0.006, 0.018);
    });
    var SZ = 0.19, SY = 0.325;
    make('starter_motor', [0.1, -0.55, 0.8], function (k) {
      k.cyl('dark', 0.042, 0.14, 'x', 0.815, SY, SZ, 20);
      k.cyl('alu', 0.047, 0.035, 'x', 0.735, SY, SZ, 20);
      k.cyl('black', 0.030, 0.012, 'x', 0.891, SY, SZ);
      k.cyl('steel', 0.016, 0.035, 'x', 0.70, SY, SZ, 9);
      k.bolt(0.765, SY + 0.05, SZ, 'x', -1, 0.008, 0.07);
      k.bolt(0.765, SY - 0.05, SZ, 'x', -1, 0.008, 0.07);
    });
    make('starter_solenoid', [0.1, -0.35, 1.05], function (k) {
      k.cyl('zinc', 0.025, 0.11, 'x', 0.79, SY + 0.062, SZ, 16);
      k.cyl('black', 0.022, 0.02, 'x', 0.855, SY + 0.062, SZ, 16);
      k.bolt(0.875, SY + 0.072, SZ, 'x', -1, 0.005, 0.015);
      k.bolt(0.875, SY + 0.05, SZ, 'x', -1, 0.004, 0.015);
    });

    /* ---- column: lock, switch, transponder coil ---- */
    make('ignition_lock', [-0.45, 0.85, -0.45], function (k) {
      k.cyl('zinc', 0.018, 0.075, 'x', 0.255, 0.755, -0.28);
      k.cyl('chrome', 0.022, 0.008, 'x', 0.215, 0.755, -0.28);
      k.box('black', 0.003, 0.02, 0.004, 0.209, 0.755, -0.28);
    });
    make('transponder_coil', [-0.75, 0.85, -0.45], function (k) {
      k.ring('copper', 0.027, 0.005, 'x', 0.228, 0.755, -0.28);
      k.box('black', 0.012, 0.012, 0.02, 0.232, 0.722, -0.28);
    });
    make('ignition_starter_switch', [-0.2, 0.85, -0.25], function (k) {
      k.cyl('white', 0.024, 0.03, 'x', 0.31, 0.755, -0.28);
      k.box('black', 0.018, 0.022, 0.035, 0.33, 0.755, -0.28);
    });

    /* ================================================== audio and antenna */
    make('head_unit', [-0.55, 1.35, 0], function (k) {
      var g = new THREE.Group(); g.position.set(0.17, 0.70, 0); g.rotation.z = -0.47; k.g.add(g);
      function b(n, sx, sy, sz, x, y, z) { var m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), k.mat(n)); m.position.set(x, y, z); g.add(m); }
      b('steel', 0.14, 0.05, 0.18, 0.07, 0, 0);
      b('black', 0.012, 0.058, 0.19, -0.004, 0, 0);
      b('grey', 0.003, 0.008, 0.08, -0.011, 0.008, 0);
      [-0.075, 0.075].forEach(function (z) { b('chrome', 0.012, 0.018, 0.018, -0.012, -0.004, z); });
    });
    function speaker(k, x, y, z, r, axis, dir) {
      var off = axis === 'x' ? [dir, 0, 0] : [0, 0, dir];
      function at(n, rr, len, d, rr2, open) { k.cyl(n, rr, len, axis, x + off[0] * d, y, z + off[2] * d, 20, rr2, open); }
      at('dark', r * 0.55, r * 0.35, -r * 0.3);
      at('black', r * 0.92, r * 0.06, 0);
      at('grey', r * 0.3, r * 0.1, r * 0.08);
      k.ring('zinc', r, r * 0.08, axis, x, y, z);
    }
    both.forEach(function (s) {
      var n = s < 0 ? 'left' : 'right';
      make('front_door_speaker_' + n, [0, 0.35, s * 1.35], function (k) {
        speaker(k, 0.20, 0.52, s * 0.722, 0.078, 'z', -s);
        [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { k.bolt(0.20 + a * 0.066, 0.52 + b * 0.066, s * 0.72, 'z', s, 0.004, 0.012); }); });
      });
      make('door_tweeter_' + n, [0.1, 0.75, s * 1.3], function (k) { speaker(k, 0.24, 0.755, s * 0.712, 0.025, 'z', -s); });
      make('rear_speaker_' + n, [-0.35, 1.25, s * 0.45], function (k) {
        speaker(k, -0.745, 0.70, s * 0.40, 0.07, 'x', 1);
        [-1, 1].forEach(function (a) { k.bolt(-0.74, 0.70, s * 0.40 + a * 0.076, 'x', -1, 0.004, 0.02); });
      });
    });
    make('bose_amplifier', [0.1, -0.55, 1.2], function (k) {
      k.box('alu', 0.20, 0.035, 0.15, 0.38, 0.285, 0.40);
      for (var i = 0; i < 6; i++) k.box('dark', 0.20, 0.012, 0.006, 0.38, 0.308, 0.345 + i * 0.022);
      k.box('black', 0.03, 0.03, 0.10, 0.50, 0.285, 0.40);
    });
    make('cd_changer', [-1.1, 0.75, -0.8], function (k) {
      k.box('dark', 0.23, 0.085, 0.15, -1.54, 0.60, -0.47); // lies lengthwise behind the left trunk side trim
      k.box('black', 0.17, 0.05, 0.008, -1.54, 0.61, -0.392);
      k.box('chrome', 0.12, 0.006, 0.006, -1.54, 0.61, -0.386);
    });
    var antY = 0.831; // matches the mast base in model_exterior.js
    make('antenna_base', [-0.6, 0.15, -0.8], function (k) {
      k.cyl('black', 0.022, 0.012, 'y', -1.623, antY - 0.018, -0.752);
      k.cyl('zinc', 0.012, 0.06, 'y', -1.623, antY - 0.05, -0.752);
      k.cyl('zinc', 0.017, 0.008, 'y', -1.623, antY - 0.075, -0.752, 6);
    });
    make('antenna_amplifier', [-0.85, 0.55, -1.0], function (k) {
      k.module(0.09, 0.03, 0.045, -1.74, 0.70, -0.66, 'zinc');
      k.bolt(-1.79, 0.70, -0.665, 'z', 1, 0.004, 0.015);
    });
    make('antenna_cable', [-0.3, 0.2, -1.3], function (k) {
      k.tube('black', [[-1.623, antY - 0.08, -0.752], [-1.70, 0.72, -0.70], [-1.74, 0.69, -0.66], [-1.50, 0.70, -0.645], [-1.20, 0.69, -0.63], [-0.98, 0.62, -0.60], [-0.84, 0.42, -0.565], [-0.60, 0.31, -0.67], [0.2, 0.29, -0.70], [0.36, 0.33, -0.60], [0.41, 0.45, -0.55], [0.39, 0.54, -0.30], [0.29, 0.565, -0.15], [0.28, 0.67, -0.04]], 0.0045);
    });

    /* ================================================== engine compartment fuse and relay box (left rear) */
    // outboard of the brake booster, forward of the ESP unit, floor above the ABS unit and wing liner
    var FX = 0.708, FZ = -0.631;
    make('fuse_box_main_f1', [-0.1, 0.55, -0.85], function (k) {
      k.box('black', 0.21, 0.006, 0.165, FX, 0.727, FZ);
      [-1, 1].forEach(function (s) {
        k.box('black', 0.21, 0.060, 0.007, FX, 0.760, FZ + s * 0.0825);
        k.box('black', 0.007, 0.060, 0.165, FX + s * 0.105, 0.760, FZ);
      });
      k.loom([[0.80, 0.752, -0.66], [0.85, 0.752, -0.688], [1.02, 0.745, -0.66], [1.25, 0.735, -0.655], [1.45, 0.72, -0.655], [1.57, 0.665, -0.66]], 0.011);
      [['amber', 0.012], ['white', 0], ['green', -0.012]].forEach(function (w) {
        k.tube(w[0], [[0.805, 0.75, -0.66], [0.87, 0.73 + w[1], -0.69], [0.96, 0.755 + w[1], -0.67], [1.05, 0.73 + w[1], -0.67]], 0.0028);
      });
      [0.90, 1.25, 1.45].forEach(function (x) { k.box('dark', 0.016, 0.026, 0.018, x, x > 1 ? 0.735 : 0.752, x > 1 ? -0.664 : -0.700); });
      // fuse blocks A, B, C and maxi fuses
      for (var i = 0; i < 9; i++) {
        k.box(i % 3 ? 'blue' : 'red', 0.011, 0.012, 0.028, FX + 0.075 - i * 0.015, 0.765, FZ - 0.045);
        k.box(i % 2 ? 'yellow' : 'white', 0.011, 0.012, 0.028, FX + 0.075 - i * 0.015, 0.765, FZ - 0.005);
      }
      for (var j = 0; j < 4; j++) k.box('amber', 0.02, 0.015, 0.018, FX + 0.06 - j * 0.026, 0.766, FZ + 0.035);
    });
    make('fuse_box_main_gasket', [-0.35, 0.2, -1.1], function (k) {
      [-1, 1].forEach(function (s) {
        k.box('rubber', 0.228, 0.004, 0.008, FX, 0.7245, FZ + s * 0.088);
        k.box('rubber', 0.008, 0.004, 0.176, FX + s * 0.112, 0.7245, FZ);
      });
    });
    make('fuse_box_cover', [-0.1, 1.35, -0.85], function (k) {
      k.box('dark', 0.225, 0.022, 0.175, FX, 0.794, FZ);
      k.box('black', 0.03, 0.028, 0.012, FX, 0.784, FZ - 0.092);
      [-0.05, 0.05].forEach(function (z) { k.box('black', 0.19, 0.005, 0.008, FX, 0.807, FZ + z); });
      k.label(FX, 0.805, FZ, 0.09, 0.07, 6);
    });
    make('relay_box_engine', [-0.45, 0.6, -0.85], function (k) {
      k.box('dark', 0.055, 0.016, 0.05, FX - 0.065, 0.737, FZ + 0.049);
      k.box('black', 0.035, 0.006, 0.035, FX - 0.065, 0.741, FZ + 0.049);
    });
    make('relay_plate', [-0.1, 0.75, -1.0], function (k) { k.box('white', 0.19, 0.006, 0.155, FX, 0.748, FZ); });
    [1, 2, 3].forEach(function (n) {
      make('relay_fuse_plate_' + n, [-0.55 + n * 0.3, 1.0, -1.2], function (k) {
        var x = FX + 0.063 - (n - 1) * 0.063;
        k.box('grey', 0.058, 0.008, 0.10, x, 0.756, FZ - 0.025);
        k.box('tan', 0.04, 0.012, 0.022, x, 0.744, FZ - 0.065);
      });
    });
    make('relay_closing_confirmation', [0.25, 1.15, -0.6], function (k) {
      k.box('blue', 0.028, 0.032, 0.028, FX + 0.07, 0.766, FZ + 0.062);
      k.box('black', 0.032, 0.006, 0.032, FX + 0.07, 0.747, FZ + 0.062);
    });
    make('relay_flasher', [0.35, 0.9, -0.9], function (k) { k.box('yellow', 0.032, 0.036, 0.032, FX + 0.121, 0.758, FZ + 0.03); });

    /* ---- dash end fuses, trunk fuses ---- */
    make('fuse_box_aux_light_module', [0.1, 0.25, -1.15], function (k) {
      k.box('black', 0.10, 0.085, 0.025, 0.34, 0.77, -0.715);
      for (var i = 0; i < 6; i++) k.box(i % 2 ? 'red' : 'blue', 0.01, 0.028, 0.008, 0.31 + i * 0.012, 0.77, -0.732);
      [0.30, 0.38].forEach(function (x) { k.cyl('grey', 0.008, 0.006, 'z', x, 0.77, -0.731); });
    });
    make('light_module_n7', [-0.35, 0.95, -0.7], function (k) { k.module(0.05, 0.065, 0.11, 0.33, 0.735, -0.575); });
    make('fuse_box_trunk_f4', [-1.25, 0.6, 0.9], function (k) {
      k.box('black', 0.13, 0.065, 0.06, -1.70, 0.735, 0.66);
      for (var i = 0; i < 5; i++) k.box(i % 2 ? 'yellow' : 'red', 0.012, 0.012, 0.035, -1.75 + i * 0.025, 0.774, 0.66);
    });

    /* ================================================== control module box (passenger side, firewall) */
    var MX = 0.605, MZ = 0.269;
    make('control_module_box', [-0.55, 0.75, 0.35], function (k) {
      k.box('black', 0.15, 0.007, 0.202, MX, 0.655, MZ);
      [-1, 1].forEach(function (s) {
        k.box('black', 0.15, 0.176, 0.006, MX, 0.7445, MZ + s * 0.100);
        k.box('black', 0.006, 0.176, 0.202, MX + s * 0.072, 0.7445, MZ);
        for (var i = -2; i <= 2; i++) k.box('black', 0.008, 0.16, 0.005, MX + i * 0.032, 0.75, MZ + s * 0.1035);
      });
      [-0.06, 0.06].forEach(function (x) { k.bolt(MX + x, 0.665, MZ, 'y', -1, 0.006, 0.025); });
      // small fuse and relay box ahead of the battery, on a strut from the side wall, with its coloured leads
      k.box('black', 0.085, 0.055, 0.095, 0.815, 0.68, 0.555);
      k.box('dark', 0.09, 0.012, 0.10, 0.815, 0.7135, 0.555);
      [[0.778, 0.515], [0.852, 0.595]].forEach(function (q) { k.cyl('zinc', 0.004, 0.006, 'y', q[0], 0.722, q[1], 8); });
      k.box('zinc', 0.02, 0.008, 0.12, 0.815, 0.665, 0.655);
      [['amber', -0.018], ['yellow', -0.006], ['red', 0.006], ['green', 0.018]].forEach(function (w) {
        k.tube(w[0], [[0.775, 0.69, 0.53 + w[1]], [0.745, 0.705, 0.485 + w[1]], [0.77, 0.66, 0.44 + w[1]], [0.79, 0.62, 0.42 + w[1]]], 0.0026);
      });
      k.loom([[0.81, 0.655, 0.60], [0.80, 0.63, 0.66], [0.70, 0.625, 0.69], [0.56, 0.66, 0.69]], 0.010);
      // engine harness leaving the box towards the back of the engine
      k.loom([[0.678, 0.72, 0.22], [0.73, 0.755, 0.185], [0.755, 0.765, 0.12], [0.765, 0.745, 0.04], [0.775, 0.70, -0.04]], 0.013);
    });
    make('control_module_box_gasket', [-0.6, 0.45, 0.4], function (k) {
      [-1, 1].forEach(function (s) {
        k.box('rubber', 0.158, 0.005, 0.008, MX, 0.647, MZ + s * 0.099);
        k.box('rubber', 0.008, 0.005, 0.206, MX + s * 0.075, 0.647, MZ);
      });
    });
    make('control_module_box_cover', [-0.55, 1.75, 0.35], function (k) {
      // lid outline seen from above: notched at the rear inner corner for the jump-start cap
      function slab(pts, y0, h) {
        var sh = new THREE.Shape();
        pts.forEach(function (p, i) { if (i) sh.lineTo(p[0], -p[1]); else sh.moveTo(p[0], -p[1]); });
        var g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelOffset: -0.004, bevelSegments: 2 });
        g.rotateX(-PI / 2); g.translate(0, y0, 0);
        k.mesh(g, 'black');
      }
      slab([[0.531, 0.379], [0.695, 0.379], [0.702, 0.364], [0.695, 0.229], [0.66, 0.164], [0.575, 0.157], [0.531, 0.184]], 0.8365, 0.014);
      slab([[0.545, 0.366], [0.68, 0.366], [0.68, 0.234], [0.648, 0.209], [0.57, 0.209], [0.545, 0.234]], 0.8505, 0.006);
      k.label(0.622, 0.8605, 0.329, 0.085, 0.055, 11);   // emission control stickers
      k.label(0.628, 0.8605, 0.256, 0.07, 0.066, 9);
      k.label(0.564, 0.8605, 0.329, 0.022, 0.04, 3);    // refrigerant sticker
      // round jump-start terminal cap with its hex and arrows
      k.cyl('black', 0.033, 0.016, 'y', 0.59, 0.8625, 0.194, 26);
      k.ring('dark', 0.026, 0.004, 'y', 0.59, 0.8705, 0.194);
      k.cyl('dark', 0.011, 0.008, 'y', 0.59, 0.8735, 0.194, 6);
      [-0.018, 0.018].forEach(function (z) { k.box('grey', 0.004, 0.0012, 0.009, 0.59, 0.8712, 0.194 + z); });
      [[0.685, 0.366], [0.542, 0.366], [0.64, 0.184]].forEach(function (q) { k.bolt(q[0], 0.857, q[1], 'y', -1, 0.0045, 0.02); });
    });
    make('control_module_box_bracket', [-0.75, 0.25, 0.4], function (k) {
      k.box('zinc', 0.006, 0.09, 0.18, MX - 0.0775, 0.69, MZ);
      k.box('zinc', 0.045, 0.008, 0.19, MX - 0.052, 0.638, MZ);
    });
    make('tcm_egs', [-0.3, 1.4, 0.35], function (k) { k.module(0.03, 0.14, 0.17, MX + 0.052, 0.745, MZ); });
    make('abs_asr_module', [-0.9, 1.4, 0.35], function (k) { k.module(0.03, 0.13, 0.15, MX - 0.052, 0.74, MZ, 'dark'); });
    make('relay_module_k40', [0.15, 1.45, 0.35], function (k) {
      k.box('black', 0.038, 0.085, 0.09, MX, 0.71, MZ + 0.052);
      for (var i = 0; i < 3; i++) k.box(['red', 'yellow', 'blue'][i], 0.012, 0.01, 0.022, MX, 0.758, MZ + 0.025 + i * 0.027);
    });
    make('bas_module', [-0.6, 0.35, 0.75], function (k) { k.module(0.09, 0.04, 0.10, 0.54, 0.585, 0.30); });

    /* ---- cabin and trunk modules ---- */
    make('srs_module', [0.2, 1.8, -0.2], function (k) {
      k.module(0.13, 0.035, 0.11, 0.17, 0.45, 0, 'yellow');
      [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { k.bolt(0.17 + a * 0.07, 0.437, b * 0.045, 'y', -1, 0.005, 0.02); }); });
    });
    make('seat_heater_module', [-0.3, 1.55, 0.25], function (k) { k.module(0.05, 0.03, 0.10, 0.20, 0.58, 0); });
    make('das_rcl_module_n54', [-0.55, 1.2, -0.35], function (k) { k.module(0.045, 0.07, 0.11, -0.84, 0.66, -0.18); });
    make('tow_protection_module', [-0.55, 1.25, 0.15], function (k) { k.module(0.045, 0.065, 0.09, -0.84, 0.66, 0.16, 'dark'); });
    make('pse_pump_module', [-1.15, 0.95, 0.65], function (k) {
      k.box('grey', 0.21, 0.10, 0.15, -1.50, 0.595, 0.455);
      k.cyl('black', 0.035, 0.12, 'x', -1.50, 0.67, 0.455);
      k.box('white', 0.03, 0.03, 0.08, -1.385, 0.595, 0.455);
      k.tube('black', [[-1.60, 0.64, 0.42], [-1.68, 0.64, 0.40], [-1.70, 0.60, 0.34]], 0.006);
    });
    both.forEach(function (s) {
      var n = s < 0 ? 'left' : 'right';
      make('side_airbag_sensor_' + n, [0, -0.55, s * 0.55], function (k) {
        k.box('yellow', 0.055, 0.028, 0.04, -0.12, 0.30, s * 0.40);
        k.box('black', 0.02, 0.02, 0.028, -0.16, 0.30, s * 0.40);
        [-1, 1].forEach(function (a) { k.bolt(-0.11, 0.318, s * 0.40 + a * 0.028, 'y', -1, 0.0045, 0.02); });
      });
      make('belt_buckle_switch_' + n, [-0.35, 1.45, -s * 0.25], function (k) {
        k.box('red', 0.035, 0.02, 0.028, -0.36, 0.56, s * 0.135);
        k.box('black', 0.04, 0.045, 0.034, -0.36, 0.528, s * 0.135);
        k.tube('steel', [[-0.36, 0.51, s * 0.135], [-0.33, 0.40, s * 0.14]], 0.008);
        k.bolt(-0.33, 0.40, s * 0.15, 'z', -s, 0.007, 0.03);
      });
    });
    make('seat_occupancy_sensor_b48', [0.2, 1.7, 0.55], function (k) {
      [-0.07, 0, 0.07].forEach(function (d) { k.box('tan', 0.22, 0.004, 0.022, -0.17, 0.47, 0.36 + d); });
      k.box('black', 0.03, 0.01, 0.17, -0.29, 0.47, 0.36);
    });
    make('hood_switch_alarm', [0.75, 0.6, 0.2], function (k) {
      k.cyl('black', 0.012, 0.04, 'y', 1.735, 0.65, 0.20);
      k.cyl('zinc', 0.007, 0.018, 'y', 1.735, 0.678, 0.20);
      k.loom([[1.735, 0.63, 0.20], [1.725, 0.592, 0.24], [1.70, 0.59, 0.40], [1.62, 0.63, 0.53], [1.57, 0.66, 0.655]], 0.006);
    });
    make('alarm_horn', [0.45, 0.85, 0.75], function (k) {
      k.cyl('black', 0.048, 0.055, 'x', 1.53, 0.56, 0.43, 20);
      k.cyl('black', 0.02, 0.05, 'x', 1.58, 0.56, 0.43, 14, 0.035);
      k.box('zinc', 0.008, 0.11, 0.03, 1.497, 0.59, 0.43);
      k.bolt(1.49, 0.635, 0.43, 'x', 1, 0.006, 0.025);
    });
    both.forEach(function (s) {
      make('horn_' + (s > 0 ? 'high' : 'low'), [1.55, -0.15, s * 0.45], function (k) {
        var z = s * 0.085, y = 0.50;
        k.cyl('black', 0.058, 0.035, 'x', 1.80, y, z, 22);
        k.ring('dark', 0.048, 0.007, 'x', 1.82, y, z);
        k.cyl('zinc', 0.022, 0.01, 'x', 1.822, y, z);
        k.box('zinc', 0.01, 0.09, 0.02, 1.772, y + 0.035, z);
        k.bolt(1.765, y + 0.072, z, 'x', 1, 0.006, 0.02);
      });
    });

    /* ================================================== headlamps: internals behind the car lamp outline */
    var LENS = [[0.608, 0.625, 0.045], [0.498, 0.651, 0.04]]; // |z|, y, r of the two lamps in model_exterior.js
    function hx(s, i) { return frontX('ext_headlights', LENS[i][1], s * LENS[i][0]) - 0.16; } // deep enough that the rings stay under the paint behind the raked lamp
    both.forEach(function (s) {
      make('headlamp_' + side(s), [0.62, 0.35, s * 0.25], function (k) {
        LENS.forEach(function (L, i) {
          var x = hx(s, i), z = s * L[0];
          k.cyl('chrome', L[2] * 0.5, 0.06, 'x', x - 0.035, L[1], z, 20, L[2], true);
          k.ring('black', L[2], 0.006, 'x', x - 0.005, L[1], z);
        });
        k.box('black', 0.02, 0.018, 0.085, hx(s, 0) - 0.07, 0.59, s * 0.598);
      });
      make('front_turn_signal_' + side(s), [0.55, 0.5, s * 0.75], function (k) {
        var x = frontX('ext_headlights', 0.696, s * 0.655) - 0.11;
        k.cyl('amber', 0.014, 0.045, 'x', x - 0.02, 0.696, s * 0.655, 16, 0.022, true);
        k.ring('black', 0.022, 0.004, 'x', x, 0.696, s * 0.655);
      });
    });
    function lampPair(name, ex, build) {
      make(name, ex, function (k) { both.forEach(function (s) { build(k, s); }); });
    }
    lampPair('headlamp_bulb', [0.05, 0.85, 0], function (k, s) {
      [0, 1].forEach(function (i) { k.bulb(hx(s, i) - 0.055, LENS[i][1], s * LENS[i][0], 1, 0.011); });
    });
    lampPair('front_turn_bulb', [0.3, 1.05, 0], function (k, s) {
      k.bulb(frontX('ext_headlights', 0.696, s * 0.655) - 0.147, 0.696, s * 0.655, 1, 0.009);
    });
    lampPair('headlamp_lens_seal', [1.2, 0.75, 0], function (k, s) {
      LENS.forEach(function (L, i) { k.ring('rubber', L[2] + 0.007, 0.0035, 'x', hx(s, i) + 0.006, L[1], s * L[0]); });
    });
    lampPair('headlamp_housing_seal', [0.9, 0.95, 0], function (k, s) {
      var pts = [[0.45, 0.595], [0.54, 0.558], [0.65, 0.55], [0.712, 0.6], [0.718, 0.675], [0.635, 0.722], [0.54, 0.71], [0.47, 0.662]].map(function (q) {
        return [frontX('ext_headlights', q[1], s * q[0]) - 0.05, q[1], s * q[0]];
      });
      k.tube('rubber', pts, 0.004, true);
    });
    lampPair('headlamp_cover_cap', [-0.3, 0.9, 0], function (k, s) {
      var x = hx(s, 0) - 0.10;
      k.cyl('black', 0.05, 0.014, 'x', x, LENS[0][1], s * LENS[0][0], 20);
      k.box('black', 0.012, 0.018, 0.02, x, LENS[0][1] + 0.055, s * LENS[0][0]);
    });
    lampPair('headlamp_mount_spring', [0.15, 0.55, 0], function (k, s) {
      var x = hx(s, 0) - 0.09;
      for (var i = 0; i < 4; i++) k.ring('steel', 0.009, 0.002, 'y', x, 0.515 + i * 0.008, s * 0.70);
    });
    lampPair('headlamp_lock_nut', [0.35, -0.1, 0], function (k, s) { k.cyl('zinc', 0.012, 0.01, 'y', hx(s, 0) - 0.09, 0.497, s * 0.70, 6); });
    lampPair('headlamp_harness_adapter', [-0.35, 0.55, 0], function (k, s) {
      var x = hx(s, 0) - 0.10;
      k.box('white', 0.022, 0.03, 0.045, x - 0.015, 0.54, s * 0.60);
      k.tube('black', [[x - 0.025, 0.54, s * 0.60], [x - 0.07, 0.52, s * 0.55], [x - 0.09, 0.56, s * 0.50]], 0.006);
    });

    /* ---- front fog lamps (outer ends of the lower intake) ---- */
    function fx(s) { return frontX('ext_bumper_front', 0.317, s * 0.59) - 0.065; }
    both.forEach(function (s) {
      make('fog_lamp_' + side(s), [1.5, -0.2, s * 0.35], function (k) {
        var x = fx(s);
        k.cyl('dark', 0.016, 0.05, 'x', x - 0.025, 0.317, s * 0.59, 18, 0.028, true);
        k.ring('black', 0.029, 0.004, 'x', x, 0.317, s * 0.59);
        k.box('black', 0.012, 0.04, 0.085, x - 0.04, 0.317, s * 0.575);
      });
      make('fog_lamp_bracket_' + side(s), [1.3, -0.5, s * 0.35], function (k) {
        var x = fx(s) - 0.02;
        k.box('zinc', 0.012, 0.008, 0.11, x - 0.02, 0.283, s * 0.575);
        [-1, 1].forEach(function (d) { k.bolt(x - 0.02, 0.289, s * 0.575 + d * 0.048, 'y', -1, 0.004, 0.018); });
      });
    });
    lampPair('fog_lamp_bulb', [0.75, -0.15, 0], function (k, s) { k.bulb(fx(s) - 0.052, 0.317, s * 0.59, 1, 0.009); });
    lampPair('fog_lamp_lens_seal', [1.95, -0.2, 0], function (k, s) { k.box('rubber', 0.004, 0.005, 0.08, fx(s) + 0.008, 0.34, s * 0.59); k.box('rubber', 0.004, 0.005, 0.08, fx(s) + 0.008, 0.295, s * 0.59); });
    lampPair('fog_lamp_cap_seal', [0.45, -0.15, 0], function (k, s) { k.ring('rubber', 0.022, 0.003, 'x', fx(s) - 0.066, 0.317, s * 0.59); });
    lampPair('fog_lamp_rear_cap', [0.2, -0.15, 0], function (k, s) { k.cyl('black', 0.022, 0.012, 'x', fx(s) - 0.08, 0.317, s * 0.59); });

    /* ---- side markers in the front bumper, repeaters on the front wings ---- */
    function mz(s) { return sideAbs('ext_bumper_front', 1.73, 0.46, s, 0.78) - 0.042; }
    both.forEach(function (s) {
      make('side_marker_' + side(s), [0.6, 0, s * 0.9], function (k) {
        k.box('glass', 0.11, 0.026, 0.012, 1.72, 0.46, s * mz(s));
        k.box('black', 0.09, 0.022, 0.012, 1.72, 0.46, s * (mz(s) - 0.012));
      });
    });
    lampPair('side_marker_bulb', [0.6, -0.3, 0], function (k, s) { k.ball('glass', 0.008, 1.725, 0.46, s * (mz(s) - 0.028)); k.cyl('white', 0.007, 0.018, 'z', 1.725, 0.46, s * (mz(s) - 0.042)); });
    function rz(s) { return sideAbs('ext_front_wings', 0.7, 0.62, s, 0.845) + 0.002; }
    lampPair('side_repeater', [0.15, 0.25, 0], function (k, s) {
      var m = k.ball('dark', 0.016, 0.7, 0.62, s * rz(s)); // smoked lens on this car
      m.scale.set(1.9, 0.8, 0.4);
      var r = k.ring('black', 0.017, 0.002, 'z', 0.7, 0.62, s * rz(s)); r.scale.set(1.8, 0.8, 1);
    });
    lampPair('side_repeater_socket', [0.15, 0.55, 0], function (k, s) { k.cyl('black', 0.011, 0.025, 'z', 0.7, 0.62, s * (rz(s) - 0.045)); });
    lampPair('side_repeater_bulb', [0.15, 0.85, 0], function (k, s) { k.ball('amber', 0.007, 0.7, 0.62, s * (rz(s) - 0.022)); });

    /* ================================================== tail lamps and rear lamps */
    var TB = [[0.842, 'stop'], [0.79, 'signal'], [0.712, 'tail']]; // socket heights
    function tx(s, y, z) { return rearX('ext_taillights', y, s * (z || 0.66)) + 0.04; }
    both.forEach(function (s) {
      make('tail_lamp_' + side(s), [-0.75, 0.4, s * 0.25], function (k) {
        // reflector rows in short strips so they follow the curved rear corner: [y, inner |z|, outer |z|]
        [[0.70, 0.50, 0.70], [0.765, 0.55, 0.71], [0.825, 0.62, 0.70], [0.865, 0.645, 0.685]].forEach(function (q) {
          for (var z = q[1]; z < q[2] - 0.001; z += 0.02) {
            k.box('red', 0.012, 0.045, 0.02, tx(s, q[0], z + 0.01) + 0.02, q[0], s * (z + 0.01));
          }
        });
        [0.75, 0.82].forEach(function (y) { k.bolt(tx(s, y, 0.68) + 0.04, y, s * 0.68, 'x', -1, 0.005, 0.025); });
      });
    });
    lampPair('tail_lamp_seal', [-0.35, 0.65, 0], function (k, s) {
      var pts = [[0.46, 0.665], [0.62, 0.66], [0.715, 0.668], [0.73, 0.73], [0.70, 0.85], [0.665, 0.88], [0.57, 0.80]].map(function (q) {
        return [rearX('ext_taillights', q[1], s * q[0]) + 0.063, q[1], s * q[0]];
      });
      k.tube('rubber', pts, 0.004, true);
    });
    TB.forEach(function (row, i) {
      lampPair('tail_bulb_' + row[1], [0.25 + i * 0.1, 0.95 - i * 0.05, 0], function (k, s) {
        k.bulb(tx(s, row[0]) + 0.035, row[0], s * 0.66, -1, i === 2 ? 0.008 : 0.011);
      });
      lampPair('tail_socket_' + row[1], [0.55 + i * 0.1, 0.55 - i * 0.05, 0], function (k, s) {
        var x = tx(s, row[0]) + 0.065;
        k.cyl(i === 1 ? 'amber' : 'grey', 0.017, 0.03, 'x', x, row[0], s * 0.66);
        k.box('white', 0.014, 0.014, 0.022, x + 0.022, row[0], s * 0.66);
      });
    });
    make('reverse_rearfog_bulb', [-0.35, 1.15, 0], function (k) { // three bulbs, inner ends of the lamps
      [[-1, 0.71], [1, 0.71], [-1, 0.76]].forEach(function (q) { k.bulb(tx(q[0], q[1], 0.56) + 0.035, q[1], q[0] * 0.56, -1, 0.01); });
    });

    var brx = rearX('ext_trunk_lid', 0.90, 0.1);
    make('third_brake_lamp', [-1.45, 0.95, 0], function (k) {
      k.box('red', 0.016, 0.012, 0.34, -1.855, 0.952, 0);
      for (var i = -6; i <= 6; i++) k.ball('amber', 0.004, -1.865, 0.952, i * 0.027);
    });
    make('third_brake_lamp_support', [-0.95, 1.15, 0], function (k) {
      k.box('black', 0.012, 0.01, 0.36, -1.838, 0.946, 0);
      [-0.15, 0, 0.15].forEach(function (z) { k.bolt(-1.838, 0.954, z, 'y', 1, 0.004, 0.012); });
    });
    function lx(s) { return rearX('ext_trunk_lid', 0.818, s * 0.10); }
    lampPair('licence_lamp', [-1.2, 0.5, 0], function (k, s) {
      var x = lx(s) + 0.026;
      k.box('black', 0.022, 0.016, 0.055, x, 0.817, s * 0.10);
      k.box('glass', 0.012, 0.004, 0.035, x - 0.01, 0.808, s * 0.10);
    });
    lampPair('licence_lamp_bulb', [-1.45, 0.3, 0], function (k, s) { k.ball('glass', 0.006, lx(s) + 0.012, 0.805, s * 0.10); });

    /* ================================================== wipers */
    // same windscreen surface as model_exterior.js
    function screen(t, q) {
      var a = Math.abs(q);
      var bx = 0.615 - 0.2 * a * a, by = 0.938 - 0.022 * a * a, bz = 0.725 * q;
      var hxx = -0.085 - 0.075 * a * a, hy = 1.248 - 0.04 * a * a * a, hz = 0.575 * q;
      var bow = Math.sin(PI * t) * 0.004;
      return [bx + (hxx - bx) * t + bow + 0.008, by + (hy - by) * t + bow * 1.6 + 0.012, bz + (hz - bz) * t];
    }
    var WZ = [-0.34, 0.16]; // blade stations in model_exterior.js (left = driver)
    // take the car drawn blades off the windscreen so they can be clicked on their own
    var blades = [];
    if (ext.ext_windscreen && !skip.elec_wiper_blade) {
      ext.ext_windscreen.children.slice().forEach(function (c) {
        if (c.geometry && c.geometry.parameters && c.geometry.parameters.radius === 0.008) { blades.push(c); ext.ext_windscreen.remove(c); }
      });
    }
    function bladePts(z, lift) {
      return [screen(0.04, z - 0.14), screen(0.1, z + 0.1), screen(0.09, z + 0.46)].map(function (p) { p[1] += lift || 0; return p; });
    }
    make('wiper_blade', [0.55, 1.35, 0], function (k) {
      if (blades.length === 2) blades.forEach(function (c) { c.material = k.mat('black'); k.g.add(c); });
      else WZ.forEach(function (z) { k.tube('black', bladePts(z), 0.008); });
      var s = screen(0.125, WZ[0] + 0.12); k.box('black', 0.02, 0.006, 0.12, s[0], s[1], s[2]); // driver spoiler
    });
    make('wiper_blade_insert', [0.8, 1.15, 0], function (k) { WZ.forEach(function (z) { k.tube('rubber', bladePts(z, -0.009), 0.0035); }); });
    var PIV = [screen(0, -0.47), screen(0, 0.02)];
    ['driver', 'passenger'].forEach(function (n, i) {
      var p = PIV[i];
      make('wiper_arm_' + n, [0.35, 1.0, i ? 0.25 : -0.25], function (k) {
        var mid = screen(0.1, WZ[i] + 0.1);
        k.tube('dark', [[p[0], p[1] + 0.004, p[2]], [(p[0] + mid[0]) / 2, (p[1] + mid[1]) / 2 + 0.022, (p[2] + mid[2]) / 2], [mid[0], mid[1] + 0.012, mid[2]]], 0.006);
        k.cyl('black', 0.016, 0.018, 'y', p[0], p[1] + 0.004, p[2]);
      });
    });
    lampPair('wiper_arm_nut', [0.75, 0.6, 0], function (k, s) { var p = PIV[s < 0 ? 0 : 1]; k.cyl('zinc', 0.010, 0.009, 'y', p[0], p[1] + 0.018, p[2], 6); });
    var WY = 0.86;
    make('wiper_frame', [0.45, 0.55, 0], function (k) {
      k.tube('zinc', [[PIV[0][0] - 0.02, WY, PIV[0][2]], [0.53, WY - 0.01, -0.12], [PIV[1][0] - 0.02, WY, PIV[1][2]]], 0.012);
      PIV.forEach(function (p) {
        k.cyl('alu', 0.017, p[1] - WY + 0.01, 'y', p[0], (p[1] + WY) / 2 - 0.005, p[2]);
        k.tube('zinc', [[p[0] - 0.02, WY, p[2]], [p[0], WY, p[2]]], 0.01);
        k.bolt(p[0] - 0.02, WY + 0.018, p[2], 'y', -1, 0.005, 0.025);
      });
    });
    make('wiper_motor', [-0.1, 1.0, 0.2], function (k) {
      k.cyl('dark', 0.035, 0.11, 'z', 0.55, 0.815, -0.03);
      k.cyl('alu', 0.042, 0.035, 'y', 0.55, 0.815, -0.10);
      k.cyl('steel', 0.008, 0.03, 'y', 0.55, 0.845, -0.10);
      k.box('steel', 0.085, 0.008, 0.018, 0.58, 0.862, -0.10);
    });
    make('wiper_motor_seal', [-0.45, 0.75, 0.2], function (k) { k.ring('rubber', 0.03, 0.005, 'y', 0.55, 0.836, -0.10); });
    make('wiper_linkage_driver', [0.95, 0.75, -0.25], function (k) {
      k.tube('steel', [[0.62, 0.865, -0.10], [PIV[0][0] + 0.02, 0.868, PIV[0][2] + 0.03]], 0.0065);
      k.ball('black', 0.012, 0.62, 0.865, -0.10);
      k.ball('black', 0.012, PIV[0][0] + 0.02, 0.868, PIV[0][2] + 0.03);
    });
    make('wiper_linkage_passenger', [0.95, 0.75, 0.25], function (k) {
      k.tube('steel', [[0.62, 0.878, -0.095], [PIV[1][0] + 0.02, 0.868, PIV[1][2] + 0.02]], 0.0065);
      k.ball('black', 0.012, 0.62, 0.878, -0.095);
      k.ball('black', 0.012, PIV[1][0] + 0.02, 0.868, PIV[1][2] + 0.02);
    });

    /* ================================================== washers: reservoir behind the right front liner */
    var RX = 1.63, RY = 0.43, RZ = 0.60;
    make('washer_reservoir', [0.85, -0.1, 1.15], function (k) {
      k.box('white', 0.13, 0.15, 0.13, RX, RY, RZ);
      k.box('white', 0.09, 0.05, 0.11, RX + 0.02, RY - 0.095, RZ);
      [-0.05, 0.05].forEach(function (x) { k.bolt(RX + x, RY + 0.085, RZ - 0.04, 'y', -1, 0.006, 0.025); });
    });
    make('washer_filler_neck', [0.6, 0.55, 1.1], function (k) {
      // dark hose run low along the side wall, white neck showing at the cap
      k.tube('black', [[1.63, 0.50, 0.57], [1.58, 0.58, 0.62], [1.45, 0.625, 0.655], [1.20, 0.635, 0.66], [0.98, 0.65, 0.66], [0.89, 0.695, 0.648], [0.875, 0.73, 0.645]], 0.013);
      k.tube('white', [[0.875, 0.725, 0.645], [0.875, 0.775, 0.645]], 0.018);
    });
    make('washer_filler_cap', [0.6, 0.95, 1.1], function (k) {
      k.cyl('black', 0.027, 0.022, 'y', 0.875, 0.783, 0.645, 20);
      k.ring('white', 0.011, 0.002, 'y', 0.875, 0.7945, 0.645);
      k.box('white', 0.016, 0.0016, 0.003, 0.875, 0.7945, 0.645);
    });
    make('washer_cover', [0.6, 0.45, 1.45], function (k) { k.box('black', 0.10, 0.11, 0.012, RX, RY + 0.015, RZ + 0.074); });
    make('washer_cover_seal', [0.75, 0.2, 1.4], function (k) {
      k.tube('rubber', [[RX - 0.048, RY - 0.035, RZ + 0.066], [RX + 0.048, RY - 0.035, RZ + 0.066], [RX + 0.048, RY + 0.065, RZ + 0.066], [RX - 0.048, RY + 0.065, RZ + 0.066]], 0.003, true);
    });
    make('washer_tube', [0.35, 0.3, 1.3], function (k) { k.tube('black', [[RX - 0.06, RY + 0.075, RZ], [1.54, 0.56, 0.60], [1.55, 0.62, 0.56]], 0.006); });
    make('washer_level_sensor', [0.35, -0.3, 1.45], function (k) {
      k.cyl('black', 0.014, 0.04, 'x', RX - 0.08, RY - 0.03, RZ);
      k.box('grey', 0.018, 0.018, 0.024, RX - 0.108, RY - 0.03, RZ);
    });
    [['windshield', 1, -0.035], ['headlamp', -1, 0.035]].forEach(function (q) {
      make('washer_pump_' + q[0], [1.2, -0.35, 1.0 - q[1] * 0.2], function (k) {
        var z = RZ + q[2], x = RX + 0.085;
        k.cyl(q[1] > 0 ? 'black' : 'grey', 0.019, 0.085, 'y', x, RY - 0.04, z);
        k.cyl('white', 0.007, 0.022, 'y', x, RY + 0.012, z);
        k.cyl('rubber', 0.012, 0.015, 'x', x - 0.018, RY - 0.075, z);
      });
    });
    var topAtJet = [];
    if (ext.ext_hood && !skip.elec_washer_nozzle_windshield_l) {
      ext.ext_hood.children.slice().forEach(function (c) {
        if (c.geometry && c.geometry.parameters && c.geometry.parameters.width === 0.03) {
          var p = c.position.clone().add(ext.ext_hood.position); // hood group sits at its hinge
          topAtJet.push(p); ext.ext_hood.remove(c);
        }
      });
    }
    function jetAt(s) {
      for (var i = 0; i < topAtJet.length; i++) if (topAtJet[i].z * s > 0) return topAtJet[i];
      return V(0.86, 0.92, s * 0.34);
    }
    both.forEach(function (s) {
      make('washer_nozzle_windshield_' + side(s), [0.45, 1.2, s * 0.3], function (k) {
        var p = jetAt(s);
        k.box('black', 0.03, 0.012, 0.02, p.x, p.y, p.z);
        k.cyl('black', 0.006, 0.022, 'y', p.x, p.y - 0.016, p.z);
        k.ball('chrome', 0.003, p.x - 0.014, p.y + 0.004, p.z);
      });
    });
    make('washer_hose_heated', [0.2, 0.9, 0.85], function (k) {
      var l = jetAt(-1), r = jetAt(1);
      k.tube('black', [[RX + 0.085, RY + 0.025, RZ - 0.035], [1.60, 0.57, 0.625], [1.30, 0.74, 0.645], [0.85, 0.80, 0.645], [r.x, r.y - 0.04, r.z]], 0.006);
      k.tube('black', [[r.x, r.y - 0.04, r.z], [0.80, 0.86, 0], [l.x, l.y - 0.04, l.z]], 0.006);
    });
    function nx(s) { return frontX('ext_bumper_front', 0.48, s * 0.50) - 0.02; }
    both.forEach(function (s) {
      make('headlamp_washer_nozzle_' + side(s), [1.65, 0.05, s * 0.2], function (k) {
        var x = nx(s);
        k.cyl('black', 0.014, 0.07, 'x', x - 0.035, 0.48, s * 0.50);
        k.box('white', 0.012, 0.028, 0.045, x, 0.48, s * 0.50);
        [-1, 1].forEach(function (d) { k.bolt(x - 0.02, 0.48, s * 0.50 + d * 0.028, 'x', 1, 0.003, 0.016); });
      });
    });
    lampPair('headlamp_washer_connector', [1.0, 0.3, 0], function (k, s) { k.cyl('white', 0.008, 0.025, 'x', nx(s) - 0.082, 0.48, s * 0.50); });
    make('headlamp_washer_hose', [0.8, -0.55, 0.3], function (k) {
      k.tube('black', [[RX + 0.085, RY + 0.025, RZ + 0.035], [1.72, 0.40, 0.60], [nx(1) - 0.10, 0.47, 0.50], [1.82, 0.40, 0.2], [1.82, 0.40, -0.2], [nx(-1) - 0.10, 0.47, -0.50]], 0.005);
      k.tube('black', [[nx(1) - 0.10, 0.47, 0.50], [nx(1) - 0.09, 0.48, 0.50]], 0.005);
    });

    return { parts: parts };
  });
})();
