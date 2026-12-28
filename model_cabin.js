// SLK Explorer: cabin and vario roof geometry (2000 SLK 230, R170). Units metres, +x front, +y up, +z passenger (US).
// Shapes are approximations judged by eye from R170 photographs and workshop-manual drawings, not measured data.
(function () {
  var rig = null; // filled when the viewer builds the model

  function build(THREE) {
    var V = function (x, y, z) { return new THREE.Vector3(x, y, z || 0); };
    var parts = {};
    function mat(color, rough, metal, extra) {
      var p = { color: color, roughness: rough === undefined ? 0.7 : rough, metalness: metal || 0 };
      for (var k in extra) p[k] = extra[k];
      return new THREE.MeshStandardMaterial(p);
    }
    // every part gets its own material set
    function kit() {
      var c = {};
      function get(k, f) { return c[k] || (c[k] = f()); }
      return {
        leather: function () { return get('l', function () { return mat(0x1c1d20, 0.62, 0.02); }); },
        hide: function () { return get('h', function () { return mat(0xae1a20, 0.6, 0.02); }); }, // red upholstery
        trim: function () { return get('t', function () { return mat(0x121315, 0.8, 0.02); }); },
        grey: function () { return get('g', function () { return mat(0x55585e, 0.55, 0.2); }); },
        alu: function () { return get('a', function () { return mat(0xaeb3b9, 0.35, 0.7); }); },
        white: function () { return get('w', function () { return mat(0xe6e3d8, 0.45, 0.05); }); },
        red: function () { return get('r', function () { return mat(0xb3151b, 0.4, 0.1); }); },
        blue: function () { return get('b', function () { return mat(0x2d5fb5, 0.45, 0.2); }); },
        yellow: function () { return get('y', function () { return mat(0xd9b315, 0.5, 0.1); }); },
        tank: function () { return get('k', function () { return mat(0xd9d3b4, 0.35, 0.05, { transparent: true, opacity: 0.85 }); }); }
      };
    }
    function part(id, explode, fn) {
      var o = new THREE.Group(); o.name = id;
      fn(o, kit());
      parts[id] = { object: o, explode: explode };
      return o;
    }
    function add(o, g, m, x, y, z, rx, ry, rz) {
      var me = new THREE.Mesh(g, m);
      me.position.set(x || 0, y || 0, z || 0); me.rotation.set(rx || 0, ry || 0, rz || 0);
      o.add(me); return me;
    }
    function box(o, m, w, h, d, x, y, z, rz, rx) { return add(o, new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, 0, rz); }
    // box with rounded edges: side profile rounded in x-y, bevelled across z
    function pad(o, m, w, h, d, r, x, y, z, rz) {
      var s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r;
      s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI);
      s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
      var bev = Math.min(r * 0.6, d * 0.3);
      var g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.7, bevelOffset: -bev * 0.7, bevelSegments: 3, curveSegments: 6 });
      g.translate(0, 0, -(d - 2 * bev) / 2);
      return add(o, g, m, x, y, z, 0, 0, rz);
    }
    // side profile [[x,y],..] extruded from z0 to z1
    function slab(o, m, pts, z0, z1) {
      var s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
      s.closePath();
      var g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0 - 0.02, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelOffset: -0.008, bevelSegments: 2 });
      return add(o, g, m, 0, 0, z0 + 0.01);
    }
    function tube(o, m, pts, r) {
      var cv = new THREE.CatmullRomCurve3(pts.map(function (p) { return V(p[0], p[1], p[2]); }), false, 'centripetal');
      return add(o, new THREE.TubeGeometry(cv, Math.max(20, pts.length * 10), r, 8, false), m);
    }
    function cylX(o, m, r, len, x, y, z) { return add(o, new THREE.CylinderGeometry(r, r, len, 24), m, x, y, z, 0, 0, Math.PI / 2); }
    function cylY(o, m, r, len, x, y, z) { return add(o, new THREE.CylinderGeometry(r, r, len, 24), m, x, y, z); }
    function cylZ(o, m, r, len, x, y, z) { return add(o, new THREE.CylinderGeometry(r, r, len, 24), m, x, y, z, Math.PI / 2); }

    /* ---------- dashboard ---------- */
    part('cab_dashboard', V(0.75, 0.75, 0), function (o, k) {
      slab(o, k.leather(), [[0.50, 0.905], [0.30, 0.90], [0.24, 0.865], [0.255, 0.79], [0.34, 0.66], [0.50, 0.66]], -0.70, 0.70);
      // hood over the instruments
      var hood = add(o, new THREE.CylinderGeometry(0.19, 0.19, 0.14, 28, 1, true, -Math.PI / 2, Math.PI), k.leather(), 0.29, 0.875, -0.36, 0, 0, Math.PI / 2);
      hood.scale.set(0.55, 1, 1); hood.material.side = THREE.DoubleSide;
      // outer round vents, centre rectangular vents
      [-0.62, 0.62].forEach(function (z) {
        add(o, new THREE.TorusGeometry(0.048, 0.009, 10, 28), k.alu(), 0.245, 0.80, z, 0, Math.PI / 2, 0);
        [-0.02, 0, 0.02].forEach(function (d) { box(o, k.trim(), 0.01, 0.006, 0.08, 0.25, 0.80 + d, z); });
      });
      [-0.07, 0.07].forEach(function (z) {
        box(o, k.trim(), 0.02, 0.06, 0.12, 0.242, 0.835, z);
        [-0.018, 0, 0.018].forEach(function (d) { box(o, k.grey(), 0.008, 0.005, 0.11, 0.23, 0.835 + d, z); });
      });
      box(o, k.grey(), 0.008, 0.11, 0.40, 0.262, 0.75, 0.40, -0.2); // glovebox lid
    });

    part('cab_instrument_cluster', V(-0.1, 1.05, -0.35), function (o, k) {
      pad(o, k.trim(), 0.04, 0.13, 0.36, 0.015, 0.265, 0.855, -0.36);
      [[-0.475, 0.047], [-0.36, 0.062], [-0.245, 0.047]].forEach(function (g) {
        cylX(o, k.white(), g[1], 0.012, 0.242, 0.858, g[0]);
        add(o, new THREE.TorusGeometry(g[1], 0.006, 8, 32), k.alu(), 0.234, 0.858, g[0], 0, Math.PI / 2, 0);
        box(o, k.red(), 0.003, g[1] * 0.85, 0.004, 0.233, 0.858 + g[1] * 0.3, g[0] + g[1] * 0.25, 0, 0.7);
      });
    });

    /* ---------- steering wheel and column ---------- */
    part('cab_steering_wheel', V(-0.55, 0.75, -0.35), function (o, k) {
      var w = new THREE.Group(); w.position.set(0.09, 0.80, -0.36); w.rotation.z = -0.38; o.add(w);
      add(w, new THREE.TorusGeometry(0.175, 0.019, 14, 48), k.leather(), 0, 0, 0, 0, Math.PI / 2, 0);
      var hub = cylX(w, k.leather(), 0.078, 0.055, 0.005, -0.005, 0); hub.scale.set(0.95, 1, 1.12);
      add(w, new THREE.TorusGeometry(0.022, 0.003, 8, 24), k.alu(), -0.026, -0.005, 0, 0, Math.PI / 2, 0);
      [0, 1, 2].forEach(function (i) {
        var a = i * Math.PI * 2 / 3;
        box(w, k.alu(), 0.004, 0.02, 0.004, -0.027, -0.005 + Math.cos(a) * 0.01, Math.sin(a) * 0.01, 0, a);
      });
      [-1, 1].forEach(function (s) {
        box(w, k.leather(), 0.03, 0.045, 0.11, 0.008, 0.012, s * 0.11);
        box(w, k.leather(), 0.03, 0.12, 0.035, 0.008, -0.105, s * 0.055, 0, s * -0.3);
      });
      tube(o, k.trim(), [[0.12, 0.79, -0.36], [0.27, 0.73, -0.36], [0.46, 0.65, -0.36]], 0.035);
      tube(o, k.trim(), [[0.17, 0.77, -0.38], [0.16, 0.78, -0.50]], 0.012); // combination switch stalk
    });

    /* ---------- centre console, shifter, roof switch ---------- */
    part('cab_center_console', V(0, 1.15, 0), function (o, k) {
      slab(o, k.trim(), [[0.27, 0.80], [0.22, 0.79], [0.10, 0.555], [-0.20, 0.53], [-0.34, 0.575], [-0.66, 0.585], [-0.68, 0.36], [0.40, 0.36], [0.40, 0.66]], -0.14, 0.14);
      var stack = new THREE.Group(); stack.position.set(0.158, 0.675, 0); stack.rotation.z = -0.47; o.add(stack);
      box(stack, k.grey(), 0.014, 0.25, 0.235, 0, 0, 0);
      [-0.062, 0.062].forEach(function (z) { cylX(stack, k.alu(), 0.034, 0.022, -0.012, 0.075, z); cylX(stack, k.trim(), 0.022, 0.03, -0.012, 0.075, z); });
      box(stack, k.trim(), 0.012, 0.062, 0.18, -0.008, 0.0, 0);
      box(stack, k.alu(), 0.008, 0.022, 0.07, -0.015, 0.008, 0);
      for (var i = -3; i <= 3; i++) if (i) box(stack, k.trim(), 0.02, 0.036, 0.025, -0.01, -0.07, i * 0.031);
      add(stack, new THREE.ConeGeometry(0.018, 0.028, 3), k.red(), -0.018, -0.07, 0, 0, Math.PI / 2, 0);
      pad(o, k.leather(), 0.27, 0.06, 0.20, 0.025, -0.50, 0.60, 0); // armrest
      tube(o, k.trim(), [[-0.42, 0.515, -0.066], [-0.30, 0.545, -0.066], [-0.15, 0.567, -0.066]], 0.019); // parking brake: pivot rear, grip forward
    });

    part('cab_shifter', V(0, 1.5, 0), function (o, k) {
      // gate position and knob height triangulated from the car video frames (about 1-2 cm)
      box(o, k.grey(), 0.175, 0.010, 0.125, -0.038, 0.533, 0.010);
      [-0.024, 0.046].forEach(function (z) { box(o, k.alu(), 0.110, 0.004, 0.006, -0.043, 0.540, z); });
      [[0.008, -0.008], [-0.012, 0.006], [-0.030, 0.016], [-0.048, 0.006], [-0.066, 0.016], [-0.086, 0.028]].forEach(function (p) { box(o, k.trim(), 0.022, 0.004, 0.016, p[0], 0.539, p[1]); });
      tube(o, k.trim(), [[-0.005, 0.536, 0.008], [0.014, 0.625, 0.008]], 0.014);
      var knob = add(o, new THREE.SphereGeometry(0.030, 20, 14), k.leather(), 0.018, 0.642, 0.008); knob.scale.set(1.05, 1.1, 0.95);
      cylY(o, k.alu(), 0.017, 0.006, 0.019, 0.674, 0.008);
    });

    part('cab_roof_switch', V(0, 1.3, 0.35), function (o, k) {
      box(o, k.grey(), 0.085, 0.012, 0.05, -0.155, 0.543, 0.062, 0.05);
      box(o, k.trim(), 0.05, 0.02, 0.03, -0.155, 0.553, 0.062, 0.05);
      box(o, k.red(), 0.008, 0.004, 0.012, -0.138, 0.565, 0.062);
    });

    /* ---------- seats ---------- */
    function seat(id, s) {
      part(id, V(0, 0.95, s * 0.75), function (o, k) {
        var z = s * 0.375;
        pad(o, k.hide(), 0.50, 0.11, 0.34, 0.045, -0.31, 0.43, z, 0.09);
        [-1, 1].forEach(function (d) {
          pad(o, k.hide(), 0.50, 0.12, 0.08, 0.04, -0.31, 0.46, z + d * 0.20, 0.09);
          pad(o, k.hide(), 0.11, 0.46, 0.085, 0.04, -0.60, 0.67, z + d * 0.19, 0.27);
        });
        pad(o, k.hide(), 0.09, 0.52, 0.31, 0.035, -0.64, 0.68, z, 0.27);
        pad(o, k.hide(), 0.085, 0.17, 0.25, 0.035, -0.735, 0.955, z, 0.14);
        pad(o, k.trim(), 0.035, 0.54, 0.40, 0.015, -0.70, 0.66, z, 0.27); // backrest shell
        box(o, k.trim(), 0.55, 0.05, 0.36, -0.33, 0.335, z);
        tube(o, k.red(), [[-0.48, 0.42, z - s * 0.22], [-0.47, 0.52, z - s * 0.215]], 0.014); // belt buckle
      });
    }
    seat('cab_seat_driver', -1); seat('cab_seat_passenger', 1);

    /* ---------- door cards ---------- */
    part('cab_door_cards', V(0, 0.2, 0), function (o) {
      [-1, 1].forEach(function (s) {
        var k = kit(), g = new THREE.Group(); o.add(g);
        var z0 = s > 0 ? 0.70 : -0.735;
        slab(g, k.hide(), [[-0.74, 0.40], [0.38, 0.40], [0.40, 0.82], [-0.74, 0.83]], z0, z0 + 0.035);
        slab(g, k.trim(), [[-0.74, 0.83], [0.40, 0.82], [0.40, 0.88], [-0.10, 0.905], [-0.74, 0.90]], z0, z0 + 0.035);
        pad(g, k.trim(), 0.55, 0.055, 0.075, 0.025, -0.34, 0.63, s * 0.675, 0.03); // armrest
        tube(g, k.alu(), [[-0.08, 0.75, s * 0.69], [0.06, 0.755, s * 0.685]], 0.013); // pull handle
        cylZ(g, k.trim(), 0.085, 0.012, 0.20, 0.52, s * 0.695); // speaker
        add(g, new THREE.TorusGeometry(0.085, 0.006, 8, 30), k.grey(), 0.20, 0.52, s * 0.688);
        box(g, k.trim(), 0.60, 0.035, 0.02, -0.28, 0.84, s * 0.69);
      });
    });

    /* ---------- roll bars, rear shelf, luggage cover ---------- */
    part('cab_roll_bars', V(-0.15, 1.55, 0), function (o, k) {
      [-0.36, 0.36].forEach(function (z) {
        // tall black hoop behind each head restraint, set in a moulded pod that tails off rearward
        tube(o, k.trim(), [[-0.80, 0.90, z - 0.145], [-0.805, 1.03, z - 0.14], [-0.81, 1.095, z - 0.09], [-0.812, 1.115, z], [-0.81, 1.095, z + 0.09], [-0.805, 1.03, z + 0.14], [-0.80, 0.90, z + 0.145]], 0.033);
        [-0.145, 0.145].forEach(function (d) {
          slab(o, k.trim(), [[-1.03, 0.90], [-0.75, 0.90], [-0.765, 0.985], [-0.84, 0.985]], z + d - 0.04, z + d + 0.04);
        });
      });
    });

    var flaps = [];
    part('cab_rear_shelf', V(-0.3, 1.35, 0), function (o, k) {
      // ledge behind the seats, notched for the two cover hinges (roof_rear_cover_hinge_cover_* fill the notches)
      [[-0.65, -0.201], [-0.079, 0.079], [0.201, 0.65]].forEach(function (s) { box(o, k.trim(), 0.038, 0.025, s[1] - s[0], -0.784, 0.895, (s[0] + s[1]) / 2); });
      // tray under the cover, cut away for the cover links and, outboard, for the roof cylinders and side frames
      box(o, k.trim(), 0.27, 0.006, 0.21, -0.915, 0.858, 0);
      [-1, 1].forEach(function (s) {
        box(o, k.trim(), 0.27, 0.006, 0.39, -0.915, 0.858, s * 0.36);
        box(o, k.trim(), 0.05, 0.006, 0.06, -1.025, 0.858, s * 0.135);
        box(o, k.trim(), 0.165, 0.006, 0.095, -0.8625, 0.858, s * 0.6025);
      });
      // side ledges: front strip only, the flaps close the openings behind them
      [-0.585, 0.585].forEach(function (z) { box(o, k.trim(), 0.175, 0.02, 0.19, -0.8575, 0.882, z); });
      box(o, k.trim(), 0.025, 0.174, 1.30, -0.775, 0.797, 0); // wall behind the seats
      // outboard of the flaps, over the main mounts
      [-0.675, 0.675].forEach(function (z) { box(o, k.trim(), 0.31, 0.03, 0.035, -0.895, 0.918, Math.sign(z) * 0.69); });
    });

    part('cab_trunk_cover', V(-1.1, 0.75, 0), function (o, k) {
      cylZ(o, k.grey(), 0.028, 1.06, -1.18, 0.55, 0);
      box(o, k.trim(), 0.50, 0.008, 1.02, -1.44, 0.55, 0);
      cylZ(o, k.alu(), 0.009, 1.12, -1.69, 0.55, 0);
      box(o, k.trim(), 0.03, 0.018, 0.12, -1.71, 0.55, 0);
    });

    /* ---------- hydraulic system ---------- */
    part('cab_roof_pump', V(-0.6, 0.9, 0.9), function (o, k) {
      box(o, k.white(), 0.34, 0.015, 0.09, -1.42, 0.47, 0.70);
      box(o, k.white(), 0.02, 0.20, 0.09, -1.59, 0.57, 0.70);
      cylX(o, k.alu(), 0.052, 0.15, -1.34, 0.535, 0.70); // electric motor
      cylY(o, k.tank(), 0.042, 0.13, -1.50, 0.55, 0.70); // reservoir
      cylY(o, k.trim(), 0.016, 0.02, -1.50, 0.627, 0.70); // filler screw
      box(o, k.blue(), 0.075, 0.05, 0.075, -1.43, 0.615, 0.695); // solenoid valves
      cylX(o, k.grey(), 0.017, 0.035, -1.41, 0.655, 0.70);
      cylZ(o, k.red(), 0.01, 0.03, -1.55, 0.50, 0.655); // emergency release screw
      box(o, k.trim(), 0.05, 0.04, 0.04, -1.27, 0.61, 0.70); // pump relay
    });

    // a cylinder is a barrel plus a chromed rod, re-aimed between two points as the roof moves
    function ram(o, barrel, rod, r) {
      var b = add(o, new THREE.CylinderGeometry(r, r, 1, 16), barrel);
      var p = add(o, new THREE.CylinderGeometry(r * 0.5, r * 0.5, 1, 12), rod);
      var e1 = add(o, new THREE.SphereGeometry(r * 1.05, 12, 8), rod), e2 = add(o, new THREE.SphereGeometry(r * 0.9, 12, 8), rod);
      var up = V(0, 1, 0), d = V(0, 0, 0);
      return function (a, c, len) {
        d.subVectors(c, a); var L = d.length(); d.normalize();
        var bl = Math.min(len, L * 0.92);
        b.quaternion.setFromUnitVectors(up, d); p.quaternion.copy(b.quaternion);
        b.scale.y = bl; b.position.copy(a).addScaledVector(d, bl / 2);
        p.scale.y = L - bl * 0.5; p.position.copy(a).addScaledVector(d, bl * 0.5 + (L - bl * 0.5) / 2);
        e1.position.copy(a); e2.position.copy(c);
      };
    }
    var mainRams = [], lidRams = [], links = [], lockRam, lockGroup;
    part('cab_roof_cyl_main', V(-0.2, 1.75, 0), function (o, k) {
      [-0.665, 0.665].forEach(function (z) {
        box(o, k.grey(), 0.16, 0.09, 0.03, -1.05, 0.73, z); // main mount
        mainRams.push({ z: z, set: ram(o, k.grey(), k.alu(), 0.022) });
      });
    });
    part('cab_roof_cyl_trunk', V(-1.0, 1.25, 0), function (o, k) {
      [-0.625, 0.625].forEach(function (z) {
        box(o, k.grey(), 0.05, 0.05, 0.03, -1.45, 0.62, z);
        lidRams.push({ z: z, set: ram(o, k.grey(), k.alu(), 0.02) });
      });
    });
    part('cab_roof_cyl_lock', V(0.25, 1.95, 0), function (o, k) {
      lockGroup = new THREE.Group(); o.add(lockGroup);
      lockRam = ram(lockGroup, k.grey(), k.alu(), 0.016);
      tube(lockGroup, k.alu(), [[-0.17, 1.215, -0.45], [-0.17, 1.235, 0], [-0.17, 1.215, 0.45]], 0.007); // rods to the two catches
      [-0.45, 0.45].forEach(function (z) {
        box(lockGroup, k.alu(), 0.05, 0.018, 0.035, -0.16, 1.212, z);
        add(lockGroup, new THREE.TorusGeometry(0.018, 0.005, 8, 20, Math.PI * 1.4), k.yellow(), -0.13, 1.20, z, 0, 0, -1.2);
      });
    });
    part('cab_roof_linkage', V(0, 2.2, 0), function (o, k) {
      [-0.555, 0.555].forEach(function (z) {
        var rear = new THREE.Group(), front = new THREE.Group(); o.add(rear, front);
        tube(rear, k.alu(), [[-1.12, 0.96, z * 1.14], [-0.93, 1.11, z * 1.04], [-0.76, 1.19, z * 0.98]], 0.014);
        cylZ(rear, k.grey(), 0.026, 0.035, -1.12, 0.96, z * 1.14);
        tube(front, k.alu(), [[-0.76, 1.19, z * 0.98], [-0.50, 1.213, z * 0.96], [-0.19, 1.19, z * 0.95]], 0.012);
        cylZ(front, k.grey(), 0.022, 0.035, -0.76, 1.19, z * 0.98);
        links.push({ rear: rear, front: front });
      });
    });
    part('cab_roof_lines', V(-0.9, 1.0, -0.45), function (o, k) {
      var run = function (pts) { tube(o, k.trim(), pts, 0.006); };
      var P = [-1.43, 0.64, 0.68];
      run([P, [-1.45, 0.66, 0.66], [-1.45, 0.60, 0.625]]); // right trunk ram
      run([P, [-1.55, 0.49, 0.55], [-1.62, 0.48, 0], [-1.55, 0.50, -0.55], [-1.45, 0.60, -0.625]]); // left trunk ram
      run([P, [-1.22, 0.70, 0.69], [-1.05, 0.74, 0.665]]); // right roof ram
      run([P, [-1.15, 0.50, 0.55], [-1.13, 0.50, -0.45], [-1.05, 0.74, -0.665]]); // left roof ram
      run([P, [-1.18, 0.80, 0.69], [-1.10, 0.90, 0.66], [-1.10, 0.95, 0.62]]); // up to the front latch circuit
    });
    part('cab_roof_switches', V(0.55, 1.7, 0), function (o, k) {
      [[-1.55, 0.78, -0.69], [-1.55, 0.78, 0.69],   // trunk lid closed/locked, both wheelhouses
       [-1.12, 0.84, 0.66],                          // trunk lid open
       [-1.00, 0.80, 0.685],                         // roof open/lowered, right main mount
       [-1.20, 0.60, 0.72],                          // luggage cover closed
       [0.0, 1.20, 0.36],                            // roof closed, right catch on windshield header
       [-1.75, 0.90, 0]                              // trunk lid rotary tumbler
      ].forEach(function (p) {
        box(o, k.trim(), 0.035, 0.025, 0.025, p[0], p[1], p[2]);
        cylY(o, k.yellow(), 0.006, 0.014, p[0], p[1] + 0.018, p[2]);
      });
    });

    /* ---------- pedals, fuses, modules ---------- */
    part('cab_pedals', V(0.45, -0.05, -0.85), function (o, k) {
      tube(o, k.grey(), [[0.56, 0.62, -0.39], [0.54, 0.50, -0.39], [0.50, 0.41, -0.39]], 0.011);
      box(o, k.trim(), 0.025, 0.06, 0.13, 0.49, 0.40, -0.39, -0.45);
      box(o, k.trim(), 0.025, 0.14, 0.055, 0.53, 0.37, -0.24, -0.55);
      tube(o, k.grey(), [[0.58, 0.50, -0.24], [0.54, 0.40, -0.24]], 0.009);
    });
    part('cab_fuse_dash', V(0.1, 0.25, -1.05), function (o, k) {
      box(o, k.trim(), 0.10, 0.085, 0.025, 0.34, 0.77, -0.715);
      for (var i = 0; i < 6; i++) box(o, i % 2 ? k.red() : k.blue(), 0.01, 0.028, 0.008, 0.31 + i * 0.012, 0.77, -0.731);
    });
    part('cab_fuse_trunk', V(-1.25, 0.45, 0.9), function (o, k) {
      box(o, k.trim(), 0.13, 0.07, 0.06, -1.70, 0.66, 0.66);
      for (var i = 0; i < 4; i++) box(o, i % 2 ? k.yellow() : k.red(), 0.014, 0.012, 0.035, -1.745 + i * 0.03, 0.70, 0.66);
    });
    part('cab_airbag_module', V(0.2, 1.8, -0.2), function (o, k) {
      box(o, k.alu(), 0.14, 0.04, 0.11, 0.17, 0.45, 0);
      box(o, k.yellow(), 0.035, 0.03, 0.07, 0.26, 0.45, 0);
    });
    part('cab_roof_module', V(0.6, 1.0, 0.7), function (o, k) {
      box(o, k.grey(), 0.20, 0.045, 0.14, 0.67, 0.83, 0.56);
      box(o, k.white(), 0.04, 0.035, 0.12, 0.56, 0.83, 0.56);
    });

    rig = { THREE: THREE, flaps: flaps, mainRams: mainRams, lidRams: lidRams, links: links, lockRam: lockRam, lockGroup: lockGroup };
    pose(0);
    return { parts: parts };
  }

  /* ---------- kinematics ---------- */
  var B0 = { x: -1.131, y: 0.895 }, J0 = { x: -0.76, y: 1.195 };
  var LID = { x: -1.9, y: 0.86 };
  function seg(t, a, b) { var u = Math.min(Math.max((t - a) / (b - a), 0), 1); return u * u * (3 - 2 * u); }
  function rot(x, y, a) { return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) }; }

  // Motion traced frame by frame from fixed-camera footage of an R170 SLK 230 (research/roof-motion.md).
  // Rear window section: one rotation about a fixed pivot. Front shell: stays level, riding the joint.
  // Lid: one rotation about an axis low at the tail. All run at constant speed.
  var ROOF_SWING = 150 * Math.PI / 180, LID_SWING = 36 * Math.PI / 180;
  var JOINT = { x: 0.407, y: 0.324 };          // tracked joint relative to the pivot, closed
  var LID_AXIS = { x: -2.0, y: 0.37 };
  function lin(t, a, b) { return Math.min(Math.max((t - a) / (b - a), 0), 1); }
  function motion(t) {
    var p = lin(t, 0.37, 0.73), dth = ROOF_SWING * p;
    var k = rot(JOINT.x, JOINT.y, dth), J = { x: J0.x + k.x - JOINT.x, y: J0.y + k.y - JOINT.y };
    var up = lin(t, 0.16, 0.35) - lin(t, 0.76, 0.96), a = LID_SWING * up;
    var dx = LID_AXIS.x - LID.x, dy = LID_AXIS.y - LID.y, d = rot(dx, dy, a);
    return { p: p, dth: dth, J: J, up: up, lidA: a, lidShift: dx - d.x, lidLift: dy - d.y };
  }

  function state(t) {
    var m = motion(t);
    return {
      p: m.p, B: B0, J: m.J, dth: m.dth,
      front: { x: m.J.x - J0.x, y: m.J.y - J0.y },
      tilt: 0,
      lidAngle: m.lidA, lidShift: m.lidShift, lidLift: m.lidLift,
      doorGlass: -0.33 * seg(t, 0.02, 0.10),
      quarterGlass: -0.25 * seg(t, 0.40, 0.55),
      shelf: seg(t, 0.34, 0.40) - seg(t, 0.79, 0.83),
      latch: seg(t, 0.10, 0.16)
    };
  }

  // exterior parts are optional; remember where the viewer put them when closed
  function move(parts, id, fn) {
    var o = parts && parts[id] && parts[id].object;
    if (!o) return;
    var h = o.userData.slkHome || (o.userData.slkHome = { p: o.position.clone(), rz: o.rotation.z });
    fn(o, h);
  }

  function pose(t, parts) {
    if (!rig) return;
    var T = rig.THREE, s = state(t);
    var V = function (x, y, z) { return new T.Vector3(x, y, z); };

    move(parts, 'ext_roof_front', function (o, h) {
      var r = rot(h.p.x - J0.x, h.p.y - J0.y, s.tilt);
      o.position.set(s.J.x + r.x, s.J.y + r.y, h.p.z); o.rotation.z = h.rz + s.tilt;
    });
    move(parts, 'ext_roof_rear', function (o, h) {
      var r = rot(h.p.x - B0.x, h.p.y - B0.y, s.dth);
      o.position.set(s.B.x + r.x, s.B.y + r.y, h.p.z); o.rotation.z = h.rz + s.dth;
    });
    move(parts, 'ext_trunk_lid', function (o, h) {
      var r = rot(h.p.x - LID.x, h.p.y - LID.y, s.lidAngle);
      o.position.set(LID.x + s.lidShift + r.x, LID.y + s.lidLift + r.y, h.p.z); o.rotation.z = h.rz + s.lidAngle;
    });
    // lamps and lock hardware bolted to the lid travel with it
    ['elec_third_brake_lamp', 'elec_third_brake_lamp_support', 'elec_licence_lamp', 'elec_licence_lamp_bulb', 'body_trunk_lock_cylinder', 'body_trunk_lock_rod', 'body_trunk_lock_actuator', 'body_trunk_recessed_handle', 'trim_trunk_lid_lining'].forEach(function (id) {
      move(parts, id, function (o, h) {
        var r = rot(h.p.x - LID.x, h.p.y - LID.y, s.lidAngle);
        o.position.set(LID.x + s.lidShift + r.x, LID.y + s.lidLift + r.y, h.p.z); o.rotation.z = h.rz + s.lidAngle;
      });
    });
    ['ext_window_left', 'ext_window_right'].forEach(function (id) {
      move(parts, id, function (o, h) { o.position.y = h.p.y + s.doorGlass; });
    });
    move(parts, 'ext_quarter_glass', function (o, h) { o.position.y = h.p.y + s.quarterGlass; });

    rig.flaps.forEach(function (f) { f.rotation.z = -1.15 * s.shelf; }); // flaps lift at their rear end

    rig.mainRams.forEach(function (m) {
      var r = rot(0.12, 0.06, s.dth);
      m.set(V(-1.02, 0.72, m.z), V(s.B.x + r.x, s.B.y + r.y, m.z), 0.19);
    });
    rig.lidRams.forEach(function (m) {
      var r = rot(0.2, 0.03, s.lidAngle);
      m.set(V(-1.45, 0.62, m.z), V(LID.x + s.lidShift + r.x, LID.y + s.lidLift + r.y, m.z), 0.24);
    });
    rig.links.forEach(function (l) {
      var r = rot(-B0.x, -B0.y, s.dth);
      l.rear.position.set(s.B.x + r.x, s.B.y + r.y, 0); l.rear.rotation.z = s.dth;
      var f = rot(-J0.x, -J0.y, s.tilt);
      l.front.position.set(s.J.x + f.x, s.J.y + f.y, 0); l.front.rotation.z = s.tilt;
    });
    var g = rot(-J0.x, -J0.y, s.tilt);
    rig.lockGroup.position.set(s.J.x + g.x, s.J.y + g.y, 0); rig.lockGroup.rotation.z = s.tilt;
    rig.lockRam(V(-0.36, 1.235, 0.08), V(-0.22 + 0.05 * s.latch, 1.232, 0.08), 0.09);
  }

  (window.SLK_MODELS = window.SLK_MODELS || []).push(build);

  (window.SLK_ANIMATIONS = window.SLK_ANIMATIONS || []).push({
    id: 'vario_roof',
    name: 'Vario roof (lower / raise)',
    steps: [
      { t0: 0.00, t1: 0.02, text: 'Closed and locked. To start: parking brake on, key in position 2, car stationary, trunk lid shut, luggage cover hooked closed, nothing on the rear shelf. Hold the roof switch.' },
      { t0: 0.02, t1: 0.10, text: 'Switch lamp lights. Door windows lower.' },
      { t0: 0.10, t1: 0.16, text: 'Hydraulic latches release the roof from the windshield header and the frame catches in the trunk (exact order relative to the lid is not confirmed).' },
      { t0: 0.16, t1: 0.35, text: 'The two trunk cylinders tip the trunk lid open rearward.' },
      { t0: 0.35, t1: 0.75, text: 'The two roof cylinders fold the hardtop back: rear window section turns over about its hinge, front shell stays level and comes to rest on top. Rear shelf flaps open and rear quarter windows lower.' },
      { t0: 0.75, t1: 0.83, text: 'The shelf behind the roll bars closes.' },
      { t0: 0.83, t1: 0.98, text: 'Trunk lid closes and locks.' },
      { t0: 0.98, t1: 1.00, text: 'Switch lamp goes out: finished. Raising runs this in reverse and ends with the roof locking to the header.' }
    ],
    set: function (t, parts) { pose(Math.min(Math.max(t, 0), 1), parts); }
  });
})();
