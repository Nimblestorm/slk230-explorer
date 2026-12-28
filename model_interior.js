/* SLK Explorer: interior in detail, one clickable part per entry of research/interior.json that no other file owns.
   Load AFTER model.js, guides.js, all parts*.js and the other model_*.js files.
   Metres. +x front, +y up, +z right (passenger). Layout follows model_cabin.js. Shapes and sizes are judged by eye
   (for finding and understanding parts), not measurements. Red seats and door panels, black dash and roll bars. */
(function () {
  'use strict';

  // Old stand-in shapes replaced by the parts below.
  var REPLACED = ['cab_dashboard', 'cab_instrument_cluster', 'cab_center_console', 'cab_door_cards', 'cab_roll_bars',
    'cab_seat_driver', 'cab_seat_passenger', 'cab_steering_wheel'];
  // The pedal stand-in holds the brake pedal, which another file owns: replace only when that file is there.
  function has(re) { return (window.PARTS || []).some(function (p) { return re.test(p.id) && !/^cab_/.test(p.id); }); }

  function strip(result) {
    if (!result || !result.parts) return result;
    var ids = REPLACED.slice();
    if (has(/(^|_)brake_pedal$/)) ids.push('cab_pedals');
    ids.forEach(function (id) {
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

  window.SLK_MODELS.push(function (THREE) {
    var PI = Math.PI, parts = {};
    var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
    var COL = {
      red: [0xae1a20, 0.02, 0.6], black: [0x17181a, 0.02, 0.65], trim: [0x26282b, 0.05, 0.8], grey: [0x60646a, 0.3, 0.55],
      steel: [0x8f959c, 0.7, 0.4], dark: [0x44494f, 0.55, 0.55], alu: [0xb6bbc1, 0.7, 0.35], foam: [0xd9c27a, 0, 0.95],
      white: [0xe6e3d8, 0.05, 0.45], yellow: [0xd9b315, 0.1, 0.5], orange: [0xd9641c, 0.1, 0.5], zinc: [0xc4c2b4, 0.7, 0.4],
      felt: [0x55514a, 0, 0.95], carpet: [0x2a2a2e, 0, 1], glass: [0x9fb4c4, 0.4, 0.15], mesh: [0x222428, 0, 0.9, 0.45],
      film: [0xcfd8e0, 0, 0.4, 0.3], lens: [0x9fb4c4, 0.3, 0.15, 0.18], amber: [0xe39a22, 0.1, 0.4]
    };

    // part(id, explode, fn): a group with its own materials.
    function part(id, ex, fn) {
      var group = new THREE.Group(), cache = {};
      group.name = 'int_' + id;
      parts['int_' + id] = { object: group, explode: V(ex[0], ex[1], ex[2]) };
      function mat(n) {
        if (!cache[n]) {
          var c = COL[n];
          cache[n] = new THREE.MeshStandardMaterial({ color: c[0], metalness: c[1], roughness: c[2], side: THREE.DoubleSide });
          if (c[3]) { cache[n].transparent = true; cache[n].opacity = c[3]; cache[n].depthWrite = false; }
        }
        return cache[n];
      }
      var k = {
        g: group,
        mesh: function (geo, n, x, y, z, parent) {
          var m = new THREE.Mesh(geo, mat(n));
          m.position.set(x || 0, y || 0, z || 0);
          (parent || group).add(m);
          return m;
        },
        sub: function (x, y, z, rz) {
          var g = new THREE.Group(); g.position.set(x, y, z); g.rotation.z = rz || 0; group.add(g);
          var s = {}; for (var key in k) s[key] = k[key];
          s.mesh = function (geo, n, a, b, c) { return k.mesh(geo, n, a, b, c, g); };
          return s;
        },
        box: function (n, sx, sy, sz, x, y, z, rz, rx, ry) {
          var m = this.mesh(new THREE.BoxGeometry(sx, sy, sz), n, x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); return m;
        },
        cyl: function (n, r, len, axis, x, y, z, seg) {
          var g = new THREE.CylinderGeometry(r, r, len, seg || 16);
          if (axis === 'x') g.rotateZ(-PI / 2); else if (axis === 'z') g.rotateX(PI / 2);
          return this.mesh(g, n, x, y, z);
        },
        // box with rounded edges: rounded side profile in x-y, bevelled across z
        pad: function (n, w, h, d, r, x, y, z, rz) {
          var s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r;
          s.absarc(a, b, r, 0, PI / 2); s.absarc(-a, b, r, PI / 2, PI); s.absarc(-a, -b, r, PI, PI * 1.5); s.absarc(a, -b, r, PI * 1.5, PI * 2);
          var bev = Math.min(r * 0.6, d * 0.3);
          var g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.7, bevelOffset: -bev * 0.7, bevelSegments: 2, curveSegments: 4 });
          g.translate(0, 0, -(d - 2 * bev) / 2);
          var m = this.mesh(g, n, x, y, z); m.rotation.z = rz || 0; return m;
        },
        // side profile [[x,y],..] extruded from z0 to z1
        slab: function (n, pts, z0, z1) {
          var s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]);
          for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
          s.closePath();
          return this.mesh(new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }), n, 0, 0, z0);
        },
        tube: function (n, pts, r, seg) {
          var c = new THREE.CatmullRomCurve3(pts.map(function (q) { return V(q[0], q[1], q[2]); }), false, 'centripetal');
          return this.mesh(new THREE.TubeGeometry(c, seg || pts.length * 6, r, 6, false), n);
        },
        ring: function (n, R, r, axis, x, y, z, arc) {
          var g = new THREE.TorusGeometry(R, r, 6, 24, arc || PI * 2);
          if (axis === 'x') g.rotateY(PI / 2); else if (axis === 'y') g.rotateX(PI / 2);
          return this.mesh(g, n, x, y, z);
        }
      };
      fn(k);
    }

    var SIDES = [['driver', -1], ['passenger', 1]];

    /* ================================================== seats */
    SIDES.forEach(function (sd) {
      var s = sd[1], z = s * 0.375, p = 'seat_' + sd[0] + '_', Z = s * 0.95;
      function E(y, x, dz) { return [x || 0, y, Z + (dz || 0) * s]; }
      part(p + 'runner_frame', E(0.25), function (k) {
        [-0.17, 0.17].forEach(function (d) {
          k.box('dark', 0.50, 0.022, 0.035, -0.33, 0.315, z + d);
          [-0.54, -0.12].forEach(function (x) { k.cyl('zinc', 0.011, 0.012, 'y', x, 0.332, z + d, 8); });
        });
        [-0.52, -0.14].forEach(function (x) { k.cyl('dark', 0.012, 0.34, 'z', x, 0.325, z); });
      });
      part(p + 'adjuster', E(0.48), function (k) {
        [-0.15, 0.15].forEach(function (d) {
          k.box('steel', 0.11, 0.018, 0.012, -0.47, 0.355, z + d, 0.5);
          k.box('steel', 0.09, 0.018, 0.012, -0.18, 0.352, z + d, 0.6);
          k.box('dark', 0.40, 0.012, 0.014, -0.33, 0.337, z + d);
          [-0.52, -0.42, -0.21, -0.15].forEach(function (x, i) { k.cyl('zinc', 0.008, 0.022, 'z', x, i % 2 ? 0.372 : 0.338, z + d, 8); });
        });
      });
      part(p + 'height_strut', E(0.38, 0.35), function (k) {
        var g = k.sub(-0.33, 0.352, z, 0.08);
        g.cyl('black', 0.015, 0.17, 'x', -0.03, 0, 0); g.cyl('alu', 0.007, 0.10, 'x', 0.10, 0, 0);
        g.cyl('zinc', 0.011, 0.02, 'z', -0.12, 0, 0); g.cyl('zinc', 0.011, 0.02, 'z', 0.155, 0, 0);
      });
      part(p + 'frame_spring', E(0.38, -0.35), function (k) {
        var pts = [];
        for (var i = 0; i <= 48; i++) pts.push([-0.49 + 0.13 * i / 48, 0.352 + 0.012 * Math.sin(i * PI / 3), z + s * 0.08 + 0.012 * Math.cos(i * PI / 3)]);
        k.tube('zinc', pts, 0.003, 48);
      });
      part(p + 'frame_bracket', E(0.38, -0.2, 0.3), function (k) {
        k.box('steel', 0.06, 0.008, 0.05, -0.50, 0.342, z - s * 0.13); k.box('steel', 0.008, 0.035, 0.05, -0.47, 0.358, z - s * 0.13);
      });
      part(p + 'side_cover', E(0.42, 0, 0.35), function (k) {
        k.slab('trim', [[-0.58, 0.33], [-0.10, 0.33], [-0.07, 0.37], [-0.11, 0.405], [-0.48, 0.41], [-0.58, 0.44]], z + s * 0.238 - 0.009, z + s * 0.238 + 0.009);
      });
      part(p + 'height_lever', E(0.48, 0.05, 0.55), function (k) {
        k.tube('black', [[-0.38, 0.375, z + s * 0.252], [-0.27, 0.385, z + s * 0.262], [-0.18, 0.392, z + s * 0.262]], 0.011);
        k.cyl('black', 0.018, 0.02, 'z', -0.38, 0.375, z + s * 0.252);
      });
      part(p + 'slide_handle', E(0.30, 0.6), function (k) {
        k.tube('black', [[-0.13, 0.33, z - 0.12], [-0.05, 0.355, z - 0.09], [-0.045, 0.357, z], [-0.05, 0.355, z + 0.09], [-0.13, 0.33, z + 0.12]], 0.010, 24);
      });
      part(p + 'release_cable', E(0.62, 0.45, 0.35), function (k) {
        k.tube('black', [[-0.38, 0.378, z + s * 0.235], [-0.45, 0.37, z + s * 0.14], [-0.40, 0.345, z + s * 0.04], [-0.28, 0.353, z]], 0.004, 24);
        k.cyl('zinc', 0.007, 0.014, 'z', -0.28, 0.353, z, 8);
      });
      part(p + 'frame', E(0.68), function (k) {
        k.box('dark', 0.44, 0.012, 0.32, -0.32, 0.385, z, 0.09);
        [-0.19, 0.19].forEach(function (d) { k.tube('steel', [[-0.55, 0.38, z + d], [-0.33, 0.39, z + d], [-0.09, 0.41, z + d]], 0.012); });
        k.cyl('steel', 0.012, 0.38, 'z', -0.09, 0.41, z);
      });
      part(p + 'cushion_pad', E(0.92), function (k) {
        k.pad('foam', 0.47, 0.075, 0.30, 0.030, -0.31, 0.428, z, 0.09);
        [-0.185, 0.185].forEach(function (d) { k.pad('foam', 0.46, 0.085, 0.065, 0.028, -0.31, 0.455, z + d, 0.09); });
      });
      part(p + 'cushion_cover', E(1.20), function (k) {
        k.pad('red', 0.49, 0.022, 0.31, 0.009, -0.313, 0.473, z, 0.09);
        k.pad('red', 0.030, 0.09, 0.31, 0.012, -0.068, 0.458, z, 0.09);
        [-1, 1].forEach(function (d) {
          k.pad('black', 0.50, 0.050, 0.085, 0.022, -0.315, 0.506, z + d * 0.195, 0.09);
          k.box('black', 0.48, 0.10, 0.006, -0.315, 0.445, z + d * 0.233, 0.09);
          k.box('red', 0.44, 0.006, 0.007, -0.315, 0.513, z + d * 0.150, 0.09);
        });
        for (var i = -2; i <= 2; i++) { var x = -0.313 + i * 0.075; k.box('trim', 0.004, 0.002, 0.27, x, 0.4845 + (x + 0.313) * 0.09, z, 0.09); }
      });
      // backrest pieces share a tilted frame: pivot near the hip, y up the backrest, +x forward
      function back(id, ex, fn) { part(p + id, ex, function (k) { fn(k.sub(-0.52, 0.43, z, 0.24), k); }); }
      // nothing on the backrest reaches behind local x -0.107, which keeps it in front of the bulkhead liner and roll bars
      back('back_frame', E(0.85, -0.75), function (g) {
        g.pad('trim', 0.030, 0.53, 0.446, 0.012, -0.092, 0.27, 0);
        [-0.18, 0.18].forEach(function (d) { g.box('dark', 0.05, 0.47, 0.02, -0.080, 0.255, d); g.cyl('dark', 0.035, 0.03, 'z', -0.065, 0.02, d); });
        g.box('dark', 0.04, 0.03, 0.36, -0.080, 0.473, 0);
      });
      back('back_pad', E(0.95, -0.40), function (g) {
        g.pad('foam', 0.060, 0.47, 0.28, 0.022, -0.058, 0.265, 0);
        [-0.182, 0.182].forEach(function (d) { g.pad('foam', 0.080, 0.43, 0.055, 0.025, -0.045, 0.25, d); });
      });
      back('back_cover', E(1.05, -0.05), function (g) {
        g.pad('red', 0.022, 0.51, 0.30, 0.009, -0.018, 0.27, 0);
        [-1, 1].forEach(function (d) {
          g.pad('black', 0.050, 0.46, 0.085, 0.022, 0.012, 0.255, d * 0.185);
          g.box('black', 0.100, 0.46, 0.006, -0.042, 0.255, d * 0.222);                 // side wrap over the foam
          g.pad('black', 0.100, 0.030, 0.085, 0.012, -0.040, 0.478, d * 0.185);         // shoulder cap
          g.box('red', 0.006, 0.42, 0.012, 0.027, 0.255, d * 0.145);
        });
        g.pad('black', 0.080, 0.030, 0.308, 0.012, -0.052, 0.506, 0);                 // top cap
        g.pad('black', 0.029, 0.075, 0.304, 0.009, -0.0155, 0.485, 0);                // black shoulder band
        [0.10, 0.17, 0.24, 0.31, 0.38].forEach(function (y) { g.box('trim', 0.003, 0.004, 0.25, -0.0045, y, 0); });
      });
      back('recline_wheel', E(0.60, -0.45, 0.6), function (g) {
        g.cyl('black', 0.030, 0.028, 'z', -0.04, 0.03, s * 0.248, 20); g.ring('black', 0.030, 0.006, 'z', -0.04, 0.03, s * 0.262);
      });
      // head restraints lean forward so the roll bar hoops pass behind them
      back('headrest', E(1.55, -0.30), function (g) {
        g.pad('black', 0.095, 0.17, 0.26, 0.038, -0.045, 0.64, 0);
        [-0.06, 0.06].forEach(function (d) { g.cyl('alu', 0.007, 0.11, 'y', -0.055, 0.515, d, 8); });
      });
      back('headrest_guide', E(1.25, -0.55), function (g) {
        [-0.06, 0.06].forEach(function (d) { g.cyl('black', 0.014, 0.05, 'y', -0.055, 0.52, d, 10); g.box('black', 0.035, 0.008, 0.035, -0.052, 0.548, d); });
      });
      part(p + 'heater_element', E(1.45, 0.25, -0.1), function (k) {
        var a = [], b = [], i;
        for (i = 0; i < 7; i++) { var w = i % 2 ? 0.11 : -0.11, x = -0.49 + 0.06 * i; a.push([x, 0.464 + (x + 0.31) * 0.09, z + w], [x, 0.464 + (x + 0.31) * 0.09, z - w]); }
        k.tube('orange', a, 0.0035, 100);
        var g = k.sub(-0.52, 0.43, z, 0.24);
        for (i = 0; i < 7; i++) { var q = i % 2 ? 0.11 : -0.11, y = 0.08 + 0.06 * i; b.push([-0.027, y, q], [-0.027, y, -q]); }
        g.tube('orange', b, 0.0035, 100);
      });
    });

    /* ================================================== belts and restraints */
    SIDES.forEach(function (sd) {
      var n = sd[0], s = sd[1];
      part('belt_retractor_' + n, [-0.60, 1.00, s * 1.30], function (k) {
        k.box('dark', 0.08, 0.11, 0.05, -0.815, 0.47, s * 0.64);
        k.cyl('zinc', 0.040, 0.075, 'z', -0.815, 0.47, s * 0.64);
        k.tube('steel', [[-0.76, 0.43, s * 0.63], [-0.70, 0.40, s * 0.62], [-0.64, 0.41, s * 0.60]], 0.016); // tensioner
        k.tube('black', [[-0.79, 0.52, s * 0.64], [-0.77, 0.88, s * 0.635], [-0.735, 0.93, s * 0.625], [-0.66, 0.72, s * 0.622], [-0.50, 0.45, s * 0.625]], 0.011, 32);
        k.box('steel', 0.03, 0.045, 0.012, -0.50, 0.43, s * 0.63);
      });
      part('belt_buckle_' + n, [0, 1.00, s * 0.45], function (k) {
        k.tube('dark', [[-0.49, 0.36, s * 0.155], [-0.48, 0.44, s * 0.155]], 0.010);
        k.pad('black', 0.04, 0.085, 0.030, 0.010, -0.47, 0.48, s * 0.155, -0.2);
        k.box('red', 0.032, 0.012, 0.022, -0.462, 0.522, s * 0.155, -0.2);
      });
      part('side_airbag_' + n, [-0.15, 0.55, s * 0.60], function (k) {
        k.pad('yellow', 0.30, 0.11, 0.020, 0.030, -0.42, 0.67, s * 0.752, 0.02);
        k.cyl('orange', 0.012, 0.03, 'x', -0.25, 0.66, s * 0.752, 8);
      });
      part('roll_bar_' + n, [-0.45, 1.65, s * 0.30], function (k) {
        var z = s * 0.36;
        k.cyl('black', 0.014, 0.285, 'z', -0.801, 0.925, z, 12);
        k.tube('black', [[-0.805, 0.72, z - 0.15], [-0.80, 0.98, z - 0.14], [-0.81, 1.09, z - 0.085], [-0.812, 1.112, z], [-0.81, 1.09, z + 0.085], [-0.80, 0.98, z + 0.14], [-0.805, 0.72, z + 0.15]], 0.022, 40);
        [-0.15, 0.15].forEach(function (d) {
          k.box('dark', 0.02, 0.10, 0.075, -0.805, 0.74, z + d);
          [0.715, 0.765].forEach(function (y) { [-0.022, 0.022].forEach(function (e) { k.cyl('zinc', 0.008, 0.012, 'x', -0.793, y, z + d + e, 8); }); });
        });
      });
    });
    part('seatbelt_guide_plate', [-0.20, 1.45, 0.0], function (k) {
      [-0.615, 0.615].forEach(function (z) {
        k.box('steel', 0.006, 0.075, 0.050, -0.756, 0.875, z);
        [[0.028, -0.018], [0.028, 0.018], [-0.028, 0]].forEach(function (q) { k.cyl('zinc', 0.006, 0.006, 'x', -0.752, 0.875 + q[0], z + q[1], 8); });
      });
    });
    part('roll_bar_liner', [-0.55, 1.05, 0], function (k) {
      k.box('trim', 0.010, 0.50, 1.22, -0.764, 0.65, 0);
      [-0.36, 0.36].forEach(function (c) { [-0.15, 0.15].forEach(function (d) { k.pad('trim', 0.070, 0.08, 0.075, 0.025, -0.794, 0.92, c + d); }); });
    });
    part('rear_wall_map_pocket', [-0.10, 0.90, 0], function (k) {
      k.pad('black', 0.025, 0.17, 0.30, 0.010, -0.742, 0.66, 0);
      k.box('mesh', 0.006, 0.13, 0.26, -0.727, 0.66, 0);
      [-0.14, 0.14].forEach(function (z) { k.ring('grey', 0.015, 0.004, 'x', -0.748, 0.83, z, PI * 1.4); });
    });
    part('wind_screen', [-0.80, 1.90, 0], function (k) {
      k.box('mesh', 0.008, 0.20, 0.42, -0.79, 0.99, 0);
      k.tube('black', [[-0.79, 0.89, -0.21], [-0.79, 1.09, -0.21], [-0.79, 1.09, 0.21], [-0.79, 0.89, 0.21], [-0.79, 0.89, -0.21]], 0.007, 40);
      [-0.22, 0.22].forEach(function (z) { [0.93, 1.06].forEach(function (y) { k.ring('black', 0.022, 0.004, 'y', -0.78, y, z); }); });
    });

    /* ================================================== steering wheel area and column */
    // column axis from the wheel hub to the bulkhead
    var A = V(0.09, 0.80, -0.36), B = V(0.50, 0.635, -0.36), TILT = -0.38;
    function at(t, dy, dz) { var p = A.clone().lerp(B, t); return [p.x, p.y + (dy || 0), -0.36 + (dz || 0)]; }
    function axial(k, t, dy, dz) { var p = at(t, dy, dz); return k.sub(p[0], p[1], p[2], TILT); }
    part('driver_airbag', [-1.00, 1.10, -0.55], function (k) {
      var g = k.sub(0.075, 0.806, -0.36, TILT);
      g.pad('black', 0.030, 0.13, 0.17, 0.012, -0.030, 0, 0);
      g.box('yellow', 0.018, 0.06, 0.09, -0.008, 0, 0);
      g.ring('alu', 0.022, 0.003, 'x', -0.047, 0, 0);
    });
    part('clockspring', [-0.45, 1.05, -0.60], function (k) {
      var g = axial(k, 0.10);
      g.cyl('black', 0.065, 0.028, 'x', 0, 0, 0, 24); g.ring('yellow', 0.045, 0.006, 'x', -0.016, 0, 0);
      g.box('yellow', 0.015, 0.03, 0.02, 0, -0.072, 0);
    });
    part('combination_switch_carrier', [-0.20, 1.00, -0.45], function (k) {
      var g = axial(k, 0.19);
      g.ring('dark', 0.043, 0.012, 'x', 0, 0, 0); g.box('dark', 0.03, 0.03, 0.12, 0, 0, 0.0);
    });
    part('combination_switch', [-0.25, 0.90, -0.95], function (k) {
      var g = axial(k, 0.19);
      g.box('black', 0.040, 0.045, 0.045, 0, 0, -0.065);
      g.tube('black', [[0, 0, -0.08], [-0.015, 0.005, -0.14], [-0.025, 0.008, -0.19]], 0.010);
      g.cyl('black', 0.015, 0.035, 'z', -0.025, 0.008, -0.19);
    });
    part('cruise_switch', [-0.25, 1.20, -0.85], function (k) {
      var g = axial(k, 0.19);
      g.box('dark', 0.025, 0.025, 0.030, 0, 0.042, -0.055);
      g.tube('black', [[0, 0.042, -0.065], [-0.012, 0.062, -0.12], [-0.020, 0.070, -0.165]], 0.008);
    });
    part('column_shroud_inner', [-0.35, 0.35, -0.90], function (k) {
      var g = axial(k, 0.30);
      g.pad('black', 0.08, 0.045, 0.125, 0.018, -0.045, -0.030, 0);
    });
    part('column_shroud_outer', [-0.35, 1.15, -0.65], function (k) {
      var g = axial(k, 0.30);
      g.pad('black', 0.08, 0.045, 0.125, 0.018, -0.045, 0.030, 0);
    });
    part('column_support_upper', [0.15, 1.25, -0.50], function (k) {
      var g = axial(k, 0.50);
      g.ring('steel', 0.042, 0.009, 'x', 0, 0, 0); g.box('steel', 0.035, 0.050, 0.11, 0, 0.060, 0);
    });
    part('column_support_lower', [0.25, 1.05, -0.75], function (k) {
      var g = axial(k, 0.72);
      g.ring('steel', 0.040, 0.008, 'x', 0, 0, 0); g.box('steel', 0.030, 0.045, 0.09, 0, 0.055, 0);
    });
    part('column_lower_bracket', [0.35, 0.80, -0.95], function (k) {
      var g = axial(k, 0.86);
      g.box('dark', 0.040, 0.010, 0.12, 0, -0.045, 0);
      [-0.055, 0.055].forEach(function (z) { g.box('dark', 0.040, 0.060, 0.010, 0, -0.018, z); });
    });
    part('column_boot_cover', [0.55, 0.60, -0.95], function (k) {
      var g = axial(k, 0.97);
      g.cyl('black', 0.050, 0.035, 'x', 0, 0, 0, 20); g.ring('dark', 0.052, 0.007, 'x', 0.02, 0, 0);
    });
    part('telescope_handle', [-0.65, 0.55, -0.90], function (k) {
      var p = at(0.38, -0.075);
      k.tube('black', [[p[0] + 0.02, p[1] + 0.02, -0.36], [p[0] - 0.015, p[1] - 0.008, -0.36], [p[0] - 0.05, p[1] - 0.006, -0.36]], 0.009);
      k.pad('black', 0.035, 0.015, 0.06, 0.006, p[0] - 0.055, p[1] - 0.006, -0.36);
    });
    part('telescope_adjuster', [-0.25, 0.50, -1.15], function (k) {
      var g = axial(k, 0.42);
      g.box('steel', 0.05, 0.025, 0.05, 0, -0.050, 0); g.cyl('zinc', 0.010, 0.07, 'z', 0, -0.050, 0);
    });
    part('telescope_cable', [0.0, 0.35, -1.15], function (k) {
      k.tube('black', [at(0.40, -0.07, 0.03), at(0.55, -0.10, 0.06), at(0.68, -0.06, 0.04)], 0.005, 20);
    });
    part('telescope_upper_link', [0.15, 1.45, -0.80], function (k) {
      k.tube('zinc', [at(0.34, -0.052, 0.045), at(0.55, -0.045, 0.05)], 0.005);
    });
    part('telescope_cylinder', [0.45, 0.45, -1.20], function (k) {
      var g = axial(k, 0.62);
      g.cyl('dark', 0.012, 0.09, 'x', 0, -0.052, 0); g.cyl('alu', 0.006, 0.06, 'x', -0.07, -0.052, 0);
    });
    part('telescope_switch', [-0.05, 1.45, -1.00], function (k) {
      var g = axial(k, 0.45);
      g.box('white', 0.025, 0.020, 0.018, 0, -0.015, -0.055); g.cyl('zinc', 0.004, 0.012, 'z', 0, -0.015, -0.040, 8);
    });

    part('steering_wheel', [-0.70, 1.15, -0.55], function (k) {
      var g = k.sub(0.09, 0.80, -0.36, TILT);
      g.ring('black', 0.180, 0.018, 'x', 0, 0, 0);
      g.cyl('black', 0.050, 0.030, 'x', 0.005, -0.005, 0, 20);
      [-1, 1].forEach(function (s) {
        g.box('black', 0.022, 0.040, 0.12, 0.004, 0.012, s * 0.11);
        g.box('black', 0.022, 0.125, 0.032, 0.004, -0.105, s * 0.055, 0, s * -0.3);
      });
    });
    part('horn_contact_ring', [-0.60, 1.30, -0.60], function (k) {
      var g = axial(k, 0.05);
      g.ring('zinc', 0.052, 0.004, 'x', 0, 0, 0); g.ring('zinc', 0.036, 0.003, 'x', 0, 0, 0);
    });
    part('column_jacket', [0.05, 0.80, -1.00], function (k) { k.tube('dark', [at(0.34), at(0.62), at(0.90)], 0.034, 12); });
    part('column_inner_jacket', [-0.25, 0.95, -1.00], function (k) { k.tube('steel', [at(0.12), at(0.28), at(0.46)], 0.024, 12); });
    part('column_lower_shaft', [0.50, 0.90, -1.00], function (k) {
      // runs on to the steering coupling (modelled with the front suspension)
      k.tube('steel', [at(0.90), [0.60, 0.55, -0.375], [0.884, 0.492, -0.429]], 0.012, 20);
      k.cyl('zinc', 0.022, 0.035, 'x', 0.60, 0.55, -0.375, 12);
    });
    part('column_boot', [0.85, 0.65, -1.00], function (k) {
      var g = k.sub(0.63, 0.544, -0.381, -0.21);
      [0, 0.014, 0.028].forEach(function (x, i) { g.ring('black', 0.036 - i * 0.006, 0.009, 'x', x, 0, 0); });
    });
    part('hood_release_handle', [-0.75, 0.35, -1.25], function (k) {
      k.box('dark', 0.035, 0.045, 0.012, 0.36, 0.60, -0.655);
      k.tube('black', [[0.36, 0.615, -0.645], [0.32, 0.605, -0.64], [0.31, 0.57, -0.64]], 0.009, 12);
    });

    /* ================================================== pedals */
    part('accelerator_pedal', [-0.45, 0.55, -1.00], function (k) {
      k.box('dark', 0.04, 0.09, 0.08, 0.575, 0.47, -0.24);
      k.tube('steel', [[0.575, 0.47, -0.24], [0.545, 0.42, -0.24], [0.55, 0.37, -0.24]], 0.009);
      k.box('black', 0.018, 0.13, 0.055, 0.535, 0.37, -0.24, -0.55);
    });
    part('accelerator_pad', [-0.85, 0.55, -1.00], function (k) {
      var g = k.sub(0.522, 0.378, -0.24, -0.55);
      g.box('alu', 0.006, 0.12, 0.05, 0, 0, 0);
      [-0.035, 0, 0.035].forEach(function (y) { g.box('black', 0.005, 0.010, 0.040, -0.005, y, 0); });
    });
    part('brake_pad_cover', [-0.85, 0.55, -0.95], function (k) {
      var g = k.sub(0.475, 0.405, -0.39, -0.45);
      g.pad('black', 0.012, 0.065, 0.14, 0.005, 0, 0, 0);
      [-0.018, 0, 0.018].forEach(function (y) { g.box('alu', 0.004, 0.006, 0.12, -0.008, y, 0); });
    });
    part('pedal_bracket', [0.25, 0.75, -1.15], function (k) {
      k.box('steel', 0.012, 0.13, 0.12, 0.60, 0.64, -0.39);
      [-0.44, -0.34].forEach(function (z) { k.slab('steel', [[0.52, 0.60], [0.60, 0.575], [0.60, 0.69], [0.53, 0.66]], z, z + 0.006); });
      k.cyl('zinc', 0.012, 0.12, 'z', 0.545, 0.625, -0.39, 10);
    });

    /* ================================================== dashboard */
    var FACE = [[0.482, 0.905], [0.30, 0.90], [0.24, 0.865], [0.255, 0.79], [0.34, 0.66], [0.482, 0.66]];
    part('instrument_panel', [0.30, 1.05, 0], function (k) {
      k.slab('black', FACE, -0.69, -0.51);
      k.slab('black', [[0.482, 0.905], [0.30, 0.90], [0.28, 0.885], [0.482, 0.88]], -0.51, -0.21); // over the cluster
      k.slab('black', [[0.482, 0.78], [0.262, 0.775], [0.34, 0.66], [0.482, 0.66]], -0.51, -0.21);
      k.slab('black', FACE, -0.21, 0.13);
      k.pad('black', 0.13, 0.050, 0.27, 0.020, 0.315, 0.896, 0); // hump over the centre stack
      k.slab('black', [[0.482, 0.905], [0.30, 0.90], [0.24, 0.865], [0.255, 0.79], [0.482, 0.79]], 0.13, 0.69);
    });
    part('instrument_panel_support', [0.95, 0.95, 0], function (k) {
      k.tube('steel', [[0.455, 0.775, -0.68], [0.455, 0.775, -0.45], [0.455, 0.766, -0.26], [0.29, 0.766, -0.19], [0.29, 0.757, 0.15], [0.29, 0.755, 0.56], [0.455, 0.775, 0.64], [0.455, 0.775, 0.68]], 0.018, 96);
      [-0.68, 0.68].forEach(function (z) { k.box('steel', 0.07, 0.10, 0.012, 0.455, 0.775, z); });
      k.box('steel', 0.04, 0.09, 0.10, 0.42, 0.74, -0.36);
    });
    part('dash_center_support', [0.95, 0.60, 0], function (k) {
      [-0.11, 0.11].forEach(function (z) { k.tube('steel', [[0.282, 0.766, z], [0.281, 0.60, z * 1.1], [0.34, 0.40, z * 1.15]], 0.012); });
    });
    SIDES.forEach(function (sd) {
      var n = sd[0], s = sd[1];
      part('dash_end_cap_' + n, [0.10, 0.90, s * 0.75], function (k) {
        k.slab('trim', FACE, s * 0.70 - 0.008, s * 0.70 + 0.008);
      });
      part('footwell_strip_' + n, [-0.35, 0.60, s * 0.70], function (k) {
        k.box('grey', 0.008, 0.012, 0.22, 0.275, 0.755, s * 0.56);
      });
      part('defroster_nozzle_' + n, [0.45, 1.65, s * 0.30], function (k) {
        k.box('dark', 0.055, 0.025, 0.24, 0.445, 0.905, s * 0.33);
        [-0.08, 0, 0.08].forEach(function (d) { k.box('black', 0.040, 0.006, 0.05, 0.445, 0.919, s * 0.33 + d); });
      });
      part('vent_side_' + n, [-0.75, 1.00, s * 0.65], function (k) {
        k.pad('black', 0.035, 0.075, 0.115, 0.012, 0.256, 0.805, s * 0.612);
        [-0.022, -0.007, 0.008, 0.023].forEach(function (d) { k.box('grey', 0.006, 0.005, 0.095, 0.238, 0.805 + d, s * 0.612); });
        k.box('dark', 0.008, 0.055, 0.008, 0.234, 0.805, s * 0.612);
      });
    });
    part('vent_side_defroster', [-0.20, 1.55, 0], function (k) {
      [-0.63, 0.63].forEach(function (z) {
        k.cyl('dark', 0.034, 0.014, 'y', 0.34, 0.904, z, 24); k.ring('grey', 0.032, 0.004, 'y', 0.34, 0.912, z);
        [-0.016, 0, 0.016].forEach(function (d) { k.box('black', 0.006, 0.004, 0.050, 0.34 + d, 0.913, z); });
      });
    });
    part('vent_center', [-0.80, 1.15, 0], function (k) {
      [-0.07, 0.07].forEach(function (z) {
        k.box('black', 0.025, 0.065, 0.12, 0.246, 0.835, z);
        [-0.018, 0, 0.018].forEach(function (d) { k.box('grey', 0.008, 0.005, 0.11, 0.230, 0.835 + d, z); });
      });
    });
    part('cluster_bezel', [-0.55, 1.65, -0.45], function (k) {
      var g = new THREE.CylinderGeometry(0.19, 0.19, 0.13, 20, 1, true, -PI / 2, PI);
      var m = k.mesh(g, 'black', 0.29, 0.878, -0.36); m.rotation.z = PI / 2; m.scale.set(0.55, 1, 1);
    });
    part('cluster_frame', [-0.45, 1.35, -0.55], function (k) {
      k.box('black', 0.018, 0.016, 0.40, 0.255, 0.928, -0.36); k.box('black', 0.018, 0.016, 0.40, 0.262, 0.782, -0.36);
      [-0.552, -0.168].forEach(function (z) { k.box('black', 0.018, 0.14, 0.016, 0.258, 0.855, z); });
    });
    part('instrument_cluster', [-0.95, 1.45, -0.55], function (k) {
      [[-0.475, 0.047], [-0.36, 0.062], [-0.245, 0.047]].forEach(function (g) {
        k.cyl('white', g[1], 0.012, 'x', 0.250, 0.855, g[0], 28); k.ring('alu', g[1], 0.006, 'x', 0.242, 0.855, g[0]);
        k.box('red', 0.003, g[1] * 0.85, 0.004, 0.240, 0.855 + g[1] * 0.3, g[0] + g[1] * 0.25, 0, 0.7);
      });
      k.box('lens', 0.003, 0.13, 0.36, 0.232, 0.855, -0.36);
    });
    part('cluster_housing', [0.20, 1.90, -0.55], function (k) {
      k.pad('dark', 0.065, 0.135, 0.36, 0.020, 0.292, 0.855, -0.36);
      [-0.45, -0.36, -0.27].forEach(function (z) { k.cyl('white', 0.012, 0.015, 'x', 0.330, 0.89, z, 8); });
    });
    part('cup_holder', [-1.05, 0.70, 0.15], function (k) {
      k.box('black', 0.075, 0.010, 0.10, 0.250, 0.755, 0.0);
      [-0.025, 0.025].forEach(function (z) { k.ring('dark', 0.022, 0.005, 'y', 0.228, 0.762, z); });
    });
    part('cup_holder_cover', [-1.35, 0.70, 0.15], function (k) { k.box('grey', 0.008, 0.030, 0.12, 0.266, 0.757, 0, -0.6); });
    part('cup_holder_housing', [-0.70, 0.70, 0.45], function (k) {
      k.box('dark', 0.030, 0.006, 0.13, 0.288, 0.776, 0); k.box('dark', 0.030, 0.006, 0.13, 0.288, 0.737, 0);
      [-0.065, 0.065].forEach(function (z) { k.box('dark', 0.030, 0.045, 0.006, 0.288, 0.756, z); });
    });
    part('knee_bolster', [-0.60, 0.30, -0.85], function (k) {
      k.slab('black', [[0.248, 0.765], [0.263, 0.768], [0.352, 0.65], [0.40, 0.60], [0.385, 0.59], [0.335, 0.645]], -0.62, -0.42);
      k.slab('black', [[0.29, 0.665], [0.305, 0.675], [0.40, 0.60], [0.385, 0.59]], -0.42, -0.19);
    });
    part('pedal_cover', [-0.15, 0.30, -1.05], function (k) {
      k.box('black', 0.10, 0.006, 0.38, 0.435, 0.609, -0.36, -0.25);
      [-0.52, -0.20].forEach(function (z) { k.cyl('zinc', 0.009, 0.006, 'y', 0.41, 0.618, z, 8); });
    });
    part('lower_cover_right', [-0.40, 0.25, 0.80], function (k) { k.box('black', 0.16, 0.008, 0.46, 0.40, 0.500, 0.41, -0.30); });
    part('inner_cover', [0.45, 0.45, 0.60], function (k) { k.box('trim', 0.006, 0.10, 0.14, 0.302, 0.70, 0.215); });
    part('parcel_net', [-0.55, 0.45, 0.60], function (k) {
      k.box('mesh', 0.006, 0.11, 0.32, 0.465, 0.450, 0.42, -0.2);
      k.tube('black', [[0.473, 0.508, 0.26], [0.450, 0.508, 0.42], [0.473, 0.508, 0.58]], 0.007);
      for (var i = -2; i <= 2; i++) k.box('black', 0.008, 0.11, 0.004, 0.461, 0.450, 0.42 + i * 0.06, -0.2);
    });

    /* ---------- glove box (right side of the dash) ---------- */
    part('glove_box', [-0.55, 0.60, 0.85], function (k) {
      k.box('trim', 0.060, 0.008, 0.38, 0.315, 0.665, 0.40); k.box('trim', 0.008, 0.11, 0.38, 0.341, 0.72, 0.40);
      [0.212, 0.588].forEach(function (z) { k.box('trim', 0.055, 0.11, 0.008, 0.318, 0.72, z); });
    });
    part('glove_box_door', [-1.00, 0.60, 0.85], function (k) {
      k.slab('black', [[0.258, 0.787], [0.272, 0.793], [0.345, 0.678], [0.331, 0.670]], 0.21, 0.59);
    });
    part('glove_box_hinge', [-0.95, 0.20, 0.85], function (k) {
      [0.26, 0.54].forEach(function (z) { k.cyl('zinc', 0.010, 0.05, 'z', 0.345, 0.668, z, 10); k.box('steel', 0.035, 0.005, 0.03, 0.36, 0.668, z); });
    });
    part('glove_box_latch', [-1.35, 0.75, 0.85], function (k) { k.box('grey', 0.012, 0.025, 0.09, 0.262, 0.762, 0.40, -0.55); });
    part('glove_box_cylinder', [-1.35, 1.00, 0.85], function (k) {
      k.cyl('alu', 0.012, 0.035, 'x', 0.272, 0.762, 0.47, 12); k.ring('black', 0.012, 0.003, 'x', 0.255, 0.762, 0.47);
    });
    part('glove_box_striker', [-0.50, 1.30, 1.05], function (k) { k.ring('zinc', 0.012, 0.004, 'z', 0.29, 0.79, 0.40, PI); k.box('zinc', 0.02, 0.004, 0.035, 0.30, 0.79, 0.40); });
    part('glove_box_stop', [-0.75, 1.10, 1.15], function (k) { [0.23, 0.57].forEach(function (z) { k.cyl('black', 0.010, 0.022, 'x', 0.33, 0.755, z, 8); }); });
    part('glove_box_damper', [-0.70, 0.85, 1.25], function (k) {
      k.tube('dark', [[0.34, 0.72, 0.60], [0.325, 0.71, 0.60]], 0.008); k.tube('alu', [[0.325, 0.71, 0.60], [0.29, 0.69, 0.60]], 0.004);
    });
    part('glove_box_lamp', [-0.30, 1.00, 1.20], function (k) { k.box('amber', 0.02, 0.012, 0.025, 0.315, 0.77, 0.570); k.box('dark', 0.03, 0.006, 0.03, 0.315, 0.779, 0.570); });
    part('passenger_airbag', [-0.35, 1.70, 0.55], function (k) {
      k.pad('yellow', 0.13, 0.038, 0.32, 0.014, 0.34, 0.870, 0.40, 0.05);
      k.box('black', 0.12, 0.008, 0.34, 0.325, 0.899, 0.40, 0.05);
    });

    // on the cabin face of the firewall (panel at x 0.50) and of the sloping toe boards; the driver's pad is cut out round the column shaft
    [['insulation_driver', -1], ['insulation_center', 0], ['insulation_passenger', 1]].forEach(function (p) {
      var s = p[1];
      part(p[0], [-0.55, 0.45, s * 0.55], function (k) {
        function up(y0, y1, z0, z1) { k.box('felt', 0.007, y1 - y0, z1 - z0, 0.4935, (y0 + y1) / 2, (z0 + z1) / 2); }
        if (!s) { up(0.56, 0.765, -0.212, 0.212); return; }
        if (s < 0) { up(0.565, 0.580, -0.61, -0.216); up(0.695, 0.765, -0.61, -0.216); up(0.580, 0.695, -0.61, -0.425); up(0.580, 0.695, -0.295, -0.216); }
        else up(0.565, 0.765, 0.216, 0.61);
        k.box('felt', 0.165, 0.010, s < 0 ? 0.24 : 0.31, 0.544, 0.497, s < 0 ? -0.41 : 0.37, -0.85);
      });
    });

    /* ================================================== switches */
    part('headlamp_switch', [-0.90, 1.10, -0.85], function (k) {
      k.cyl('black', 0.022, 0.030, 'x', 0.248, 0.79, -0.60, 20); k.box('alu', 0.004, 0.028, 0.005, 0.231, 0.79, -0.60);
    });
    // centre stack: tilted face, buttons in one row below the radio
    function stack(k) { return k.sub(0.158, 0.675, 0, -0.47); }
    [['seat_heater_switch_driver', -0.093, -0.55], ['central_locking_switch', -0.062, -0.36], ['tow_away_switch', -0.031, -0.18],
      ['hazard_switch', 0, 0], ['asr_switch', 0.031, 0.18], ['headlamp_washer_switch', 0.062, 0.36], ['seat_heater_switch_passenger', 0.093, 0.55]
    ].forEach(function (b) {
      part(b[0], [-1.05, 0.75, b[2]], function (k) {
        var g = stack(k);
        if (b[0] === 'hazard_switch') { var m = g.mesh(new THREE.ConeGeometry(0.018, 0.02, 3), 'red', -0.019, -0.07, 0); m.rotation.z = PI / 2; g.box('black', 0.015, 0.036, 0.027, -0.008, -0.07, 0); }
        else { g.box('black', 0.018, 0.036, 0.026, -0.010, -0.07, b[1]); g.box(b[0] === 'tow_away_switch' ? 'red' : 'white', 0.003, 0.006, 0.012, -0.021, -0.063, b[1]); }
      });
    });
    SIDES.forEach(function (sd) {
      var s = sd[1];
      part('window_switch_' + sd[0], [-0.10, 1.85, s * 0.35], function (k) {
        k.box('black', 0.075, 0.014, 0.038, -0.02, 0.548, s * 0.085); k.box('dark', 0.035, 0.014, 0.024, -0.015, 0.560, s * 0.085, 0.12);
      });
    });
    part('mirror_switch', [-0.45, 1.95, 0.45], function (k) {
      k.box('black', 0.038, 0.012, 0.034, -0.095, 0.548, 0.090); k.cyl('dark', 0.010, 0.018, 'y', -0.095, 0.560, 0.090, 10);
    });
    part('mirror_folding_switch', [-0.20, 1.95, 0.70], function (k) { k.box('dark', 0.022, 0.014, 0.022, -0.065, 0.552, 0.110); });
    part('airbag_off_lamp', [0.15, 1.95, 0.50], function (k) { k.box('black', 0.035, 0.008, 0.028, 0.065, 0.560, 0.095, 0.2); k.box('amber', 0.020, 0.004, 0.016, 0.065, 0.566, 0.095, 0.2); });
    part('switch_bezel', [-0.55, 1.55, 0.35], function (k) {
      [0.028, 0.125].forEach(function (z) { k.box('grey', 0.18, 0.008, 0.010, -0.105, 0.541, z, 0.02); });
      [-0.195, -0.015].forEach(function (x) { k.box('grey', 0.010, 0.008, 0.097, x, 0.541, 0.0765); });
    });
    part('door_lamp_switch', [0.35, 0.80, 0], function (k) {
      [-0.735, 0.735].forEach(function (z) { k.cyl('black', 0.012, 0.025, 'x', 0.425, 0.60, z, 10); k.cyl('white', 0.006, 0.020, 'x', 0.405, 0.60, z, 8); });
    });

    /* ================================================== consoles */
    part('front_console', [-0.35, 1.05, 0], function (k) {
      var pr = [[0.27, 0.80], [0.22, 0.79], [0.10, 0.555], [0.02, 0.54], [0.02, 0.36], [0.40, 0.36], [0.40, 0.548], [0.292, 0.565], [0.292, 0.765]];
      [-0.125, 0.125].forEach(function (z) { k.slab('black', pr, z - 0.012, z + 0.012); });
      k.box('black', 0.12, 0.006, 0.25, 0.075, 0.526, 0);                          // deck under the selector gate
      var g = stack(k);
      g.box('trim', 0.012, 0.085, 0.235, 0.004, 0.075, 0); g.box('trim', 0.012, 0.022, 0.235, 0.004, -0.11, 0);
      [-0.11, 0.11].forEach(function (z) { g.box('alu', 0.006, 0.25, 0.008, -0.004, 0, z); });
    });
    part('radio_cover', [-1.30, 1.15, 0], function (k) { stack(k).box('black', 0.008, 0.062, 0.19, -0.012, 0.0, 0); });
    part('storage_compartment', [-0.95, 0.25, 0.30], function (k) {
      k.box('dark', 0.09, 0.006, 0.17, 0.19, 0.575, 0); k.box('dark', 0.006, 0.05, 0.17, 0.233, 0.60, 0);
      [-0.085, 0.085].forEach(function (z) { k.box('dark', 0.09, 0.05, 0.006, 0.19, 0.60, z); });
    });
    part('ashtray', [-1.10, 0.90, -0.30], function (k) {
      var g = k.sub(0.115, 0.585, 0, -0.47);
      g.box('dark', 0.05, 0.04, 0.12, 0, 0, 0); g.box('alu', 0.006, 0.042, 0.13, -0.028, 0, 0);
    });
    part('rear_console', [-0.45, 0.65, 0], function (k) {
      var pr = [[0.019, 0.54], [-0.20, 0.53], [-0.34, 0.575], [-0.66, 0.585], [-0.68, 0.36], [0.019, 0.36]];
      [-0.128, 0.128].forEach(function (z) { k.slab('black', pr, z - 0.012, z + 0.012); });
      k.box('black', 0.22, 0.010, 0.245, -0.09, 0.532, 0);
      k.box('black', 0.012, 0.22, 0.27, -0.675, 0.47, 0);
      k.box('black', 0.225, 0.008, 0.245, -0.562, 0.530, 0);                        // floor of the armrest bin
      k.slab('black', [[-0.12, 0.530], [-0.20, 0.532], [-0.34, 0.548], [-0.45, 0.560], [-0.45, 0.480], [-0.12, 0.480]], -0.012, 0.116); // passenger-half deck
      k.box('dark', 0.34, 0.006, 0.108, -0.285, 0.482, -0.058);                       // handbrake trough floor
      k.slab('black', [[-0.12, 0.536], [-0.45, 0.556], [-0.45, 0.480], [-0.12, 0.480]], -0.116, -0.104); // trough outer wall
    });
    part('console_armrest_lid', [-0.85, 1.55, 0], function (k) {
      k.pad('black', 0.205, 0.055, 0.21, 0.024, -0.560, 0.605, 0);
      k.cyl('dark', 0.008, 0.18, 'z', -0.655, 0.59, 0, 8);
    });
    part('console_slide_cover', [-0.55, 1.65, -0.20], function (k) {
      for (var i = 0; i < 5; i++) k.box('black', 0.018, 0.006, 0.075, -0.370 + i * 0.025, 0.556 - i * 0.002, 0.052, -0.11);
    });
    part('console_trim_cover', [-0.30, 1.45, -0.35], function (k) { k.box('grey', 0.14, 0.006, 0.095, -0.175, 0.535, 0.052, -0.08); });
    part('cigar_lighter', [-0.30, 2.05, -0.20], function (k) {
      k.cyl('steel', 0.016, 0.05, 'y', 0.075, 0.545, -0.055, 14); k.cyl('black', 0.018, 0.012, 'y', 0.075, 0.574, -0.055, 14);
    });

    /* ================================================== doors, pillars, sills */
    SIDES.forEach(function (sd) {
      var n = sd[0], s = sd[1];
      function Z(a, b) { return [Math.min(s * a, s * b), Math.max(s * a, s * b)]; }
      function E(y, x, z) { return [x || 0, y, s * z]; }
      part('door_panel_' + n, E(0.25, 0, 0.90), function (k) {
        var z = Z(0.700, 0.730);
        k.slab('black', [[-0.65, 0.40], [0.38, 0.40], [0.40, 0.82], [-0.78, 0.83], [-0.76, 0.58], [-0.71, 0.46]], z[0], z[1]); // rear edge follows the door's curve
        k.slab('black', [[-0.74, 0.83], [0.40, 0.82], [0.40, 0.88], [-0.10, 0.905], [-0.74, 0.90]], z[0], z[1]);
        k.pad('trim', 0.55, 0.055, 0.070, 0.025, -0.34, 0.63, s * 0.672, 0.03); // armrest
      });
      part('door_pull_top_' + n, E(0.75, 0, 0.45), function (k) {
        k.tube('black', [[-0.14, 0.73, s * 0.695], [-0.09, 0.755, s * 0.668], [0.05, 0.762, s * 0.668], [0.10, 0.745, s * 0.695]], 0.014, 24);
      });
      part('door_pull_bottom_' + n, E(0.55, 0, 0.45), function (k) {
        k.tube('black', [[-0.14, 0.715, s * 0.694], [-0.10, 0.685, s * 0.676], [0.02, 0.645, s * 0.672]], 0.014, 16);
      });
      part('door_pocket_' + n, E(-0.05, 0, 0.55), function (k) {
        var z = Z(0.660, 0.696);
        k.slab('black', [[-0.60, 0.42], [0.04, 0.42], [0.04, 0.52], [-0.60, 0.50]], z[0], z[0] + 0.006);
        k.slab('black', [[-0.60, 0.42], [0.04, 0.42], [0.04, 0.428], [-0.60, 0.428]], z[0], z[1]);
      });
      part('door_handle_inside_' + n, E(1.00, 0.10, 0.55), function (k) {
        k.box('alu', 0.085, 0.022, 0.014, 0.185, 0.745, s * 0.688);
        k.cyl('dark', 0.009, 0.022, 'z', 0.222, 0.745, s * 0.695, 8);
      });
      part('door_handle_bezel_' + n, E(1.00, 0.30, 0.55), function (k) {
        var z = s * 0.694;
        k.box('black', 0.125, 0.012, 0.014, 0.185, 0.768, z); k.box('black', 0.125, 0.012, 0.014, 0.185, 0.722, z);
        [0.128, 0.242].forEach(function (x) { k.box('black', 0.012, 0.046, 0.014, x, 0.745, z); });
      });
      part('mirror_triangle_cover_' + n, E(0.95, 0.35, 0.85), function (k) {
        var z = Z(0.715, 0.735);
        k.slab('black', [[0.24, 0.885], [0.41, 0.88], [0.41, 0.985]], z[0], z[1]);
      });
      part('door_water_deflector_' + n, E(0.25, 0, 1.30), function (k) {
        var z = Z(0.766, 0.769);
        k.slab('film', [[-0.66, 0.43], [0.34, 0.43], [0.36, 0.82], [-0.76, 0.84], [-0.72, 0.53]], z[0], z[1]);
      });
      part('a_pillar_trim_' + n, E(1.20, 0.20, 0.45), function (k) {
        k.tube('black', [[0.40, 0.91, s * 0.655], [0.14, 1.07, s * 0.615], [-0.11, 1.195, s * 0.575]], 0.022);
      });
      part('kick_panel_' + n, E(0.15, 0.80, 0.75), function (k) {
        var z = Z(0.695, 0.710);
        k.slab('trim', [[0.40, 0.37], [0.58, 0.37], [0.58, 0.64], [0.40, 0.66]], z[0], z[1]);
      });
      part('scuff_plate_' + n, E(0.30, 0, 1.55), function (k) {
        k.box('black', 0.98, 0.022, 0.072, -0.19, 0.372, s * 0.715);
        k.box('alu', 0.74, 0.004, 0.020, -0.19, 0.385, s * 0.715);
      });
      part('quarter_trim_' + n, E(0.55, -0.90, 1.05), function (k) {
        var z = Z(0.665, 0.685);
        k.slab('black', [[-0.94, 0.45], [-0.755, 0.40], [-0.755, 0.90], [-0.86, 0.91], [-0.96, 0.80]], z[0], z[1]);
      });
      part('sun_visor_' + n, [-0.60, 1.90, s * 0.45], function (k) {
        k.pad('black', 0.15, 0.022, 0.38, 0.008, -0.185, 1.170, s * 0.30, -0.12);
        k.cyl('dark', 0.006, 0.44, 'z', -0.108, 1.180, s * 0.29, 8);
        k.box('glass', 0.08, 0.002, 0.14, -0.19, 1.157, s * 0.30, -0.12);
      });
    });
    part('speaker_grille', [0.45, 0.55, 0], function (k) {
      [-1, 1].forEach(function (s) {
        k.cyl('mesh', 0.082, 0.006, 'z', 0.20, 0.52, s * 0.695, 24); k.ring('grey', 0.082, 0.006, 'z', 0.20, 0.52, s * 0.694);
        for (var i = -3; i <= 3; i++) k.box('black', 0.004, 2 * Math.sqrt(0.0064 - i * i * 0.0004), 0.004, 0.20 + i * 0.02, 0.52, s * 0.691);
      });
    });

    /* ================================================== header, lamp, floor */
    part('interior_lamp', [-0.30, 2.00, 0], function (k) {
      k.pad('black', 0.09, 0.03, 0.17, 0.012, -0.135, 1.200, 0, -0.12);
      [-0.05, 0.05].forEach(function (z) { k.box('white', 0.035, 0.006, 0.040, -0.145, 1.184, z, -0.12); });
    });
    part('header_cover', [0.10, 1.75, 0], function (k) {
      k.tube('black', [[-0.095, 1.198, -0.56], [-0.105, 1.218, -0.25], [-0.108, 1.222, 0], [-0.105, 1.218, 0.25], [-0.095, 1.198, 0.56]], 0.020, 24);
    });
    part('inside_mirror', [0.55, 1.85, 0], function (k) {
      k.tube('black', [[-0.07, 1.20, 0], [-0.085, 1.15, 0]], 0.008, 4);
      k.pad('black', 0.030, 0.070, 0.24, 0.012, -0.095, 1.135, 0, 0.1);
      k.box('glass', 0.003, 0.052, 0.21, -0.112, 1.134, 0, 0.1);
    });
    part('infrared_receiver', [0.20, 2.15, 0.20], function (k) { k.box('dark', 0.025, 0.018, 0.035, -0.115, 1.195, 0.11); k.box('red', 0.004, 0.008, 0.012, -0.129, 1.196, 0.11); });
    part('floor_carpet', [0, -0.55, 0], function (k) {
      [-1, 1].forEach(function (s) {
        if (s < 0) k.box('carpet', 1.24, 0.008, 0.52, -0.14, 0.300, s * 0.42); else { k.box('carpet', 1.13, 0.008, 0.52, -0.085, 0.300, s * 0.42); k.box('carpet', 0.008, 0.12, 0.52, -0.65, 0.358, s * 0.42); k.box('carpet', 0.13, 0.008, 0.52, -0.715, 0.418, s * 0.42); } // right floor steps up over the canister and pump
        k.box('carpet', 0.20, 0.008, 0.52, 0.557, 0.355, s * 0.42, 0.58);
        k.box('carpet', 1.16, 0.09, 0.008, -0.16, 0.345, s * 0.158);
      });
    });
    part('floor_mats', [0, -0.90, 0], function (k) {
      [-1, 1].forEach(function (s) { k.pad('black', 0.46, 0.010, 0.40, 0.004, 0.19, 0.311, s * 0.42); k.box('grey', 0.40, 0.003, 0.004, 0.19, 0.318, s * 0.25); });
    });

    return { parts: parts };
  });
})();
