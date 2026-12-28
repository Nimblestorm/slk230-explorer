// SLK Explorer: air intake, supercharger, intercooler, fuel, evaporative, exhaust and ignition, one mesh group per part.
// Simplified shapes, placed from workshop manual drawings and photos (PDF pages 948, 5290, 5496, 5658) and the
// routes used by flows.js. Not scan data. Metres. +x front, +y up, +z right.
// Load after model_mechanical.js and model_engine.js. It takes over from these older stand-ins:
//   mech_supercharger, mech_intake, mech_air_filter, mech_ignition_coils, mech_fuel_tank, mech_fuel_pump,
//   mech_charcoal_canister, mech_fuel_lines, and model.js "exhaust" and "exhaust_hangers".
(function () {
  'use strict';
  var OLD = ['mech_supercharger', 'mech_intake', 'mech_air_filter', 'mech_ignition_coils', 'mech_fuel_tank',
    'mech_fuel_pump', 'mech_charcoal_canister', 'mech_fuel_lines'];

  // ---------- take the old combined shapes out ----------
  var base = window.buildModel;
  if (typeof base === 'function') window.buildModel = function (THREE) {
    var out = base(THREE);
    ['exhaust', 'exhaust_hangers'].forEach(function (id) {
      var p = out.parts[id];
      if (!p) return;
      if (p.object.parent) p.object.parent.remove(p.object);
      delete out.parts[id];
    });
    // model.js draws its own simple supercharger and alternator when the old mech card is absent
    var acc = out.root && out.root.getObjectByName('accessories');
    if (acc && (window.SLK_MODELS || []).length > 1) acc.visible = false;
    return out;
  };
  window.SLK_MODELS = (window.SLK_MODELS || []).map(function (build) {
    return function (THREE) {
      var out = build(THREE);
      OLD.forEach(function (id) { if (out && out.parts) delete out.parts[id]; });
      return out;
    };
  });

  // ---------- keep the moving-system views pointing at the new parts ----------
  function patchFlows() {
    var SWAP = {
      mech_air_filter: ['air_cleaner_housing', 'air_cleaner_lid', 'air_filter_element', 'air_intake_scoop', 'air_recirc_flap'],
      mech_supercharger: ['air_supercharger', 'air_sc_clutch', 'air_sc_inlet_pipe', 'air_sc_rotors'],
      mech_intake: ['air_intake_manifold', 'air_throttle', 'air_charge_pipe_left', 'air_maf_sensor', 'fuel_rail', 'fuel_injectors'],
      mech_fuel_tank: ['fuel_tank', 'fuel_strainer'],
      mech_fuel_pump: ['fuel_pump', 'fuel_filter'],
      mech_fuel_lines: ['fuel_lines'],
      exhaust: ['exh_manifold', 'exh_front_pipe', 'exh_catalytic_converter', 'exh_rear_muffler', 'exh_tail_tip', 'exh_o2_upstream', 'exh_o2_downstream']
    };
    function swap(list) {
      var out = [];
      (list || []).forEach(function (id) {
        (SWAP[id] || [id]).forEach(function (n) { if (out.indexOf(n) < 0) out.push(n); });
      });
      return out;
    }
    (window.SLK_FLOWS || []).forEach(function (f) {
      if (f.airFuelPatched) return;
      f.airFuelPatched = true;
      f.keep = swap(f.keep);
      (f.steps || []).forEach(function (s) {
        s.parts = swap(s.parts);
        // the cooler now exists as a part, so light it in its own step
        if (f.id === 'air' && s.segs && s.segs.indexOf('cooler') >= 0) s.parts = ['air_intercooler', 'air_charge_pipe_right', 'air_charge_pipe_left'];
      });
    });
  }

  window.SLK_MODELS.push(function (THREE) {
    patchFlows();
    var parts = {};
    var V = function (p) { return new THREE.Vector3(p[0], p[1], p[2]); };
    var UP = new THREE.Vector3(0, 1, 0), PI = Math.PI;

    var ALU = 0xb9bec4, IRON = 0x5c6066, STEEL = 0x8d9298, BLACK = 0x1c1e20, RUBBER = 0x2a2a2c,
        PLASTIC = 0x34363a, WHITE = 0xe3e1d6, RED = 0xb3362c, GOLD = 0xb99a55, BLUE = 0x3a5f9a,
        EXH = 0x9a7a62, HEAT = 0x8b8780, SHIELD = 0xc9ccd0, FUELC = 0xa89a5a, GREEN = 0x4f7a52, TANK = 0x77726a;

    function part(id, explode, build) {
      if (!has[id]) return;                              // card left to the detailed engine files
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
        add: add,
        box: function (w, h, d, c, p) { return add(new THREE.BoxGeometry(w, h, d), c, p); },
        // cylinder along axis 'x', 'y' or 'z'
        cyl: function (r, len, c, p, axis, r2, seg) {
          var m = add(new THREE.CylinderGeometry(r2 === undefined ? r : r2, r, len, seg || 20), c, p);
          if (axis === 'x') m.rotation.z = -PI / 2;
          if (axis === 'z') m.rotation.x = PI / 2;
          return m;
        },
        bar: function (a, b, r, c) {
          var A = V(a), B = V(b), d = B.clone().sub(A);
          var m = add(new THREE.CylinderGeometry(r, r, d.length(), 12), c);
          m.position.copy(A).add(B).multiplyScalar(0.5);
          m.quaternion.setFromUnitVectors(UP, d.normalize());
          return m;
        },
        tube: function (pts, r, c, seg) {
          var curve = new THREE.CatmullRomCurve3(pts.map(V), false, 'centripetal');
          return add(new THREE.TubeGeometry(curve, seg || Math.max(12, pts.length * 10), r, 10, false), c);
        },
        // ring whose normal is the direction n (an axis letter or a vector)
        ring: function (R, r, c, p, n) {
          var m = add(new THREE.TorusGeometry(R, r, 8, 28), c, p);
          var d = n === 'x' ? [1, 0, 0] : n === 'y' ? [0, 1, 0] : n === 'z' ? [0, 0, 1] : n;
          m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), V(d).normalize());
          return m;
        },
        // hose clamp at a point on a route
        clamp: function (p, dir, r, c) {
          var d = V(dir).normalize();
          g.bar([p[0] - d.x * 0.007, p[1] - d.y * 0.007, p[2] - d.z * 0.007], [p[0] + d.x * 0.007, p[1] + d.y * 0.007, p[2] + d.z * 0.007], r, c || STEEL);
        },
        // worm-drive hose clamp: thin band round the hose with its screw housing
        hclamp: function (p, dir, r) {
          var d = V(dir).normalize();
          var band = add(new THREE.CylinderGeometry(r, r, 0.011, 24, 1, true), STEEL, p);
          band.quaternion.setFromUnitVectors(UP, d);
          var n = UP.clone().addScaledVector(d, -d.y);
          if (n.lengthSq() < 0.01) n.set(1, 0, 0).addScaledVector(d, -d.x);
          n.normalize();
          var t = new THREE.Vector3().crossVectors(n, d);
          var at = V(p).addScaledVector(n, r + 0.003);
          var h = add(new THREE.BoxGeometry(0.016, 0.008, 0.013), STEEL, [at.x, at.y, at.z]);
          h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(t, n, d));
          at.addScaledVector(t, 0.011);
          g.bar([at.x, at.y, at.z], [at.x + t.x * 0.006, at.y + t.y * 0.006, at.z + t.z * 0.006], 0.0042, IRON);
        },
        // corrugated hose: a tube whose radius steps in and out; "ribs" rings between the two plain cuffs
        bellows: function (pts, r, c, ribs, amp) {
          var curve = new THREE.CatmullRomCurve3(pts.map(V), false, 'centripetal');
          var segs = ribs * 6, radial = 18, geo = new THREE.TubeGeometry(curve, segs, r, radial, false);
          var a = geo.attributes.position, v = new THREE.Vector3();
          for (var i = 0; i <= segs; i++) {
            var u = i / segs, mid = curve.getPointAt(u);
            var k = (u < 0.07 || u > 0.93) ? 1 : 1 + (amp || 0.12) * [0, 0.7, 1, 0.7, 0, -0.35][i % 6];
            for (var j = 0; j <= radial; j++) {
              var n = i * (radial + 1) + j;
              v.fromBufferAttribute(a, n).sub(mid).multiplyScalar(k).add(mid);
              a.setXYZ(n, v.x, v.y, v.z);
            }
          }
          geo.computeVertexNormals();
          return add(geo, c);
        },
        // slab with rounded corners, w along x, d along z, from y0 up to y1; "hole" leaves a wall that thick
        slab: function (cx, cz, w, d, y0, y1, rad, c, hole) {
          function outline(path, w, d, r) {
            path.moveTo(-w / 2 + r, -d / 2); path.lineTo(w / 2 - r, -d / 2); path.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
            path.lineTo(w / 2, d / 2 - r); path.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2); path.lineTo(-w / 2 + r, d / 2);
            path.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r); path.lineTo(-w / 2, -d / 2 + r); path.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
            return path;
          }
          var s = outline(new THREE.Shape(), w, d, rad);
          if (hole) s.holes.push(outline(new THREE.Path(), w - 2 * hole, d - 2 * hole, Math.max(0.004, rad - hole)));
          var geo = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 6 });
          geo.rotateX(-PI / 2);
          return add(geo, c, [cx, y0, cz]);
        },
        // oval can lying along x
        can: function (profile, c, p, sy, sz) {
          var geo = new THREE.LatheGeometry(profile.map(function (q) { return new THREE.Vector2(q[0], q[1]); }), 32);
          geo.rotateZ(-PI / 2);
          var m = add(geo, c, p);
          m.scale.set(1, sy || 1, sz || 1);
          return m;
        }
      };
      build(g);
      parts[id] = { object: group, explode: V(explode) };
    }

    // Same engine frame as model_engine.js: crank axis at the rear face, leaning 15 deg right and,
    // when the detailed engine is loaded, dropping toward the front.
    var has = {};
    (window.PARTS || []).forEach(function (p) { if (p) has[p.id] = true; });
    var LEAN = 15 * PI / 180, DROP = has.eng_cylinder_head ? Math.atan2(0.06, 0.655) : 0;
    var Q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -DROP)
      .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), LEAN));
    var CYL = [0.415, 0.315, 0.215, 0.115];              // bore centres along the engine, cylinder 1 to 4
    function eng(x, y, z) {                              // engine frame to world
      var v = new THREE.Vector3(x, y, z).applyQuaternion(Q);
      return [0.73 + v.x, 0.42 + v.y, v.z];
    }

    // ================= fresh air and air cleaner =================
    // Box in the right front corner of the bay, ahead of the strut tower (p. 948 and photos of other R170s).
    var AX = 1.455, AZ = 0.462;
    part('air_intake_scoop', [0.45, 0.75, 0.9], function (g) {
      g.tube([[AX + 0.11, 0.692, 0.450], [1.595, 0.688, 0.422], [1.625, 0.676, 0.398], [1.652, 0.674, 0.385]], 0.029, BLACK);
      g.box(0.028, 0.05, 0.095, BLACK, [1.664, 0.672, 0.385]);      // mouth at the radiator support
      g.hclamp([AX + 0.129, 0.691, 0.438], [1, 0, -0.8], 0.032);
    });
    part('air_cleaner_housing', [0, 0.55, 0.95], function (g) {
      g.slab(AX, AZ, 0.228, 0.232, 0.642, 0.713, 0.035, BLACK, 0.009);  // open tray
      g.slab(AX, AZ, 0.212, 0.216, 0.636, 0.648, 0.028, BLACK);         // floor
      g.slab(AX, AZ, 0.15, 0.17, 0.626, 0.639, 0.02, BLACK);            // sump step
      g.cyl(0.032, 0.026, BLACK, [AX + 0.118, 0.680, 0.450], 'x');      // fresh air inlet
      [-0.075, 0.065].forEach(function (dx) {                           // spring clips, outer side
        g.box(0.022, 0.05, 0.005, STEEL, [AX + dx, 0.712, AZ + 0.1185]);
        g.box(0.026, 0.008, 0.012, STEEL, [AX + dx, 0.739, AZ + 0.120]);
      });
    });
    part('air_filter_element', [0, 0.95, 0.95], function (g) {      // panel element; footprint fitted to the box
      g.slab(AX, AZ, 0.196, 0.204, 0.714, 0.720, 0.012, 0xb5651d, 0.014);
      for (var i = 0; i < 19; i++) {
        var f = g.box(0.004, 0.044, 0.176, 0xe8d9a8, [AX - 0.081 + i * 0.009, 0.720, AZ]);
        f.rotation.z = i % 2 ? 0.13 : -0.13;
      }
    });
    part('air_cleaner_lid', [0, 1.35, 0.95], function (g) {
      g.slab(AX, AZ, 0.232, 0.236, 0.715, 0.762, 0.037, PLASTIC, 0.010);
      g.slab(AX, AZ, 0.228, 0.232, 0.758, 0.774, 0.035, PLASTIC);      // top
      // smooth flat top with a low raised centre; hinge tabs inboard and stiffening ribs on the outer wall
      g.slab(AX, AZ, 0.188, 0.196, 0.771, 0.778, 0.030, PLASTIC, 0.004);
      [-0.07, 0, 0.07].forEach(function (dx) { g.box(0.022, 0.022, 0.016, PLASTIC, [AX + dx, 0.728, AZ - 0.122]); });
      [-0.06, -0.02, 0.02, 0.06].forEach(function (dx) { g.box(0.006, 0.040, 0.008, PLASTIC, [AX + dx, 0.736, AZ + 0.118]); });
      g.cyl(0.036, 0.022, PLASTIC, [1.338, 0.739, 0.392], 'x');         // outlet to the suction hose
    });
    part('air_cleaner_mounts', [0, 0.2, 1.1], function (g) {
      [[1.385, 0.455], [1.385, 0.530], [1.475, 0.450]].forEach(function (q) {
        g.cyl(0.016, 0.024, RUBBER, [q[0], 0.637, q[1]], 'y');
        g.cyl(0.006, 0.022, STEEL, [q[0], 0.616, q[1]], 'y');
      });
      // bracket back to the strut tower and down to the body at the front
      g.bar([1.395, 0.602, 0.455], [1.305, 0.602, 0.470], 0.007, STEEL);
      g.bar([1.395, 0.602, 0.530], [1.305, 0.602, 0.500], 0.007, STEEL);
      g.bar([1.385, 0.602, 0.455], [1.385, 0.602, 0.530], 0.006, STEEL);
      g.bar([1.385, 0.602, 0.455], [1.480, 0.602, 0.450], 0.007, STEEL);
      g.bar([1.475, 0.602, 0.450], [1.465, 0.480, 0.446], 0.008, STEEL);
    });
    ['air_cleaner_housing', 'air_filter_element', 'air_cleaner_lid'].forEach(function (id) {
      if (parts[id]) parts[id].object.children.forEach(function (m) { m.position.y += 0.012; });
    });
    part('air_maf_sensor', [0.55, 0.6, -0.9], function (g) {
      g.bar([1.455, 0.55, -0.375], [1.435, 0.635, -0.345], 0.044, ALU);
      g.box(0.05, 0.03, 0.035, BLACK, [1.445, 0.60, -0.40]);         // sensor insert and plug
      g.box(0.025, 0.022, 0.028, PLASTIC, [1.445, 0.60, -0.43]);
    });
    part('air_maf_hose', [0.55, 0.3, -1.1], function (g) {
      g.tube([[1.466, 0.50, -0.385], [1.455, 0.55, -0.375]], 0.046, RUBBER, 6);
      g.ring(0.047, 0.004, STEEL, [1.457, 0.54, -0.377], [-0.2, 1, 0.2]);
    });
    part('air_intake_duct_hose', [0.55, 0.95, -0.8], function (g) {
      g.bellows([[1.435, 0.635, -0.345], [1.412, 0.688, -0.334], [1.375, 0.718, -0.322], [1.315, 0.734, -0.308]], 0.040, RUBBER, 7, 0.11);
      g.hclamp([1.4305, 0.647, -0.3425], [-0.4, 0.9, 0.2], 0.0435);
      g.hclamp([1.327, 0.7315, -0.3105], [-1, 0.3, 0.2], 0.0435);
    });
    part('air_recirc_flap', [0.25, 1.35, 0.35], function (g) {      // cast flap body on the inner side of the cleaner
      g.cyl(0.028, 0.058, ALU, [1.375, 0.726, 0.330], 'z');
      g.cyl(0.034, 0.008, ALU, [1.375, 0.726, 0.354], 'z');
      g.box(0.05, 0.012, 0.046, ALU, [1.375, 0.754, 0.330]);
      g.slab(1.372, 0.330, 0.052, 0.050, 0.758, 0.790, 0.012, BLACK); // vacuum / electric actuator
      g.cyl(0.015, 0.01, BLACK, [1.366, 0.793, 0.330], 'y');
      g.box(0.022, 0.018, 0.024, PLASTIC, [1.408, 0.776, 0.330]);     // plug
      g.tube([[1.417, 0.776, 0.330], [1.44, 0.79, 0.338], [1.455, 0.782, 0.37]], 0.0045, BLACK, 10);
      [-1, 1].forEach(function (s) { g.cyl(0.004, 0.006, STEEL, [1.375 + s * 0.018, 0.761, 0.311], 'y', undefined, 6); });
    });
    part('air_recirc_flap_seal', [0.55, 1.2, 0.3], function (g) {
      g.ring(0.029, 0.0045, RED, [1.375, 0.726, 0.3605], 'z');
    });
    ['air_recirc_flap', 'air_recirc_flap_seal'].forEach(function (id) {       // seat them on the box face
      if (parts[id]) parts[id].object.children.forEach(function (m) { m.position.z -= 0.013; });
    });
    var RECIRC = [[1.375, 0.726, 0.305], [1.378, 0.724, 0.280], [1.395, 0.695, 0.272], [1.395, 0.63, 0.285], [1.37, 0.557, 0.320], [1.305, 0.522, 0.338], [1.262, 0.510, 0.337], [1.250, 0.488, 0.328]];
    part('air_recirc_pipe', [0.75, 0.85, 0.45], function (g) {
      g.bellows(RECIRC, 0.019, BLACK, 24, 0.13);
      g.hclamp([1.376, 0.7255, 0.297], [0, -0.1, -1], 0.023);
      g.hclamp([1.268, 0.5115, 0.3375], [-1, -0.2, 0], 0.023);
      g.cyl(0.021, 0.018, ALU, [1.249, 0.488, 0.326], 'y');              // stub on the supercharger outlet
    });
    // large ribbed suction hose: cleaner -> down into the supercharger's upper connection
    var SUCTION = [[1.330, 0.750, 0.392], [1.295, 0.745, 0.372], [1.245, 0.732, 0.312], [1.185, 0.722, 0.285], [1.138, 0.695, 0.275], [1.122, 0.648, 0.275], [1.112, 0.590, 0.275], [1.11, 0.545, 0.275]];
    part('air_sc_inlet_pipe', [0, 1.05, 0.55], function (g) {
      g.bellows(SUCTION, 0.033, RUBBER, 18, 0.14);
      g.bar([1.238, 0.674, 0.351], [1.232, 0.722, 0.305], 0.0155, BLACK);   // engine breather joins here
      g.hclamp([1.3195, 0.749, 0.386], [-0.85, 0, -0.5], 0.037);
      g.hclamp([1.1105, 0.562, 0.275], [0, 1, 0], 0.037);
    });
    part('air_sc_inlet_gasket', [-0.45, 0.95, 0.6], function (g) {
      g.ring(0.033, 0.005, RED, [1.11, 0.545, 0.275], 'y');
    });

    // ================= supercharger =================
    part('air_supercharger', [0.25, 0.25, 0.95], function (g) {
      g.cyl(0.062, 0.21, ALU, [1.19, 0.43, 0.248], 'x');             // two rotor bores
      g.cyl(0.062, 0.21, ALU, [1.19, 0.43, 0.302], 'x');
      g.box(0.21, 0.035, 0.10, ALU, [1.19, 0.475, 0.275]);
      for (var i = 0; i < 6; i++) g.box(0.006, 0.075, 0.175, ALU, [1.11 + i * 0.032, 0.43, 0.275]);
      g.cyl(0.05, 0.025, IRON, [1.083, 0.43, 0.275], 'x');           // rear end cover
      g.cyl(0.04, 0.05, ALU, [1.318, 0.43, 0.275], 'x');             // nose
      g.cyl(0.033, 0.05, ALU, [1.21, 0.385, 0.32], 'z');             // outlet
    });
    part('air_sc_upper_gasket', [0.1, 0.72, 0.95], function (g) {
      g.box(0.11, 0.004, 0.10, RED, [1.12, 0.494, 0.275]);
    });
    part('air_sc_upper_housing', [0.1, 1.0, 0.95], function (g) {
      g.box(0.105, 0.028, 0.095, IRON, [1.12, 0.511, 0.275]);
      g.cyl(0.035, 0.03, IRON, [1.11, 0.533, 0.275], 'y');
    });
    part('air_sc_rotors', [-0.55, 0.3, 0.95], function (g) {
      [0.248, 0.302].forEach(function (z, k) {
        g.cyl(0.012, 0.19, STEEL, [1.19, 0.43, z], 'x');
        for (var lobe = 0; lobe < 3; lobe++) {
          var pts = [];
          for (var i = 0; i <= 8; i++) {
            var a = lobe * 2 * PI / 3 + (k ? -1 : 1) * i / 8 * 1.05 + k * PI / 3;
            pts.push([1.11 + i * 0.02, 0.43 + 0.017 * Math.cos(a), z + 0.017 * Math.sin(a)]);
          }
          g.tube(pts, 0.008, ALU, 16);
        }
        g.cyl(0.024, 0.012, STEEL, [1.29, 0.43, z], 'x');            // timing gears
      });
      g.cyl(0.018, 0.035, BLACK, [1.318, 0.43, 0.275], 'x');         // drive coupler
    });
    part('air_sc_clutch', [0.85, 0.25, 0.95], function (g) {
      g.cyl(0.053, 0.022, 0x6a6e74, [1.352, 0.43, 0.275], 'x');      // magnetic coil holder
      g.cyl(0.050, 0.03, STEEL, [1.385, 0.43, 0.275], 'x');          // pulley
      for (var i = 0; i < 5; i++) g.ring(0.050, 0.0025, IRON, [1.373 + i * 0.006, 0.43, 0.275], 'x');
      g.cyl(0.042, 0.008, IRON, [1.405, 0.43, 0.275], 'x');          // armature plate
      for (var k = 0; k < 3; k++) g.cyl(0.006, 0.006, BLACK, [1.412, 0.43 + 0.027 * Math.cos(k * 2.09), 0.275 + 0.027 * Math.sin(k * 2.09)], 'x');
    });
    part('air_sc_clutch_bearing', [1.3, 0.25, 0.95], function (g) {
      g.ring(0.025, 0.006, STEEL, [1.377, 0.43, 0.275], 'x');
      g.ring(0.025, 0.006, STEEL, [1.393, 0.43, 0.275], 'x');
    });
    part('air_sc_bracket', [0, -0.15, 0.95], function (g) {
      g.box(0.15, 0.10, 0.016, IRON, [1.165, 0.41, 0.165]);
      g.box(0.14, 0.014, 0.09, IRON, [1.165, 0.362, 0.215]);
      [1.11, 1.22].forEach(function (x) { g.cyl(0.011, 0.022, STEEL, [x, 0.44, 0.165], 'z'); });
    });

    // ================= charge air =================
    var RIGHT = [[1.21, 0.385, 0.34], [1.25, 0.375, 0.37], [1.42, 0.31, 0.40], [1.62, 0.26, 0.42], [1.73, 0.265, 0.42]];
    part('air_charge_pipe_right', [0.5, -0.55, 0.8], function (g) { g.tube(RIGHT, 0.033, BLACK); });
    part('air_intercooler', [1.55, -0.15, 0], function (g) {         // behind the front bumper (p. 948, 5656)
      g.box(0.05, 0.095, 0.58, IRON, [1.795, 0.27, 0]);
      for (var i = 0; i < 9; i++) g.box(0.056, 0.003, 0.575, ALU, [1.795, 0.230 + i * 0.010, 0]);
      [-1, 1].forEach(function (s) {
        g.box(0.075, 0.125, 0.055, ALU, [1.795, 0.27, s * 0.3175]);
        g.tube([[1.795, 0.27, s * 0.34], [1.775, 0.268, s * 0.395], [1.73, 0.265, s * 0.42]], 0.033, ALU, 10);
        g.box(0.04, 0.012, 0.028, ALU, [1.795, 0.338, s * 0.3175]);  // mounting tabs
      });
    });
    part('air_intercooler_scoop', [2.0, -0.45, 0], function (g) {
      var a = g.box(0.09, 0.008, 0.62, PLASTIC, [1.86, 0.215, 0]); a.rotation.z = -0.25;
      var b = g.box(0.07, 0.008, 0.56, PLASTIC, [1.85, 0.325, 0]); b.rotation.z = 0.25;
      [-0.28, 0, 0.28].forEach(function (z) { g.box(0.05, 0.07, 0.008, PLASTIC, [1.855, 0.27, z]); });
    });
    [['air_intercooler_bracket_r', 1], ['air_intercooler_bracket_l', -1]].forEach(function (q) {
      var s = q[1];
      part(q[0], [1.55, 0.45, s * 0.55], function (g) {
        g.box(0.008, 0.09, 0.028, STEEL, [1.765, 0.375, s * 0.3175]);
        g.box(0.045, 0.008, 0.028, STEEL, [1.783, 0.358, s * 0.3175]);
        g.cyl(0.008, 0.02, STEEL, [1.757, 0.405, s * 0.3175], 'x');
      });
    });
    part('air_intercooler_grommets', [1.55, -0.85, 0], function (g) {
      [-0.3175, 0.3175].forEach(function (z) {
        g.ring(0.014, 0.008, RUBBER, [1.795, 0.202, z], 'y');
        g.ring(0.012, 0.006, RUBBER, [1.795, 0.350, z], 'y');
      });
    });
    var LEFT = [[1.73, 0.265, -0.42], [1.66, 0.30, -0.42], [1.50, 0.42, -0.40], [1.466, 0.50, -0.385]];
    part('air_charge_pipe_left', [0.5, 0.05, -1.05], function (g) {
      g.tube(LEFT, 0.033, BLACK);
      // upper pipe: from the ribbed hose rearward over the manifold side, then turning in to the throttle
      g.tube([[1.325, 0.732, -0.310], [1.24, 0.743, -0.303], [1.12, 0.747, -0.302], [1.04, 0.747, -0.298], [0.997, 0.746, -0.272], [0.985, 0.745, -0.228]], 0.036, BLACK, 48);
      g.box(0.022, 0.016, 0.02, BLACK, [1.16, 0.786, -0.302]);        // moulded boss and intake air temperature plug
      g.box(0.018, 0.018, 0.024, PLASTIC, [1.16, 0.801, -0.302]);
    });
    part('air_charge_boot', [0.95, 0.35, -0.95], function (g) {
      g.tube([[1.585, 0.355, -0.41], [1.545, 0.386, -0.407], [1.51, 0.412, -0.40]], 0.041, RUBBER, 8);
    });
    part('air_charge_clamps', [0.9, -0.95, 0], function (g) {
      g.hclamp([1.73, 0.265, 0.42], [1, 0, -0.3], 0.037);
      g.hclamp([1.73, 0.265, -0.42], [1, 0, 0.3], 0.037);
      g.hclamp([1.27, 0.37, 0.376], [1, -0.4, 0.2], 0.037);
      g.hclamp([1.575, 0.3625, -0.408], [-0.7, 0.55, 0.1], 0.0425);
      g.hclamp([1.52, 0.405, -0.402], [-0.7, 0.55, 0.1], 0.0425);
      g.hclamp([0.987, 0.7452, -0.240], [-0.2, 0, 1], 0.040);
    });
    part('air_charge_seals', [1.25, -0.6, 0], function (g) {
      g.ring(0.033, 0.0045, RED, [1.705, 0.263, 0.421], [1, 0.1, 0]);
      g.ring(0.033, 0.0045, RED, [1.705, 0.275, -0.42], [1, -0.4, 0]);
      g.ring(0.033, 0.0045, RED, [1.228, 0.381, 0.35], [1, -0.2, 0.7]);
    });

    // ================= throttle and intake manifold (left side of the head) =================
    // Throttle position and the exposed manifold follow the car engine photo: the actuator sits beside the
    // rear half of the fuel rail with its bore across the car, fed from the left by the black charge pipe.
    var TX = 0.985, TY = 0.745;
    part('air_throttle_flange', [0.75, 0.65, -0.85], function (g) {
      g.cyl(0.043, 0.012, ALU, [TX, TY, -0.222], 'z');
    });
    part('air_throttle', [0.45, 0.85, -0.95], function (g) {
      g.cyl(0.036, 0.056, ALU, [TX, TY, -0.190], 'z');
      g.box(0.078, 0.076, 0.010, ALU, [TX, TY, -0.212]);            // square mounting face
      [-1, 1].forEach(function (i) {
        [-1, 1].forEach(function (j) { g.cyl(0.0055, 0.012, STEEL, [TX + i * 0.031, TY + j * 0.030, -0.205], 'z', undefined, 6); });
      });
      g.box(0.052, 0.042, 0.050, ALU, [TX - 0.014, TY + 0.040, -0.183]);   // actuator housing
      g.box(0.044, 0.008, 0.042, BLACK, [TX - 0.014, TY + 0.063, -0.183]); // cover
      g.cyl(0.022, 0.036, ALU, [TX + 0.026, TY + 0.028, -0.180], 'x');     // motor
      g.box(0.03, 0.022, 0.028, BLACK, [TX - 0.052, TY + 0.046, -0.183]);  // connector
      g.bellows([[TX - 0.065, TY + 0.046, -0.183], [0.895, 0.806, -0.168], [0.850, 0.795, -0.140], [0.810, 0.760, -0.138], [0.795, 0.722, -0.135]], 0.0065, BLACK, 20, 0.16);
    });
    part('air_throttle_adapter_gasket', [0.25, 0.95, -0.95], function (g) {
      g.cyl(0.040, 0.004, RED, [TX, TY, -0.160], 'z');
    });
    part('air_throttle_adapter', [0.05, 1.05, -0.95], function (g) {
      g.cyl(0.042, 0.010, IRON, [TX, TY, -0.153], 'z');
      g.tube([[TX, TY, -0.152], [TX, TY - 0.008, -0.135], [TX, TY - 0.040, -0.142], [TX, 0.672, -0.180], [TX, 0.660, -0.198]], 0.029, IRON, 32);
    });
    var PY = 0.655, PZ = -0.200;                                     // plenum axis
    part('air_intake_manifold', [0, 0.65, -0.85], function (g) {
      g.bar([0.862, PY, PZ], [1.122, PY, PZ], 0.038, ALU);
      [0.862, 1.122].forEach(function (x) {
        var e = g.add(new THREE.SphereGeometry(0.038, 18, 12), ALU, [x, PY, PZ]); e.scale.set(0.45, 1, 1);
      });
      CYL.forEach(function (lx) {
        var port = eng(lx, 0.248, -0.122), x = port[0];
        var xr = lx > 0.4 ? x - 0.016 : x;                              // runner 1 passes behind the oil filter
        g.tube([[xr, 0.668, -0.185], [xr, 0.702, -0.150], [xr, 0.711, -0.100], port], lx > 0.4 ? 0.019 : 0.021, ALU, 20);
        g.box(0.050, 0.046, 0.009, ALU, [x, port[1], port[2] - 0.007]);      // runner flange
        g.cyl(0.0055, 0.01, STEEL, [x + 0.033, port[1], port[2] - 0.014], 'z', undefined, 6);
      });
      g.bar(eng(0.07, 0.230, -0.122), eng(0.46, 0.230, -0.122), 0.008, ALU);   // head flange
      g.bar([0.91, 0.680, -0.205], [0.91, 0.760, -0.220], 0.0095, ALU);       // brake booster connection
      g.bar([0.920, 0.680, -0.185], [0.920, 0.742, -0.142], 0.008, ALU);      // breather connection
      for (var i = 0; i < 4; i++) g.box(0.006, 0.010, 0.050, ALU, [1.020 + i * 0.026, PY + 0.035, PZ]);
    });
    part('air_intake_gasket', [0, 0.45, -0.55], function (g) {
      CYL.forEach(function (x) { var r = g.ring(0.023, 0.0045, RED, eng(x, 0.248, -0.114), [0, -Math.sin(LEAN), Math.cos(LEAN)]); r.scale.set(1.15, 1, 1); });
    });
    part('air_map_sensor', [-0.45, 1.05, -0.95], function (g) {
      g.cyl(0.007, 0.018, BLACK, [0.866, 0.696, -0.222], 'y');
      g.box(0.038, 0.022, 0.032, BLACK, [0.866, 0.712, -0.222]);
      g.box(0.022, 0.018, 0.022, PLASTIC, [0.838, 0.714, -0.222]);
    });
    part('air_vacuum_lines', [-0.25, 1.35, -0.6], function (g) {
      // braided hose from the pressure regulator back to the manifold
      g.tube([[1.198, 0.797, -0.095], [1.15, 0.806, -0.100], [1.02, 0.815, -0.118], [0.945, 0.800, -0.128], [0.932, 0.755, -0.155], [0.932, 0.685, -0.188]], 0.0055, BLACK, 48);
      g.tube([[1.105, 0.688, -0.205], [1.118, 0.722, -0.198], [1.11, 0.742, -0.187]], 0.0045, BLACK, 12);
      g.tube([[1.11, 0.742, -0.152], [1.10, 0.753, -0.138], [1.09, 0.756, -0.140]], 0.0045, BLACK, 10);
      // switchover valve forward, under the top of the front head cover, to the air shut-off valve
      g.tube([[1.09, 0.760, -0.130], [1.16, 0.756, -0.132], [1.27, 0.724, -0.130], [1.315, 0.718, -0.092], [1.355, 0.672, -0.075], [1.374, 0.668, 0.02], [1.372, 0.668, 0.12], [1.355, 0.660, 0.240], [1.320, 0.634, 0.276], [1.284, 0.620, 0.258]], 0.0045, BLACK, 80);
    });
    part('air_vacuum_check_valve', [0.1, 1.6, -0.7], function (g) {
      g.cyl(0.013, 0.022, WHITE, [1.11, 0.742, -0.176], 'z');
      g.cyl(0.010, 0.014, BLACK, [1.11, 0.742, -0.159], 'z');
    });

    // ================= secondary air (right side) =================
    part('air_sec_pump', [0.75, -0.45, 0.95], function (g) {
      g.cyl(0.052, 0.07, BLACK, [1.32, 0.36, 0.475], 'x');
      g.cyl(0.035, 0.035, PLASTIC, [1.265, 0.36, 0.475], 'x');
      g.cyl(0.016, 0.05, BLACK, [1.33, 0.41, 0.47], 'y');
    });
    part('air_sec_hose_shutoff', [0.95, 0.45, 0.75], function (g) {
      g.tube([[1.33, 0.43, 0.47], [1.352, 0.515, 0.392], [1.326, 0.566, 0.322], [1.295, 0.575, 0.258]], 0.017, RUBBER);
      g.hclamp([1.329, 0.443, 0.463], [-0.2, 1, -0.6], 0.0205);
    });
    part('air_sec_shutoff', [0.55, 0.85, 0.65], function (g) {
      g.cyl(0.032, 0.035, IRON, [1.280, 0.575, 0.250], 'y');
      g.cyl(0.026, 0.025, BLACK, [1.280, 0.605, 0.250], 'y');         // vacuum can
      g.cyl(0.018, 0.075, IRON, [1.270, 0.575, 0.250], 'x');
    });
    part('air_sec_hose_check', [0.35, 1.15, 0.65], function (g) {
      g.tube([[1.233, 0.575, 0.250], [1.19, 0.608, 0.238], [1.144, 0.632, 0.206]], 0.016, RUBBER, 10);
    });
    part('air_sec_check', [0.1, 1.15, 0.75], function (g) {
      g.cyl(0.022, 0.02, STEEL, [1.136, 0.632, 0.206], 'x');
      g.cyl(0.017, 0.03, ALU, [1.112, 0.634, 0.203], 'x');
      g.cyl(0.012, 0.012, STEEL, [1.094, 0.636, 0.198], 'x', undefined, 6);
    });
    part('air_sec_pipe', [-0.25, 1.15, 0.75], function (g) {
      g.tube([[1.090, 0.636, 0.196], [1.055, 0.640, 0.184], [1.022, 0.636, 0.172], [1.015, 0.625, 0.145]], 0.011, STEEL);
      g.cyl(0.015, 0.012, IRON, [1.015, 0.626, 0.153], 'z', undefined, 6);
    });
    part('air_sec_switchover', [-0.35, 1.45, -0.35], function (g) {
      g.box(0.036, 0.034, 0.028, BLACK, [1.072, 0.756, -0.135]);
      g.box(0.022, 0.018, 0.022, BLUE, [1.072, 0.782, -0.141]);
      g.box(0.008, 0.066, 0.022, STEEL, [1.092, 0.718, -0.135]);      // tab down between runners 1 and 2
      g.bar([1.092, 0.690, -0.135], [1.092, 0.688, -0.180], 0.004, STEEL);
    });

    // ================= fuel tank and filler =================
    part('fuel_tank', [-0.25, 1.15, 0], function (g) {
      g.box(0.22, 0.19, 0.90, TANK, [-1.01, 0.625, 0]);
      g.box(0.16, 0.07, 0.56, TANK, [-1.01, 0.50, 0]);
      g.cyl(0.095, 0.90, TANK, [-1.01, 0.66, 0], 'z', undefined, 24);
      g.ring(0.052, 0.008, IRON, [-1.01, 0.757, 0.22], 'y');         // sender opening
    });
    part('fuel_tank_straps', [-0.6, 1.15, 0], function (g) {
      [-0.34, 0.34].forEach(function (z) {
        g.box(0.016, 0.25, 0.035, STEEL, [-1.132, 0.635, z]);
        g.box(0.05, 0.012, 0.035, STEEL, [-1.11, 0.755, z]);
        g.box(0.05, 0.012, 0.035, STEEL, [-1.11, 0.516, z]);
      });
    });
    part('fuel_filler_neck', [-0.45, 0.95, 0.85], function (g) {
      g.tube([[-1.06, 0.69, 0.45], [-1.09, 0.75, 0.55], [-1.11, 0.82, 0.63], [-1.11, 0.848, 0.698]], 0.027, BLACK);
      g.cyl(0.04, 0.03, BLACK, [-1.11, 0.848, 0.706], 'z');
      g.tube([[-1.11, 0.875, 0.66], [-1.09, 0.81, 0.54], [-1.07, 0.745, 0.42]], 0.008, BLACK);
    });
    part('fuel_filler_neck_seal', [-0.45, 0.95, 1.15], function (g) { g.ring(0.045, 0.008, RUBBER, [-1.11, 0.848, 0.728], 'z'); });
    part('fuel_filler_grommet', [-0.45, 0.95, 1.4], function (g) { g.ring(0.055, 0.007, PLASTIC, [-1.11, 0.848, 0.746], 'z'); });
    part('fuel_filler_cap_seal', [-0.45, 0.95, 1.65], function (g) { g.ring(0.031, 0.006, RED, [-1.11, 0.848, 0.749], 'z'); });
    part('fuel_filler_cap', [-0.45, 0.95, 1.9], function (g) {
      g.cyl(0.042, 0.026, BLACK, [-1.11, 0.848, 0.759], 'z', 0.037);
      g.box(0.062, 0.016, 0.012, PLASTIC, [-1.11, 0.848, 0.777]);
    });
    part('fuel_drain_hose', [-0.9, 0.35, 0.95], function (g) {
      g.tube([[-1.145, 0.80, 0.735], [-1.19, 0.68, 0.66], [-1.27, 0.47, 0.585], [-1.36, 0.34, 0.575]], 0.008, RUBBER);
    });
    part('fuel_level_sender', [0, 1.75, 0], function (g) {
      g.cyl(0.048, 0.014, PLASTIC, [-1.01, 0.768, 0.22], 'y');
      g.cyl(0.012, 0.16, WHITE, [-1.01, 0.68, 0.22], 'y');
      g.bar([-1.01, 0.60, 0.22], [-0.985, 0.56, 0.12], 0.004, STEEL);
      g.cyl(0.022, 0.03, GOLD, [-0.985, 0.56, 0.11], 'x');           // float
      g.box(0.022, 0.018, 0.028, BLACK, [-1.01, 0.782, 0.20]);
    });
    part('fuel_level_sender_seal', [0, 1.5, 0], function (g) { g.ring(0.050, 0.005, RED, [-1.01, 0.763, 0.22], 'y'); });
    part('fuel_tank_pressure_sensor', [0.2, 1.6, -0.2], function (g) {
      g.cyl(0.022, 0.025, BLACK, [-1.01, 0.766, 0.08], 'y');
      g.box(0.02, 0.014, 0.026, PLASTIC, [-1.01, 0.782, 0.065]);
    });
    part('fuel_tank_safety_valve', [0.35, 1.45, -0.2], function (g) {
      g.cyl(0.022, 0.05, WHITE, [-0.91, 0.735, -0.20], 'z');
      g.cyl(0.008, 0.07, BLACK, [-0.91, 0.735, -0.20], 'z');
    });
    part('fuel_strainer', [0, -0.35, -0.35], function (g) {
      g.cyl(0.026, 0.05, FUELC, [-1.00, 0.49, 0.22], 'y');
      g.cyl(0.018, 0.016, GOLD, [-1.00, 0.458, 0.22], 'y', undefined, 6);
    });

    // ================= pump and filter assembly under the floor (p. 5290) =================
    part('fuel_pump', [0.35, -0.95, 0.45], function (g) {
      g.cyl(0.034, 0.16, ALU, [-0.83, 0.220, 0.42], 'z');
      g.cyl(0.020, 0.035, GOLD, [-0.83, 0.220, 0.33], 'z');
      g.cyl(0.015, 0.035, GOLD, [-0.83, 0.220, 0.515], 'z');
      g.tube([[-0.995, 0.46, 0.22], [-0.95, 0.32, 0.29], [-0.85, 0.223, 0.31], [-0.83, 0.220, 0.33]], 0.016, RUBBER);
    });
    part('fuel_filter', [-0.05, -0.95, 0.75], function (g) {
      g.cyl(0.048, 0.155, STEEL, [-0.73, 0.235, 0.43], 'z');
      g.cyl(0.013, 0.19, GOLD, [-0.73, 0.235, 0.43], 'z');
      g.tube([[-0.83, 0.220, 0.53], [-0.79, 0.250, 0.538], [-0.73, 0.235, 0.525]], 0.010, RUBBER);
    });
    part('fuel_pump_bracket', [0, -0.65, 0.55], function (g) {
      g.box(0.20, 0.008, 0.08, IRON, [-0.78, 0.290, 0.39]);
      g.ring(0.037, 0.006, IRON, [-0.83, 0.220, 0.39], 'z');
      g.ring(0.037, 0.006, IRON, [-0.83, 0.220, 0.45], 'z');
      g.ring(0.051, 0.006, IRON, [-0.73, 0.235, 0.43], 'z');
    });
    part('fuel_pump_insulator', [0, -0.4, 0.75], function (g) {
      [[-0.845, 0.36], [-0.845, 0.415], [-0.775, 0.36], [-0.775, 0.415]].forEach(function (q) {
        g.cyl(0.014, 0.025, RUBBER, [q[0], 0.305, q[1]], 'y');
      });
    });
    part('fuel_support_bracket', [0, -0.15, 0.95], function (g) {
      g.box(0.17, 0.008, 0.03, STEEL, [-0.775, 0.321, 0.36]);
      g.box(0.17, 0.008, 0.03, STEEL, [-0.775, 0.321, 0.415]);
    });
    part('fuel_tank_shield', [0.1, -1.35, 0.45], function (g) {
      // plan-view outline with a V-shaped rib, as seen ahead of the right rear wheel in underside photos
      var s = new THREE.Shape();           // shape (u, v) lies at world (x, -z)
      s.moveTo(-0.66, -0.20); s.lineTo(-0.66, -0.53); s.lineTo(-1.00, -0.52); s.lineTo(-1.12, -0.20); s.lineTo(-1.04, -0.13); s.lineTo(-0.74, -0.13); s.lineTo(-0.66, -0.20);
      var geo = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false });
      geo.rotateX(-PI / 2);
      g.add(geo, BLACK, [0, 0.175, 0]);
      g.bar([-0.72, 0.173, 0.22], [-1.02, 0.173, 0.32], 0.007, PLASTIC);
      g.bar([-0.72, 0.173, 0.45], [-1.02, 0.173, 0.32], 0.007, PLASTIC);
    });
    part('fuel_boot_right', [-0.55, -0.25, 0.65], function (g) { g.ring(0.024, 0.012, RUBBER, [-1.01, 0.455, 0.27], 'y'); });
    part('fuel_boot_left', [-0.55, -0.25, -0.65], function (g) { g.ring(0.024, 0.012, RUBBER, [-1.01, 0.455, -0.24], 'y'); });

    part('fuel_lines', [0, -0.95, 0.35], function (g) {
      // supply ends in the rear of the rail; the return leaves the regulator and runs back beside the rail
      g.tube([[-0.73, 0.235, 0.345], [-0.62, 0.21, 0.35], [-0.45, 0.20, 0.35], [0.35, 0.19, 0.35], [0.60, 0.30, 0.31], [0.705, 0.50, 0.27], [0.700, 0.64, 0.22], [0.701, 0.69, 0.14], [0.690, 0.69, -0.05], [0.712, 0.705, -0.13], [0.765, 0.742, -0.108], [0.815, 0.762, -0.072], [0.842, 0.764, -0.070]], 0.0065, STEEL, 110);
      g.tube([[-1.00, 0.55, 0.16], [-0.95, 0.46, 0.28], [-0.80, 0.275, 0.312], [-0.66, 0.215, 0.375], [-0.45, 0.20, 0.38], [0.35, 0.19, 0.38], [0.60, 0.30, 0.34], [0.713, 0.50, 0.30], [0.705, 0.66, 0.25], [0.675, 0.715, 0.10], [0.675, 0.715, -0.05], [0.705, 0.735, -0.14], [0.765, 0.787, -0.128], [0.83, 0.787, -0.116], [0.95, 0.786, -0.114], [1.07, 0.786, -0.117], [1.14, 0.782, -0.126], [1.175, 0.770, -0.134], [1.198, 0.764, -0.132]], 0.0062, STEEL, 130);
      g.cyl(0.0095, 0.022, ALU, [0.836, 0.764, -0.070], 'x', undefined, 6);   // union nut at the rail
    });
    part('fuel_pump_relay', [-0.55, 1.35, 0.35], function (g) {
      g.box(0.035, 0.04, 0.035, 0x55585e, [0.60, 0.77, 0.14]);
      [-0.01, 0.01].forEach(function (d) { g.box(0.004, 0.016, 0.008, STEEL, [0.60 + d, 0.743, 0.14]); });
    });

    // ================= fuel rail and injectors =================
    // Rail lies just outboard of the cam cover and is slightly skewed to it (owner's photos).
    var RA = [0.848, 0.764, -0.070], RB = [1.180, 0.764, -0.094];
    function railZ(x) { return RA[2] + (RB[2] - RA[2]) * (x - RA[0]) / (RB[0] - RA[0]); }
    var INJX = CYL.map(function (lx) { return eng(lx, 0.248, -0.12)[0]; });
    part('fuel_rail', [0, 1.45, -0.55], function (g) {
      g.bar(RA, RB, 0.012, ALU);
      g.cyl(0.0145, 0.014, ALU, [0.853, 0.764, -0.0704], 'x', undefined, 6);
      INJX.forEach(function (x) {
        g.cyl(0.0135, 0.022, ALU, [x, 0.757, railZ(x) + 0.001], 'y');          // injector cups
      });
      [0.915, 1.04].forEach(function (x) {                                     // mounting lugs
        g.box(0.018, 0.006, 0.03, ALU, [x, 0.758, railZ(x) - 0.020]);
        g.bar([x, 0.758, railZ(x) - 0.028], [x, 0.710, -0.114], 0.0055, ALU);
        g.cyl(0.0058, 0.008, STEEL, [x, 0.764, railZ(x) - 0.028], 'y', undefined, 6);
      });
      // pressure test port on the cover side, brass hex cap
      g.cyl(0.0075, 0.022, ALU, [1.075, 0.765, railZ(1.075) + 0.017], 'z');
      g.cyl(0.0095, 0.012, GOLD, [1.075, 0.765, railZ(1.075) + 0.032], 'z', undefined, 6);
      // black plastic guide: strip beside the cover with an arm arching over the rail
      g.bar([0.862, 0.762, -0.052], [1.10, 0.762, -0.067], 0.0055, PLASTIC);
      g.tube([[0.99, 0.762, -0.060], [0.988, 0.787, -0.066], [0.987, 0.797, -0.080], [0.988, 0.792, -0.101], [0.99, 0.772, -0.104]], 0.0065, BLACK, 20);
    });
    part('fuel_injectors', [0, 1.1, -0.45], function (g) {
      INJX.forEach(function (x, i) {
        var z = railZ(x), s = i ? 1 : -1;                                   // cylinder 1's plug faces rearward
        g.bar([x, 0.753, z], [x, 0.727, z + 0.013], 0.0095, BLACK);
        g.bar([x, 0.733, z + 0.010], [x, 0.710, z + 0.022], 0.0115, GREEN);
        g.bar([x, 0.713, z + 0.020], [x, 0.684, z + 0.032], 0.006, STEEL);
        g.box(0.017, 0.017, 0.022, BLACK, [x + s * 0.017, 0.742, z]);       // two-pin plug
        g.box(0.004, 0.012, 0.017, STEEL, [x + s * 0.027, 0.742, z]);       // wire clip
        g.tube([[x + s * 0.017, 0.742, z - 0.010], [x + s * 0.018, 0.750, z - 0.028], [x + s * 0.008, 0.728, -0.122]], 0.0042, BLACK, 10);
      });
      // injector loom in corrugated conduit, running back to the bulkhead side
      g.bellows([[1.175, 0.716, -0.122], [1.09, 0.736, -0.128], [0.98, 0.728, -0.130], [0.90, 0.718, -0.124], [0.84, 0.716, -0.124], [0.79, 0.720, -0.134], [0.735, 0.722, -0.145], [0.668, 0.730, -0.170]], 0.0085, BLACK, 50, 0.14);
    });
    part('fuel_injector_seals', [0, 0.85, -0.3], function (g) {
      INJX.forEach(function (x) {
        var z = railZ(x), n = [0, -0.87, 0.49];
        g.ring(0.0115, 0.003, RED, [x, 0.738, z + 0.0075], n);
        g.ring(0.008, 0.003, RED, [x, 0.697, z + 0.0265], n);
      });
    });
    part('fuel_pressure_regulator', [-0.65, 1.45, -0.55], function (g) {
      var x = 1.198, z = -0.095;
      g.cyl(0.0125, 0.022, ALU, [1.184, 0.764, z + 0.001], 'x');      // seat on the rail end
      g.cyl(0.024, 0.018, ALU, [x, 0.768, z], 'y', undefined, 28);
      g.ring(0.022, 0.0032, STEEL, [x, 0.777, z], 'y');
      g.cyl(0.0165, 0.012, STEEL, [x, 0.782, z], 'y');
      g.cyl(0.0048, 0.014, STEEL, [x, 0.792, z], 'y');                // vacuum nipple
      g.cyl(0.009, 0.022, ALU, [x, 0.764, z - 0.027], 'z');           // return outlet
    });

    // ================= evaporative =================
    part('fuel_canister', [0.25, -1.25, 0.95], function (g) {
      g.box(0.17, 0.065, 0.13, BLACK, [-0.80, 0.262, 0.600]);
      g.box(0.11, 0.06, 0.07, BLACK, [-0.745, 0.262, 0.628]);
      [0.565, 0.615].forEach(function (z) { g.cyl(0.010, 0.03, PLASTIC, [-0.855, 0.305, z], 'y'); });
    });
    part('fuel_shutoff_valve', [0.55, -0.75, 1.15], function (g) {
      g.cyl(0.026, 0.045, PLASTIC, [-0.74, 0.345, 0.60], 'y');
      g.box(0.022, 0.018, 0.03, BLUE, [-0.74, 0.375, 0.60]);
      g.cyl(0.009, 0.05, BLACK, [-0.715, 0.340, 0.60], 'x');
    });
    part('fuel_shutoff_bracket', [0.85, -1.0, 1.15], function (g) {
      g.box(0.06, 0.005, 0.06, STEEL, [-0.74, 0.325, 0.60]);
      g.box(0.005, 0.045, 0.06, STEEL, [-0.77, 0.345, 0.60]);
    });
    part('fuel_purge_valve', [-0.35, 1.25, -0.5], function (g) {
      g.cyl(0.022, 0.045, BLACK, [0.652, 0.80, -0.22], 'y');
      g.cyl(0.008, 0.075, WHITE, [0.652, 0.773, -0.22], 'z');
      g.box(0.022, 0.016, 0.024, PLASTIC, [0.652, 0.83, -0.22]);
    });
    part('fuel_vent_lines', [0, -0.7, -0.55], function (g) {
      g.tube([[-0.91, 0.735, -0.23], [-0.90, 0.76, 0.10], [-0.92, 0.62, 0.45], [-0.92, 0.43, 0.59], [-0.855, 0.318, 0.565]], 0.007, BLACK);
      g.tube([[-0.855, 0.318, 0.615], [-0.80, 0.312, 0.546], [-0.745, 0.287, 0.522], [-0.66, 0.262, 0.472], [-0.45, 0.22, 0.42], [0.35, 0.205, 0.41], [0.60, 0.32, 0.37], [0.713, 0.56, 0.32], [0.702, 0.67, 0.27], [0.702, 0.735, 0.15], [0.674, 0.748, 0.07], [0.674, 0.745, -0.10], [0.652, 0.773, -0.185]], 0.006, BLACK, 90);
      g.tube([[0.652, 0.773, -0.255], [0.71, 0.785, -0.275], [0.79, 0.735, -0.255], [0.835, 0.675, -0.225], [0.866, 0.662, -0.210]], 0.006, BLACK);
    });

    // ================= exhaust =================
    var COL = [0.90, 0.405, 0.305];
    part('exh_manifold_gasket', [0, 0.35, 0.95], function (g) {
      CYL.forEach(function (x) {
        var m = g.ring(0.026, 0.006, RED, eng(x, 0.248, 0.116), [0, -Math.sin(LEAN), Math.cos(LEAN)]);
        m.scale.set(1.25, 1, 0.5);
      });
      g.bar(eng(CYL[3], 0.222, 0.116), eng(CYL[0], 0.222, 0.116), 0.004, RED);
    });
    part('exh_manifold', [0, 0.25, 1.35], function (g) {
      CYL.forEach(function (x) {
        var port = eng(x, 0.248, 0.122);
        g.tube([port, eng(x, 0.245, 0.17), [(port[0] + COL[0]) / 2, 0.50, 0.305], COL], 0.022, EXH, 24);
        var f = g.box(0.075, 0.05, 0.010, EXH, port); f.quaternion.copy(Q);
      });
      g.bar([COL[0], 0.425, COL[2]], [COL[0], 0.352, COL[2]], 0.042, EXH);
      g.cyl(0.056, 0.012, IRON, [COL[0], 0.350, COL[2]], 'y', undefined, 6);
    });
    part('exh_heat_shield_manifold', [0, 0.75, 1.55], function (g) {
      var geo = new THREE.CylinderGeometry(0.095, 0.095, 0.203, 20, 1, true, -0.2, 1.9);
      geo.rotateZ(-PI / 2);
      var m = g.add(geo, SHIELD, [0.961, 0.50, 0.285]); m.rotation.x = -0.35;
      [0.90, 1.04].forEach(function (x) { g.cyl(0.008, 0.012, STEEL, [x, 0.585, 0.31], 'y'); });
    });
    // Route and layout traced from underside photos of US SLK 230s (pre-facelift): one pipe back along the right of
    // the gearbox, splitting into two converters side by side under the tunnel, merging into one pipe that passes
    // left of the differential to the single muffler at rear left. Sizes and heights are estimates.
    part('exh_front_pipe', [0, -0.55, 0.85], function (g) {
      g.cyl(0.056, 0.012, IRON, [COL[0], 0.336, COL[2]], 'y', undefined, 6);
      g.tube([[0.90, 0.335, 0.305], [0.86, 0.27, 0.295], [0.77, 0.22, 0.265], [0.62, 0.19, 0.247], [0.36, 0.18, 0.255], [0.26, 0.172, 0.24], [0.18, 0.168, 0.17], [0.11, 0.167, 0.10], [0.04, 0.174, 0.072], [-0.045, 0.20, 0.066]], 0.029, EXH, 90);
      // branch to the left-hand converter
      g.tube([[0.14, 0.167, 0.13], [0.10, 0.167, 0.05], [0.06, 0.17, -0.02], [0.015, 0.18, -0.062], [-0.045, 0.20, -0.066]], 0.027, EXH, 40);
      // outlet pipes merge back into one
      [1, -1].forEach(function (s) { g.tube([[-0.345, 0.20, s * 0.066], [-0.40, 0.20, s * 0.058], [-0.465, 0.20, s * 0.016], [-0.52, 0.20, 0]], 0.025, EXH, 30); });
      g.tube([[-0.50, 0.20, 0], [-0.59, 0.20, 0]], 0.031, EXH, 6);
      g.cyl(0.052, 0.012, IRON, [-0.59, 0.20, 0], 'x', undefined, 3);
    });
    part('exh_catalytic_converter', [0, -1.0, 0.85], function (g) {
      [1, -1].forEach(function (s) {
        var z = s * 0.066;
        g.can([[0.028, -0.155], [0.060, -0.115], [0.062, -0.105], [0.062, 0.105], [0.060, 0.115], [0.028, 0.155]], HEAT, [-0.195, 0.20, z], 0.82);
        [-0.085, 0.085].forEach(function (d) { g.can([[0.063, -0.006], [0.065, 0], [0.063, 0.006]], EXH, [-0.195 + d, 0.20, z], 0.82); });
      });
    });
    [['exh_o2_upstream', 0.62, 0.19, 0.247, [0.2, -1.45, 0.65]], ['exh_o2_downstream', -0.54, 0.20, 0, [-0.2, -1.45, 0.65]]].forEach(function (q) {
      var x = q[1], y = q[2], z = q[3];
      part(q[0], q[4], function (g) {
        g.cyl(0.012, 0.016, STEEL, [x, y + 0.034, z], 'y', undefined, 6);
        g.cyl(0.009, 0.034, ALU, [x, y + 0.058, z], 'y');
        g.tube([[x, y + 0.072, z], [x + 0.03, y + 0.10, z - 0.03], [x + 0.09, y + 0.11, z - 0.06]], 0.0045, BLACK, 10);
        g.box(0.026, 0.016, 0.018, PLASTIC, [x + 0.10, y + 0.11, z - 0.065]);
      });
    });
    part('exh_rear_muffler', [-0.35, -0.55, 0.85], function (g) {
      g.cyl(0.052, 0.012, IRON, [-0.604, 0.20, 0], 'x', undefined, 3);
      g.tube([[-0.61, 0.20, 0], [-0.72, 0.205, -0.004], [-0.81, 0.215, -0.065], [-0.90, 0.245, -0.135], [-0.99, 0.31, -0.17], [-1.08, 0.395, -0.175], [-1.19, 0.42, -0.175], [-1.31, 0.40, -0.20], [-1.42, 0.335, -0.22], [-1.50, 0.30, -0.30], [-1.54, 0.30, -0.33]], 0.027, EXH, 110);
      // muffler: wide flattened can under the left side of the trunk floor
      var w = 0.33, h = 0.104, r = 0.05, s = new THREE.Shape();
      s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r);
      s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
      s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
      var geo = new THREE.ExtrudeGeometry(s, { depth: 0.28, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.022, bevelSegments: 3, curveSegments: 10 });
      geo.translate(0, 0, -0.14);
      geo.rotateY(PI / 2);
      g.add(geo, IRON, [-1.695, 0.336, -0.447]); // dull and tucked up: barely shows below the bumper in the car video
      [-0.09, 0.09].forEach(function (d) { g.box(0.014, 0.004, 0.31, STEEL, [-1.695 + d, 0.272, -0.447]); });
      g.tube([[-1.83, 0.30, -0.37], [-1.865, 0.258, -0.366], [-1.89, 0.249, -0.362], [-1.915, 0.249, -0.362]], 0.024, EXH, 20);
    });
    part('exh_tail_tip', [-1.0, -0.55, 0.85], function (g) {
      var geo = new THREE.LatheGeometry([[0.033, -0.055], [0.043, -0.045], [0.044, 0.035], [0.038, 0.035]].map(function (q) { return new THREE.Vector2(q[0], q[1]); }), 28);
      geo.rotateZ(PI / 2);
      var m = g.add(geo, IRON, [-1.905, 0.249, -0.362]); // dull pipe, placed from the car video
      m.scale.set(1, 0.75, 1.1);
    });

    // ---------- exhaust mounts ----------
    part('exh_front_bracket_upper', [0.25, 0.15, 1.15], function (g) {
      g.box(0.055, 0.010, 0.06, STEEL, [0.30, 0.30, 0.11]);
      g.bar([0.30, 0.30, 0.11], [0.29, 0.232, 0.175], 0.008, STEEL);
    });
    part('exh_front_bracket_lower', [0.25, -0.35, 1.15], function (g) {
      g.box(0.055, 0.010, 0.085, STEEL, [0.29, 0.229, 0.205]);
    });
    part('exh_front_clamp', [0.25, -0.85, 1.15], function (g) {
      g.ring(0.035, 0.006, IRON, [0.29, 0.183, 0.25], 'x');
      g.box(0.022, 0.012, 0.07, IRON, [0.29, 0.22, 0.245]);
      [0.22, 0.27].forEach(function (z) { g.cyl(0.006, 0.026, STEEL, [0.29, 0.222, z], 'y'); });
    });
    part('exh_front_rubber', [-0.05, 0.45, 1.15], function (g) { g.box(0.055, 0.03, 0.045, RUBBER, [0.29, 0.262, 0.24]); });
    part('exh_front_base_plate', [-0.05, 0.75, 1.15], function (g) {
      g.box(0.085, 0.007, 0.075, STEEL, [0.29, 0.281, 0.24]);
      [-0.028, 0.028].forEach(function (d) { g.cyl(0.007, 0.012, STEEL, [0.29 + d, 0.288, 0.24], 'y'); });
    });
    part('exh_rear_front_bracket', [0.15, 0.25, 1.15], function (g) {
      g.bar([-0.86, 0.264, -0.10], [-0.86, 0.264, -0.23], 0.007, STEEL);
      g.bar([-0.86, 0.264, -0.22], [-0.86, 0.355, -0.23], 0.007, STEEL);
      g.box(0.05, 0.008, 0.04, STEEL, [-0.86, 0.357, -0.23]);
    });
    part('exh_rear_insulator_front', [-0.05, 0.75, 1.15], function (g) {
      g.cyl(0.024, 0.04, RUBBER, [-0.86, 0.381, -0.23], 'y');
      g.cyl(0.006, 0.03, STEEL, [-0.86, 0.41, -0.23], 'y');
    });
    part('exh_rear_ring', [-0.45, 0.55, -0.95], function (g) {
      [[-0.66, -1], [-0.20, 1]].forEach(function (q) {
        var z = q[0];
        var o = g.ring(0.022, 0.009, RUBBER, [-1.80, 0.345, z], 'x'); o.scale.set(1.3, 1.3, 1.3);
        g.bar([-1.83, 0.322, z], [-1.77, 0.322, z], 0.007, STEEL);
        g.bar([-1.80, 0.322, z], [-1.80, 0.30, z - q[1] * (q[1] > 0 ? 0.078 : 0.03)], 0.007, STEEL);
        g.bar([-1.83, 0.368, z], [-1.77, 0.368, z], 0.007, STEEL);
      });
    });
    part('exh_rear_insulator_rear', [-0.65, 0.9, -0.95], function (g) {
      [-0.66, -0.20].forEach(function (z) {
        g.cyl(0.022, 0.035, RUBBER, [-1.80, 0.395, z], 'y');
        g.cyl(0.006, 0.03, STEEL, [-1.80, 0.425, z], 'y');
      });
    });

    // ---------- floor heat shields ----------
    function shield(id, x0, x1, y, z, R, explode) {
      part(id, explode, function (g) {
        var len = x0 - x1;
        var geo = new THREE.CylinderGeometry(R, R, len, 16, 1, true, PI / 2 - 0.85, 1.7);
        geo.rotateZ(PI / 2);
        g.add(geo, SHIELD, [(x0 + x1) / 2, y - R, z]);
        for (var i = 1; i < 8; i++) g.box(0.006, 0.003, R * 0.9, STEEL, [x1 + len * i / 8, y + 0.001, z]);
      });
    }
    shield('exh_shield_front_pipe', 0.76, 0.10, 0.268, 0.252, 0.085, [0, 0.55, 0.45]);
    shield('exh_shield_converter', 0.04, -0.47, 0.288, 0, 0.215, [-0.15, 0.75, 0.55]);
    part('exh_shield_muffler', [-0.55, 0.85, -0.55], function (g) {
      g.box(0.18, 0.006, 0.33, SHIELD, [-1.725, 0.404, -0.447]);
      [-0.10, 0, 0.10].forEach(function (d) { g.box(0.16, 0.004, 0.012, STEEL, [-1.725, 0.409, -0.447 + d]); });
    });

    // ================= ignition and engine sensors =================
    [['ign_coil_1_4', CYL[0], [0.35, 1.25, 0]], ['ign_coil_2_3', CYL[2], [-0.35, 1.25, 0]]].forEach(function (q) {
      var x = q[1];
      part(q[0], q[2], function (g) {
        var b = g.box(0.07, 0.028, 0.028, BLACK, eng(x, 0.362, 0)); b.quaternion.copy(Q);
        g.bar(eng(x, 0.355, 0), eng(x, 0.312, 0), 0.0145, RUBBER);
        var c = g.box(0.022, 0.018, 0.024, PLASTIC, eng(x - 0.044, 0.366, 0)); c.quaternion.copy(Q);
      });
    });
    function lead(id, coilX, plugX, side, explode) {
      part(id, explode, function (g) {
        var d = plugX > coilX ? 0.045 : -0.045;
        g.tube([eng(coilX, 0.370, side * 0.012), eng(coilX + d, 0.371, side * 0.0205), eng((coilX + plugX) / 2, 0.371, side * 0.0205), eng(plugX - d, 0.371, side * 0.0205), eng(plugX, 0.368, side * 0.006), eng(plugX, 0.355, 0)], 0.0062, side < 0 ? 0x55585e : BLACK, 40);
        g.bar(eng(plugX, 0.356, 0), eng(plugX, 0.312, 0), 0.0135, RUBBER);
      });
    }
    lead('ign_cable_1_3', CYL[0], CYL[3], -1, [0, 1.55, -0.3]);     // coil 1+4: cable to cylinder 4
    lead('ign_cable_2_4', CYL[2], CYL[1], 1, [0, 1.55, 0.3]);       // coil 2+3: cable to cylinder 2
    part('ign_spark_plugs', [0, 0.9, 0.15], function (g) {
      CYL.forEach(function (x) {
        g.bar(eng(x, 0.314, 0), eng(x, 0.298, 0), 0.006, STEEL);
        g.bar(eng(x, 0.30, 0), eng(x, 0.255, 0), 0.0085, WHITE);
        g.bar(eng(x, 0.257, 0), eng(x, 0.24, 0), 0.0115, STEEL);
        g.bar(eng(x, 0.24, 0), eng(x, 0.212, 0), 0.0085, IRON);
      });
    });
    part('ign_plug_seals', [0, 0.7, 0.3], function (g) {
      CYL.forEach(function (x) { g.ring(0.022, 0.005, RED, eng(x, 0.349, 0), [0, Math.cos(LEAN), Math.sin(LEAN)]); });
    });
    part('ign_crank_sensor', [-0.55, 0.85, -0.55], function (g) {
      var p = eng(0.02, 0.10, -0.13);
      g.cyl(0.015, 0.06, BLACK, p, 'z');
      g.box(0.03, 0.04, 0.012, STEEL, [p[0], p[1] + 0.012, p[2] - 0.012]);
      g.tube([[p[0], p[1], p[2] - 0.03], [0.77, p[1] + 0.06, p[2] - 0.04], [0.80, p[1] + 0.13, p[2] - 0.02]], 0.0045, BLACK, 10);
    });
    part('ign_cam_sensor', [0.95, 0.95, -0.45], function (g) {
      var p = eng(0.485, 0.24, -0.09);
      g.cyl(0.015, 0.045, BLACK, p, 'x');
      g.box(0.012, 0.04, 0.024, STEEL, [p[0] + 0.012, p[1] + 0.012, p[2]]);
      g.box(0.022, 0.018, 0.022, PLASTIC, [p[0] + 0.03, p[1], p[2]]);
    });
    part('ign_knock_sensor', [0, 0.15, -1.05], function (g) {
      var p = eng(0.25, 0.09, -0.125);
      g.cyl(0.022, 0.022, IRON, p, 'z');
      g.cyl(0.007, 0.034, STEEL, p, 'z');
      g.box(0.022, 0.016, 0.02, BLACK, [p[0] - 0.028, p[1], p[2]]);
    });
    part('ign_ecm', [-0.65, 1.05, 0.55], function (g) {
      g.box(0.06, 0.115, 0.17, ALU, [0.60, 0.732, 0.27]);
      [0.23, 0.31].forEach(function (z) { g.box(0.03, 0.04, 0.065, BLACK, [0.60, 0.809, z]); });
    });

    return { parts: parts };
  });
})();
