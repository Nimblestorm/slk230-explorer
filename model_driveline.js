/* SLK Explorer: driveline in detail, one clickable part per entry of research/driveline.json.
   Load AFTER model.js and the other model_*.js files.
   Metres. +x front, +y up, +z right. Layout follows model.js. Shapes, sizes and fastener counts are
   illustrative (for finding and understanding parts), not measurements. No web images are used. */
(function () {
  'use strict';

  // Old stand-in shapes that the detailed parts below replace, and what stands for each in the moving systems.
  var REPLACED = {
    flex_plate: ['drv_flex_plate', 'drv_flex_plate_bolts'],
    torque_converter: ['drv_torque_converter'],
    transmission: ['drv_transmission', 'drv_at_oil_pan'],
    transmission_mount: ['drv_rear_mount'],
    crossmember: ['drv_crossmember'],
    flex_disc_front: ['drv_flex_disc_front'],
    propshaft_front: ['drv_propshaft_front'],
    center_bearing: ['drv_center_bearing'],
    propshaft_rear: ['drv_propshaft_rear'],
    flex_disc_rear: ['drv_flex_disc_rear'],
    differential: ['drv_differential', 'drv_diff_cover', 'drv_pinion_flange'],
    axle_shafts: ['drv_half_shaft_left', 'drv_half_shaft_right', 'drv_cv_boot_inner_left', 'drv_cv_boot_outer_left', 'drv_cv_boot_inner_right', 'drv_cv_boot_outer_right'],
    diff_mounts: ['drv_diff_mount_front_upper', 'drv_diff_mount_front_lower', 'drv_diff_mount_rear'],
    subframe_bushings: ['drv_axle_carrier_bushes_front', 'drv_axle_carrier_bushes_rear'],
    cab_shifter: ['drv_shift_lever', 'drv_shift_knob']
  };

  function strip(result) {
    if (!result || !result.parts) return result;
    Object.keys(REPLACED).forEach(function (id) {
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

  // Point the moving systems at the new ids. Called from the builder, so flows.js may load before or after this file.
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

  /* ------------------------------------------------------------------ geometry */
  window.SLK_MODELS.push(function (THREE) {
    retargetFlows();
    var PI = Math.PI, parts = {};
    var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
    var COL = {
      alu: [0xaeb4ba, 0.55, 0.45], cast: [0x7d838a, 0.5, 0.6], steel: [0x9aa0a6, 0.75, 0.35], dark: [0x44494f, 0.55, 0.55],
      black: [0x26282b, 0.3, 0.65], rubber: [0x2b2b2e, 0, 0.9], zinc: [0xc4c2b4, 0.7, 0.4], brass: [0xc0a060, 0.6, 0.4],
      blue: [0x4a6b8a, 0.4, 0.5], green: [0x5d7a5a, 0.3, 0.6], cork: [0x8a6b48, 0.1, 0.8], white: [0xd8d6cc, 0.1, 0.6],
      felt: [0xcfc8a8, 0, 0.95], heat: [0xb9bdc0, 0.8, 0.3]
    };

    // part(id, explodeX, explodeY, explodeZ): group with its own materials.
    function part(id, ex, ey, ez) {
      var group = new THREE.Group(), cache = {};
      group.name = 'drv_' + id;
      parts['drv_' + id] = { object: group, explode: V(ex, ey, ez) };
      function mat(n) {
        if (!cache[n]) cache[n] = new THREE.MeshStandardMaterial({ color: COL[n][0], metalness: COL[n][1], roughness: COL[n][2], side: THREE.DoubleSide });
        return cache[n];
      }
      var k = {
        g: group,
        mesh: function (geo, n, x, y, z) {
          var m = new THREE.Mesh(geo, mat(n));
          m.position.set(x || 0, y || 0, z || 0);
          group.add(m);
          return m;
        },
        box: function (n, sx, sy, sz, x, y, z) { return k.mesh(new THREE.BoxGeometry(sx, sy, sz), n, x, y, z); },
        cyl: function (n, r, len, axis, x, y, z, seg) {
          var g = new THREE.CylinderGeometry(r, r, len, seg || 24);
          if (axis === 'x') g.rotateZ(-PI / 2); else if (axis === 'z') g.rotateX(PI / 2);
          return k.mesh(g, n, x, y, z);
        },
        rod: function (n, a, b, r, seg) {
          var A = V(a[0], a[1], a[2]), d = V(b[0], b[1], b[2]).sub(A);
          var m = k.mesh(new THREE.CylinderGeometry(r, r, d.length(), seg || 14), n);
          m.position.copy(A).addScaledVector(d, 0.5);
          m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
          return m;
        },
        tube: function (n, pts, r, closed) {
          var c = new THREE.CatmullRomCurve3(pts.map(function (q) { return V(q[0], q[1], q[2]); }), !!closed, 'centripetal');
          return k.mesh(new THREE.TubeGeometry(c, Math.max(24, pts.length * 16), r, 10, !!closed), n);
        },
        ring: function (n, R, r, axis, x, y, z) {
          var g = new THREE.TorusGeometry(R, r, 10, 40);
          if (axis === 'x') g.rotateY(PI / 2); else if (axis === 'y') g.rotateX(PI / 2);
          return k.mesh(g, n, x, y, z);
        },
        // surface of revolution; profile [[radius, along]], axis 'x', 'y' or 'z'
        lathe: function (n, prof, axis, x, y, z) {
          var g = new THREE.LatheGeometry(prof.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 36);
          if (axis === 'x') g.rotateZ(-PI / 2); else if (axis === 'z') g.rotateX(PI / 2);
          return k.mesh(g, n, x, y, z);
        },
        washer: function (n, ro, ri, t, axis, x, y, z) {
          return k.lathe(n, [[ri, -t / 2], [ro, -t / 2], [ro, t / 2], [ri, t / 2], [ri, -t / 2]], axis, x, y, z);
        },
        // hex-headed bolt; dir is the direction from head to tip
        bolt: function (x, y, z, axis, dir, r, len, n) {
          var off = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[axis];
          function at(d) { return [x + off[0] * d * dir, y + off[1] * d * dir, z + off[2] * d * dir]; }
          var h = at(0), s = at(len / 2), w = at(r * 0.75);
          k.cyl(n || 'steel', r * 1.7, r * 1.1, axis, h[0], h[1], h[2], 6);
          k.cyl(n || 'steel', r * 2.1, r * 0.35, axis, w[0], w[1], w[2]);
          k.cyl(n || 'steel', r, len, axis, s[0], s[1], s[2], 12);
        },
        // extrusions: flat shape in a plane, centred on the given point
        plate: function (n, shape, depth, axis, x, y, z) {
          var g = new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false, curveSegments: 20 });
          g.translate(0, 0, -depth / 2);
          if (axis === 'x') g.rotateY(PI / 2); else if (axis === 'y') g.rotateX(-PI / 2);
          return k.mesh(g, n, x, y, z);
        }
      };
      return k;
    }

    function circle(cx, cy, r) { var p = new THREE.Path(); p.absarc(cx, cy, r, 0, PI * 2, true); return p; }
    function disc(ro, holes) {
      var s = new THREE.Shape(); s.absarc(0, 0, ro, 0, PI * 2, false);
      (holes || []).forEach(function (h) { s.holes.push(circle(h[0], h[1], h[2])); });
      return s;
    }
    function rect(l, w, r, holes) {
      var s = new THREE.Shape(), a = l / 2, b = w / 2;
      s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r);
      s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b);
      s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
      (holes || []).forEach(function (h) { s.holes.push(circle(h[0], h[1], h[2])); });
      return s;
    }
    function around(n, r, phase) {
      var out = [];
      for (var i = 0; i < n; i++) { var a = i * PI * 2 / n + (phase || 0); out.push([r * Math.cos(a), r * Math.sin(a)]); }
      return out;
    }

    /* ---- axis, same as model.js ---- */
    var CRANK = [0.73, 0.420], OUT = [0.040, 0.388];
    var slope = Math.atan2(CRANK[1] - OUT[1], CRANK[0] - OUT[0]);
    function axisY(x) { return OUT[1] + (x - OUT[0]) * Math.tan(slope); }
    var k, y, x, i;

    /* ================================================== flex plate and converter */
    var FX = 0.718, FY = axisY(FX);
    // plate: hub bolt circle, kidney windows, converter holes, toothed ring
    k = part('flex_plate', 0.42, -0.62, 0);
    var web = disc(0.140, [[0, 0, 0.030]].concat(
      around(8, 0.047).map(function (q) { return [q[0], q[1], 0.0062]; }),
      around(8, 0.090, PI / 8).map(function (q) { return [q[0], q[1], 0.017]; }),
      around(6, 0.114).map(function (q) { return [q[0], q[1], 0.0075]; }),
      [[0.031 * Math.cos(PI / 8), 0.031 * Math.sin(PI / 8), 0.001], [0.0435, 0.0180, 0.0036]]));
    k.plate('steel', web, 0.004, 'x', FX, FY, 0);
    k.ring('steel', 0.130, 0.004, 'x', FX + 0.001, FY, 0);
    var gear = new THREE.Shape(), T = 116;
    for (i = 0; i <= T * 4; i++) {
      var a = i / (T * 4) * PI * 2, rr = (i % 4 === 1 || i % 4 === 2) ? 0.159 : 0.152;
      if (i) gear.lineTo(rr * Math.cos(a), rr * Math.sin(a)); else gear.moveTo(rr, 0);
    }
    gear.holes.push(circle(0, 0, 0.138));
    k.plate('dark', gear, 0.012, 'x', FX, FY, 0);

    k = part('flex_plate_washers', 0.68, -0.62, 0);
    var washerShape = disc(0.060, [[0, 0, 0.030]].concat(around(8, 0.047).map(function (q) { return [q[0], q[1], 0.0065]; })));
    k.plate('zinc', washerShape, 0.004, 'x', FX + 0.006, FY, 0);

    k = part('flex_plate_bolts', 0.90, -0.62, 0);
    around(8, 0.047).forEach(function (q) {           // shape coords (u,v) map to (-z, y)
      k.bolt(FX + 0.014, FY + q[1], -q[0], 'x', -1, 0.0052, 0.028, 'brass');
    });

    k = part('flex_plate_pin', 0.56, -0.40, 0);
    k.cyl('brass', 0.0036, 0.022, 'x', FX + 0.006, FY + 0.018, -0.0435);

    k = part('converter_bolts', 0.30, -0.95, 0);
    around(6, 0.114).forEach(function (q) { k.bolt(FX + 0.009, FY + q[1], -q[0], 'x', -1, 0.0062, 0.022, 'brass'); });

    k = part('torque_converter', 0.16, -0.62, 0);
    var TX = 0.660, TY = axisY(TX);
    k.lathe('zinc', [[0.030, -0.078], [0.050, -0.066], [0.085, -0.058], [0.125, -0.036], [0.138, -0.008], [0.135, 0.022], [0.118, 0.040], [0.070, 0.046], [0.020, 0.048], [0, 0.050]], 'x', TX, TY, 0);
    k.lathe('steel', [[0.029, -0.115], [0.029, -0.076]], 'x', TX, TY, 0);
    k.ring('dark', 0.138, 0.0045, 'x', TX - 0.006, TY, 0);
    around(6, 0.114).forEach(function (q) { k.cyl('steel', 0.011, 0.016, 'x', TX + 0.046, TY + q[1], -q[0]); });
    k.cyl('steel', 0.022, 0.022, 'x', TX + 0.050, TY, 0);

    k = part('converter_drain_plug', 0.30, -1.20, 0);
    k.bolt(TX + 0.050, TY - 0.095, 0, 'x', -1, 0.006, 0.010, 'brass');

    k = part('at_front_seal', 0.02, -0.40, 0);
    k.washer('rubber', 0.040, 0.029, 0.010, 'x', 0.556, axisY(0.556), 0);
    k.washer('zinc', 0.046, 0.040, 0.008, 'x', 0.556, axisY(0.556), 0);

    /* ================================================== transmission case (local frame on the output flange) */
    function local(k0) {               // tilt a part's contents onto the gearbox axis
      var t = new THREE.Group();
      t.position.set(OUT[0], OUT[1], 0);
      t.rotation.z = slope;
      k0.g.children.slice().forEach(function (c) { t.add(c); });
      k0.g.add(t);
    }

    k = part('transmission', -0.20, -0.55, 0);
    k.lathe('alu', [[0.205, 0.672], [0.205, 0.648], [0.185, 0.630], [0.172, 0.575], [0.150, 0.520], [0.128, 0.485], [0.122, 0.470]], 'x', 0, 0, 0);
    k.lathe('alu', [[0.122, 0.470], [0.130, 0.455], [0.130, 0.425], [0.118, 0.415], [0.116, 0.235], [0.124, 0.225], [0.124, 0.200], [0.105, 0.185], [0.092, 0.110], [0.082, 0.070], [0.070, 0.040], [0.048, 0.034]], 'x', 0, 0, 0);
    around(10, 0.210, 0.31).forEach(function (q) { k.cyl('cast', 0.014, 0.032, 'x', 0.656, q[1], q[0]); });
    around(8, 1, PI / 8).forEach(function (q) {
      k.rod('cast', [0.19, 0.108 * q[1], 0.108 * q[0]], [0.455, 0.122 * q[1], 0.122 * q[0]], 0.006);
      k.rod('cast', [0.485, 0.130 * q[1], 0.130 * q[0]], [0.645, 0.190 * q[1], 0.190 * q[0]], 0.006);
    });
    k.plate('cast', rect(0.320, 0.250, 0.04), 0.040, 'y', 0.325, -0.121, 0);      // pan flange on the case
    k.box('alu', 0.075, 0.040, 0.085, 0.135, -0.092, 0);                          // mount boss
    [0.205, 0.240, 0.275].forEach(function (x) { k.ring('cast', 0.117, 0.0045, 'x', x, 0, 0); });   // cross ribs on the rear of the case
    local(k);

    /* internals and pan: a stack that drops out below the case */
    var PX = 0.325;
    k = part('at_conductor_plate', -0.05, -0.80, 0);
    k.plate('green', rect(0.235, 0.165, 0.03, [[0.04, 0, 0.022], [-0.05, 0.02, 0.016]]), 0.006, 'y', PX, -0.146, 0);
    k.box('black', 0.040, 0.014, 0.030, PX + 0.095, -0.140, 0.060);
    local(k);

    k = part('at_speed_sensors', -0.05, -0.68, -0.22);
    [-0.02, 0.05].forEach(function (dx) { k.cyl('black', 0.011, 0.026, 'y', PX + dx, -0.130, -0.040); });
    local(k);

    k = part('at_park_neutral_contact', -0.05, -0.68, 0.22);
    k.box('white', 0.045, 0.016, 0.022, PX - 0.085, -0.135, -0.050);
    local(k);

    k = part('at_valve_body', -0.05, -1.00, 0);
    k.plate('alu', rect(0.230, 0.170, 0.025), 0.020, 'y', PX, -0.160, 0);
    for (i = -3; i <= 3; i++) k.box('cast', 0.010, 0.004, 0.140, PX + i * 0.030, -0.172, 0);
    local(k);

    k = part('at_tcc_solenoid', -0.05, -1.00, -0.28);
    k.cyl('blue', 0.012, 0.040, 'z', PX + 0.070, -0.160, -0.088);
    local(k);

    k = part('at_shift_solenoids', -0.05, -1.00, 0.28);
    [-0.07, -0.02, 0.03].forEach(function (dx) { k.cyl('black', 0.012, 0.040, 'z', PX + dx, -0.160, 0.090); });
    local(k);

    k = part('at_pressure_solenoids', -0.28, -1.00, 0.20);
    [-0.03, 0.02].forEach(function (dz) { k.cyl('brass', 0.012, 0.040, 'x', PX - 0.115, -0.160, dz); });
    local(k);

    k = part('at_filter', -0.05, -1.20, 0);
    k.plate('felt', rect(0.200, 0.150, 0.045), 0.011, 'y', PX - 0.01, -0.178, 0);
    k.cyl('black', 0.020, 0.020, 'y', PX + 0.050, -0.168, 0);
    local(k);

    k = part('at_pan_gasket', -0.05, -1.36, 0);
    var gk = rect(0.320, 0.250, 0.042); gk.holes.push(rect(0.290, 0.220, 0.036));
    k.plate('cork', gk, 0.004, 'y', PX, -0.143, 0);
    local(k);

    k = part('at_oil_pan', -0.05, -1.52, 0);
    var rim = rect(0.320, 0.250, 0.042); rim.holes.push(rect(0.280, 0.210, 0.034));
    k.plate('black', rim, 0.004, 'y', PX, -0.147, 0);
    var wall = rect(0.285, 0.215, 0.040); wall.holes.push(rect(0.273, 0.203, 0.035));
    k.plate('black', wall, 0.042, 'y', PX, -0.170, 0);
    k.plate('black', rect(0.285, 0.215, 0.040), 0.004, 'y', PX, -0.192, 0);
    for (i = -3; i <= 3; i++) k.box('black', 0.230, 0.005, 0.010, PX, -0.196, i * 0.028);
    local(k);

    var panBolts = [[-0.13, 0.117], [0, 0.117], [0.13, 0.117], [-0.13, -0.117], [0, -0.117], [0.13, -0.117]];
    k = part('at_pan_clamps', -0.05, -1.72, 0);
    panBolts.forEach(function (q) { k.box('zinc', 0.040, 0.004, 0.018, PX + q[0], -0.152, q[1]); });
    k.box('zinc', 0.016, 0.026, 0.004, PX + 0.13, -0.164, 0.128);
    local(k);

    k = part('at_pan_bolts', -0.05, -1.92, 0);
    panBolts.forEach(function (q) { k.bolt(PX + q[0], -0.158, q[1], 'y', 1, 0.0045, 0.018); });
    local(k);

    k = part('at_drain_washer', -0.22, -1.70, 0);
    k.washer('brass', 0.014, 0.007, 0.004, 'y', PX - 0.09, -0.197, 0.070);
    local(k);

    k = part('at_drain_plug', -0.22, -1.86, 0);
    k.bolt(PX - 0.09, -0.203, 0.070, 'y', 1, 0.0065, 0.012);
    local(k);

    /* external parts on the case */
    k = part('at_connector_adapter', 0, -0.55, 0.32);
    k.cyl('white', 0.020, 0.055, 'z', 0.42, -0.098, 0.130);
    [0.115, 0.145].forEach(function (z) { k.ring('rubber', 0.021, 0.0035, 'z', 0.42, -0.098, z); });
    local(k);

    k = part('at_harness_plug', 0, -0.55, 0.55);
    k.cyl('black', 0.027, 0.045, 'z', 0.42, -0.098, 0.178);
    k.tube('black', [[0.42, -0.098, 0.198], [0.43, -0.075, 0.225], [0.52, -0.03, 0.225], [0.66, 0.05, 0.215]], 0.010);
    local(k);

    k = part('at_selector_lever', -0.05, -0.55, -0.35);
    k.cyl('steel', 0.011, 0.040, 'z', 0.27, -0.060, -0.130);
    k.rod('steel', [0.27, -0.060, -0.150], [0.245, -0.130, -0.152], 0.008);
    k.ring('rubber', 0.016, 0.005, 'z', 0.27, -0.060, -0.120);
    local(k);

    k = part('at_vent', -0.20, -0.20, 0);
    k.cyl('brass', 0.010, 0.022, 'y', 0.33, 0.128, 0);
    k.cyl('black', 0.015, 0.012, 'y', 0.33, 0.142, 0);
    local(k);

    k = part('at_output_flange', -0.34, -0.55, 0);
    k.cyl('steel', 0.028, 0.026, 'x', 0.020, 0, 0);
    around(3, 0.053, PI / 2).forEach(function (q) {
      k.rod('steel', [0.008, 0, 0], [0.008, q[1], q[0]], 0.012);
      k.cyl('steel', 0.016, 0.012, 'x', 0.008, q[1], q[0]);
    });
    local(k);

    k = part('at_output_nut', -0.46, -0.55, 0);
    k.cyl('brass', 0.019, 0.016, 'x', -0.002, 0, 0, 12);
    local(k);

    k = part('at_output_seal', -0.24, -0.55, 0);
    k.washer('rubber', 0.040, 0.029, 0.010, 'x', 0.040, 0, 0);
    local(k);

    /* filler pipe, cap, locking pin (right side, up into the engine bay) */
    k = part('at_filler_pipe', 0.10, 0.10, 0.62);
    k.tube('zinc', [[0.45, 0.33, 0.125], [0.56, 0.34, 0.215], [0.70, 0.46, 0.235], [0.77, 0.66, 0.215], [0.79, 0.82, 0.190]], 0.011);
    k.ring('rubber', 0.012, 0.004, 'z', 0.45, 0.33, 0.13);

    k = part('at_filler_cap', 0.10, 0.28, 0.62);
    k.cyl('black', 0.019, 0.026, 'y', 0.791, 0.832, 0.189);

    k = part('at_cap_pin', 0.10, 0.34, 0.80);
    k.cyl('brass', 0.004, 0.052, 'z', 0.791, 0.832, 0.189);

    k = part('at_cooler_line_upper', 0.25, -0.30, 0.70);
    k.tube('zinc', [[0.50, 0.372, 0.122], [0.62, 0.40, 0.215], [0.85, 0.40, 0.265], [1.25, 0.355, 0.318], [1.41, 0.364, 0.34], [1.50, 0.44, 0.33], [1.56, 0.495, 0.29], [1.60, 0.50, 0.285]], 0.007);
    k.cyl('brass', 0.012, 0.020, 'x', 1.60, 0.50, 0.285, 6);

    k = part('at_cooler_line_lower', 0.25, -0.55, 0.70);
    k.tube('zinc', [[0.49, 0.335, 0.122], [0.62, 0.34, 0.205], [0.85, 0.30, 0.270], [1.25, 0.27, 0.31], [1.48, 0.29, 0.328], [1.56, 0.338, 0.29], [1.60, 0.34, 0.285]], 0.007);
    k.cyl('brass', 0.012, 0.020, 'x', 1.60, 0.34, 0.285, 6);

    /* ================================================== mount and crossmember */
    var MX = 0.135, PAD = axisY(MX) - 0.110;          // underside of the gearbox boss
    var BASE = PAD - 0.064;                           // underside of the mount

    k = part('rear_mount', -0.10, -1.00, 0);
    // bottom steel plate with the two lower fixing ears (fore and aft), rubber blocks, top plate with side ears
    k.plate('zinc', rect(0.140, 0.075, 0.018, [[-0.050, 0, 0.0075], [0.050, 0, 0.0075]]), 0.008, 'y', MX, BASE + 0.004, 0);
    k.box('zinc', 0.052, 0.006, 0.070, MX, BASE + 0.011, 0);
    [-1, 1].forEach(function (s) {
      var r = k.box('rubber', 0.052, 0.040, 0.024, MX, BASE + 0.031, s * 0.028);
      r.rotation.x = -s * 0.35;
    });
    k.box('rubber', 0.040, 0.010, 0.030, MX, BASE + 0.018, 0);
    k.plate('zinc', rect(0.052, 0.140, 0.014, [[0, -0.055, 0.0075], [0, 0.055, 0.0075]]), 0.009, 'y', MX, PAD - 0.0075, 0);
    k.box('zinc', 0.045, 0.006, 0.060, MX, PAD - 0.014, 0);

    k = part('mount_to_trans_fasteners', -0.10, -0.74, 0);
    [-0.055, 0.055].forEach(function (z) { k.bolt(MX, PAD - 0.016, z, 'y', 1, 0.0062, 0.032, 'brass'); });

    k = part('mount_to_crossmember_bolts', -0.10, -1.62, 0);
    [-0.050, 0.050].forEach(function (dx) { k.bolt(MX + dx, BASE - 0.017, 0, 'y', 1, 0.0062, 0.028, 'brass'); });

    k = part('crossmember', -0.10, -1.34, 0);
    var XY = BASE - 0.006;                            // centre of the plate
    var s = new THREE.Shape();                        // plan view (x, -z)
    [[-0.045, -0.340], [0.045, -0.340], [0.050, -0.200], [0.084, -0.085], [0.084, 0.085], [0.050, 0.200], [0.045, 0.340], [-0.045, 0.340], [-0.052, 0.150], [-0.084, 0.060], [-0.084, -0.060], [-0.052, -0.150]]
      .forEach(function (q, n) { if (n) s.lineTo(q[0], q[1]); else s.moveTo(q[0], q[1]); });
    [[-0.050, 0, 0.0075], [0.050, 0, 0.0075], [-0.022, -0.305, 0.008], [0.022, -0.305, 0.008], [-0.022, 0.305, 0.008], [0.022, 0.305, 0.008], [0, -0.130, 0.026], [0, 0.130, 0.026], [0.012, -0.225, 0.018], [0.012, 0.225, 0.018]]
      .forEach(function (h) { s.holes.push(circle(h[0], h[1], h[2])); });
    k.plate('dark', s, 0.012, 'y', MX, XY, 0);
    [-0.040, 0.040].forEach(function (dx) {
      k.rod('dark', [MX + dx, XY + 0.010, -0.33], [MX + dx, XY + 0.010, -0.17], 0.006);
      k.rod('dark', [MX + dx, XY + 0.010, 0.17], [MX + dx, XY + 0.010, 0.33], 0.006);
    });

    k = part('crossmember_bolts', -0.10, -1.88, 0);
    [-0.022, 0.022].forEach(function (dx) {
      [-0.305, 0.305].forEach(function (z) { k.bolt(MX + dx, XY - 0.012, z, 'y', 1, 0.0065, 0.040, 'brass'); });
    });

    k = part('mount_shims', -0.10, -1.16, 0);
    [-0.305, 0.305].forEach(function (z) { k.plate('brass', rect(0.075, 0.055, 0.008, [[-0.022, 0, 0.008], [0.022, 0, 0.008]]), 0.003, 'y', MX, XY + 0.0085, z); });

    k = part('rear_mount_bracket', -0.30, -0.90, 0.40);
    k.box('steel', 0.040, 0.006, 0.040, MX - 0.045, PAD - 0.022, 0.060);
    k.rod('steel', [MX - 0.045, PAD - 0.022, 0.070], [MX - 0.075, 0.215, 0.165], 0.008);
    k.box('steel', 0.050, 0.008, 0.070, MX - 0.075, 0.215, 0.195);
    k.ring('steel', 0.034, 0.005, 'x', MX - 0.075, 0.180, 0.228);

    /* ================================================== shifter */
    // knob and gate positions triangulated from the car video frames (about 1-2 cm)
    k = part('shift_knob', 0, 1.75, 0);
    var knob = k.mesh(new THREE.SphereGeometry(0.030, 20, 14), 'black', 0.018, 0.642, 0.008);
    knob.scale.set(1.05, 1.1, 0.95);
    k.cyl('steel', 0.017, 0.006, 'y', 0.019, 0.674, 0.008);                   // chrome cap

    k = part('shift_lever', 0, 1.50, 0);
    k.rod('black', [-0.005, 0.500, 0.008], [0.014, 0.625, 0.008], 0.012);
    k.cyl('steel', 0.016, 0.060, 'z', -0.005, 0.500, 0.008);

    k = part('shift_gate_cover', 0, 1.28, 0);
    var trim = rect(0.190, 0.125, 0.016), slot = rect(0.110, 0.036, 0.012);
    trim.holes.push(slot);
    k.plate('steel', trim, 0.008, 'y', -0.035, 0.535, 0.010);
    [-0.022, 0.044].forEach(function (z) { k.box('alu', 0.110, 0.004, 0.006, -0.040, 0.541, z); });
    // stepped gate
    [[0.012, -0.002], [-0.014, 0.010], [-0.040, 0.016], [-0.066, 0.022]].forEach(function (p) { k.box('black', 0.026, 0.003, 0.012, p[0], 0.533, p[1]); });

    k = part('gear_indicator', 0, 1.10, -0.30);
    k.box('black', 0.110, 0.006, 0.020, -0.035, 0.541, -0.037);
    [0.040, 0.018, -0.004, -0.026].forEach(function (dx) { k.box('white', 0.010, 0.003, 0.010, -0.035 + dx, 0.545, -0.037); });

    k = part('shift_housing', 0, 0.85, 0);
    [-0.040, 0.040].forEach(function (z) {
      k.box('dark', 0.180, 0.070, 0.008, 0.015, 0.505, z);
      k.box('dark', 0.180, 0.008, 0.026, 0.015, 0.470, z * 1.3);
    });
    k.box('dark', 0.008, 0.070, 0.080, 0.103, 0.505, 0);
    k.box('dark', 0.008, 0.070, 0.080, -0.073, 0.505, 0);

    k = part('gear_recognition_switch', 0, 0.85, -0.42);
    k.box('blue', 0.060, 0.040, 0.020, 0.015, 0.500, -0.056);
    k.tube('black', [[0.045, 0.50, -0.056], [0.09, 0.49, -0.060], [0.13, 0.46, -0.050]], 0.005);

    k = part('shift_lock_solenoid', 0, 0.85, 0.42);
    k.cyl('brass', 0.016, 0.045, 'x', 0.045, 0.500, 0.058);
    k.cyl('steel', 0.006, 0.022, 'x', 0.012, 0.500, 0.058);

    k = part('shift_rod', -0.10, -0.20, -0.75);
    k.rod('steel', [0.015, 0.455, -0.055], [0.015, 0.500, -0.030], 0.007);
    k.cyl('steel', 0.009, 0.110, 'z', 0.015, 0.450, -0.108);
    k.rod('steel', [0.015, 0.450, -0.160], [0.035, 0.330, -0.165], 0.008);
    k.rod('zinc', [0.035, 0.300, -0.170], [0.285, 0.265, -0.170], 0.007);
    k.rod('steel', [0.035, 0.330, -0.165], [0.035, 0.300, -0.170], 0.007);

    k = part('shift_bushings', -0.10, -0.20, -1.00);
    [[0.035, 0.300], [0.285, 0.265]].forEach(function (q) {
      k.washer('white', 0.015, 0.007, 0.016, 'z', q[0], q[1], -0.170);
      k.ring('brass', 0.014, 0.003, 'z', q[0], q[1], -0.182);
    });

    k = part('interlock_cable', 0.15, 0.55, -0.80);
    k.tube('black', [[0.06, 0.49, -0.052], [0.20, 0.52, -0.13], [0.40, 0.60, -0.26], [0.45, 0.66, -0.34]], 0.006);
    k.tube('black', [[0.02, 0.47, -0.052], [0.20, 0.45, -0.14], [0.30, 0.38, -0.17], [0.31, 0.34, -0.155]], 0.006);

    /* ================================================== propshaft */
    var FD1 = -0.002, FD2 = -0.975, CB = -0.530, Y1 = axisY(FD1), YC = 0.366, Y2 = 0.338;

    function flexDisc(k0, x0, y0) {
      var sh = new THREE.Shape(), N = 96;
      for (var n = 0; n <= N; n++) {
        var an = n / N * PI * 2, r = 0.066 + 0.010 * Math.cos(6 * an);
        if (n) sh.lineTo(r * Math.cos(an), r * Math.sin(an)); else sh.moveTo(r, 0);
      }
      sh.holes.push(circle(0, 0, 0.027));
      around(6, 0.053).forEach(function (q) { sh.holes.push(circle(q[0], q[1], 0.010)); });
      k0.plate('rubber', sh, 0.028, 'x', x0, y0, 0);
      around(6, 0.053).forEach(function (q) { k0.washer('zinc', 0.012, 0.0065, 0.032, 'x', x0, y0 + q[1], q[0]); });
    }
    flexDisc(part('flex_disc_front', -0.42, -0.55, 0), FD1, Y1);
    flexDisc(part('flex_disc_rear', -0.78, -0.55, 0), FD2, Y2);

    k = part('flex_disc_fasteners', -0.60, -0.30, 0);
    [[FD1, Y1], [FD2, Y2]].forEach(function (d) {
      around(6, 0.053).forEach(function (q, n) {
        var dir = n % 2 ? 1 : -1;
        k.bolt(d[0] - dir * 0.030, d[1] + q[1], q[0], 'x', dir, 0.0055, 0.052, 'brass');
        k.cyl('brass', 0.010, 0.010, 'x', d[0] + dir * 0.026, d[1] + q[1], q[0], 6);
      });
    });

    function yoke(k0, x0, y0, phase) {
      k0.cyl('cast', 0.026, 0.016, 'x', x0, y0, 0);
      around(3, 0.053, phase).forEach(function (q) {
        k0.rod('cast', [x0, y0, 0], [x0, y0 + q[1], q[0]], 0.012);
        k0.cyl('cast', 0.016, 0.012, 'x', x0, y0 + q[1], q[0]);
      });
    }
    k = part('centering_sleeve_front', -0.52, -0.28, 0);
    k.washer('white', 0.0155, 0.009, 0.042, 'x', -0.030, axisY(-0.030), 0);
    k = part('centering_sleeve_rear', -0.66, -0.28, 0);
    k.washer('white', 0.0155, 0.009, 0.042, 'x', FD2 + 0.030, Y2, 0);

    k = part('propshaft_front', -0.56, -0.62, 0);
    yoke(k, -0.040, Y1, -PI / 2);
    k.rod('cast', [-0.046, Y1, 0], [-0.10, Y1 - 0.002, 0], 0.025);
    k.rod('black', [-0.09, Y1 - 0.0015, 0], [-0.43, 0.3705, 0], 0.033);
    k.rod('steel', [-0.43, 0.3705, 0], [CB - 0.045, YC, 0], 0.017);

    k = part('clamping_nut', -0.60, -0.90, 0);
    k.cyl('brass', 0.034, 0.030, 'x', -0.440, 0.3701, 0, 8);
    k.lathe('rubber', [[0.034, 0], [0.028, 0.012], [0.033, 0.022], [0.020, 0.036]], 'x', -0.476, 0.3685, 0).scale.y = -1;

    k = part('center_bearing', -0.66, -1.20, 0);
    k.washer('steel', 0.034, 0.018, 0.034, 'x', CB, YC, 0);
    k.lathe('rubber', [[0.034, -0.014], [0.048, -0.022], [0.043, 0], [0.048, 0.022], [0.060, 0.016], [0.060, -0.016], [0.048, -0.022]], 'x', CB, YC, 0);
    k.washer('zinc', 0.068, 0.060, 0.040, 'x', CB, YC, 0);
    k.box('zinc', 0.042, 0.012, 0.250, CB, YC + 0.070, 0);
    [-0.108, 0.108].forEach(function (z) { k.bolt(CB, YC + 0.060, z, 'y', 1, 0.0058, 0.028, 'steel'); });

    k = part('propshaft_rear', -0.80, -0.62, 0);
    k.rod('steel', [CB - 0.048, YC, 0], [CB - 0.085, YC - 0.002, 0], 0.027);
    k.cyl('cast', 0.011, 0.080, 'z', CB - 0.092, YC - 0.003, 0);
    k.cyl('cast', 0.011, 0.080, 'y', CB - 0.092, YC - 0.003, 0);
    k.rod('black', [CB - 0.10, YC - 0.003, 0], [FD2 + 0.050, Y2, 0], 0.031);
    yoke(k, FD2 + 0.040, Y2, PI / 2);

    /* ---- shields and braces under the tunnel ---- */
    k = part('tunnel_shield', -0.20, -0.20, 0.85);
    var sg = new THREE.CylinderGeometry(0.085, 0.085, 0.44, 24, 1, true, PI + 0.4, PI - 0.8);  // long shield under the rear shaft
    sg.rotateZ(-PI / 2);
    k.mesh(sg, 'heat', -0.72, 0.19, 0);

    // short flat plates across the tunnel, above the exhaust
    function brace(k0, bx, by) {                  // middle cranked up to pass over the heat shield at height by
      k0.box('dark', 0.055, 0.008, 0.22, bx, by, 0);
      [-1, 1].forEach(function (s) {
        var leg = k0.box('dark', 0.055, 0.008, Math.hypot(0.04, by - 0.262) + 0.004, bx, (by + 0.262) / 2, s * 0.13);
        leg.rotation.x = s * Math.atan2(by - 0.262, 0.04);
        k0.box('dark', 0.055, 0.008, 0.085, bx, 0.262, s * 0.1925);
        k0.bolt(bx, 0.256, s * 0.20, 'y', 1, 0.006, 0.02);
      });
    }
    brace(part('reinforcement_brace', -0.20, -1.55, 0), -0.01, 0.296);
    brace(part('transverse_bridge', -0.45, -1.55, 0), -0.57, 0.283);

    /* ================================================== differential */
    var DX = -1.190, DY = 0.335;
    k = part('differential', -1.10, -0.62, 0);
    var bowl = k.mesh(new THREE.SphereGeometry(1, 40, 24), 'cast', DX - 0.015, DY, 0);
    bowl.scale.set(0.115, 0.105, 0.115);
    k.lathe('cast', [[0.040, -1.030], [0.050, -1.038], [0.048, -1.056], [0.062, -1.078], [0.092, -1.150]], 'x', 0, Y2, 0).scale.x = 1;
    [-1, 1].forEach(function (s) { k.cyl('cast', 0.048, 0.035, 'z', DX, DY, s * 0.108); });
    [-0.080, 0.080].forEach(function (z) { k.box('cast', 0.050, 0.030, 0.050, -1.085, DY + 0.060, z); });
    k.box('cast', 0.040, 0.035, 0.080, -1.335, DY + 0.085, 0);

    k = part('pinion_seal', -0.86, -0.62, 0);
    k.washer('rubber', 0.040, 0.024, 0.012, 'x', -1.022, Y2, 0);

    k = part('pinion_flange', -0.74, -0.95, 0);
    yoke(k, -1.000, Y2, -PI / 2);
    k.cyl('cast', 0.022, 0.028, 'x', -1.012, Y2, 0);

    k = part('diff_cover', -1.42, -0.62, 0);
    var cov = new THREE.Shape(); cov.absellipse(0, 0, 0.112, 0.100, 0, PI * 2, false, 0);
    k.plate('alu', cov, 0.026, 'x', -1.310, DY, 0);
    var dome = k.mesh(new THREE.SphereGeometry(1, 32, 16), 'alu', -1.320, DY, 0);
    dome.scale.set(0.035, 0.080, 0.090);
    for (i = -3; i <= 3; i++) k.box('alu', 0.045, 0.008, 0.180 - Math.abs(i) * 0.016, -1.342, DY + i * 0.024, 0);
    around(10, 1).forEach(function (q) { k.cyl('steel', 0.008, 0.012, 'x', -1.330, DY + 0.090 * q[1], 0.102 * q[0]); });

    k = part('diff_fill_plug', -1.10, -0.45, 0.42);
    k.bolt(DX - 0.060, DY, 0.108, 'z', -1, 0.009, 0.014, 'brass');
    k = part('diff_drain_plug', -1.10, -1.05, 0);
    k.bolt(DX - 0.040, DY - 0.104, 0, 'y', 1, 0.009, 0.014, 'brass');
    k = part('diff_vent', -1.10, -0.22, 0);
    k.cyl('brass', 0.008, 0.024, 'y', DX - 0.040, DY + 0.110, 0.030);
    k.cyl('black', 0.012, 0.010, 'y', DX - 0.040, DY + 0.126, 0.030);

    [['left', -1], ['right', 1]].forEach(function (side) {
      var name = side[0], s = side[1];
      var k0 = part('diff_side_seal_' + name, -1.10, -0.62, s * 0.24);
      k0.washer('rubber', 0.040, 0.026, 0.011, 'z', DX, DY, s * 0.130);
      k0 = part('diff_side_flange_' + name, -1.10, -0.62, s * 0.40);
      k0.cyl('steel', 0.052, 0.014, 'z', DX, DY, s * 0.144);
      k0.cyl('steel', 0.022, 0.030, 'z', DX, DY, s * 0.125);
    });

    k = part('diff_mount_front_upper', -0.86, -0.12, 0);
    function puck(k0, px, py, pz, h) {
      k0.washer('rubber', 0.033, 0.012, h, 'y', px, py, pz);
      k0.washer('zinc', 0.036, 0.012, 0.004, 'y', px, py + h / 2, pz);
      k0.washer('steel', 0.012, 0.007, h + 0.012, 'y', px, py, pz);
    }
    puck(k, -1.050, 0.432, 0, 0.018);
    k = part('diff_mount_front_lower', -0.86, -0.34, 0);
    puck(k, -1.050, 0.402, 0, 0.023);
    k = part('diff_mount_rear', -1.42, -0.22, 0);
    k.washer('zinc', 0.038, 0.033, 0.080, 'z', -1.370, 0.440, 0);
    k.washer('rubber', 0.033, 0.014, 0.076, 'z', -1.370, 0.440, 0);
    k.washer('steel', 0.014, 0.007, 0.105, 'z', -1.370, 0.440, 0);

    function carrierBush(k0, px, py, pz, R) {
      k0.washer('zinc', R, R * 0.86, 0.068, 'y', px, py, pz);
      k0.washer('rubber', R * 0.86, R * 0.42, 0.060, 'y', px, py, pz);
      k0.washer('steel', R * 0.42, R * 0.22, 0.090, 'y', px, py, pz);
    }
    k = part('axle_carrier_bushes_front', 0.25, -0.40, 0);
    [-0.500, 0.500].forEach(function (z) { carrierBush(k, -0.930, 0.440, z, 0.050); });
    k = part('axle_carrier_bushes_rear', -0.40, -0.40, 0);
    [-0.460, 0.460].forEach(function (z) { carrierBush(k, -1.480, 0.470, z, 0.046); });

    /* ================================================== half shafts */
    [['left', -1], ['right', 1]].forEach(function (side) {
      var name = side[0], s = side[1];
      var A = V(DX, DY, s * 0.160), B = V(-1.2, 0.31, s * 0.660);
      var dir = B.clone().sub(A), L = dir.length();
      dir.normalize();
      var q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir);
      function turned(k0, mat, prof) {
        var m = k0.lathe(mat, prof, 'y', A.x, A.y, A.z);
        m.quaternion.copy(q);
        return m;
      }
      var cv = [[0, 0.002], [0.046, 0.004], [0.048, 0.045], [0.034, 0.055]];
      var boot = [[0.036, 0.052], [0.046, 0.062], [0.032, 0.070], [0.041, 0.080], [0.027, 0.088], [0.034, 0.097], [0.019, 0.108]];
      function far(p) { return p.map(function (v) { return [v[0], L - v[1]]; }).reverse(); }

      var k0 = part('half_shaft_' + name, -1.10, -0.95, s * 0.55);
      k0.rod('steel', [A.x, A.y, A.z], [B.x, B.y, B.z], 0.016);
      turned(k0, 'cast', cv);
      turned(k0, 'cast', far(cv));
      k0.rod('steel', [B.x, B.y, B.z], [B.x, B.y, s * 0.735], 0.019);

      k0 = part('cv_boot_inner_' + name, -1.10, -1.20, s * 0.55);
      turned(k0, 'rubber', boot);
      [[0.037, 0.055], [0.020, 0.106]].forEach(function (c) { turned(k0, 'zinc', [[c[0], c[1] - 0.004], [c[0] + 0.002, c[1]], [c[0], c[1] + 0.004]]); });

      k0 = part('cv_boot_outer_' + name, -1.10, -1.20, s * 0.75);
      turned(k0, 'rubber', far(boot));
      [[0.037, 0.055], [0.020, 0.106]].forEach(function (c) { turned(k0, 'zinc', far([[c[0], c[1] - 0.004], [c[0] + 0.002, c[1]], [c[0], c[1] + 0.004]])); });

      k0 = part('axle_nut_' + name, -1.10, -0.95, s * 0.90);
      k0.washer('brass', 0.030, 0.019, 0.022, 'z', B.x, B.y, s * 0.728);
      k0.washer('brass', 0.035, 0.019, 0.005, 'z', B.x, B.y, s * 0.716);

      k0 = part('axle_flange_bolts_' + name, -1.10, -0.95, s * 0.28);
      around(6, 0.036).forEach(function (p) { k0.bolt(DX + p[0], DY + p[1], s * 0.175, 'z', -s, 0.0052, 0.030, 'brass'); });
    });

    return { parts: parts };
  });
})();
