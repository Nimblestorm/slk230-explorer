// SLK Explorer: engine bay accessories, cooling, steering, brakes, suspension and fuel system.
// Simplified shapes, placed from workshop manual diagrams and reference photos (not scan data).
// Metres. +x front, +y up, +z right. Front axle x=+1.2, rear axle x=-1.2.
// Belt layout follows workshop manual PDF p1582: supercharger and alternator right, power steering and A/C left.
(window.SLK_MODELS = window.SLK_MODELS || []).push(function (THREE) {
  var parts = {};
  var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
  var UP = V(0, 1, 0);

  // Each part gets its own material set so highlighting one never lights another.
  function part(id, explode, build) {
    var group = new THREE.Group();
    group.name = id;
    var cache = {};
    function mat(c) {
      if (!cache[c]) cache[c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.35, side: THREE.DoubleSide });
      return cache[c];
    }
    function add(geo, c, p) {
      var m = new THREE.Mesh(geo, mat(c));
      if (p) m.position.set(p[0], p[1], p[2]);
      group.add(m);
      return m;
    }
    var g = {
      box: function (w, h, d, c, p) { return add(new THREE.BoxGeometry(w, h, d), c, p); },
      // cylinder along axis 'x', 'y' or 'z'
      cyl: function (r, len, c, p, axis, r2) {
        var m = add(new THREE.CylinderGeometry(r2 === undefined ? r : r2, r, len, 28), c, p);
        if (axis === 'x') m.rotation.z = -Math.PI / 2;
        if (axis === 'z') m.rotation.x = Math.PI / 2;
        return m;
      },
      // straight round bar between two points
      bar: function (a, b, r, c) {
        var A = V(a[0], a[1], a[2]), B = V(b[0], b[1], b[2]), d = B.clone().sub(A);
        var m = add(new THREE.CylinderGeometry(r, r, d.length(), 14), c);
        m.position.copy(A).add(B).multiplyScalar(0.5);
        m.quaternion.setFromUnitVectors(UP, d.normalize());
        return m;
      },
      tube: function (pts, r, c, closed, tension) {
        var curve = new THREE.CatmullRomCurve3(pts.map(function (q) { return V(q[0], q[1], q[2]); }), !!closed, 'catmullrom', tension === undefined ? 0.3 : tension);
        return add(new THREE.TubeGeometry(curve, pts.length * 12, r, 10, !!closed), c);
      },
      // ring in the plane whose normal is the given axis
      ring: function (R, r, c, p, axis) {
        var m = add(new THREE.TorusGeometry(R, r, 10, 36), c, p);
        if (axis === 'x') m.rotation.y = Math.PI / 2;
        if (axis === 'y') m.rotation.x = Math.PI / 2;
        return m;
      },
      coil: function (a, b, R, wire, turns, c) {
        var A = V(a[0], a[1], a[2]), B = V(b[0], b[1], b[2]), d = B.clone().sub(A), len = d.length();
        var q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
        var pts = [], n = turns * 14;
        for (var i = 0; i <= n; i++) {
          var t = i / n, ang = t * turns * Math.PI * 2;
          pts.push(V(R * Math.cos(ang), t * len, R * Math.sin(ang)).applyQuaternion(q).add(A));
        }
        return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, wire, 8, false), c);
      },
      pulley: function (p, R, c) {
        g.cyl(R, 0.028, c || 0x8d9298, p, 'x');
        g.ring(R, 0.006, 0x55595e, [p[0] + 0.012, p[1], p[2]], 'x');
        g.ring(R, 0.006, 0x55595e, [p[0] - 0.012, p[1], p[2]], 'x');
        g.cyl(R * 0.25, 0.042, 0x3a3d40, p, 'x');
      }
    };
    build(g);
    parts[id] = { object: group, explode: V(explode[0], explode[1], explode[2]) };
  }

  var ALU = 0xb9bec4, IRON = 0x5c6066, STEEL = 0x8d9298, BLACK = 0x1c1e20, RUBBER = 0x2a2a2c,
      PLASTIC = 0x34363a, WHITE = 0xe3e1d6, RED = 0xb3362c, GOLD = 0xb99a55, ARM = 0x6f747b;

  // ---------- Belt drive ----------
  var BX = 1.385;                       // belt plane
  var CRANK = [BX, 0.36, 0], AC = [BX, 0.36, -0.25], PS = [BX, 0.51, -0.25], WP = [BX, 0.51, 0.055],
      IDL = [BX, 0.45, -0.13], ALT = [BX, 0.27, 0.22], I7 = [BX, 0.49, 0.17], I8 = [BX, 0.37, 0.18], SC = [BX, 0.43, 0.275];

  part('mech_belt_drive', [0.75, 0.25, 0], function (g) {
    function run(list, x) { g.tube(list.map(function (q) { return [x, q[0], q[1]]; }), 0.007, BLACK, true, 0.12); }
    // [y, z] points around the outside of the pulleys
    run([[0.285, 0.0], [0.30, -0.25], [0.36, -0.325], [0.51, -0.325], [0.575, -0.25], [0.58, 0.055], [0.50, -0.06], [0.385, -0.12], [0.41, -0.06]], BX + 0.006);
    run([[0.29, -0.02], [0.325, 0.11], [0.335, 0.17], [0.235, 0.22], [0.27, 0.255], [0.405, 0.325], [0.475, 0.285], [0.45, 0.20], [0.445, 0.08], [0.425, 0.0]], BX - 0.008);
    g.pulley(IDL, 0.05, STEEL);
    g.pulley(I7, 0.032, STEEL);
    g.pulley(I8, 0.042, STEEL);
    g.bar([BX - 0.05, 0.45, -0.13], [BX - 0.05, 0.38, -0.05], 0.018, IRON);    // tensioner arm
    g.bar([BX - 0.05, 0.38, -0.05], [BX - 0.05, 0.27, -0.09], 0.012, BLACK);   // tensioner damper
  });

  part('mech_supercharger', [0.35, 0.35, 0.75], function (g) {
    g.cyl(0.085, 0.22, ALU, [1.19, 0.43, 0.275], 'x');
    g.box(0.21, 0.07, 0.15, ALU, [1.185, 0.475, 0.275]);
    for (var i = 0; i < 5; i++) g.ring(0.087, 0.004, STEEL, [1.11 + i * 0.038, 0.43, 0.275], 'x');
    g.cyl(0.045, 0.06, IRON, [1.325, 0.43, 0.275], 'x');
    g.cyl(0.062, 0.028, 0x777b81, [1.36, 0.43, 0.275], 'x');                   // magnetic clutch
    g.pulley(SC, 0.048, STEEL);
  });

  part('mech_alternator', [0.55, -0.05, 0.75], function (g) {
    g.cyl(0.066, 0.12, ALU, [1.28, 0.27, 0.22], 'x');
    g.ring(0.067, 0.006, IRON, [1.25, 0.27, 0.22], 'x');
    g.ring(0.067, 0.006, IRON, [1.31, 0.27, 0.22], 'x');
    g.cyl(0.042, 0.035, BLACK, [1.20, 0.27, 0.22], 'x');
    g.pulley(ALT, 0.028, STEEL);
  });

  part('mech_ps_pump', [0.6, 0.25, -0.75], function (g) {
    g.cyl(0.055, 0.11, IRON, [1.30, 0.51, -0.25], 'x');
    g.cyl(0.05, 0.10, BLACK, [1.28, 0.585, -0.27], 'y');                       // reservoir
    g.cyl(0.028, 0.015, BLACK, [1.28, 0.642, -0.27], 'y');
    g.pulley(PS, 0.066, STEEL);
  });

  part('mech_ac_compressor', [0.6, -0.1, -0.75], function (g) {
    g.cyl(0.072, 0.17, ALU, [1.25, 0.36, -0.25], 'x');
    g.box(0.12, 0.05, 0.09, ALU, [1.24, 0.425, -0.25]);
    g.tube([[1.22, 0.45, -0.25], [1.25, 0.52, -0.36], [1.45, 0.47, -0.42], [1.6, 0.4, -0.35]], 0.014, BLACK);
    g.pulley(AC, 0.063, STEEL);
  });

  // ---------- Ignition, intake, air filter, battery ----------
  part('mech_ignition_coils', [0, 1.05, 0], function (g) {
    [0.93, 1.16].forEach(function (x) {
      g.box(0.09, 0.04, 0.065, BLACK, [x, 0.80, 0.0]);
      g.cyl(0.018, 0.07, RUBBER, [x + 0.035, 0.755, 0.0], 'y');
    });
    g.tube([[0.90, 0.815, 0.0], [0.99, 0.84, -0.03], [1.05, 0.77, -0.02]], 0.007, BLACK);
    g.tube([[1.13, 0.815, 0.0], [1.06, 0.845, 0.03], [1.00, 0.77, 0.02]], 0.007, BLACK);
  });

  part('mech_intake', [0, 0.55, -0.85], function (g) {
    // manifold runners and ribbed covers on the left side of the head
    [0.90, 0.985, 1.07, 1.155].forEach(function (x) {
      g.tube([[x, 0.62, -0.12], [x, 0.71, -0.17], [x, 0.70, -0.25]], 0.028, ALU);
    });
    g.box(0.19, 0.055, 0.16, ALU, [0.91, 0.735, -0.245]);
    g.box(0.19, 0.055, 0.16, ALU, [1.11, 0.735, -0.245]);
    g.box(0.40, 0.06, 0.13, PLASTIC, [1.01, 0.68, -0.25]);
    // charge air pipes: supercharger outlet, front of engine, intake
    g.tube([[1.22, 0.49, 0.28], [1.33, 0.60, 0.24], [1.43, 0.64, 0.05], [1.43, 0.66, -0.18], [1.30, 0.70, -0.30], [1.14, 0.71, -0.27]], 0.038, BLACK);
    g.cyl(0.042, 0.055, ALU, [1.28, 0.71, -0.29], 'x');                       // throttle unit
  });

  part('mech_air_filter', [0, 0.65, 0.85], function (g) {
    g.box(0.27, 0.13, 0.22, BLACK, [1.20, 0.69, 0.47]);
    g.box(0.25, 0.03, 0.20, PLASTIC, [1.20, 0.765, 0.47]);
    g.tube([[1.31, 0.68, 0.45], [1.42, 0.66, 0.38], [1.40, 0.60, 0.30], [1.28, 0.50, 0.28]], 0.045, RUBBER);
    for (var i = 0; i < 4; i++) g.ring(0.047, 0.005, BLACK, [1.35 + i * 0.018, 0.67 - i * 0.004, 0.43 - i * 0.016], 'x');
    g.tube([[1.10, 0.70, 0.47], [1.18, 0.72, 0.62], [1.45, 0.70, 0.60], [1.64, 0.66, 0.45]], 0.035, BLACK);
  });

  part('mech_battery', [-0.15, 0.9, 0.55], function (g) {
    g.box(0.18, 0.17, 0.27, PLASTIC, [0.66, 0.70, 0.52]);
    g.box(0.17, 0.02, 0.25, BLACK, [0.66, 0.795, 0.52]);
    g.cyl(0.016, 0.03, RED, [0.70, 0.815, 0.43], 'y');
    g.cyl(0.016, 0.03, BLACK, [0.70, 0.815, 0.61], 'y');
    g.box(0.05, 0.02, 0.07, RED, [0.70, 0.835, 0.43]);
  });

  // ---------- Cooling ----------
  part('mech_radiator', [1.25, 0, 0], function (g) {
    g.box(0.035, 0.36, 0.60, IRON, [1.66, 0.45, 0]);
    g.box(0.055, 0.40, 0.045, BLACK, [1.66, 0.45, 0.322]);
    g.box(0.055, 0.40, 0.045, BLACK, [1.66, 0.45, -0.322]);
    for (var i = 0; i < 11; i++) g.box(0.04, 0.004, 0.59, STEEL, [1.66, 0.30 + i * 0.03, 0]);
    g.box(0.016, 0.34, 0.62, ALU, [1.70, 0.44, 0]);                           // A/C condenser in front
    g.tube([[1.64, 0.60, -0.28], [1.54, 0.64, -0.20], [1.42, 0.58, -0.07], [1.31, 0.57, 0.0]], 0.022, RUBBER);
    g.tube([[1.64, 0.30, 0.28], [1.52, 0.25, 0.14], [1.43, 0.30, 0.09], [1.32, 0.45, 0.08]], 0.022, RUBBER);
  });

  part('mech_fan', [0.95, 0.7, 0], function (g) {
    g.ring(0.185, 0.012, BLACK, [1.55, 0.49, 0.055], 'x');
    for (var i = 0; i < 9; i++) {
      var a = i / 9 * Math.PI * 2;
      var b = g.box(0.012, 0.13, 0.065, PLASTIC, [1.55, 0.49 + Math.cos(a) * 0.105, 0.055 + Math.sin(a) * 0.105]);
      b.rotation.set(a, 0.45, 0, 'XYZ');
    }
    g.cyl(0.065, 0.055, ALU, [1.53, 0.49, 0.055], 'x');                        // viscous clutch
    g.cyl(0.02, 0.09, STEEL, [1.47, 0.50, 0.055], 'x');
  });

  part('mech_water_pump', [0.55, 0.65, 0.05], function (g) {
    g.cyl(0.075, 0.07, ALU, [1.30, 0.51, 0.055], 'x');
    g.cyl(0.024, 0.09, STEEL, [1.34, 0.51, 0.055], 'x');
    g.pulley(WP, 0.066, STEEL);
  });

  part('mech_thermostat', [0.25, 0.95, 0], function (g) {
    g.cyl(0.042, 0.05, ALU, [1.28, 0.60, 0.0], 'y');
    g.cyl(0.026, 0.07, BLACK, [1.31, 0.595, 0.0], 'x');
  });

  part('mech_coolant_tank', [0.35, 0.85, -0.35], function (g) {
    g.box(0.11, 0.11, 0.27, 0x45474b, [1.60, 0.63, -0.22]);
    g.cyl(0.036, 0.04, WHITE, [1.60, 0.705, -0.31], 'y');
    g.tube([[1.60, 0.58, -0.12], [1.55, 0.60, -0.05], [1.40, 0.56, 0.02], [1.30, 0.52, 0.04]], 0.012, RUBBER);
  });

  // ---------- Steering (recirculating-ball box on the left, linkage behind the front axle) ----------
  part('mech_steering_box', [0, 0.95, -0.95], function (g) {
    g.box(0.13, 0.11, 0.10, IRON, [1.02, 0.40, -0.45]);
    g.cyl(0.045, 0.13, IRON, [1.02, 0.34, -0.45], 'y');
    g.bar([1.0, 0.43, -0.44], [0.62, 0.62, -0.40], 0.018, STEEL);
    g.cyl(0.032, 0.05, RUBBER, [0.95, 0.455, -0.437], 'x');                    // shaft coupler
    g.bar([0.62, 0.62, -0.40], [0.12, 0.80, -0.36], 0.026, BLACK);             // column
    g.ring(0.18, 0.016, BLACK, [0.10, 0.807, -0.36], 'x').rotation.set(0, Math.PI / 2, 0);
    g.bar([0.11, 0.80, -0.53], [0.11, 0.80, -0.19], 0.012, STEEL);
    g.cyl(0.05, 0.035, BLACK, [0.11, 0.80, -0.36], 'x');
  });

  part('mech_steering_linkage', [-0.35, -0.45, 0], function (g) {
    g.bar([1.02, 0.28, -0.45], [0.96, 0.265, -0.39], 0.02, IRON);              // pitman arm
    g.box(0.07, 0.09, 0.06, IRON, [1.02, 0.31, 0.45]);                         // idler bracket
    g.bar([1.02, 0.265, 0.45], [0.96, 0.265, 0.39], 0.02, IRON);               // idler arm
    g.bar([0.96, 0.265, -0.39], [0.96, 0.265, 0.39], 0.016, STEEL);            // drag link
    g.bar([0.96, 0.265, -0.33], [1.08, 0.285, -0.66], 0.012, STEEL);           // tie rods
    g.bar([0.96, 0.265, 0.33], [1.08, 0.285, 0.66], 0.012, STEEL);
    [[-0.39, 0.96, 0.265], [0.39, 0.96, 0.265], [-0.66, 1.08, 0.285], [0.66, 1.08, 0.285]].forEach(function (q) {
      g.cyl(0.026, 0.035, RUBBER, [q[1], q[2], q[0]], 'y');
    });
    g.bar([0.93, 0.29, -0.08], [0.93, 0.29, 0.34], 0.021, BLACK);              // steering damper
  });

  // ---------- Brakes ----------
  var HY = 0.31;
  function disc(g, x, z, R, t) {
    var inward = z > 0 ? -1 : 1;
    if (t > 0.015) {                                                           // vented front disc
      g.cyl(R, t * 0.33, STEEL, [x, HY, z - t * 0.335], 'z');
      g.cyl(R, t * 0.33, STEEL, [x, HY, z + t * 0.335], 'z');
      g.cyl(R * 0.72, t * 0.4, IRON, [x, HY, z], 'z');
    } else g.cyl(R, t, STEEL, [x, HY, z], 'z');
    g.cyl(0.075, 0.055, IRON, [x, HY, z - inward * 0.028], 'z');
    for (var i = 0; i < 5; i++) {
      var a = i / 5 * Math.PI * 2;
      g.cyl(0.009, 0.014, BLACK, [x + Math.cos(a) * 0.052, HY + Math.sin(a) * 0.052, z - inward * 0.058], 'z');
    }
  }
  part('mech_brake_discs_front', [0.55, 0.55, 0], function (g) { disc(g, 1.2, 0.665, 0.144, 0.025); disc(g, 1.2, -0.665, 0.144, 0.025); });
  part('mech_brake_discs_rear', [-0.55, 0.55, 0], function (g) { disc(g, -1.2, 0.665, 0.139, 0.009); disc(g, -1.2, -0.665, 0.139, 0.009); });

  function caliper(g, x, z, dir, width) {
    var a0 = dir > 0 ? -0.62 : Math.PI - 0.62, pts = [];
    for (var i = 0; i <= 6; i++) {
      var a = a0 + i / 6 * 1.24;
      pts.push([x + Math.cos(a) * 0.128, HY + Math.sin(a) * 0.128, z]);
    }
    [-1, 1].forEach(function (s) {
      g.tube(pts.map(function (q) { return [q[0], q[1], z + s * width]; }), 0.021, GOLD);
    });
    g.tube(pts.map(function (q) { return [x + (q[0] - x) * 1.16, HY + (q[1] - HY) * 1.16, z]; }), 0.022, GOLD);
    g.cyl(0.032, 0.045, GOLD, [x + dir * 0.128, HY, z - (z > 0 ? 1 : -1) * (width + 0.012)], 'z');
  }
  part('mech_calipers_front', [0.95, 0.85, 0], function (g) { caliper(g, 1.2, 0.665, 1, 0.032); caliper(g, 1.2, -0.665, 1, 0.032); });
  part('mech_calipers_rear', [-0.95, 0.85, 0], function (g) { caliper(g, -1.2, 0.665, -1, 0.022); caliper(g, -1.2, -0.665, -1, 0.022); });

  part('mech_brake_booster', [-0.2, 0.95, -0.5], function (g) {
    g.cyl(0.115, 0.10, BLACK, [0.66, 0.73, -0.42], 'x');
    g.ring(0.115, 0.008, IRON, [0.66, 0.73, -0.42], 'x');
    g.bar([0.61, 0.73, -0.42], [0.46, 0.70, -0.42], 0.012, STEEL);
  });
  part('mech_master_cylinder', [0.3, 1.1, -0.5], function (g) {
    g.cyl(0.032, 0.15, ALU, [0.785, 0.73, -0.42], 'x');
    g.box(0.10, 0.065, 0.085, WHITE, [0.78, 0.805, -0.42]);
    g.cyl(0.024, 0.022, 0xc9b23a, [0.78, 0.848, -0.42], 'y');
  });
  part('mech_abs_unit', [0, 0.85, -0.95], function (g) {
    g.box(0.11, 0.10, 0.11, ALU, [0.77, 0.66, -0.59]);
    g.box(0.11, 0.09, 0.07, BLACK, [0.77, 0.66, -0.675]);
    [-0.03, 0, 0.03].forEach(function (d) {
      g.tube([[0.80, 0.73, -0.42 + d * 0.3], [0.86 + d, 0.76, -0.50], [0.77 + d, 0.715, -0.58]], 0.004, STEEL);
    });
  });

  // ---------- Front suspension: double wishbone, coil on the lower arm, separate shock ----------
  part('mech_front_arms', [0.35, -0.55, 0], function (g) {
    [-1, 1].forEach(function (s) {
      var z = function (v) { return s * v; };
      g.tube([[1.38, 0.24, z(0.36)], [1.23, 0.21, z(0.54)], [1.2, 0.21, z(0.645)]], 0.028, ARM);
      g.tube([[1.00, 0.24, z(0.36)], [1.14, 0.21, z(0.53)], [1.2, 0.21, z(0.645)]], 0.028, ARM);
      g.cyl(0.085, 0.016, ARM, [1.2, 0.215, z(0.49)], 'y');                    // spring seat
      g.tube([[1.31, 0.57, z(0.47)], [1.2, 0.55, z(0.62)], [1.07, 0.57, z(0.47)]], 0.017, ARM);
      [[1.38, 0.24, 0.36], [1.00, 0.24, 0.36], [1.31, 0.57, 0.47], [1.07, 0.57, 0.47]].forEach(function (q) {
        g.cyl(0.03, 0.055, RUBBER, [q[0], q[1], z(q[2])], 'x');
      });
      g.tube([[1.2, 0.21, z(0.645)], [1.18, 0.31, z(0.615)], [1.2, 0.43, z(0.62)], [1.2, 0.55, z(0.62)]], 0.026, IRON);
      g.cyl(0.028, 0.07, STEEL, [1.2, HY, z(0.63)], 'z');                      // stub axle
      g.bar([1.19, 0.30, z(0.62)], [1.08, 0.285, z(0.66)], 0.017, IRON);       // steering arm
    });
  });
  part('mech_front_springs', [0, 0.75, 0], function (g) {
    [-1, 1].forEach(function (s) {
      g.coil([1.2, 0.23, s * 0.49], [1.2, 0.61, s * 0.47], 0.062, 0.011, 7, 0x3d4046);
      g.cyl(0.072, 0.02, RUBBER, [1.2, 0.62, s * 0.47], 'y');
    });
  });
  part('mech_front_shocks', [0.45, 1.05, 0], function (g) {
    [-1, 1].forEach(function (s) {
      g.bar([1.12, 0.23, s * 0.56], [1.13, 0.55, s * 0.56], 0.03, 0x2f3134);
      g.bar([1.13, 0.55, s * 0.56], [1.135, 0.80, s * 0.55], 0.012, STEEL);
      g.cyl(0.032, 0.025, RUBBER, [1.135, 0.80, s * 0.55], 'y');
      g.cyl(0.022, 0.05, RUBBER, [1.12, 0.23, s * 0.56], 'x');
    });
  });

  // ---------- Rear suspension: multilink, coil and shock mounted separately ----------
  part('mech_rear_links', [-0.45, -0.45, 0], function (g) {
    [-1, 1].forEach(function (s) {
      var z = function (v) { return s * v; };
      // spring link (wide lower arm)
      g.tube([[-1.11, 0.27, z(0.33)], [-1.18, 0.21, z(0.50)], [-1.19, 0.21, z(0.62)]], 0.024, ARM);
      g.tube([[-1.30, 0.27, z(0.33)], [-1.23, 0.21, z(0.50)], [-1.21, 0.21, z(0.62)]], 0.024, ARM);
      g.ring(0.075, 0.013, ARM, [-1.205, 0.23, z(0.49)], 'y');
      g.bar([-1.14, 0.47, z(0.36)], [-1.17, 0.45, z(0.62)], 0.018, ARM);       // camber strut
      g.bar([-0.90, 0.33, z(0.44)], [-1.12, 0.37, z(0.62)], 0.020, ARM);       // thrust arm
      g.bar([-0.96, 0.43, z(0.39)], [-1.14, 0.43, z(0.62)], 0.017, ARM);       // pull (tension) arm
      g.bar([-1.40, 0.31, z(0.34)], [-1.32, 0.29, z(0.62)], 0.014, STEEL);     // track rod
      [[-1.11, 0.27, 0.33], [-1.30, 0.27, 0.33], [-0.90, 0.33, 0.44], [-0.96, 0.43, 0.39]].forEach(function (q) {
        g.cyl(0.028, 0.05, RUBBER, [q[0], q[1], z(q[2])], 'x');
      });
      g.ring(0.072, 0.03, IRON, [-1.2, HY, z(0.62)], 'z');                     // wheel carrier
      g.bar([-1.17, 0.45, z(0.62)], [-1.19, 0.21, z(0.62)], 0.028, IRON);
      g.bar([-1.12, 0.37, z(0.62)], [-1.32, 0.29, z(0.62)], 0.024, IRON);
    });
  });
  part('mech_rear_springs', [0, 0.8, 0], function (g) {
    [-1, 1].forEach(function (s) {
      g.coil([-1.205, 0.24, s * 0.49], [-1.205, 0.53, s * 0.47], 0.06, 0.012, 5, 0x3d4046);
      g.cyl(0.07, 0.025, RUBBER, [-1.205, 0.54, s * 0.47], 'y');
    });
  });
  part('mech_rear_shocks', [-0.6, 0.9, 0], function (g) {
    [-1, 1].forEach(function (s) {
      g.bar([-1.27, 0.23, s * 0.57], [-1.30, 0.55, s * 0.56], 0.029, 0x2f3134);
      g.bar([-1.30, 0.55, s * 0.56], [-1.33, 0.80, s * 0.55], 0.012, STEEL);
      g.cyl(0.03, 0.025, RUBBER, [-1.33, 0.80, s * 0.55], 'y');
      g.cyl(0.022, 0.05, RUBBER, [-1.27, 0.23, s * 0.57], 'z');
    });
  });

  part('mech_sway_bars', [0, -0.85, 0], function (g) {
    g.tube([[1.22, 0.24, -0.55], [1.40, 0.28, -0.50], [1.48, 0.28, -0.36], [1.48, 0.28, 0.36], [1.40, 0.28, 0.50], [1.22, 0.24, 0.55]], 0.013, BLACK, false, 0.15);
    g.tube([[-1.22, 0.23, -0.56], [-1.35, 0.40, -0.52], [-1.40, 0.45, -0.36], [-1.40, 0.45, 0.36], [-1.35, 0.40, 0.52], [-1.22, 0.23, 0.56]], 0.010, BLACK, false, 0.15);
  });

  // ---------- Fuel: tank behind the seats above the rear axle, pump and filter under the floor ahead of it ----------
  part('mech_fuel_tank', [-0.25, 1.15, 0], function (g) {
    g.box(0.22, 0.20, 0.92, 0x77726a, [-1.01, 0.62, 0]);
    g.box(0.16, 0.06, 0.56, 0x77726a, [-1.01, 0.50, 0]);
    g.cyl(0.055, 0.02, BLACK, [-1.125, 0.63, 0.22], 'x');                      // level sender access
    g.tube([[-1.05, 0.70, 0.44], [-1.15, 0.74, 0.60], [-1.36, 0.76, 0.76]], 0.026, BLACK);
    g.cyl(0.05, 0.02, BLACK, [-1.36, 0.76, 0.775], 'z');
  });
  part('mech_fuel_pump', [0.3, -0.7, 0.55], function (g) {
    g.cyl(0.034, 0.19, ALU, [-0.83, 0.255, 0.42], 'z');                        // pump
    g.cyl(0.052, 0.17, STEEL, [-0.73, 0.27, 0.43], 'z');                       // filter
    g.box(0.17, 0.014, 0.26, BLACK, [-0.78, 0.205, 0.43]);                     // protective cover
    g.tube([[-0.99, 0.52, 0.22], [-0.95, 0.34, 0.30], [-0.83, 0.255, 0.31]], 0.016, RUBBER);
    g.tube([[-0.83, 0.255, 0.53], [-0.78, 0.30, 0.56], [-0.73, 0.27, 0.53]], 0.010, RUBBER);
  });
  part('mech_charcoal_canister', [0.1, -0.75, 0.95], function (g) {
    g.box(0.20, 0.11, 0.14, BLACK, [-0.80, 0.33, 0.60]);
    g.cyl(0.024, 0.05, PLASTIC, [-0.80, 0.405, 0.57], 'y');
    g.tube([[-0.80, 0.43, 0.57], [-0.90, 0.48, 0.50], [-0.99, 0.55, 0.35]], 0.008, RUBBER);
  });
  part('mech_fuel_lines', [0, -0.95, 0.3], function (g) {
    [0.34, 0.37].forEach(function (z) {
      g.tube([[-0.73, 0.27, z], [-0.45, 0.20, z], [0.35, 0.19, z], [0.60, 0.30, z - 0.04], [0.68, 0.66, z - 0.12], [0.85, 0.70, -0.02], [0.90, 0.68, -0.13]], 0.0065, STEEL, false, 0.2);
    });
  });

  return { parts: parts };
});
