/* SLK Explorer: rear suspension, brakes (front and rear), parking brake and ABS/ESP, one clickable part
   per entry of research/rear_brakes.json (subframe mounts, diff mount and axle nuts live in the driveline files).
   Load AFTER model.js and the other model_*.js files. Metres. +x front, +y up, +z right.
   Shapes, sizes and routing are illustrative, not measurements. No web images are used. */
(function () {
  'use strict';

  // Old stand-in ids replaced here, and what stands for each in the moving systems.
  function LR(stem) { return [stem + '_left', stem + '_right']; }
  var REPLACED = {
    mech_brake_discs_front: LR('brk_front_disc'),
    mech_brake_discs_rear: LR('brk_rear_disc'),
    mech_calipers_front: LR('brk_front_caliper').concat(LR('brk_front_caliper_carrier'), ['brk_front_pads']),
    mech_calipers_rear: LR('brk_rear_caliper').concat(['brk_rear_pads']),
    mech_master_cylinder: ['brk_master_cylinder', 'brk_brake_fluid_reservoir', 'brk_brake_reservoir_cap'],
    mech_brake_booster: ['brk_brake_booster'],
    mech_abs_unit: ['brk_abs_hydraulic_unit'],
    mech_rear_links: [].concat(LR('rr_rear_spring_link'), LR('rr_rear_camber_strut'), LR('rr_rear_pull_strut'), LR('rr_rear_thrust_arm'), LR('rr_rear_track_rod'), LR('rr_rear_wheel_carrier')),
    mech_rear_springs: LR('rr_rear_spring'),
    mech_rear_shocks: LR('rr_rear_shock'),
    control_arm_bushings_rear: ['rr_bush_spring_link_inner', 'rr_bush_spring_link_outer', 'rr_bush_link_124', 'rr_bush_link_201', 'rr_rear_supporting_joint']
  };

  // Remove some meshes of an old shape that covers more than we replace. test(centre, mesh) -> true to drop.
  function prune(THREE, object, test) {
    if (!object) return;
    object.updateMatrixWorld(true);
    var drop = [];
    object.traverse(function (o) {
      if (!o.isMesh) return;
      var c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
      if (test(c, o)) drop.push(o);
    });
    drop.forEach(function (o) { o.parent.remove(o); });
  }

  function strip(THREE, result) {
    if (!result || !result.parts) return result;
    var p = result.parts;
    Object.keys(REPLACED).forEach(function (id) {
      if (!p[id]) return;
      if (p[id].object && p[id].object.parent) p[id].object.parent.remove(p[id].object);
      delete p[id];
    });
    var rear = function (c) { return c.x < -0.6; };
    // these keep their front halves
    if (p.mech_sway_bars) prune(THREE, p.mech_sway_bars.object, rear);
    if (p.sway_bar_bushings) prune(THREE, p.sway_bar_bushings.object, rear);
    if (p.cab_pedals) prune(THREE, p.cab_pedals.object, function (c) { return c.z < -0.3; });
    if (p.cab_center_console) prune(THREE, p.cab_center_console.object, function (c, m) { return m.geometry.type === 'TubeGeometry' && c.z < -0.08; });
    if (result.root) {
      var chassis = result.root.getObjectByName('chassis');
      // the grey rear subframe saddle is replaced by rr_rear_subframe_carrier
      if (chassis) prune(THREE, chassis, function (c) { return c.x < -0.85 && c.x > -1.6; });
    }
    if (result.body) {
      var wheels = result.body.getObjectByName('wheels');
      // plain disc inside each simple wheel
      if (wheels) prune(THREE, wheels, function (c, m) { return m.geometry.type === 'CylinderGeometry' && Math.abs(m.geometry.parameters.radiusTop - 0.14) < 1e-6; });
    }
    return result;
  }
  if (typeof window.buildModel === 'function') {
    var base = window.buildModel;
    window.buildModel = function (THREE) { return strip(THREE, base(THREE)); };
  }
  window.SLK_MODELS = (window.SLK_MODELS || []).map(function (f) {
    return typeof f === 'function' ? function (THREE) { return strip(THREE, f(THREE)); } : f;
  });

  function retargetFlows() {
    (window.SLK_FLOWS || []).forEach(function (flow) {
      function swap(list) {
        if (!list) return list;
        return list.reduce(function (out, id) { return out.concat(REPLACED[id] || [id]); }, []);
      }
      flow.keep = swap(flow.keep);
      (flow.steps || []).forEach(function (s) { if (s.parts) s.parts = swap(s.parts); });
    });
  }

  window.SLK_MODELS.push(function (THREE) {
    retargetFlows();
    var PI = Math.PI, parts = {}, HY = 0.31;
    var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
    var UP = V(0, 1, 0);
    var COL = {
      steel: [0x9aa0a6, 0.7, 0.35], disc: [0x8b9096, 0.65, 0.4], iron: [0x5c6066, 0.5, 0.6], arm: [0x767b83, 0.55, 0.45],
      alu: [0xb9bec4, 0.55, 0.45], black: [0x222427, 0.3, 0.6], rubber: [0x2e2e31, 0, 0.9], gold: [0xb99a55, 0.55, 0.45],
      white: [0xdedcd0, 0.05, 0.6], yellow: [0xc9b23a, 0.2, 0.5], red: [0xb3362c, 0.2, 0.5], pad: [0x6b4a3a, 0.1, 0.85],
      zinc: [0xc4c2b4, 0.65, 0.4], blue: [0x3f648c, 0.3, 0.5], copper: [0xb08a6a, 0.7, 0.4], spring: [0x454a52, 0.6, 0.45]
    };

    // part(id, explode, build): group with its own materials.
    function part(id, ex, build) {
      var group = new THREE.Group(), cache = {};
      group.name = id;
      function mat(n) {
        if (!cache[n]) cache[n] = new THREE.MeshStandardMaterial({ color: COL[n][0], metalness: COL[n][1], roughness: COL[n][2], side: THREE.DoubleSide });
        return cache[n];
      }
      var k = {
        mesh: function (geo, n, p) {
          var m = new THREE.Mesh(geo, mat(n));
          if (p) m.position.set(p[0], p[1], p[2]);
          group.add(m);
          return m;
        },
        box: function (n, sx, sy, sz, p) { return k.mesh(new THREE.BoxGeometry(sx, sy, sz), n, p); },
        cyl: function (n, r, len, axis, p, seg) {
          var g = new THREE.CylinderGeometry(r, r, len, seg || 18);
          if (axis === 'x') g.rotateZ(-PI / 2); else if (axis === 'z') g.rotateX(PI / 2);
          return k.mesh(g, n, p);
        },
        rod: function (n, a, b, r) {
          var A = V(a[0], a[1], a[2]), d = V(b[0], b[1], b[2]).sub(A);
          var m = k.mesh(new THREE.CylinderGeometry(r, r, d.length(), 10), n);
          m.position.copy(A).addScaledVector(d, 0.5);
          m.quaternion.setFromUnitVectors(UP, d.normalize());
          return m;
        },
        tube: function (n, pts, r) {
          var c = new THREE.CatmullRomCurve3(pts.map(function (q) { return V(q[0], q[1], q[2]); }), false, 'centripetal');
          return k.mesh(new THREE.TubeGeometry(c, Math.min(Math.max(16, pts.length * 9), 80), r, 7, false), n);
        },
        // flat ring (washer) with thickness, facing z
        ring: function (n, ro, ri, t, p) {
          var h = t / 2;
          var g = new THREE.LatheGeometry([[ri, -h], [ro, -h], [ro, h], [ri, h], [ri, -h]].map(function (q) { return new THREE.Vector2(q[0], q[1]); }), 36);
          g.rotateX(PI / 2);
          return k.mesh(g, n, p);
        },
        // arc band around the z axis, between radii, from angle a0 to a1
        arc: function (n, ro, ri, a0, a1, t, p) {
          var s = new THREE.Shape();
          s.absarc(0, 0, ro, a0, a1, false);
          s.absarc(0, 0, ri, a1, a0, true);
          var g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 14 });
          g.translate(0, 0, -t / 2);
          return k.mesh(g, n, p);
        },
        // rubber bush with steel sleeve; axis x, y or z
        bush: function (p, r, len, axis) {
          k.cyl('rubber', r, len, axis, p);
          k.cyl('zinc', r * 0.45, len * 1.15, axis, p, 10);
        },
        coil: function (n, a, b, R, wire, turns) {
          var A = V(a[0], a[1], a[2]), d = V(b[0], b[1], b[2]).sub(A), len = d.length();
          var q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
          var pts = [], N = Math.round(turns * 12);
          for (var i = 0; i <= N; i++) {
            var t = i / N, an = t * turns * PI * 2;
            pts.push(V(R * Math.cos(an), t * len, R * Math.sin(an)).applyQuaternion(q).add(A));
          }
          return k.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N * 2, wire, 6, false), n);
        }
      };
      build(k);
      parts[id] = { object: group, explode: V(ex[0], ex[1], ex[2]) };
    }

    // both sides: s = -1 left, +1 right
    function sides(stem, ex, build) {
      [['_left', -1], ['_right', 1]].forEach(function (a) {
        var s = a[1];
        part(stem + a[0], [ex[0], ex[1], ex[2] * s], function (k) { build(k, s, function (p) { return [p[0], p[1], p[2] * s]; }); });
      });
    }

    var FX = 1.2, RX = -1.2;

    /* ---------------------------------------------------------- front brakes */
    sides('brk_front_disc', [0.55, 0.25, 0.55], function (k, s) {
      var z = 0.655 * s;
      k.ring('disc', 0.144, 0.078, 0.008, [FX, HY, z - 0.0085]);
      k.ring('disc', 0.144, 0.078, 0.008, [FX, HY, z + 0.0085]);
      for (var i = 0; i < 18; i++) {
        var a = i / 18 * PI * 2;
        k.box('iron', 0.045, 0.006, 0.009, [FX + Math.cos(a) * 0.112, HY + Math.sin(a) * 0.112, z]).rotation.z = a;
      }
      k.ring('iron', 0.082, 0.066, 0.046, [FX, HY, z + 0.022 * s]);
      k.ring('iron', 0.072, 0.033, 0.009, [FX, HY, z + 0.044 * s]);
      for (i = 0; i < 5; i++) {
        a = i / 5 * PI * 2 + 0.3;
        k.cyl('black', 0.0075, 0.011, 'z', [FX + Math.cos(a) * 0.052, HY + Math.sin(a) * 0.052, z + 0.045 * s], 10);
      }
    });
    sides('brk_front_splash_shield', [0.45, 0.45, 0.25], function (k, s) {
      k.arc('zinc', 0.155, 0.055, PI * 0.28, PI * 1.72, 0.003, [FX, HY, 0.622 * s]);
    });
    sides('brk_front_caliper_carrier', [0.85, 0.45, 0.6], function (k, s) {
      var z = 0.655 * s;
      [-0.05, 0.05].forEach(function (dy) {
        // bridge passes outside the disc and pads; kept 2 mm inside the caliper's side faces so they never share a plane
        k.box('iron', 0.011, 0.018, 0.071, [FX + 0.1465, HY + dy, z]);
        k.box('iron', 0.046, 0.018, 0.010, [FX + 0.121, HY + dy, z - 0.031 * s]);   // arm out to the bridge, inboard of the disc
        k.cyl('zinc', 0.009, 0.022, 'z', [FX + 0.098, HY + dy, z - 0.035 * s], 8);
      });
      k.box('iron', 0.022, 0.115, 0.012, [FX + 0.096, HY, z - 0.032 * s]);
    });
    part('brk_front_caliper_guide_pins', [1.05, 0.75, 0], function (k) {
      [-1, 1].forEach(function (s) {
        [-0.062, 0.062].forEach(function (dy) {
          k.cyl('zinc', 0.0065, 0.062, 'z', [FX + 0.128, HY + dy, s * 0.632], 10);
          k.cyl('black', 0.011, 0.014, 'z', [FX + 0.128, HY + dy, s * 0.601], 6);
        });
      });
    });
    sides('brk_front_caliper', [1.15, 0.45, 0.6], function (k, s) {
      var z = 0.655 * s;
      k.arc('gold', 0.163, 0.146, -0.42, 0.42, 0.075, [FX, HY, z]);
      k.arc('gold', 0.163, 0.105, -0.34, 0.34, 0.018, [FX, HY, z + 0.036 * s]);
      k.arc('gold', 0.163, 0.098, -0.34, 0.34, 0.012, [FX, HY, z - 0.04 * s]);
      k.cyl('gold', 0.033, 0.045, 'z', [FX + 0.118, HY, z - 0.062 * s]);
      k.cyl('steel', 0.006, 0.02, 'x', [FX + 0.175, HY + 0.05, z - 0.035 * s], 8);
    });
    part('brk_front_pads', [1.45, 0.2, 0], function (k) {
      [-1, 1].forEach(function (s) {
        [-1, 1].forEach(function (side) {
          var z = s * 0.655 + side * 0.0175;
          k.arc('pad', 0.14, 0.092, -0.4, 0.4, 0.009, [FX, HY, z]);
          k.arc('steel', 0.145, 0.09, -0.43, 0.43, 0.004, [FX, HY, z + side * 0.0065]);
        });
      });
    });
    sides('brk_front_wear_sensor', [1.4, 0.65, 0.35], function (k, s) {
      k.box('white', 0.012, 0.018, 0.014, [FX + 0.11, HY + 0.062, 0.632 * s]);
      k.tube('yellow', [[FX + 0.11, HY + 0.07, 0.63 * s], [FX + 0.13, HY + 0.12, 0.60 * s], [FX + 0.09, HY + 0.16, 0.575 * s]], 0.004);
    });
    sides('brk_front_wear_harness', [0.55, 1.0, 0.25], function (k, s, m) {
      k.tube('blue', [[1.29, 0.47, 0.575], [1.22, 0.53, 0.54], [1.08, 0.56, 0.50]].map(m), 0.0045);
      k.box('white', 0.02, 0.016, 0.02, m([1.29, 0.47, 0.575]));
    });

    /* ---------------------------------------------------------- front hoses, sensors */
    sides('brk_front_brake_hose', [0.7, 0.65, 0.5], function (k, s, m) {
      k.tube('rubber', [[1.08, 0.50, 0.50], [1.17, 0.48, 0.54], [1.27, 0.40, 0.57], [1.33, 0.33, 0.60]].map(m), 0.0085);
      k.cyl('zinc', 0.01, 0.02, 'x', m([1.08, 0.50, 0.50]), 6);
      k.cyl('zinc', 0.012, 0.016, 'z', m([1.33, 0.33, 0.60]), 6);
    });
    sides('brk_front_hose_bracket', [0.4, 0.9, 0.55], function (k, s, m) {
      k.box('zinc', 0.04, 0.004, 0.035, m([1.18, 0.475, 0.54]));
      k.rod('zinc', m([1.18, 0.475, 0.54]), m([1.203, 0.44, 0.586]), 0.005);       // foot on the knuckle
    });
    sides('brk_front_wheel_speed_sensor', [0.2, 0.75, 0.75], function (k, s, m) {
      // seated in the knuckle flange, tip just short of the hub's toothed rotor
      k.cyl('black', 0.009, 0.046, 'z', m([1.174, 0.348, 0.620]), 10);
      k.tube('black', [[1.174, 0.348, 0.599], [1.13, 0.44, 0.55], [1.09, 0.54, 0.54], [0.99, 0.62, 0.50]].map(m), 0.0045);
      k.box('black', 0.022, 0.018, 0.02, m([0.99, 0.62, 0.50]));
    });
    sides('brk_front_speed_sensor_bracket', [0, 1.05, 0.6], function (k, s, m) {
      [[1.13, 0.44, 0.55], [1.09, 0.54, 0.54]].forEach(function (p) {
        k.box('zinc', 0.024, 0.016, 0.02, m(p));
        k.box('zinc', 0.01, 0.004, 0.035, m([p[0], p[1] + 0.01, p[2] - 0.012]));
      });
    });

    /* ---------------------------------------------------------- rear brakes */
    sides('brk_rear_disc', [-0.45, 0.25, 0.7], function (k, s) {
      var z = 0.655 * s;
      k.ring('disc', 0.139, 0.092, 0.01, [RX, HY, z]);
      k.ring('iron', 0.095, 0.085, 0.05, [RX, HY, z + 0.02 * s]);   // drum hat for the parking shoes
      k.ring('iron', 0.092, 0.034, 0.008, [RX, HY, z + 0.044 * s]);
      for (var i = 0; i < 5; i++) {
        var a = i / 5 * PI * 2 + 0.3;
        k.cyl('black', 0.0075, 0.01, 'z', [RX + Math.cos(a) * 0.052, HY + Math.sin(a) * 0.052, z + 0.045 * s], 10);
      }
    });
    sides('brk_rear_backing_plate', [-0.35, 0.35, 0.35], function (k, s) {
      var z = 0.626 * s;
      k.arc('zinc', 0.151, 0.052, -PI * 0.72, PI * 0.72, 0.004, [RX, HY, z]);
      k.ring('iron', 0.06, 0.048, 0.012, [RX, HY, z]);
    });
    sides('brk_rear_caliper', [-1.05, 0.45, 0.6], function (k, s) {
      var z = 0.655 * s, a0 = PI - 0.4, a1 = PI + 0.4;
      k.arc('gold', 0.162, 0.141, a0, a1, 0.062, [RX, HY, z]);
      [-0.028, 0.028].forEach(function (dz) {
        k.arc('gold', 0.162, 0.1, a0 + 0.05, a1 - 0.05, 0.022, [RX, HY, z + dz]);
        k.cyl('gold', 0.022, 0.014, 'z', [RX - 0.118, HY, z + dz * 1.55]);
      });
      k.cyl('steel', 0.006, 0.02, 'y', [RX - 0.14, HY + 0.072, z - 0.03 * s], 8);
      [-0.045, 0.045].forEach(function (dy) { k.cyl('black', 0.009, 0.025, 'z', [RX - 0.102, HY + dy, z - 0.032 * s], 6); });
    });
    part('brk_rear_pads', [-1.4, 0.2, 0], function (k) {
      [-1, 1].forEach(function (s) {
        [-1, 1].forEach(function (side) {
          var z = s * 0.655 + side * 0.01;
          k.arc('pad', 0.136, 0.098, PI - 0.3, PI + 0.3, 0.008, [RX, HY, z]);
          k.arc('steel', 0.142, 0.096, PI - 0.33, PI + 0.33, 0.004, [RX, HY, z + side * 0.006]);
        });
      });
    });
    sides('brk_rear_wear_sensor', [-1.35, 0.65, 0.35], function (k, s) {
      k.box('white', 0.012, 0.018, 0.012, [RX - 0.11, HY + 0.045, 0.667 * s]);
      k.tube('yellow', [[RX - 0.11, HY + 0.055, 0.668 * s], [RX - 0.14, HY + 0.11, 0.62 * s], [RX - 0.08, HY + 0.15, 0.56 * s]], 0.004);
    });
    sides('brk_rear_brake_hose', [-0.6, 0.6, 0.45], function (k, s, m) {
      k.tube('rubber', [[-1.07, 0.36, 0.48], [-1.14, 0.41, 0.54], [-1.26, 0.43, 0.58], [-1.33, 0.37, 0.62]].map(m), 0.0085);
      k.cyl('zinc', 0.01, 0.02, 'x', m([-1.07, 0.36, 0.48]), 6);
      k.cyl('zinc', 0.012, 0.016, 'z', m([-1.33, 0.37, 0.62]), 6);
    });

    /* ---------------------------------------------------------- parking brake drums */
    sides('brk_parking_shoes', [-0.4, 0.3, 0.52], function (k, s) {
      var z = 0.665 * s;
      k.arc('pad', 0.082, 0.072, PI * 0.56, PI * 1.44, 0.02, [RX, HY, z]);
      k.arc('pad', 0.082, 0.072, -PI * 0.44, PI * 0.44, 0.02, [RX, HY, z]);
      k.arc('steel', 0.073, 0.063, PI * 0.58, PI * 1.42, 0.004, [RX, HY, z]);
      k.arc('steel', 0.073, 0.063, -PI * 0.42, PI * 0.42, 0.004, [RX, HY, z]);
    });
    sides('brk_parking_expander', [-0.75, 0.65, 0.55], function (k, s) {
      k.box('zinc', 0.036, 0.022, 0.016, [RX, HY - 0.066, 0.663 * s]);
      k.cyl('steel', 0.006, 0.03, 'z', [RX, HY - 0.066, 0.645 * s], 8);
    });
    sides('brk_parking_adjuster', [-0.4, 0.75, 0.55], function (k, s) {
      var z = 0.663 * s;
      k.cyl('steel', 0.006, 0.042, 'x', [RX, HY + 0.068, z], 8);
      k.cyl('gold', 0.013, 0.008, 'x', [RX + 0.006, HY + 0.068, z], 8);
    });
    sides('brk_parking_return_springs', [-0.15, 0.9, 0.55], function (k, s) {
      var z = 0.678 * s;
      k.coil('red', [RX - 0.032, HY + 0.054, z], [RX + 0.032, HY + 0.054, z], 0.005, 0.0016, 9);
      k.coil('red', [RX - 0.032, HY - 0.05, z], [RX + 0.032, HY - 0.05, z], 0.005, 0.0016, 9);
      k.coil('red', [RX - 0.052, HY + 0.025, z], [RX - 0.052, HY - 0.025, z], 0.005, 0.0016, 8);
    });

    /* ---------------------------------------------------------- parking brake controls */
    // R170 lever: in a trough in the driver half of the centre tunnel, pivot at the REAR, grip pointing FORWARD
    // (the front end is pulled up to apply it). Shown released.
    var PZ = -0.066;
    part('brk_parking_lever', [0, 1.55, -0.25], function (k) {
      k.box('zinc', 0.10, 0.045, 0.028, [-0.415, 0.505, PZ]);                       // pivot bracket
      k.tube('steel', [[-0.42, 0.515, PZ], [-0.35, 0.537, PZ], [-0.265, 0.550, PZ]], 0.011);
      k.cyl('zinc', 0.010, 0.036, 'z', [-0.42, 0.515, PZ], 12);                     // pivot pin
      k.arc('iron', 0.050, 0.032, 3.6, 5.6, 0.008, [-0.42, 0.515, PZ - 0.019]);     // ratchet quadrant
    });
    part('brk_parking_handle', [0.2, 1.85, -0.25], function (k) {
      k.rod('black', [-0.275, 0.548, PZ], [-0.160, 0.566, PZ], 0.019);              // padded grip
      k.rod('black', [-0.312, 0.542, PZ], [-0.275, 0.548, PZ], 0.015);
      k.rod('alu', [-0.160, 0.566, PZ], [-0.146, 0.568, PZ], 0.009);                // release button, front tip
    });
    part('brk_parking_warning_switch', [-0.25, 1.4, -0.35], function (k) {
      k.box('white', 0.028, 0.02, 0.022, [-0.355, 0.485, PZ]);
      k.cyl('black', 0.004, 0.02, 'x', [-0.378, 0.485, PZ], 8);
      k.tube('blue', [[-0.34, 0.485, PZ], [-0.28, 0.455, PZ - 0.02], [-0.20, 0.46, PZ - 0.025]], 0.003);
    });
    part('brk_parking_cable_front', [0, -1.05, -0.3], function (k) {
      k.tube('steel', [[-0.40, 0.50, PZ], [-0.44, 0.40, PZ], [-0.49, 0.295, -0.085], [-0.60, 0.26, -0.085]], 0.005);
      k.cyl('rubber', 0.014, 0.025, 'y', [-0.447, 0.385, PZ], 10);
    });
    part('brk_parking_compensator', [0, -1.2, -0.3], function (k) {
      k.box('zinc', 0.02, 0.012, 0.085, [-0.625, 0.26, -0.085]);
      k.cyl('steel', 0.008, 0.03, 'y', [-0.61, 0.26, -0.085], 10);
    });
    sides('brk_parking_cable_rear', [-0.35, -0.95, 0.25], function (k, s, m) {
      var z0 = s < 0 ? 0.12 : -0.05;   // start beside the compensator on either side
      k.tube('black', [[-0.63, 0.26, z0], [-0.80, 0.25, 0.20], [-0.95, 0.27, 0.36], [-1.08, 0.24, 0.50], [-1.19, 0.245, 0.585], [-1.2, 0.245, 0.64]].map(m), 0.0065);
    });

    /* ---------------------------------------------------------- hydraulics */
    part('brk_brake_pedal', [-0.55, 0.25, -0.9], function (k) {
      k.tube('iron', [[0.50, 0.70, -0.40], [0.53, 0.55, -0.39], [0.50, 0.42, -0.39]], 0.011);
      k.cyl('zinc', 0.01, 0.07, 'z', [0.50, 0.70, -0.40], 10);
      k.box('rubber', 0.025, 0.06, 0.12, [0.49, 0.40, -0.39]).rotation.z = -0.45;
    });
    part('brk_brake_light_switch', [-0.35, 0.95, -0.85], function (k) {
      k.cyl('white', 0.012, 0.035, 'x', [0.555, 0.655, -0.38], 10);
      k.cyl('red', 0.006, 0.014, 'x', [0.532, 0.655, -0.38], 8);
      k.tube('blue', [[0.575, 0.655, -0.38], [0.58, 0.70, -0.35], [0.54, 0.73, -0.34]], 0.003);
    });
    part('brk_brake_booster', [-0.15, 0.75, -0.45], function (k) {
      k.cyl('black', 0.115, 0.095, 'x', [0.66, 0.73, -0.42], 32);
      k.cyl('black', 0.105, 0.03, 'x', [0.715, 0.73, -0.42], 32);
      k.cyl('iron', 0.119, 0.012, 'x', [0.697, 0.73, -0.42], 32);
      k.rod('steel', [0.51, 0.66, -0.40], [0.61, 0.73, -0.42], 0.009);
    });
    part('brk_brake_booster_gasket', [-0.45, 0.75, -0.45], function (k) {
      k.cyl('copper', 0.07, 0.005, 'x', [0.6095, 0.73, -0.42], 28);
    });
    part('brk_brake_vacuum_hose', [0.1, 1.35, -0.2], function (k) {
      k.tube('rubber', [[0.69, 0.815, -0.36], [0.74, 0.86, -0.30], [0.84, 0.83, -0.22], [0.91, 0.76, -0.22]], 0.012);
      k.cyl('white', 0.018, 0.035, 'x', [0.705, 0.83, -0.345], 12);
    });
    part('brk_master_cylinder', [0.45, 0.85, -0.5], function (k) {
      k.cyl('alu', 0.03, 0.135, 'x', [0.80, 0.73, -0.42]);
      k.cyl('alu', 0.047, 0.012, 'x', [0.737, 0.73, -0.42]);
      [-0.028, 0.028].forEach(function (dz) { k.cyl('zinc', 0.008, 0.02, 'x', [0.748, 0.73, -0.42 + dz], 6); });
      [0.775, 0.825].forEach(function (x) { k.cyl('rubber', 0.012, 0.014, 'y', [x, 0.765, -0.42], 10); });
    });
    part('brk_brake_fluid_reservoir', [0.45, 1.3, -0.5], function (k) {
      k.box('white', 0.105, 0.055, 0.085, [0.79, 0.80, -0.42]);
      k.cyl('white', 0.026, 0.016, 'y', [0.79, 0.834, -0.42]);
    });
    part('brk_brake_reservoir_strainer', [0.45, 1.6, -0.5], function (k) {
      k.cyl('blue', 0.019, 0.03, 'y', [0.79, 0.832, -0.42], 12);
    });
    part('brk_brake_reservoir_cap', [0.45, 1.85, -0.5], function (k) {
      k.cyl('yellow', 0.031, 0.018, 'y', [0.79, 0.852, -0.42], 14);
    });
    part('brk_abs_hydraulic_unit', [0.1, 0.85, -0.95], function (k) {
      k.box('alu', 0.11, 0.095, 0.095, [0.77, 0.66, -0.585]);
      k.cyl('black', 0.04, 0.09, 'x', [0.87, 0.65, -0.585]);
      for (var i = 0; i < 6; i++) k.cyl('zinc', 0.0075, 0.014, 'y', [0.74 + (i % 3) * 0.03, 0.714, -0.602 + Math.floor(i / 3) * 0.033], 6);
    });
    part('brk_abs_hydraulic_unit_bracket', [0.1, 0.3, -1.25], function (k) {
      k.box('zinc', 0.13, 0.008, 0.11, [0.78, 0.598, -0.59]);
      k.box('zinc', 0.13, 0.06, 0.006, [0.78, 0.625, -0.645]);
      [0.735, 0.825].forEach(function (x) { k.cyl('rubber', 0.012, 0.016, 'y', [x, 0.61, -0.57], 10); });
    });
    function pipe(id, ex, pts) {
      part(id, ex, function (k) {
        k.tube('copper', pts, 0.0038);
        k.cyl('zinc', 0.008, 0.016, 'y', pts[0], 6);
        k.cyl('zinc', 0.008, 0.016, 'x', pts[pts.length - 1], 6);
      });
    }
    pipe('brk_brake_pipe_mc_primary', [0.55, 1.05, -0.75], [[0.775, 0.73, -0.45], [0.775, 0.755, -0.50], [0.74, 0.755, -0.56], [0.74, 0.72, -0.60]]);
    pipe('brk_brake_pipe_mc_secondary', [0.85, 0.95, -0.75], [[0.835, 0.73, -0.45], [0.845, 0.77, -0.51], [0.77, 0.76, -0.56], [0.77, 0.72, -0.60]]);
    pipe('brk_brake_pipe_front_left', [0.9, 0.5, -0.8], [[0.80, 0.72, -0.60], [0.86, 0.73, -0.64], [0.99, 0.60, -0.60], [1.08, 0.50, -0.50]]);
    pipe('brk_brake_pipe_front_right', [0.9, 1.35, 0.25], [[0.74, 0.72, -0.57], [0.66, 0.66, -0.54], [0.585, 0.62, -0.40], [0.585, 0.62, 0.35], [0.80, 0.62, 0.52], [0.99, 0.55, 0.52], [1.08, 0.50, 0.50]]);
    pipe('brk_brake_pipe_rear_left', [0, -1.25, -0.6], [[0.80, 0.72, -0.57], [0.66, 0.60, -0.57], [0.56, 0.30, -0.55], [0.40, 0.21, -0.52], [-0.55, 0.20, -0.50], [-0.88, 0.30, -0.49], [-1.07, 0.36, -0.48]]);
    pipe('brk_brake_pipe_rear_right', [0, -1.45, 0.3], [[0.74, 0.72, -0.60], [0.63, 0.58, -0.62], [0.53, 0.29, -0.60], [0.38, 0.205, -0.55], [-0.55, 0.19, -0.53], [-0.92, 0.42, -0.46], [-0.98, 0.50, -0.20], [-0.98, 0.50, 0.25], [-0.96, 0.40, 0.44], [-1.07, 0.36, 0.48]]);

    /* ---------------------------------------------------------- ABS/ESP electronics */
    part('brk_abs_control_module', [0.1, 0.85, -1.3], function (k) {
      k.box('black', 0.105, 0.085, 0.055, [0.77, 0.66, -0.662]);
      k.box('iron', 0.04, 0.03, 0.022, [0.74, 0.66, -0.698]);
    });
    part('brk_esp_control_module', [-0.25, 1.5, -0.9], function (k) {
      k.box('iron', 0.12, 0.028, 0.085, [0.53, 0.80, -0.62]);
      k.box('black', 0.03, 0.022, 0.07, [0.455, 0.80, -0.62]);
    });
    part('brk_bas_module', [-0.55, 1.35, -0.75], function (k) {
      k.box('alu', 0.09, 0.025, 0.07, [0.53, 0.60, -0.62]);
      k.box('black', 0.025, 0.02, 0.055, [0.47, 0.60, -0.62]);
    });
    part('brk_bas_module_bracket', [-0.55, 1.05, -0.95], function (k) {
      k.box('zinc', 0.11, 0.004, 0.085, [0.53, 0.583, -0.62]);
      k.box('zinc', 0.11, 0.05, 0.004, [0.53, 0.606, -0.665]);
    });
    part('brk_bas_pedal_travel_sensor', [-0.1, 1.45, -0.55], function (k) {
      k.cyl('blue', 0.022, 0.05, 'y', [0.655, 0.865, -0.42], 14);
      k.box('black', 0.022, 0.018, 0.022, [0.655, 0.90, -0.42]);
    });
    part('brk_bas_position_sensor', [-0.4, 0.75, -1.0], function (k) {
      k.cyl('red', 0.018, 0.04, 'z', [0.655, 0.73, -0.518], 12);
      k.box('black', 0.02, 0.02, 0.018, [0.655, 0.73, -0.541]);
    });
    part('brk_lateral_accel_sensor', [0, 1.35, 0.45], function (k) {
      k.box('blue', 0.055, 0.035, 0.05, [-0.02, 0.385, 0.20]);
      k.box('black', 0.022, 0.022, 0.028, [0.02, 0.385, 0.20]);
    });
    part('brk_steering_angle_sensor', [-0.75, 0.75, -0.4], function (k) {
      var m = k.ring('blue', 0.045, 0.028, 0.022, [0.17, 0.79, -0.36]);
      m.rotation.set(0, PI / 2, 0);
      k.box('black', 0.022, 0.022, 0.03, [0.17, 0.74, -0.36]);
    });
    sides('brk_rear_wheel_speed_sensor', [-0.15, 0.85, 0.5], function (k, s, m) {
      k.cyl('black', 0.011, 0.045, 'z', m([-1.165, 0.385, 0.585]), 10);
      k.tube('black', [[-1.165, 0.385, 0.565], [-1.10, 0.47, 0.52], [-1.02, 0.50, 0.45], [-0.93, 0.52, 0.38]].map(m), 0.0045);
      k.box('black', 0.022, 0.018, 0.02, m([-0.93, 0.52, 0.38]));
    });
    function clip(id, ex, p) {
      part(id, ex, function (k) {
        k.box('zinc', 0.026, 0.018, 0.022, p);
        k.box('zinc', 0.012, 0.004, 0.04, [p[0], p[1] + 0.011, p[2]]);
      });
    }
    clip('brk_rear_sensor_bracket_1', [-0.3, 1.15, -0.55], [-1.10, 0.47, -0.52]);
    clip('brk_rear_sensor_bracket_2', [0, 1.3, -0.45], [-1.02, 0.50, -0.45]);
    clip('brk_rear_sensor_bracket_3', [-0.3, 1.15, 0.55], [-1.10, 0.47, 0.52]);
    clip('brk_rear_sensor_bracket_4', [0, 1.3, 0.45], [-1.02, 0.50, 0.45]);

    /* ---------------------------------------------------------- rear subframe and links */
    part('rr_rear_subframe_carrier', [0, -0.55, 0], function (k) {
      [-1, 1].forEach(function (s) {
        k.tube('iron', [[-0.93, 0.44, s * 0.50], [-1.06, 0.455, s * 0.39], [-1.20, 0.465, s * 0.36], [-1.35, 0.475, s * 0.38], [-1.48, 0.47, s * 0.46]], 0.028);
        k.rod('iron', [-1.10, 0.455, s * 0.37], [-1.12, 0.29, s * 0.33], 0.024);
        k.rod('iron', [-1.34, 0.475, s * 0.375], [-1.32, 0.29, s * 0.34], 0.022);
        k.rod('iron', [-1.12, 0.29, s * 0.33], [-1.32, 0.29, s * 0.34], 0.018);
        [[-0.93, 0.44, 0.50], [-1.48, 0.47, 0.46]].forEach(function (q) {
          var r = k.ring('iron', 0.064, 0.05, 0.05, [q[0], q[1], s * q[2]]);
          r.rotation.x = PI / 2;
        });
      });
      k.tube('iron', [[-1.02, 0.445, -0.42], [-1.04, 0.49, -0.20], [-1.04, 0.497, 0.20], [-1.02, 0.445, 0.42]], 0.032);
      k.tube('iron', [[-1.42, 0.47, -0.41], [-1.45, 0.52, -0.18], [-1.45, 0.52, 0.18], [-1.42, 0.47, 0.41]], 0.025);
    });
    part('rr_subframe_stop', [0, 0.75, 0], function (k) {
      k.cyl('rubber', 0.032, 0.035, 'y', [-1.04, 0.545, 0.0]);
      k.cyl('zinc', 0.04, 0.006, 'y', [-1.04, 0.527, 0.0]);
    });
    part('rr_subframe_bolt', [0, -1.35, 0], function (k) {
      [-1, 1].forEach(function (s) {
        [[-0.93, 0.44, 0.50], [-1.48, 0.47, 0.46]].forEach(function (q) {
          k.cyl('zinc', 0.009, 0.11, 'y', [q[0], q[1] + 0.012, s * q[2]], 10);
          k.cyl('zinc', 0.018, 0.014, 'y', [q[0], q[1] - 0.048, s * q[2]], 6);
          k.cyl('zinc', 0.027, 0.004, 'y', [q[0], q[1] - 0.039, s * q[2]]);
        });
      });
    });

    sides('rr_rear_spring_link', [0, -1.05, 0.45], function (k, s, m) {
      k.tube('arm', [[-1.12, 0.27, 0.33], [-1.17, 0.215, 0.47], [-1.185, 0.205, 0.62]].map(m), 0.022);
      k.tube('arm', [[-1.30, 0.27, 0.33], [-1.245, 0.215, 0.47], [-1.215, 0.205, 0.62]].map(m), 0.022);
      k.box('arm', 0.11, 0.016, 0.12, m([-1.205, 0.215, 0.495]));
      var cup = k.ring('arm', 0.075, 0.055, 0.02, m([-1.205, 0.228, 0.49]));
      cup.rotation.x = PI / 2;
      k.cyl('arm', 0.032, 0.085, 'x', m([-1.2, 0.205, 0.62]));
    });
    sides('rr_rear_spring_link_cover', [0, -1.35, 0.55], function (k, s, m) {
      k.box('black', 0.19, 0.006, 0.24, m([-1.205, 0.178, 0.49]));
      k.box('black', 0.19, 0.022, 0.006, m([-1.205, 0.188, 0.37]));
    });
    function link(stem, ex, a, b, r) {
      sides(stem, ex, function (k, s, m) {
        k.rod('arm', m(a), m(b), r);
        k.cyl('arm', r * 1.7, 0.045, 'x', m(a), 14);
        k.cyl('arm', r * 1.6, 0.045, 'x', m(b), 14);
      });
    }
    link('rr_rear_camber_strut', [0, 0.45, 0.45], [-1.14, 0.47, 0.36], [-1.17, 0.455, 0.60], 0.015);
    link('rr_rear_pull_strut', [0.35, 0.15, 0.45], [-0.96, 0.43, 0.39], [-1.135, 0.43, 0.60], 0.014);
    link('rr_rear_thrust_arm', [0.5, -0.5, 0.45], [-0.90, 0.33, 0.44], [-1.115, 0.36, 0.60], 0.017);
    link('rr_rear_track_rod', [-0.55, -0.45, 0.45], [-1.40, 0.31, 0.34], [-1.31, 0.285, 0.60], 0.011);

    part('rr_bush_spring_link_inner', [0, -1.3, 0], function (k) {
      [-1, 1].forEach(function (s) {
        k.bush([-1.12, 0.27, s * 0.33], 0.033, 0.055, 'x');
        k.bush([-1.30, 0.27, s * 0.33], 0.033, 0.055, 'x');
      });
    });
    part('rr_bush_spring_link_outer', [-0.1, -1.55, 0], function (k) {
      [-1, 1].forEach(function (s) { k.bush([-1.2, 0.205, s * 0.62], 0.027, 0.095, 'x'); });
    });
    part('rr_bush_link_124', [0, 0.95, 0], function (k) {
      [-1, 1].forEach(function (s) {
        k.bush([-1.14, 0.47, s * 0.36], 0.027, 0.048, 'x');
        k.bush([-0.96, 0.43, s * 0.39], 0.027, 0.048, 'x');
      });
    });
    part('rr_bush_link_201', [0.85, -0.65, 0], function (k) {
      [-1, 1].forEach(function (s) { k.bush([-0.90, 0.33, s * 0.44], 0.031, 0.052, 'x'); });
    });
    part('rr_rear_supporting_joint', [-0.3, 0.8, 0], function (k) {
      [-1, 1].forEach(function (s) {
        k.cyl('zinc', 0.026, 0.05, 'x', [-1.17, 0.455, s * 0.60]);
        k.mesh(new THREE.SphereGeometry(0.014, 12, 8), 'steel', [-1.145, 0.455, s * 0.60]);
      });
    });

    sides('rr_rear_spring', [0, 0.95, 0.15], function (k, s, m) {
      k.coil('spring', m([-1.205, 0.235, 0.49]), m([-1.205, 0.53, 0.47]), 0.06, 0.012, 5.5);
    });
    sides('rr_rear_spring_pad', [0, 1.35, 0.15], function (k, s, m) {
      k.cyl('rubber', 0.072, 0.025, 'y', m([-1.205, 0.548, 0.47]));
      k.cyl('rubber', 0.038, 0.02, 'y', m([-1.205, 0.57, 0.47]));
    });
    sides('rr_rear_shock', [-0.75, 0.75, 0.35], function (k, s, m) {
      k.rod('black', m([-1.268, 0.235, 0.57]), m([-1.305, 0.56, 0.56]), 0.029);
      k.rod('steel', m([-1.305, 0.56, 0.56]), m([-1.332, 0.79, 0.55]), 0.011);
      k.cyl('rubber', 0.032, 0.025, 'y', m([-1.332, 0.80, 0.55]));
      k.cyl('zinc', 0.012, 0.02, 'y', m([-1.335, 0.825, 0.55]), 6);
      k.cyl('rubber', 0.022, 0.05, 'x', m([-1.268, 0.228, 0.57]));
    });
    part('rr_rear_stabilizer_bar', [-0.65, 0.3, 0], function (k) {
      k.tube('steel', [[-1.22, 0.30, -0.54], [-1.33, 0.41, -0.52], [-1.40, 0.45, -0.36], [-1.40, 0.45, 0.36], [-1.33, 0.41, 0.52], [-1.22, 0.30, 0.54]], 0.01);
    });
    part('rr_rear_stabilizer_bush', [-0.95, 0.3, 0], function (k) {
      [-1, 1].forEach(function (s) { k.bush([-1.40, 0.45, s * 0.17], 0.022, 0.045, 'z'); });
    });
    part('rr_rear_stabilizer_clamp', [-1.2, 0.3, 0], function (k) {
      [-1, 1].forEach(function (s) {
        k.box('zinc', 0.075, 0.008, 0.03, [-1.40, 0.475, s * 0.17]);
        [-0.03, 0.03].forEach(function (dx) { k.cyl('steel', 0.007, 0.022, 'y', [-1.40 + dx, 0.482, s * 0.17], 6); });
      });
    });
    sides('rr_rear_stabilizer_link', [-0.45, -0.7, 0.7], function (k, s, m) {
      k.rod('zinc', m([-1.22, 0.30, 0.55]), m([-1.215, 0.225, 0.55]), 0.008);
      k.cyl('rubber', 0.017, 0.032, 'z', m([-1.22, 0.30, 0.55]), 12);
      k.cyl('rubber', 0.017, 0.032, 'z', m([-1.215, 0.225, 0.55]), 12);
    });

    /* ---------------------------------------------------------- rear hubs */
    sides('rr_rear_wheel_carrier', [0, 0, 0.3], function (k, s, m) {
      var r = k.ring('iron', 0.068, 0.044, 0.045, [RX, HY, 0.60 * s]);
      r.name = 'bore';
      k.rod('iron', m([-1.17, 0.455, 0.60]), m([-1.19, 0.215, 0.62]), 0.024);
      k.rod('iron', m([-1.115, 0.36, 0.60]), m([-1.19, 0.32, 0.60]), 0.022);
      k.rod('iron', m([-1.135, 0.43, 0.60]), m([-1.19, 0.34, 0.60]), 0.018);
      k.rod('iron', m([-1.31, 0.285, 0.60]), m([-1.21, 0.31, 0.60]), 0.022);
      k.box('iron', 0.032, 0.125, 0.022, m([-1.30, 0.31, 0.605]));
    });
    sides('rr_rear_wheel_bearing', [0, -0.45, 0.62], function (k, s) {
      var z = 0.617 * s;
      k.ring('steel', 0.042, 0.035, 0.039, [RX, HY, z]);
      k.ring('steel', 0.028, 0.021, 0.039, [RX, HY, z]);
      for (var i = 0; i < 10; i++) {
        var a = i / 10 * PI * 2;
        k.mesh(new THREE.SphereGeometry(0.0062, 8, 6), 'alu', [RX + Math.cos(a) * 0.0315, HY + Math.sin(a) * 0.0315, z + 0.012 * s]);
      }
    });
    sides('rr_rear_hub_flange', [0, 0.15, 0.9], function (k, s) {
      k.cyl('steel', 0.021, 0.07, 'z', [RX, HY, 0.64 * s]);
      k.ring('steel', 0.072, 0.018, 0.012, [RX, HY, 0.688 * s]);
      for (var i = 0; i < 5; i++) {
        var a = i / 5 * PI * 2 + 0.3;
        k.cyl('black', 0.007, 0.008, 'z', [RX + Math.cos(a) * 0.052, HY + Math.sin(a) * 0.052, 0.697 * s], 8);
      }
    });
    part('rr_rear_hub_seal', [0, -0.85, 0], function (k) {
      [-1, 1].forEach(function (s) { k.ring('rubber', 0.046, 0.031, 0.007, [RX, HY, s * 0.643]); });
    });

    return { parts: parts };
  });
})();
