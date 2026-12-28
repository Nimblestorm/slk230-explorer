// SLK Explorer: cooling, heating and air conditioning, one 3D part per functional part in
// research/cooling_hvac.json (intercooler and charge pipes belong to another file).
// Shapes are simplified, judged from manual PDF drawings (p. 3380, 3560, 8606, 8720, 8756) and the
// research dimensions; positions without a manual page are layout estimates, not measurements.
// Metres. +x front, +y up, +z right. Load after model_mechanical.js: it replaces six stand-ins there.
(function () {
  'use strict';

  var REPLACED = {
    mech_radiator: 'cool_radiator', mech_fan: 'cool_fan_motor', mech_water_pump: 'cool_water_pump',
    mech_thermostat: 'cool_thermostat', mech_coolant_tank: 'cool_expansion_tank', mech_ac_compressor: 'hvac_ac_compressor'
  };

  var models = (window.SLK_MODELS = window.SLK_MODELS || []);
  models.forEach(function (build, i) {
    models[i] = function (THREE) {
      var out = build(THREE);
      if (out && out.parts) Object.keys(REPLACED).forEach(function (id) { delete out.parts[id]; });
      return out;
    };
  });

  // flows.js names the old stand-ins; point it at the new parts.
  function remapFlows() {
    function fix(list) {
      var out = [];
      (list || []).forEach(function (id) {
        var n = REPLACED[id] || id;
        if (out.indexOf(n) < 0) out.push(n);
      });
      return out;
    }
    (window.SLK_FLOWS || []).forEach(function (f) {
      f.keep = fix(f.keep);
      (f.steps || []).forEach(function (s) { s.parts = fix(s.parts); });
      if (f.id === 'coolant' && f.keep.indexOf('cool_radiator') >= 0) {
        f.keep = fix(f.keep.concat(['cool_hose_upper', 'cool_hose_lower', 'cool_hose_bypass', 'cool_thermostat_housing',
          'cool_hose_tank_engine', 'cool_hose_tank_radiator', 'hvac_heater_core', 'hvac_duovalve', 'hvac_aux_pump']));
      }
    });
  }

  models.push(function (THREE) {
    remapFlows();
    var parts = {};
    var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
    var PI = Math.PI, UP = V(0, 1, 0);

    var ALU = 0xb9bec4, IRON = 0x5c6066, STEEL = 0x8d9298, BLACK = 0x1c1e20, RUBBER = 0x2a2a2c,
        PLASTIC = 0x3b3e43, WHITE = 0xe3e1d6, BRASS = 0xb99a55, BLUE = 0x3f6f9e, GREEN = 0x4d7a5a,
        FOAM = 0x222325, PAPER = 0xd8d2bd, RED = 0xb3362c, CASE = 0x4b4f55;

    // Each part gets its own material set so highlighting one never lights another.
    function part(id, explode, build) {
      var group = new THREE.Group();
      group.name = id;
      var cache = {};
      function mat(c) {
        return cache[c] || (cache[c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.35, side: THREE.DoubleSide }));
      }
      function add(geo, c, p) {
        var m = new THREE.Mesh(geo, mat(c));
        if (p) m.position.set(p[0], p[1], p[2]);
        group.add(m);
        return m;
      }
      var g = {
        add: add,
        box: function (w, h, d, c, p) { return add(new THREE.BoxGeometry(w, h, d), c, p); },
        cyl: function (r, len, c, p, axis, r2, open) {
          var m = add(new THREE.CylinderGeometry(r2 === undefined ? r : r2, r, len, 28, 1, !!open), c, p);
          if (axis === 'x') m.rotation.z = -PI / 2;
          if (axis === 'z') m.rotation.x = PI / 2;
          return m;
        },
        bar: function (a, b, r, c) {
          var A = V(a[0], a[1], a[2]), B = V(b[0], b[1], b[2]), d = B.clone().sub(A);
          var m = add(new THREE.CylinderGeometry(r, r, d.length(), 12), c);
          m.position.copy(A).add(B).multiplyScalar(0.5);
          m.quaternion.setFromUnitVectors(UP, d.normalize());
          return m;
        },
        tube: function (pts, r, c, closed) {
          var curve = new THREE.CatmullRomCurve3(pts.map(function (q) { return V(q[0], q[1], q[2]); }), !!closed, 'centripetal');
          return add(new THREE.TubeGeometry(curve, Math.max(16, pts.length * 14), r, 10, !!closed), c);
        },
        // hose or pipe with a clamp or union at each end
        hose: function (pts, r, c, end) {
          g.tube(pts, r, c === undefined ? RUBBER : c);
          g.clamps(pts, r, end);
        },
        clamps: function (pts, r, end) {
          [[pts[0], pts[1]], [pts[pts.length - 1], pts[pts.length - 2]]].forEach(function (e) {
            var a = V(e[0][0], e[0][1], e[0][2]), d = V(e[1][0], e[1][1], e[1][2]).sub(a).normalize();
            var p = a.clone().addScaledVector(d, 0.014);
            var m = add(new THREE.CylinderGeometry(r * 1.22, r * 1.22, 0.012, 24), end === undefined ? STEEL : end);
            m.position.copy(p);
            m.quaternion.setFromUnitVectors(UP, d);
            if (end !== undefined || r < 0.009) return;
            var up = UP.clone().addScaledVector(d, -d.y).normalize();       // screw housing on top of the band
            var w = add(new THREE.CylinderGeometry(0.0042, 0.0042, 0.02, 8), STEEL);
            w.position.copy(p).addScaledVector(up, r * 1.22 + 0.002);
            w.quaternion.setFromUnitVectors(UP, d.clone().cross(up).normalize());
          });
        },
        ring: function (R, r, c, p, axis) {
          var m = add(new THREE.TorusGeometry(R, r, 10, 36), c, p);
          if (axis === 'x') m.rotation.y = PI / 2;
          if (axis === 'y') m.rotation.x = PI / 2;
          return m;
        },
        // small electrical sensor: threaded tip, body and connector along +y
        sensor: function (p, c) {
          g.cyl(0.006, 0.022, BRASS, [p[0], p[1] - 0.014, p[2]], 'y');
          g.cyl(0.011, 0.012, BRASS, [p[0], p[1], p[2]], 'y');
          g.box(0.018, 0.022, 0.014, c || BLACK, [p[0], p[1] + 0.017, p[2]]);
        }
      };
      g.group = group;
      build(g);
      parts[id] = { object: group, explode: V(explode[0], explode[1], explode[2]) };
    }

    /* ================================================================ radiator and air guides */
    var RX = 1.638, RY = 0.45;          // front face 1.659, just behind the upper tie bar

    part('cool_radiator', [1.25, 0, 0], function (g) {   // 615 x 425 x 42 mm, side tanks
      g.box(0.022, 0.40, 0.525, IRON, [RX, RY, 0]);
      for (var i = 0; i < 25; i++) g.box(0.034, 0.003, 0.521, STEEL, [RX, RY - 0.192 + i * 0.016, 0]);
      [-1, 1].forEach(function (s) {
        g.box(0.042, 0.425, 0.045, BLACK, [RX, RY, s * 0.285]);
        g.box(0.026, 0.012, 0.035, BLACK, [RX, RY - 0.218, s * 0.22]);           // lower lugs
        g.cyl(0.008, 0.028, BLACK, [RX, RY - 0.23, s * 0.22], 'y');
      });
      g.cyl(0.024, 0.04, BLACK, [RX - 0.03, 0.615, -0.285], 'x');                // hose necks
      g.cyl(0.024, 0.04, BLACK, [RX - 0.03, 0.29, 0.285], 'x');
      g.cyl(0.009, 0.03, BLACK, [RX - 0.032, 0.65, -0.29], 'x');                 // vent nipple
      g.box(0.038, 0.017, 0.521, BLACK, [RX, 0.6585, 0]);                        // top header rail
      g.cyl(0.011, 0.018, BLACK, [RX, 0.675, 0.06], 'y');                        // peg into the upper mount
      for (var j = -6; j <= 6; j++) g.box(0.042, 0.009, 0.004, BLACK, [RX, 0.657, j * 0.04]);   // header ribs
      g.cyl(0.009, 0.03, BRASS, [RX - 0.028, 0.34, 0.285], 'x');                // transmission oil unions
      g.cyl(0.009, 0.03, BRASS, [RX - 0.028, 0.50, 0.285], 'x');
    });

    part('cool_radiator_drain', [1.25, -0.45, -0.25], function (g) {
      g.cyl(0.008, 0.026, BRASS, [RX, 0.228, -0.295], 'y');
      g.cyl(0.015, 0.012, WHITE, [RX, 0.212, -0.295], 'y');
      g.box(0.008, 0.012, 0.042, WHITE, [RX, 0.206, -0.295]);
    });

    part('cool_radiator_mount_upper', [1.25, 0.75, 0], function (g) {
      g.box(0.035, 0.018, 0.075, RUBBER, [RX, 0.688, 0.06]);
      g.box(0.085, 0.006, 0.05, STEEL, [RX - 0.02, 0.700, 0.06]);
      [-0.052, 0.012].forEach(function (x) { g.cyl(0.007, 0.012, IRON, [RX + x, 0.708, 0.06], 'y'); });
    });

    part('cool_radiator_mount_lower', [1.25, -0.6, 0], function (g) {
      [-0.22, 0.22].forEach(function (z) {
        g.cyl(0.022, 0.018, RUBBER, [RX, 0.206, z], 'y');
        g.ring(0.014, 0.006, BLACK, [RX, 0.216, z], 'y');
      });
    });

    part('cool_radiator_seal_upper', [1.45, 0.55, 0], function (g) {
      g.box(0.028, 0.008, 0.50, FOAM, [RX + 0.005, 0.670, 0]);
      g.box(0.006, 0.022, 0.50, FOAM, [RX + 0.020, 0.678, 0]);
    });
    part('cool_radiator_seal_lower', [1.45, -0.35, 0], function (g) {
      g.box(0.028, 0.008, 0.40, FOAM, [RX + 0.005, 0.236, 0]);
      g.box(0.006, 0.02, 0.40, FOAM, [RX + 0.020, 0.228, 0]);
    });

    part('cool_air_baffle_left', [1.6, 0.1, -0.65], function (g) {   // stops between the lower (y 0.273) and upper (y 0.60) tie bars
      var y0 = 0.285, y1 = 0.585, s = new THREE.Shape();
      s.moveTo(-0.07, y0); s.lineTo(0.07, y0); s.lineTo(0.07, y1); s.lineTo(-0.07, y1); s.lineTo(-0.07, y0);
      [[-0.022, 0.561, 0.016], [-0.009, 0.311, 0.016]].forEach(function (q) {   // pass-throughs for the two A/C lines
        var h = new THREE.Path(); h.absarc(q[0], q[1], q[2], 0, PI * 2, true); s.holes.push(h);
      });
      var geo = new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false, curveSegments: 16 });
      geo.translate(0, 0, -0.003);
      g.add(geo, PLASTIC, [RX + 0.075, 0, -0.345]).rotation.y = 0.28;
      g.box(0.012, y1 - y0, 0.025, PLASTIC, [RX + 0.008, (y0 + y1) / 2, -0.322]);
    });
    part('cool_air_baffle_lower', [1.6, -0.7, 0], function (g) {
      var a = g.box(0.16, 0.006, 0.62, PLASTIC, [1.755, 0.188, 0]);
      a.rotation.z = -0.08;
      [-0.305, 0.305].forEach(function (z) { g.box(0.16, 0.03, 0.006, PLASTIC, [1.755, 0.200, z]); });
    });

    /* ================================================================ fan */
    var FY = 0.45;

    part('cool_fan_shroud', [0.85, 0.5, 0], function (g) {
      var s = new THREE.Shape(), w = 0.255, hh = 0.208, k = 0.028;
      var lo = -hh + 0.03;                       // lower corners cut up to clear the PS cooler tube
      s.moveTo(-w + k, lo); s.lineTo(-0.1, lo); s.lineTo(-0.08, -hh); s.lineTo(0.08, -hh); s.lineTo(0.1, lo);
      s.lineTo(w - k, lo); s.quadraticCurveTo(w, lo, w, lo + k);
      s.lineTo(w, hh - k); s.quadraticCurveTo(w, hh, w - k, hh);
      s.lineTo(-w + k, hh); s.quadraticCurveTo(-w, hh, -w, hh - k);
      s.lineTo(-w, lo + k); s.quadraticCurveTo(-w, lo, -w + k, lo);
      var h = new THREE.Path(); h.absarc(0, 0, 0.202, 0, PI * 2, true); s.holes.push(h);
      var geo = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false, curveSegments: 48 });
      geo.rotateY(PI / 2);
      g.add(geo, PLASTIC, [RX - 0.032, FY, 0]);
      // deep round collar that stands back toward the engine, with its rolled lip and stiffening bead
      var prof = [[0.203, 0], [0.203, 0.048], [0.208, 0.054], [0.215, 0.064], [0.219, 0.064], [0.213, 0.052], [0.209, 0.044],
        [0.209, 0.030], [0.214, 0.026], [0.214, 0.020], [0.209, 0.016], [0.209, 0]].map(function (q) { return new THREE.Vector2(q[0], q[1]); });
      var collar = new THREE.LatheGeometry(prof, 72);
      collar.rotateZ(PI / 2);                                                    // profile height runs toward the rear (-x)
      g.add(collar, PLASTIC, [RX - 0.030, FY, 0]);
      [-1, 1].forEach(function (s2) {
        g.box(0.016, 0.33, 0.008, PLASTIC, [RX - 0.036, FY, s2 * 0.251]);
        g.box(0.03, 0.03, 0.02, BLACK, [RX - 0.028, 0.62, s2 * 0.252]);               // clips to radiator
        g.box(0.03, 0.03, 0.02, BLACK, [RX - 0.028, 0.29, s2 * 0.252]);
        [-1, 1].forEach(function (t) {                                           // corner ribs
          var yr = t < 0 ? 0.170 : 0.198;          // lower pair sits higher, above the PS cooler tube
          g.bar([RX - 0.033, FY + t * yr, s2 * 0.238], [RX - 0.033, FY + t * 0.150, s2 * 0.150], 0.0045, PLASTIC);
        });
      });
      g.box(0.04, 0.014, 0.105, PLASTIC, [RX - 0.06, FY + 0.219, -0.012]);           // cable holder on top of the collar
      g.box(0.022, 0.008, 0.07, BLACK, [RX - 0.064, FY + 0.229, -0.012]);
      [0, 1, 2].forEach(function (i) {                                          // motor struts
        var a = i * PI * 2 / 3 + 0.5;
        g.bar([RX - 0.094, FY, 0], [RX - 0.076, FY + Math.cos(a) * 0.205, Math.sin(a) * 0.205], 0.008, PLASTIC);
      });
    });

    part('cool_fan_motor', [0.55, 0.85, 0], function (g) {   // 390 mm fan, seven swept blades
      function blade(a0) {
        var NR = 10, NC = 6, pos = [], idx = [];
        for (var i = 0; i <= NR; i++) {
          var t = i / NR, r = 0.052 + t * 0.134;
          var chord = 0.040 + 0.052 * Math.sin(Math.min(1, t * 0.9 + 0.1) * PI * 0.62);
          for (var j = 0; j <= NC; j++) {
            var u = j / NC - 0.5, a = a0 + 0.42 * t * t + u * chord / r;
            pos.push(RX - 0.055 + u * chord * 0.42 - (0.25 - u * u) * 0.012, FY + Math.cos(a) * r, Math.sin(a) * r);
          }
        }
        for (var m = 0; m < NR; m++) for (var n = 0; n < NC; n++) {
          var k = m * (NC + 1) + n;
          idx.push(k, k + NC + 1, k + 1, k + 1, k + NC + 1, k + NC + 2);
        }
        var geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        return geo;
      }
      for (var i = 0; i < 7; i++) g.add(blade(i / 7 * PI * 2), BLACK);
      g.ring(0.19, 0.005, BLACK, [RX - 0.055, FY, 0], 'x');
      g.cyl(0.058, 0.035, BLACK, [RX - 0.055, FY, 0], 'x');
      g.cyl(0.040, 0.006, PLASTIC, [RX - 0.0745, FY, 0], 'x');
      g.cyl(0.048, 0.07, IRON, [RX - 0.105, FY, 0], 'x');
      g.box(0.02, 0.03, 0.04, WHITE, [RX - 0.125, FY - 0.052, 0]);
    });

    part('cool_fan_module', [0.5, 0.45, -1.0], function (g) {
      g.box(0.07, 0.115, 0.032, ALU, [1.585, 0.50, -0.555]);
      for (var i = 0; i < 6; i++) g.box(0.072, 0.005, 0.046, ALU, [1.585, 0.455 + i * 0.018, -0.555]);
      g.box(0.04, 0.028, 0.026, BLACK, [1.585, 0.428, -0.555]);
      g.tube([[1.585, 0.415, -0.555], [1.553, 0.36, -0.50], [1.528, 0.34, -0.25], [1.513, 0.398, 0.0]], 0.006, BLACK);
    });

    /* ================================================================ expansion tank */
    // Front driver-side corner, lying across the car over the radiator top (owner's photo from above).
    var TX = 1.63, TY = 0.728, TZ = -0.21;
    var TANK = 0x35373a, MILK = 0xbdbcb2;

    // rounded block: w along x, d along z, from y0 to y1
    function slab(g, w, d, y0, y1, c, x, z, rad) {
      var b = 0.004, a = w / 2 - b, e = d / 2 - b, k = Math.min(rad, a, e), s = new THREE.Shape();
      s.moveTo(-a + k, -e); s.lineTo(a - k, -e); s.quadraticCurveTo(a, -e, a, -e + k);
      s.lineTo(a, e - k); s.quadraticCurveTo(a, e, a - k, e);
      s.lineTo(-a + k, e); s.quadraticCurveTo(-a, e, -a, e - k);
      s.lineTo(-a, -e + k); s.quadraticCurveTo(-a, -e, -a + k, -e);
      var geo = new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3 });
      geo.rotateX(-PI / 2);
      geo.translate(0, b, 0);
      return g.add(geo, c, [x, y0, z]);
    }
    // embossed lettering on the lid, read from in front of the car
    function lettering(g, x, y, z) {
      if (typeof document === 'undefined') return;
      var cv = document.createElement('canvas');
      cv.width = 256; cv.height = 256;
      var c = cv.getContext('2d');
      c.fillStyle = '#35373a'; c.fillRect(0, 0, 256, 256);
      c.fillStyle = '#a9abaa'; c.textAlign = 'center';
      c.font = 'bold 40px Arial, sans-serif'; c.fillText('VORSICHT!', 128, 70);
      c.font = '30px Arial, sans-serif'; c.fillText('\u00dcberdruck', 128, 150); c.fillText('K\u00fchlsystem', 128, 188);
      var geo = new THREE.PlaneGeometry(0.066, 0.068);
      geo.rotateX(-PI / 2); geo.rotateY(PI / 2);
      var m = g.add(geo, TANK, [x, y, z]);
      m.material = new THREE.MeshStandardMaterial({ color: 0xffffff, map: new THREE.CanvasTexture(cv), roughness: 0.6, metalness: 0.1 });
      m.material.map.colorSpace = THREE.SRGBColorSpace;
    }

    part('cool_expansion_tank', [0.2, 0.95, -0.55], function (g) {
      slab(g, 0.104, 0.246, 0.698, 0.729, MILK, TX, TZ, 0.02);                  // pale lower half
      slab(g, 0.114, 0.254, 0.726, 0.736, TANK, TX, TZ, 0.022);                 // welded seam flange
      slab(g, 0.108, 0.250, 0.734, 0.758, TANK, TX, TZ, 0.024);
      slab(g, 0.092, 0.086, 0.753, 0.772, TANK, TX, -0.130, 0.018);             // lettered dome
      slab(g, 0.092, 0.068, 0.753, 0.769, TANK, TX, -0.214, 0.018);             // middle dome
      slab(g, 0.084, 0.072, 0.753, 0.763, TANK, TX, -0.292, 0.02);              // cap seat
      lettering(g, TX, 0.7734, -0.130);
      g.cyl(0.022, 0.014, MILK, [TX, 0.768, -0.295], 'y');                      // filler neck
      g.cyl(0.006, 0.026, MILK, [TX, 0.768, -0.327], 'z');                      // overflow nipple
      g.cyl(0.0095, 0.022, TANK, [TX - 0.058, 0.718, -0.13], 'x');              // hose nipples, rear face
      g.cyl(0.0095, 0.022, TANK, [TX - 0.058, 0.718, -0.30], 'x');
      [-0.12, -0.30].forEach(function (z) {                                     // mounting ears
        g.box(0.018, 0.008, 0.026, TANK, [TX + 0.060, 0.722, z]);
      });
    });
    part('cool_expansion_cap', [0.2, 1.4, -0.55], function (g) {
      var z = -0.295, CAP = 0xd9d7cc;
      g.cyl(0.031, 0.019, CAP, [TX, 0.7845, z], 'y', 0.029);
      g.cyl(0.018, 0.004, CAP, [TX, 0.7955, z], 'y');
      for (var i = 0; i < 14; i++) {
        var a = i / 14 * PI * 2;
        g.box(0.006, 0.015, 0.006, CAP, [TX + Math.cos(a) * 0.031, 0.783, z + Math.sin(a) * 0.031]).rotation.y = -a;
      }
    });
    part('cool_level_sensor', [0.45, 0.6, -0.8], function (g) {
      g.cyl(0.011, 0.018, WHITE, [TX - 0.058, 0.713, -0.24], 'x');
      g.box(0.016, 0.018, 0.024, BLACK, [TX - 0.072, 0.713, -0.24]);
      g.tube([[TX - 0.078, 0.713, -0.24], [TX - 0.094, 0.70, -0.246], [TX - 0.10, 0.688, -0.295], [TX - 0.09, 0.65, -0.345]], 0.004, BLACK);
    });
    part('cool_expansion_insulator', [-0.05, 0.6, -0.8], function (g) {
      [-0.12, -0.30].forEach(function (z) {
        g.box(0.07, 0.008, 0.028, RUBBER, [TX, 0.695, z]);                       // pad under the tank
        g.box(0.008, 0.082, 0.022, BLACK, [TX + 0.064, 0.679, z]);               // leg down to the cross member
        g.box(0.026, 0.008, 0.028, BLACK, [TX + 0.074, 0.642, z]);
        g.cyl(0.006, 0.008, STEEL, [TX + 0.076, 0.649, z], 'y');
      });
    });

    /* ================================================================ water pump and thermostat */
    part('cool_water_pump', [0.55, 0.65, 0.05], function (g) {
      g.cyl(0.072, 0.03, ALU, [1.283, 0.51, 0.055], 'x');                        // mounting flange
      g.cyl(0.052, 0.06, ALU, [1.318, 0.508, 0.055], 'x', 0.04);
      g.cyl(0.028, 0.05, ALU, [1.358, 0.51, 0.055], 'x');                        // bearing nose
      g.cyl(0.036, 0.008, STEEL, [1.378, 0.51, 0.055], 'x');                     // pulley hub
      g.bar([1.31, 0.49, 0.07], [1.315, 0.45, 0.10], 0.024, ALU);                // lower hose neck
      for (var i = 0; i < 6; i++) {
        var a = i / 6 * PI * 2;
        g.cyl(0.008, 0.038, IRON, [1.29, 0.51 + Math.cos(a) * 0.062, 0.055 + Math.sin(a) * 0.062], 'x');
      }
    });
    part('cool_water_pump_gasket', [0.3, 0.8, 0.1], function (g) {
      g.ring(0.064, 0.005, GREEN, [1.265, 0.51, 0.055], 'x');
      for (var i = 0; i < 6; i++) {
        var a = i / 6 * PI * 2;
        g.ring(0.009, 0.004, GREEN, [1.265, 0.51 + Math.cos(a) * 0.066, 0.055 + Math.sin(a) * 0.066], 'x');
      }
    });
    part('cool_water_pump_pulley', [0.85, 0.65, 0.05], function (g) {
      var x = 1.39, y = 0.51, z = 0.055;
      g.cyl(0.062, 0.028, STEEL, [x, y, z], 'x', 0.062, true);
      [-0.014, -0.007, 0, 0.007, 0.014].forEach(function (d) { g.ring(0.0634, 0.0028, IRON, [x + d, y, z], 'x'); });
      g.cyl(0.062, 0.006, STEEL, [x - 0.006, y, z], 'x');
      [0, 1, 2].forEach(function (i) {
        var a = i * PI * 2 / 3;
        g.cyl(0.008, 0.012, BLACK, [x, y + Math.cos(a) * 0.026, z + Math.sin(a) * 0.026], 'x');
      });
    });

    var HX = 1.318, HY = 0.63, HZ = -0.095;     // front of the head, driver side of the front cover (owner's photo)
    part('cool_thermostat_housing', [0.3, 0.8, -0.1], function (g) {
      g.cyl(0.037, 0.058, ALU, [HX, HY, HZ], 'y', 0.037, true);
      g.cyl(0.039, 0.008, ALU, [HX, HY - 0.030, HZ], 'y');
      g.cyl(0.040, 0.008, ALU, [HX, HY + 0.031, HZ], 'y');                       // cover
      g.cyl(0.024, 0.062, ALU, [HX + 0.002, HY + 0.004, HZ - 0.050], 'z');       // outlet to radiator
      g.ring(0.024, 0.0035, ALU, [HX + 0.002, HY + 0.004, HZ - 0.079], 'z');
      g.box(0.02, 0.044, 0.05, ALU, [HX + 0.033, HY + 0.002, HZ - 0.018]);        // machined boss with two threaded holes
      [-0.010, 0.012].forEach(function (y) { g.cyl(0.0062, 0.004, IRON, [HX + 0.044, HY + y, HZ - 0.022], 'x'); });
      g.cyl(0.0075, 0.03, ALU, [HX + 0.040, HY + 0.022, HZ - 0.020], 'x');        // vent hose nipple
      g.cyl(0.018, 0.03, ALU, [HX + 0.014, HY - 0.028, HZ + 0.022], 'z');         // bypass neck
      [-0.042, 0.042].forEach(function (z) {
        g.box(0.022, 0.012, 0.022, ALU, [HX - 0.016, HY - 0.030, HZ + z]);
        g.cyl(0.007, 0.012, IRON, [HX - 0.016, HY - 0.019, HZ + z], 'y');
      });
    });
    part('cool_thermostat', [0.25, 1.35, 0], function (g) {
      g.ring(0.028, 0.004, BRASS, [HX, HY + 0.012, HZ], 'y');
      g.cyl(0.030, 0.003, BRASS, [HX, HY + 0.012, HZ], 'y');
      g.cyl(0.011, 0.030, BRASS, [HX, HY - 0.006, HZ], 'y');                      // wax capsule
      for (var i = 0; i < 4; i++) g.ring(0.020 - i * 0.001, 0.0022, STEEL, [HX, HY + 0.006 - i * 0.008, HZ], 'y');
      g.bar([HX - 0.025, HY + 0.014, HZ], [HX, HY + 0.024, HZ], 0.0025, STEEL);
      g.bar([HX + 0.025, HY + 0.014, HZ], [HX, HY + 0.024, HZ], 0.0025, STEEL);
    });
    part('cool_coolant_flange', [-0.45, 0.95, 0], function (g) {
      g.box(0.012, 0.055, 0.075, ALU, [0.722, 0.635, -0.03]);
      g.cyl(0.018, 0.045, ALU, [0.698, 0.64, -0.03], 'x');
      [-0.028, 0.028].forEach(function (z) { g.cyl(0.006, 0.018, IRON, [0.714, 0.635, -0.03 + z], 'x'); });
    });
    part('cool_temp_sensor', [0.35, 1.1, -0.3], function (g) {
      g.sensor([HX - 0.012, HY + 0.048, HZ - 0.008], BLUE);
    });

    /* ================================================================ coolant hoses */
    part('cool_hose_upper', [0.75, 1.0, -0.2], function (g) {
      var path = [[HX + 0.002, HY + 0.004, HZ - 0.068], [1.35, 0.642, -0.208], [1.43, 0.65, -0.232], [1.495, 0.636, -0.264], [1.548, 0.62, -0.284], [1.600, 0.615, -0.285]];
      g.hose(path, 0.022);
    });
    part('cool_hose_lower', [0.75, -0.7, 0.2], function (g) {
      g.hose([[1.596, 0.29, 0.285], [1.545, 0.29, 0.255], [1.50, 0.38, 0.19], [1.47, 0.51, 0.16], [1.42, 0.572, 0.148], [1.37, 0.573, 0.142], [1.345, 0.548, 0.132], [1.34, 0.50, 0.11], [1.322, 0.48, 0.092]], 0.022);
    });
    part('cool_hose_bypass', [0.45, 0.6, 0.45], function (g) {
      g.hose([[HX + 0.014, HY - 0.028, HZ + 0.034], [1.343, 0.588, -0.04], [1.35, 0.552, -0.008], [1.34, 0.525, 0.02], [1.318, 0.515, 0.032]], 0.014);
    });
    part('cool_hose_tank_radiator', [0.6, 1.3, -0.45], function (g) {
      g.hose([[1.600, 0.65, -0.29], [1.572, 0.672, -0.314], [1.548, 0.695, -0.314], [1.55, 0.712, -0.303], [1.566, 0.718, -0.30]], 0.0095);
    });
    part('cool_hose_tank_engine', [0.35, -0.85, -0.45], function (g) {   // thin grey hose from the head to the tank
      g.hose([[HX + 0.050, HY + 0.022, HZ - 0.020], [1.42, 0.658, -0.116], [1.47, 0.678, -0.118], [1.52, 0.712, -0.126], [1.566, 0.718, -0.13]], 0.0095, 0x55585c);
    });
    part('cool_hose_overflow', [0.1, 0.35, -1.0], function (g) {
      g.hose([[TX, 0.768, -0.338], [TX - 0.012, 0.762, -0.358], [TX - 0.035, 0.70, -0.368], [TX - 0.055, 0.55, -0.362], [TX - 0.07, 0.42, -0.345]], 0.006);
    });

    /* ================================================================ heater coolant circuit */
    var AX = 0.98, AY = 0.62, AZ = 0.52;      // aux pump on the front right strut tower
    var DX = 0.87, DY = 0.68, DZ = 0.37;      // duovalve, right side of engine bay (owner's photo)

    part('hvac_aux_pump', [0.35, 0.75, 0.8], function (g) {
      g.cyl(0.034, 0.075, BLACK, [AX, AY, AZ], 'x');
      g.cyl(0.04, 0.032, BLACK, [AX - 0.05, AY, AZ], 'x');
      g.cyl(0.012, 0.045, BLACK, [AX - 0.05, AY + 0.045, AZ], 'y');
      g.cyl(0.012, 0.04, BLACK, [AX - 0.082, AY, AZ], 'x');
      g.box(0.02, 0.022, 0.024, WHITE, [AX + 0.045, AY, AZ]);
      g.ring(0.037, 0.005, STEEL, [AX, AY, AZ], 'x');
      g.box(0.04, 0.008, 0.05, STEEL, [AX, AY - 0.04, AZ + 0.01]);
    });
    part('hvac_duovalve', [-0.25, 0.95, 0.55], function (g) {
      g.box(0.065, 0.045, 0.10, BLACK, [DX, DY, DZ]);
      [-0.027, 0.027].forEach(function (z) {
        g.cyl(0.022, 0.05, IRON, [DX, DY + 0.045, DZ + z], 'y');
        g.box(0.02, 0.018, 0.022, WHITE, [DX, DY + 0.078, DZ + z]);
        g.cyl(0.012, 0.04, BLACK, [DX - 0.045, DY, DZ + z], 'x');
      });
      g.cyl(0.015, 0.035, BLACK, [DX, DY, DZ + 0.065], 'z');
      g.box(0.008, 0.06, 0.07, STEEL, [DX + 0.038, DY - 0.015, DZ]);
    });

    part('hvac_heater_hose_engine_aux', [0.15, 0.5, 0.75], function (g) {
      g.hose([[0.71, 0.652, -0.05], [0.72, 0.788, -0.03], [0.76, 0.788, 0.18], [0.82, 0.74, 0.40], [0.87, 0.66, 0.49], [AX - 0.10, AY, AZ]], 0.015);
    });
    part('hvac_heater_hose_a170', [0.15, 1.15, 0.65], function (g) {
      g.hose([[AX - 0.05, AY + 0.065, AZ], [0.91, 0.735, 0.49], [0.80, 0.745, 0.42], [DX + 0.025, 0.69, DZ + 0.09], [DX, DY, DZ + 0.075]], 0.014);
    });
    part('hvac_heater_hose_valve_core', [-0.35, 1.25, 0.35], function (g) {
      g.hose([[DX - 0.06, DY, DZ - 0.027], [0.62, 0.70, 0.22], [0.615, 0.76, 0.09], [0.585, 0.795, 0.02], [0.52, 0.80, -0.02], [0.45, 0.80, -0.02]], 0.013);
      g.hose([[DX - 0.06, DY, DZ + 0.027], [0.605, 0.675, 0.24], [0.60, 0.735, 0.10], [0.57, 0.775, 0.045], [0.50, 0.79, 0.02], [0.448, 0.792, 0.008]], 0.011);
    });
    part('hvac_heater_hose_return', [-0.35, 1.05, -0.55], function (g) {
      g.hose([[0.40, 0.80, -0.02], [0.47, 0.81, -0.03], [0.56, 0.825, -0.07], [0.66, 0.78, -0.12], [0.74, 0.77, -0.085], [0.86, 0.66, -0.075], [1.12, 0.62, -0.07], [1.245, 0.58, 0.02], [1.29, 0.535, 0.09]], 0.014);
    });

    /* ================================================================ air conditioning, refrigerant */
    var CX = 1.25, CY = 0.36, CZ = -0.25;

    part('hvac_ac_compressor', [0.6, -0.1, -0.75], function (g) {   // 233 long, 138 high
      g.cyl(0.069, 0.17, ALU, [CX, CY, CZ], 'x');
      g.cyl(0.072, 0.02, IRON, [CX - 0.092, CY, CZ], 'x');
      g.cyl(0.035, 0.035, IRON, [CX + 0.10, CY, CZ], 'x');
      g.box(0.09, 0.035, 0.07, ALU, [CX - 0.02, CY + 0.072, CZ]);
      [-0.06, 0.06].forEach(function (x) {
        g.box(0.03, 0.035, 0.175, ALU, [CX + x, CY - 0.055, CZ]);
        [-0.078, 0.078].forEach(function (z) { g.cyl(0.009, 0.045, IRON, [CX + x, CY - 0.055, CZ + z], 'x'); });
      });
    });
    part('hvac_compressor_clutch', [1.05, -0.2, -0.75], function (g) {   // 120 mm pulley
      var x = 1.388;
      g.cyl(0.06, 0.03, STEEL, [x, CY, CZ], 'x', 0.06, true);
      [-0.012, -0.006, 0, 0.006, 0.012].forEach(function (d) { g.ring(0.061, 0.0026, IRON, [x + d, CY, CZ], 'x'); });
      g.cyl(0.048, 0.02, IRON, [x - 0.008, CY, CZ], 'x');
      g.cyl(0.044, 0.006, ALU, [x + 0.018, CY, CZ], 'x');
      g.cyl(0.012, 0.02, BLACK, [x + 0.026, CY, CZ], 'x');
    });

    var KX = 1.705, KY = 0.419;
    part('hvac_condenser', [1.75, 0, 0], function (g) {   // core 550 x 410 x 16
      g.box(0.008, 0.328, 0.55, ALU, [KX, KY, 0]);
      for (var i = 0; i < 26; i++) g.box(0.016, 0.0025, 0.548, STEEL, [KX, KY - 0.1605 + i * 0.01284, 0]);
      [-0.287, 0.287].forEach(function (z) { g.cyl(0.013, 0.33, ALU, [KX, KY, z], 'y'); });
      g.box(0.022, 0.022, 0.024, BRASS, [KX, 0.56, -0.304]);                     // inlet and outlet unions
      g.box(0.022, 0.022, 0.024, BRASS, [KX, 0.30, -0.304]);
    });
    part('hvac_condenser_bracket', [1.75, 0.7, 0], function (g) {
      [-0.18, 0.18].forEach(function (z) {
        g.box(0.012, 0.035, 0.03, STEEL, [KX + 0.0155, 0.57, z]);
        g.box(0.066, 0.006, 0.03, STEEL, [KX - 0.013, 0.587, z]);                // back to the radiator face
      });
    });
    part('hvac_condenser_insulator', [1.75, -0.55, -0.2], function (g) {
      g.cyl(0.018, 0.022, RUBBER, [KX + 0.004, 0.232, -0.20], 'y');
      g.ring(0.012, 0.005, BLACK, [KX + 0.004, 0.246, -0.20], 'y');
    });
    part('hvac_condenser_bushing', [1.75, -0.55, 0.2], function (g) {
      g.cyl(0.011, 0.028, WHITE, [KX + 0.004, 0.232, 0.20], 'y');
      g.ring(0.012, 0.004, WHITE, [KX + 0.004, 0.246, 0.20], 'y');
    });

    var RDX = 1.63, RDY = 0.385, RDZ = -0.50;
    part('hvac_receiver_drier', [0.6, -0.55, -0.85], function (g) {   // 175 high, 74 dia
      g.cyl(0.037, 0.16, ALU, [RDX, RDY, RDZ], 'y');
      var d = g.add(new THREE.SphereGeometry(0.037, 24, 10, 0, PI * 2, PI / 2, PI / 2), ALU, [RDX, RDY - 0.08, RDZ]);
      d.scale.set(1, 0.45, 1);
      g.box(0.055, 0.02, 0.045, IRON, [RDX, RDY + 0.09, RDZ]);
      g.ring(0.039, 0.005, BLACK, [RDX, RDY - 0.03, RDZ], 'y');
      g.box(0.02, 0.03, 0.04, STEEL, [RDX - 0.035, RDY - 0.03, RDZ - 0.02]);
    });
    part('hvac_pressure_sensor', [0.6, 0.55, -0.85], function (g) {
      g.sensor([RDX, RDY + 0.127, RDZ], BLACK);
    });
    part('hvac_hose_condenser_drier', [1.2, -0.75, -0.6], function (g) {
      g.hose([[1.705, 0.30, -0.318], [1.70, 0.34, -0.37], [1.68, 0.47, -0.43], [1.655, 0.51, -0.49], [1.64, 0.487, -0.50]], 0.010, BLACK, BRASS);
    });
    part('hvac_line_drier_evaporator', [-0.1, 0.55, -1.0], function (g) {
      g.hose([[1.605, 0.485, -0.51], [1.50, 0.585, -0.56], [1.20, 0.605, -0.575], [0.92, 0.585, -0.55], [0.74, 0.545, -0.48], [0.69, 0.545, -0.25], [0.68, 0.555, 0.02], [0.665, 0.66, 0.11], [0.65, 0.69, 0.12]], 0.007, ALU, BRASS);
    });
    part('hvac_line_compressor', [1.0, 0.6, -0.9], function (g) {
      g.hose([[1.22, 0.445, -0.265], [1.23, 0.49, -0.33], [1.33, 0.50, -0.42], [1.52, 0.545, -0.44], [1.65, 0.562, -0.38], [1.705, 0.56, -0.318]], 0.010, ALU, BRASS);
    });
    part('hvac_suction_pipe', [0.15, -0.75, -0.9], function (g) {
      g.hose([[0.65, 0.73, 0.12], [0.685, 0.60, 0.07], [0.695, 0.575, -0.10], [0.72, 0.57, -0.28], [0.90, 0.48, -0.34], [1.08, 0.44, -0.34], [1.17, 0.45, -0.29], [1.205, 0.445, -0.255]], 0.013, ALU, BRASS);
    });
    part('hvac_service_valve', [0.15, -0.3, -1.15], function (g) {
      g.cyl(0.009, 0.035, BRASS, [0.99, 0.485, -0.34], 'y');
      g.cyl(0.012, 0.016, BLUE, [0.99, 0.51, -0.34], 'y');
    });
    part('hvac_expansion_valve', [-0.1, 1.15, 0.85], function (g) {
      g.box(0.045, 0.085, 0.055, ALU, [0.627, 0.71, 0.12]);
      g.cyl(0.022, 0.018, BRASS, [0.627, 0.76, 0.12], 'y');
      [0.69, 0.73].forEach(function (y) { g.cyl(0.011, 0.014, BLACK, [0.655, y, 0.12], 'x'); });
      [0.695, 0.732].forEach(function (y) { g.cyl(0.004, 0.012, IRON, [0.652, y, 0.142], 'x'); });
    });
    part('hvac_pipe_kit', [-0.15, 1.0, 1.1], function (g) {
      [0.69, 0.73].forEach(function (y) {
        g.tube([[0.605, y, 0.12], [0.55, y, 0.12], [0.50, y - 0.012, 0.11], [0.46, y - 0.012, 0.11]], 0.008, ALU);
        g.ring(0.010, 0.003, GREEN, [0.603, y, 0.12], 'x');
      });
    });

    /* ================================================================ heater / A/C case (behind the dash) */
    var BX = 0.475;                            // case centre in the layout below
    var CASE_X = 0.398, CASE_K = 0.7;           // fitted centre and fore-aft squeeze (see after the blower)
  
    part('hvac_case_lower', [0.25, 0.75, 0], function (g) {   // open tray holding the evaporator
      g.box(0.25, 0.012, 0.34, CASE, [BX, 0.588, 0]);
      [-0.125, 0.125].forEach(function (x) { g.box(0.01, 0.10, 0.34, CASE, [BX + x, 0.635, 0]); });
      g.box(0.25, 0.10, 0.01, CASE, [BX, 0.635, -0.17]);
      g.box(0.25, 0.035, 0.01, CASE, [BX, 0.604, 0.17]);
      g.cyl(0.011, 0.07, BLACK, [BX + 0.135, 0.575, 0.11], 'x');                 // condensate drain
    });
    part('hvac_case_upper', [0.25, 1.55, 0], function (g) {
      g.box(0.25, 0.012, 0.34, CASE, [BX, 0.822, 0]);
      [-0.125, 0.125].forEach(function (x) { g.box(0.01, 0.13, 0.34, CASE, [BX + x, 0.753, 0]); });
      g.box(0.25, 0.13, 0.01, CASE, [BX, 0.753, -0.17]);
      for (var i = 0; i < 9; i++) g.box(0.014, 0.022, 0.008, BLACK, [BX - 0.11 + i * 0.0275, 0.69, -0.176]);   // clips
      [-0.07, 0.07].forEach(function (z) { g.box(0.07, 0.014, 0.08, BLACK, [BX - 0.06, 0.832, z]); });          // outlets
    });
    part('hvac_evaporator', [0.25, 1.05, 0.35], function (g) {   // 215 x 220 x 90
      g.box(0.20, 0.20, 0.02, ALU, [BX, 0.70, 0.10]);
      for (var i = 0; i < 17; i++) g.box(0.205, 0.0025, 0.075, STEEL, [BX, 0.605 + i * 0.012, 0.10]);
      [-0.105, 0.105].forEach(function (x) { g.box(0.008, 0.215, 0.085, ALU, [BX + x, 0.70, 0.10]); });
    });
    part('hvac_heater_core', [0.25, 1.3, -0.15], function (g) {   // 238 x 190 x 42
      g.box(0.20, 0.185, 0.026, IRON, [BX, 0.685, -0.02]);
      for (var i = 0; i < 15; i++) g.box(0.199, 0.0025, 0.038, BRASS, [BX, 0.60 + i * 0.012, -0.02]);
      [-0.106, 0.106].forEach(function (x) { g.box(0.022, 0.19, 0.042, BLACK, [BX + x, 0.685, -0.02]); });
      g.cyl(0.011, 0.04, ALU, [BX + 0.045, 0.80, -0.02], 'y');
      g.cyl(0.009, 0.04, ALU, [BX + 0.01, 0.80, -0.02], 'y');
      g.cyl(0.011, 0.04, ALU, [BX - 0.02, 0.80, -0.02], 'y');
    });
    part('hvac_heater_temp_sensor', [-0.1, 1.55, -0.45], function (g) {
      g.sensor([BX - 0.085, 0.84, -0.04], RED);
    });
    part('hvac_evap_temp_sensor', [-0.1, 1.35, 0.55], function (g) {
      g.cyl(0.006, 0.07, BRASS, [BX - 0.05, 0.775, 0.06], 'y');
      g.box(0.022, 0.018, 0.018, BLUE, [BX - 0.05, 0.842, 0.06]);
      g.tube([[BX - 0.05, 0.85, 0.06], [BX - 0.08, 0.862, 0.08], [BX - 0.12, 0.84, 0.13]], 0.004, BLACK);
    });
    part('hvac_temp_sensor_extra', [-0.45, 1.2, -0.35], function (g) {
      g.sensor([BX - 0.145, 0.755, -0.13], WHITE);
    });
    part('hvac_adapter', [-0.2, 1.95, -0.25], function (g) {
      g.box(0.075, 0.035, 0.085, PLASTIC, [BX - 0.06, 0.855, -0.07]);
      g.box(0.085, 0.006, 0.095, BLACK, [BX - 0.06, 0.875, -0.07]);
    });
    part('hvac_center_duct', [-0.55, 1.75, 0], function (g) {
      g.box(0.05, 0.03, 0.085, PLASTIC, [0.358, 0.855, 0.07]);
      g.box(0.13, 0.028, 0.23, PLASTIC, [0.33, 0.866, 0]);
      [-0.07, 0.07].forEach(function (z) { g.box(0.03, 0.04, 0.10, BLACK, [0.275, 0.842, z]); });
    });
    part('hvac_rear_cover', [-0.85, 0.9, 0], function (g) {
      g.box(0.01, 0.17, 0.27, PLASTIC, [BX - 0.138, 0.68, 0]);
      [-0.11, 0.11].forEach(function (z) { g.cyl(0.008, 0.012, STEEL, [BX - 0.146, 0.74, z], 'x'); });
    });
    part('hvac_control_assembly', [-0.55, 0.75, -0.6], function (g) {
      g.box(0.09, 0.055, 0.02, BLACK, [BX - 0.02, 0.73, -0.19]);
      g.cyl(0.024, 0.016, WHITE, [BX - 0.02, 0.73, -0.205], 'z');
    });
    part('hvac_air_flaps', [-0.15, 0.65, -1.0], function (g) {
      g.cyl(0.045, 0.006, WHITE, [BX + 0.05, 0.68, -0.188], 'z');                // eccentric plate
      g.ring(0.022, 0.004, IRON, [BX + 0.062, 0.69, -0.193], 'z');
      [[0.05, 0.71, -0.07, 0.79], [0.07, 0.66, 0.095, 0.615], [0.03, 0.66, -0.085, 0.625]].forEach(function (q) {
        g.bar([BX + q[0], q[1], -0.194], [BX + q[2], q[3], -0.184], 0.004, STEEL);
        g.cyl(0.008, 0.018, BLACK, [BX + q[2], q[3], -0.182], 'z');
      });
      g.box(0.09, 0.008, 0.09, RED, [BX - 0.06, 0.802, 0.0]).rotation.z = 0.35;  // flap blade
    });

    /* ---------- blower and intake, passenger side below the glovebox ---------- */
    var WZ = 0.37;
    part('hvac_blower_case', [0.1, 0.55, 0.85], function (g) {
      g.cyl(0.108, 0.115, CASE, [BX, 0.655, WZ], 'y', 0.108, true);
      g.ring(0.108, 0.006, BLACK, [BX, 0.597, WZ], 'y');
      g.ring(0.108, 0.006, BLACK, [BX, 0.712, WZ], 'y');
      g.ring(0.088, 0.02, CASE, [BX, 0.714, WZ], 'y');
      g.box(0.10, 0.11, 0.117, CASE, [BX + 0.03, 0.655, 0.2265]);                  // outlet to distribution case
    });
    part('hvac_blower_motor', [-0.45, 0.3, 0.85], function (g) {   // 150 mm wheel
      for (var i = 0; i < 26; i++) {
        var a = i / 26 * PI * 2;
        g.box(0.02, 0.07, 0.003, BLACK, [BX + Math.cos(a) * 0.07, 0.668, WZ + Math.sin(a) * 0.07]).rotation.y = -a + 0.5;
      }
      g.ring(0.072, 0.005, BLACK, [BX, 0.704, WZ], 'y');
      g.cyl(0.075, 0.006, BLACK, [BX, 0.632, WZ], 'y');
      g.cyl(0.042, 0.065, IRON, [BX, 0.605, WZ], 'y');
      g.cyl(0.072, 0.01, PLASTIC, [BX, 0.584, WZ], 'y');
      [0, 1, 2].forEach(function (i) {
        var a = i * PI * 2 / 3;
        g.box(0.022, 0.008, 0.022, PLASTIC, [BX + Math.cos(a) * 0.08, 0.584, WZ + Math.sin(a) * 0.08]);
      });
    });
    part('hvac_blower_regulator', [-0.75, 0.1, 0.55], function (g) {
      g.box(0.06, 0.028, 0.055, BLACK, [BX - 0.03, 0.5635, WZ + 0.075]);
      for (var i = 0; i < 5; i++) g.box(0.005, 0.03, 0.045, ALU, [BX - 0.05 + i * 0.01, 0.593, WZ + 0.075]);
      g.box(0.022, 0.016, 0.024, WHITE, [BX - 0.07, 0.565, WZ + 0.075]);
    });
    part('hvac_lower_cover', [0, -0.05, 0.95], function (g) {
      g.box(0.24, 0.008, 0.25, PLASTIC, [BX, 0.538, WZ + 0.01]);
      [-0.11, 0.11].forEach(function (x) { g.cyl(0.008, 0.012, STEEL, [BX + x, 0.532, WZ + 0.11], 'y'); });
    });
    part('hvac_cabin_filter_housing', [0.15, 1.0, 0.95], function (g) {
      [-0.118, 0.118].forEach(function (x) { g.box(0.008, 0.062, 0.29, CASE, [BX + x, 0.748, 0.40]); });
      [-0.145, 0.145].forEach(function (z) { g.box(0.24, 0.062, 0.008, CASE, [BX, 0.748, 0.40 + z]); });
      g.box(0.24, 0.006, 0.03, BLACK, [BX, 0.718, 0.27]);
      g.box(0.24, 0.006, 0.03, BLACK, [BX, 0.718, 0.53]);
    });
    part('hvac_cabin_filter', [0.15, 1.5, 0.95], function (g) {   // 275 x 219 x 54
      g.box(0.219, 0.006, 0.275, BLACK, [BX, 0.722, 0.40]);
      for (var i = 0; i < 18; i++) g.box(0.215, 0.05, 0.004, PAPER, [BX, 0.75, 0.272 + i * 0.015]).rotation.x = i % 2 ? 0.14 : -0.14;
    });
    part('hvac_upper_housing', [0.15, 2.05, 0.95], function (g) {
      g.box(0.25, 0.008, 0.30, CASE, [BX, 0.836, 0.40]);
      [-0.122, 0.122].forEach(function (x) { g.box(0.008, 0.05, 0.30, CASE, [BX + x, 0.8115, 0.40]); });
      for (var i = 0; i < 6; i++) g.box(0.20, 0.006, 0.012, BLACK, [BX, 0.8425, 0.29 + i * 0.04]);   // intake grid
    });
    part('hvac_recirc_element', [-0.25, 1.35, 1.2], function (g) {
      g.cyl(0.028, 0.03, BLACK, [BX - 0.05, 0.815, 0.575], 'z');
      g.cyl(0.034, 0.008, IRON, [BX - 0.05, 0.815, 0.575], 'z');
      g.bar([BX - 0.05, 0.815, 0.56], [BX - 0.02, 0.805, 0.53], 0.004, STEEL);
    });
    part('hvac_vac_valve', [-0.75, 1.0, 0.9], function (g) {
      g.box(0.032, 0.045, 0.028, BLACK, [0.298, 0.80, 0.52]);
      g.cyl(0.012, 0.03, BRASS, [0.298, 0.835, 0.52], 'y');
      [-0.008, 0.008].forEach(function (x) { g.cyl(0.004, 0.018, WHITE, [0.298 + x, 0.77, 0.52], 'y'); });
    });
    part('hvac_vac_lines', [-0.45, 1.6, 1.15], function (g) {
      g.tube([[0.29, 0.765, 0.52], [0.31, 0.745, 0.57], [0.40, 0.79, 0.60], [0.365, 0.815, 0.595]], 0.0035, GREEN);
      g.tube([[0.306, 0.765, 0.52], [0.37, 0.755, 0.565], [0.56, 0.76, 0.50], [0.66, 0.78, 0.38], [0.75, 0.77, 0.25], [0.86, 0.763, 0.05]], 0.0035, BLACK);
    });

    /* The case, blower and intake are laid out about x = BX above, then squeezed in x and moved rearward
       so that they end behind the firewall (x 0.498) and in front of the dash face (x 0.24). */
    // The blower and intake are squeezed harder, to fit between the glove box (x 0.345) and the firewall.
    var BLOW_X = 0.4225, BLOW_K = 0.6;
    function refit(ids, cx, k) {
      ids.forEach(function (id) {
        var fit = new THREE.Matrix4().makeScale(k, 1, 1);
        fit.setPosition(cx - BX * k, 0, 0);
        parts[id].object.children.forEach(function (m) {
          m.updateMatrix();
          m.geometry.applyMatrix4(m.matrix).applyMatrix4(fit);
          m.position.set(0, 0, 0); m.quaternion.identity(); m.scale.set(1, 1, 1);
        });
      });
    }
    refit(['hvac_case_lower', 'hvac_case_upper', 'hvac_evaporator', 'hvac_heater_core', 'hvac_heater_temp_sensor',
      'hvac_evap_temp_sensor', 'hvac_temp_sensor_extra', 'hvac_adapter', 'hvac_rear_cover', 'hvac_control_assembly',
      'hvac_air_flaps'], CASE_X, CASE_K);
    refit(['hvac_blower_case', 'hvac_blower_motor', 'hvac_blower_regulator', 'hvac_lower_cover',
      'hvac_cabin_filter_housing', 'hvac_cabin_filter', 'hvac_upper_housing', 'hvac_recirc_element'], BLOW_X, BLOW_K);

    /* ---------- outlets ---------- */
    // The louvres seen in the cabin are int_vent_* and int_defroster_nozzle_* (model_interior.js);
    // these are the duct ends just behind them, so the two never share a surface.
    part('hvac_vent_center', [-1.0, 1.55, 0], function (g) {
      [-0.07, 0.07].forEach(function (z) {
        g.box(0.018, 0.042, 0.096, BLACK, [0.272, 0.838, z]);
        g.box(0.004, 0.048, 0.104, STEEL, [0.2625, 0.838, z]);
      });
    });
    [['hvac_vent_left', -1], ['hvac_vent_right', 1]].forEach(function (v) {
      var s = v[1];
      part(v[0], [-0.6, 1.3, s * 0.75], function (g) {
        g.cyl(0.034, 0.018, BLACK, [0.288, 0.80, s * 0.62], 'x');
        g.ring(0.033, 0.004, STEEL, [0.282, 0.80, s * 0.62], 'x');
        g.tube([[0.296, 0.80, s * 0.62], [0.33, 0.825, s * 0.56], [0.35, 0.853, s * 0.33], [0.36, 0.866, s * 0.115]], 0.021, PLASTIC);
      });
    });
    part('hvac_defroster_nozzles', [0.25, 2.3, 0], function (g) {
      [-0.36, 0.36].forEach(function (z) {
        g.box(0.04, 0.012, 0.19, BLACK, [0.445, 0.881, z]);
        for (var i = 0; i < 7; i++) g.box(0.034, 0.003, 0.005, STEEL, [0.445, 0.8875, z - 0.078 + i * 0.026]);
        g.tube([[0.445, 0.877, z * 0.9], [0.43, 0.895, z * 0.55], [0.415, 0.862, z * 0.2]], 0.017, PLASTIC);
      });
    });

    /* ---------- controls ---------- */
    part('hvac_control_unit', [-0.95, 1.45, 0], function (g) {
      var stack = new THREE.Group();            // same tilt as the centre stack in model_cabin.js
      stack.position.set(0.158, 0.675, 0);
      stack.rotation.z = -0.47;
      function put(w, h, d, c, x, y, z) { stack.add(g.box(w, h, d, c, [x, y, z])); }   // moves it under the tilted stack
      // two round dials side by side above the radio, as in R170 photographs
      put(0.085, 0.062, 0.215, PLASTIC, 0.03, 0.078, 0);
      put(0.008, 0.060, 0.213, BLACK, -0.014, 0.078, 0);
      [-0.058, 0.058].forEach(function (z) {
        stack.add(g.cyl(0.030, 0.012, STEEL, [-0.022, 0.078, z], 'x'));
        stack.add(g.cyl(0.022, 0.022, BLACK, [-0.028, 0.078, z], 'x'));
        put(0.003, 0.018, 0.004, WHITE, -0.040, 0.086, z);
      });
      [-0.014, 0.012].forEach(function (y) { put(0.006, 0.018, 0.026, IRON, -0.020, 0.078 + y, 0); });
      g.group.add(stack);
    });
    part('hvac_ambient_sensor', [1.6, -0.3, -0.6], function (g) {
      g.cyl(0.009, 0.045, BLACK, [1.90, 0.292, -0.40], 'x');
      g.cyl(0.014, 0.014, BLACK, [1.874, 0.292, -0.40], 'x');
      g.box(0.02, 0.02, 0.014, WHITE, [1.858, 0.292, -0.40]);
      g.tube([[1.848, 0.292, -0.40], [1.80, 0.30, -0.47], [1.72, 0.33, -0.56]], 0.004, BLACK);
    });

    return { parts: parts };
  });
})();
