// SLK Explorer: engine M111.973 broken into its catalogue parts (research/engine.json).
// Shapes, sizes and positions are estimates for orientation, checked only against workshop manual
// drawings (belt routing p.1582, oil pan bolts p.3028, damper section p.2622). Not scan data.
// Engine-local frame: origin = crank axis at the rear face of the block, +x front, +y up the bores,
// +z right (exhaust side). The frame leans 15 deg right and drops toward the front so the crank
// pulley lands where the accessory pulleys (model_mechanical.js) expect it.
// Load after model.js and model_mechanical.js: it hides their coarse stand-ins at run time.
(function () {
  // Coarse stand-ins this file replaces.
  var HIDE_BASE = ['engine'];                 // model.js
  var HIDE_AREA = ['mech_belt_drive'];        // model_mechanical.js
  var STRIP_PULLEY = ['mech_alternator', 'mech_ps_pump']; // their front pulleys are now eng_ parts
  var mountsObject = null;                    // detailed mounts built here, swapped into 'engine_mounts'

  var baseBuild = window.buildModel;
  if (typeof baseBuild === 'function') {
    window.buildModel = function (THREE) {
      var r = baseBuild(THREE);
      HIDE_BASE.forEach(function (id) {
        var p = r.parts && r.parts[id];
        if (p) { if (p.object.parent) p.object.parent.remove(p.object); delete r.parts[id]; }
      });
      var m = r.parts && r.parts.engine_mounts;
      if (m) {                                  // same id, new geometry
        while (m.object.children.length) m.object.remove(m.object.children[0]);
        buildMounts(THREE, m.object);
      }
      return r;
    };
  }
  var models = (window.SLK_MODELS = window.SLK_MODELS || []);
  models.forEach(function (build, i) {
    models[i] = function (THREE) {
      var r = build(THREE);
      HIDE_AREA.forEach(function (id) { if (r.parts) delete r.parts[id]; });
      STRIP_PULLEY.forEach(function (id) {
        var p = r.parts && r.parts[id];
        if (!p) return;
        p.object.children.slice().forEach(function (c) {
          if (Math.abs(c.position.x - 1.385) < 0.02) p.object.remove(c);
        });
      });
      return r;
    };
  });

  /* ------------------------------------------------ engine mounts (world coordinates) */
  var MOUNT_X = 1.095, MOUNT_Y = 0.294, MOUNT_Z = 0.265;
  function buildMounts(THREE, group) {
    var rubber = new THREE.MeshStandardMaterial({ color: 0x2b2b2e, roughness: 0.9, side: THREE.DoubleSide });
    var zinc = new THREE.MeshStandardMaterial({ color: 0xc4c2b4, metalness: 0.7, roughness: 0.4, side: THREE.DoubleSide });
    function add(geo, mat, x, y, z) { var m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); group.add(m); return m; }
    function cyl(r, h, mat, x, y, z) { return add(new THREE.CylinderGeometry(r, r, h, 28), mat, x, y, z); }
    [-1, 1].forEach(function (s) {
      var z = s * MOUNT_Z;
      var prof = [[0, 0], [0.040, 0], [0.047, 0.008], [0.036, 0.020], [0.049, 0.032], [0.049, 0.040], [0.037, 0.050], [0.043, 0.058], [0.030, 0.064], [0, 0.064]];
      add(new THREE.LatheGeometry(prof.map(function (v) { return new THREE.Vector2(v[0] * 0.9, v[1] * 0.69); }), 32), rubber, MOUNT_X, MOUNT_Y, z);
      add(new THREE.BoxGeometry(0.10, 0.004, 0.075), zinc, MOUNT_X, MOUNT_Y - 0.001, z);   // foot plate
      cyl(0.036, 0.009, zinc, MOUNT_X, MOUNT_Y + 0.048, z);                                 // top plate
      cyl(0.008, 0.012, zinc, MOUNT_X, MOUNT_Y + 0.0565, z);                                 // stud
      add(new THREE.BoxGeometry(0.012, 0.014, 0.012), zinc, MOUNT_X + 0.024, MOUNT_Y + 0.057, z); // anti-twist tab
    });
  }

  // Moving-system views (flows.js) name the old stand-ins; point them at the new parts.
  var SWAP = {
    engine: ['eng_cylinder_block', 'eng_cylinder_head', 'eng_cam_cover', 'eng_timing_case_cover', 'eng_oil_pan', 'eng_crankshaft'],
    mech_belt_drive: ['eng_main_poly_v_belt', 'eng_supercharger_poly_v_belt']
  };
  function patchFlows() {
    function swap(list) {
      var out = [];
      (list || []).forEach(function (id) { (SWAP[id] || [id]).forEach(function (n) { if (out.indexOf(n) < 0) out.push(n); }); });
      return out;
    }
    (window.SLK_FLOWS || []).forEach(function (f) {
      f.keep = swap(f.keep);
      (f.steps || []).forEach(function (st) { st.parts = swap(st.parts); });
    });
  }

  (window.SLK_MODELS).push(function (THREE) {
    patchFlows();
    var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
    var PI = Math.PI, UP = V(0, 1, 0);
    var parts = {};
    var ORIGIN = V(0.73, 0.42, 0);
    var Q = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -Math.atan2(0.06, 0.655))
      .multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), 15 * PI / 180));
    var QI = Q.clone().invert();
    function toWorld(x, y, z) { return V(x, y, z).applyQuaternion(Q).add(ORIGIN); }
    function toLocal(x, y, z) { return V(x, y, z).sub(ORIGIN).applyQuaternion(QI); }
    var BASE = V(0.55, 0.10, 0);              // same shift as the old one-piece engine

    var COL = {
      iron: [0x6d737a, 0.5, 0.65], alu: [0xaeb4ba, 0.55, 0.45], steel: [0x9aa0a6, 0.75, 0.35],
      dark: [0x44494f, 0.55, 0.55], black: [0x222427, 0.3, 0.65], rubber: [0x2b2b2e, 0.0, 0.9],
      zinc: [0xc4c2b4, 0.7, 0.4], bearing: [0xc09a62, 0.65, 0.4], gasket: [0x7b8f6a, 0.2, 0.8],
      seal: [0x7a3b2e, 0.0, 0.8], copper: [0xb87333, 0.6, 0.45], paper: [0xd8c98e, 0.0, 0.9],
      plastic: [0x35373b, 0.1, 0.6], chain: [0x8b7f6c, 0.7, 0.4], brass: [0xb99a55, 0.7, 0.4],
      red: [0xc0261c, 0.15, 0.5], silver: [0xc6c9c4, 0.35, 0.55], foil: [0xd4d6d8, 0.8, 0.45], yellow: [0xd8b32c, 0.1, 0.6]
    };

    // One part: a helper bag drawing into its own group with its own materials.
    function make(id, explode, frame, build) {
      var outer = new THREE.Group(); outer.name = 'eng_' + id;
      var inner = new THREE.Group(); outer.add(inner);
      if (frame) { inner.position.copy(ORIGIN); inner.quaternion.copy(Q); }
      var cache = {};
      function mat(c) {
        if (!cache[c]) {
          var d = COL[c];
          cache[c] = new THREE.MeshStandardMaterial({ color: d[0], metalness: d[1], roughness: d[2], side: THREE.DoubleSide });
        }
        return cache[c];
      }
      var g = {};
      g.mesh = function (geo, c, x, y, z) {
        var m = new THREE.Mesh(geo, mat(c));
        m.position.set(x || 0, y || 0, z || 0); inner.add(m); return m;
      };
      g.box = function (sx, sy, sz, c, x, y, z) { return g.mesh(new THREE.BoxGeometry(sx, sy, sz), c, x, y, z); };
      // cylinder along axis 'x', 'y' or 'z'
      g.cyl = function (r, len, c, x, y, z, axis, r2, seg) {
        var geo = new THREE.CylinderGeometry(r2 === undefined ? r : r2, r, len, seg || 20);
        if (axis === 'x') geo.rotateZ(-PI / 2);
        if (axis === 'z') geo.rotateX(PI / 2);
        return g.mesh(geo, c, x, y, z);
      };
      // hollow ring / sleeve with rectangular section
      g.ring = function (ro, ri, h, c, x, y, z, axis) {
        var p = [[ri, -h / 2], [ro, -h / 2], [ro, h / 2], [ri, h / 2], [ri, -h / 2]].map(function (q) { return new THREE.Vector2(q[0], q[1]); });
        var geo = new THREE.LatheGeometry(p, 24);
        if (axis === 'x') geo.rotateZ(-PI / 2);
        if (axis === 'z') geo.rotateX(PI / 2);
        return g.mesh(geo, c, x, y, z);
      };
      g.bar = function (a, b, r, c, seg) {
        var A = V(a[0], a[1], a[2]), B = V(b[0], b[1], b[2]), d = B.clone().sub(A);
        var m = g.mesh(new THREE.CylinderGeometry(r, r, d.length(), seg || 10), c);
        m.position.copy(A).addScaledVector(d, 0.5);
        m.quaternion.setFromUnitVectors(UP, d.normalize());
        return m;
      };
      g.tube = function (pts, r, c, closed, tension) {
        var curve = new THREE.CatmullRomCurve3(pts.map(function (q) { return V(q[0], q[1], q[2]); }), !!closed, 'catmullrom', tension === undefined ? 0.3 : tension);
        return g.mesh(new THREE.TubeGeometry(curve, Math.max(24, pts.length * 8), r, 8, !!closed), c);
      };
      // hex head bolt: head at (x,y,z), shank running along dir
      g.bolt = function (x, y, z, dir, len, r, c) {
        var d = V(dir[0], dir[1], dir[2]).normalize();
        var h = g.cyl(r * 1.7, r * 1.1, c || 'zinc', x, y, z, undefined, undefined, 6);
        h.quaternion.setFromUnitVectors(UP, d);
        g.bar([x, y, z], [x + d.x * len, y + d.y * len, z + d.z * len], r, c || 'zinc', 8);
      };
      // flat shape extruded along x (pts are [z, y]), with optional round or polygon holes
      g.plateX = function (pts, depth, c, x, holes) {
        var s = new THREE.Shape(pts.map(function (q) { return new THREE.Vector2(-q[0], q[1]); }));
        (holes || []).forEach(function (h) {
          var p = new THREE.Path();
          if (typeof h[0] === 'number') p.absarc(-h[0], h[1], h[2], 0, PI * 2, true);
          else p.setFromPoints(h.map(function (q) { return new THREE.Vector2(-q[0], q[1]); }));
          s.holes.push(p);
        });
        var geo = new THREE.ExtrudeGeometry(s, { depth: depth, bevelEnabled: false, curveSegments: 20 });
        geo.translate(0, 0, -depth / 2); geo.rotateY(PI / 2);
        return g.mesh(geo, c, x, 0, 0);
      };
      // flat shape extruded along y (pts are [x, z]), centred on height y
      g.plateY = function (pts, depth, c, y, holes) {
        var s = new THREE.Shape(pts.map(function (q) { return new THREE.Vector2(q[0], q[1]); }));
        (holes || []).forEach(function (h) {
          var p = new THREE.Path();
          if (typeof h[0] === 'number') p.absarc(h[0], h[1], h[2], 0, PI * 2, true);
          else p.setFromPoints(h.map(function (q) { return new THREE.Vector2(q[0], q[1]); }));
          s.holes.push(p);
        });
        var geo = new THREE.ExtrudeGeometry(s, { depth: depth, bevelEnabled: false, curveSegments: 20 });
        geo.translate(0, 0, -depth / 2); geo.rotateX(PI / 2);
        return g.mesh(geo, c, 0, y, 0);
      };
      // toothed wheel in the y-z plane
      g.sprocket = function (x, y, z, r, th, c, teeth, bore) {
        var pts = [];
        for (var i = 0; i < teeth * 4; i++) {
          var a = i / (teeth * 4) * PI * 2, rr = (i % 4 < 2) ? r : r * 0.9;
          pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
        }
        var holes = [[0, 0, bore || r * 0.25]];
        var m = g.plateX(pts, th, c, 0, holes);
        m.position.set(x, y, z);
        return m;
      };
      // coil spring between two points
      g.coil = function (a, b, R, wire, turns, c) {
        var A = V(a[0], a[1], a[2]), d = V(b[0], b[1], b[2]).sub(A), len = d.length();
        var q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
        var pts = [], n = turns * 12;
        for (var i = 0; i <= n; i++) {
          var t = i / n, an = t * turns * PI * 2;
          pts.push(V(R * Math.cos(an), t * len, R * Math.sin(an)).applyQuaternion(q).add(A));
        }
        return g.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, wire, 5, false), c);
      };
      build(g);
      parts['eng_' + id] = { object: outer, explode: explode };
    }
    // engine part: coordinates in the engine frame, explode offset given along the engine axes
    function E(id, x, y, z, build) { make(id, V(x, y, z).applyQuaternion(Q).add(BASE), true, build); }
    // world-coordinate part
    function W(id, explode, build) { make(id, V(explode[0], explode[1], explode[2]), false, build); }

    var CYL = [0.415, 0.315, 0.215, 0.115];          // bore centres, cylinder 1 (front) to 4
    var MAINS = [0.465, 0.365, 0.265, 0.165, 0.065];
    var DECK = 0.21, HEAD_TOP = 0.30, CAM_Y = 0.305, CAM_Z = 0.058;
    var R_BORE = 0.04545;
    function pin(i) { return (i === 0 || i === 3) ? 0.0442 : -0.0442; }   // crank drawn a quarter turn from TDC
    var PIN_Y = Math.sqrt(0.149 * 0.149 - 0.0442 * 0.0442);

    /* ============================================ block and bottom end */
    E('cylinder_block', 0, 0, 0, function (g) {
      var holes = CYL.map(function (x) { return [x, 0, R_BORE]; });
      g.plateY([[0.045, -0.092], [0.5, -0.092], [0.5, 0.092], [0.045, 0.092]], 0.012, 'iron', DECK - 0.006, holes);
      CYL.forEach(function (x) {                                           // bore liners
        g.ring(0.049, R_BORE, 0.135, 'iron', x, 0.13, 0);
      });
      [-1, 1].forEach(function (s) {
        g.box(0.455, 0.14, 0.012, 'iron', 0.2725, 0.128, s * 0.095);       // water jacket wall
        g.box(0.455, 0.135, 0.012, 'iron', 0.2725, -0.006, s * 0.108);     // crankcase skirt
        g.box(0.455, 0.012, 0.03, 'iron', 0.2725, 0.06, s * 0.1);
        g.box(0.47, 0.012, 0.026, 'iron', 0.2725, -0.068, s * 0.113);      // pan flange
        for (var i = 0; i < 4; i++) g.cyl(0.008, 0.19, 'iron', 0.075 + i * 0.13, 0.095, s * 0.104);
      });
      var web = [[-0.108, -0.01], [-0.03, -0.01], [-0.03, 0.006], [-0.018, 0.028], [0.018, 0.028], [0.03, 0.006], [0.03, -0.01], [0.108, -0.01], [0.1, 0.08], [-0.1, 0.08]];
      MAINS.forEach(function (x) { g.plateX(web, 0.02, 'iron', x); });     // main bearing webs
    });

    E('core_plug_34mm', 0, 0, 0.24, function (g) {
      [0.115, 0.215, 0.365].forEach(function (x) { g.cyl(0.017, 0.008, 'zinc', x, 0.125, 0.103, 'z'); });
    });
    E('core_plug_small', 0, -0.03, -0.26, function (g) {
      [0.165, 0.34].forEach(function (x) { g.cyl(0.011, 0.008, 'brass', x, 0.075, -0.103, 'z'); });
    });
    E('block_coolant_drain_plug', -0.05, -0.06, 0.3, function (g) {
      g.bolt(0.07, 0.04, 0.118, [0, 0, -1], 0.018, 0.007, 'brass');
      g.ring(0.012, 0.007, 0.002, 'copper', 0.07, 0.04, 0.113, 'z');
    });
    E('oil_spray_nozzle', 0, -0.1, 0.27, function (g) {
      CYL.forEach(function (x) {
        g.cyl(0.007, 0.022, 'brass', x + 0.026, 0.035, 0.055);
        g.bar([x + 0.026, 0.045, 0.055], [x + 0.008, 0.062, 0.02], 0.0032, 'brass');
      });
    });
    E('oil_return_siphon_pipe', 0, -0.52, 0.24, function (g) {
      g.tube([[0.16, 0.02, 0.085], [0.158, -0.08, 0.084], [0.148, -0.125, 0.08], [0.128, -0.132, 0.076], [0.115, -0.115, 0.074]], 0.008, 'steel');
    });

    E('crankshaft', 0, -0.21, 0, function (g) {
      MAINS.forEach(function (x) { g.cyl(0.0295, 0.03, 'steel', x, 0, 0, 'x'); });
      CYL.forEach(function (x, i) {
        var z = pin(i);
        g.cyl(0.024, 0.036, 'steel', x, 0, z, 'x');                        // rod journal
        [-0.028, 0.028].forEach(function (dx) {                            // crank cheeks with counterweight
          var s = z > 0 ? 1 : -1;
          g.plateX([[s * 0.066, -0.022], [s * 0.066, 0.022], [s * 0.01, 0.036], [-s * 0.045, 0.05], [-s * 0.066, 0], [-s * 0.045, -0.05], [s * 0.01, -0.036]], 0.014, 'dark', x + dx);
        });
      });
      g.cyl(0.048, 0.02, 'steel', 0.022, 0, 0, 'x');                       // rear flange
      g.cyl(0.03, 0.035, 'steel', 0.045, 0, 0, 'x');
      g.cyl(0.022, 0.115, 'steel', 0.535, 0, 0, 'x');                      // nose
    });
    E('main_bearing_cap', 0, -0.39, 0, function (g) {
      var cap = [[-0.072, -0.01], [-0.031, -0.01], [-0.031, -0.012], [-0.018, -0.032], [0.018, -0.032], [0.031, -0.012], [0.031, -0.01], [0.072, -0.01], [0.064, -0.048], [-0.064, -0.048]];
      MAINS.forEach(function (x) { g.plateX(cap, 0.022, 'iron', x); });
    });
    E('main_bearing_cap_bolt', 0, -0.48, 0, function (g) {
      MAINS.forEach(function (x) { [-0.05, 0.05].forEach(function (z) { g.bolt(x, -0.052, z, [0, 1, 0], 0.0628, 0.0055, 'dark'); }); });
    });
    E('main_bearing_shell', 0, -0.30, 0, function (g) {
      MAINS.forEach(function (x) { g.ring(0.0325, 0.0298, 0.022, 'bearing', x, 0, 0, 'x'); });
    });
    E('thrust_washer', 0, -0.30, 0.2, function (g) {
      [-0.0125, 0.0125].forEach(function (dx) {
        [1, -1].forEach(function (s) {
          var pts = [];
          for (var i = 0; i <= 10; i++) { var a = i / 10 * PI; pts.push([Math.cos(a) * 0.045, s * (0.002 + Math.sin(a) * 0.045)]); }
          for (var j = 10; j >= 0; j--) { var b = j / 10 * PI; pts.push([Math.cos(b) * 0.033, s * (0.002 + Math.sin(b) * 0.033)]); }
          g.plateX(pts, 0.0022, 'bearing', 0.265 + dx);
        });
      });
    });

    /* ---- pistons and rods ---- */
    E('connecting_rod', 0, 0.02, -0.33, function (g) {
      CYL.forEach(function (x, i) {
        var z = pin(i), ty = PIN_Y;
        g.ring(0.032, 0.0262, 0.022, 'dark', x, 0, z, 'x');
        g.ring(0.0165, 0.012, 0.022, 'dark', x, ty, 0, 'x');
        g.bar([x, 0.028, z * 0.8], [x, ty - 0.014, z * 0.11], 0.009, 'dark', 6);
        [-0.031, 0.031].forEach(function (d) { g.box(0.022, 0.026, 0.012, 'dark', x, -0.002, z + d); });
      });
    });
    E('conrod_bolt', 0, -0.14, -0.33, function (g) {
      CYL.forEach(function (x, i) { [-0.032, 0.032].forEach(function (d) { g.bolt(x, -0.02, pin(i) + d, [0, 1, 0], 0.052, 0.0045, 'dark'); }); });
    });
    E('rod_cap_dowel', 0, -0.09, -0.4, function (g) {
      CYL.forEach(function (x, i) { [-0.03, 0.03].forEach(function (d) { g.cyl(0.0035, 0.012, 'zinc', x, 0.004, pin(i) + d); }); });
    });
    E('rod_bearing_shell', 0, -0.06, -0.33, function (g) {
      CYL.forEach(function (x, i) { g.ring(0.0262, 0.024, 0.02, 'bearing', x, 0, pin(i), 'x'); });
    });
    E('small_end_bush', 0, 0.02, -0.46, function (g) {
      CYL.forEach(function (x) { g.ring(0.012, 0.011, 0.022, 'bearing', x, PIN_Y, 0, 'x'); });
    });
    E('piston', 0, 0.17, 0, function (g) {
      CYL.forEach(function (x) {
        var p = [[0, 0.034], [0.043, 0.034], [0.0452, 0.031], [0.0452, -0.028], [0.041, -0.028], [0.041, 0.022], [0, 0.022]].map(function (q) { return new THREE.Vector2(q[0], q[1]); });
        g.mesh(new THREE.LatheGeometry(p, 28), 'alu', x, PIN_Y, 0);
        [0.022, 0.0145, 0.006].forEach(function (y) { g.ring(0.0454, 0.0446, 0.002, 'black', x, PIN_Y + y, 0); });
        [-1, 1].forEach(function (s) { g.cyl(0.017, 0.018, 'alu', x + s * 0.03, PIN_Y, 0, 'x'); });
      });
    });
    [[1, 0.022, 0.235], [2, 0.0145, 0.268], [3, 0.006, 0.30]].forEach(function (r) {
      E('piston_ring_' + r[0], 0, r[2], 0, function (g) {
        CYL.forEach(function (x) {
          var m = g.mesh(new THREE.TorusGeometry(0.0447, r[0] === 3 ? 0.0022 : 0.0015, 6, 36, PI * 1.96), r[0] === 1 ? 'zinc' : 'dark', x, PIN_Y + r[1], 0);
          m.rotation.x = PI / 2;
        });
      });
    });
    E('piston_pin', 0, 0.17, 0.27, function (g) {
      CYL.forEach(function (x) { g.ring(0.011, 0.007, 0.064, 'steel', x, PIN_Y, 0, 'x'); });
    });
    E('piston_pin_circlip', 0, 0.17, 0.36, function (g) {
      CYL.forEach(function (x) {
        [-0.035, 0.035].forEach(function (d) {
          var m = g.mesh(new THREE.TorusGeometry(0.011, 0.0012, 6, 20, PI * 1.8), 'dark', x + d, PIN_Y, 0);
          m.rotation.y = PI / 2;
        });
      });
    });

    /* ---- rear end ---- */
    var endShape = [[-0.11, -0.08], [-0.035, -0.08], [-0.035, -0.04], [0.035, -0.04], [0.035, -0.08], [0.11, -0.08], [0.11, 0.035], [0.07, 0.08], [-0.07, 0.08], [-0.11, 0.035]];
    E('rear_end_cover', -0.22, 0, 0, function (g) {
      g.plateX([[-0.115, -0.074], [0.115, -0.074], [0.115, 0.035], [0.075, 0.085], [-0.075, 0.085], [-0.115, 0.035]], 0.014, 'alu', 0.037, [[0, 0, 0.058]]);
      g.ring(0.07, 0.058, 0.022, 'alu', 0.038, 0, 0, 'x');
    });
    E('rear_main_seal', -0.31, 0, 0, function (g) {
      g.ring(0.057, 0.049, 0.013, 'seal', 0.033, 0, 0, 'x');
      g.ring(0.0495, 0.048, 0.006, 'black', 0.033, 0, 0, 'x');
    });
    E('rear_cover_dowel', -0.26, 0.17, 0, function (g) {
      [-0.095, 0.095].forEach(function (z) { g.cyl(0.006, 0.02, 'zinc', 0.045, 0.02, z, 'x'); });
    });
    E('drive_plate_bolt', -0.4, 0, 0, function (g) {
      for (var i = 0; i < 8; i++) { var a = i / 8 * PI * 2; g.bolt(-0.014, Math.cos(a) * 0.037, Math.sin(a) * 0.037, [1, 0, 0], 0.028, 0.005, 'dark'); }
    });

    /* ============================================ front of the engine */
    var frontShape = [[-0.118, -0.075], [0.118, -0.075], [0.105, 0.12], [0.108, DECK], [-0.108, DECK], [-0.105, 0.12]];
    E('timing_case_cover', 0.46, 0, 0, function (g) {
      g.plateX(frontShape, 0.008, 'alu', 0.56, [[0, 0, 0.036]]);
      g.tube(frontShape.concat([frontShape[0]]).slice(0, 6).map(function (q) { return [0.53, q[1], q[0]]; }), 0.008, 'alu', true, 0.02);
      [[-0.112, -0.01], [0.112, -0.01]].forEach(function (q) { g.box(0.058, 0.15, 0.008, 'alu', 0.53, q[1] + 0.02, q[0] * 0.96); });
      g.ring(0.047, 0.035, 0.022, 'alu', 0.565, 0, 0, 'x');
    });
    E('front_crank_seal', 0.58, 0, 0, function (g) {
      g.ring(0.036, 0.027, 0.01, 'seal', 0.567, 0, 0, 'x');
      g.ring(0.0275, 0.026, 0.004, 'black', 0.567, 0, 0, 'x');
    });
    E('timing_cover_bolts', 0.66, 0, 0, function (g) {
      [[-0.1, -0.062], [0.1, -0.062], [-0.098, 0.03], [0.098, 0.03], [-0.094, 0.12], [0.094, 0.12], [-0.095, 0.19], [0.095, 0.19]].forEach(function (q) {
        g.bolt(0.575, q[1], q[0], [-1, 0, 0], 0.05, 0.0042, 'zinc');
      });
    });
    E('timing_cover_orings', 0.38, 0.02, 0, function (g) {
      [[-0.07, 0.17], [0.07, 0.17]].forEach(function (q) { var m = g.mesh(new THREE.TorusGeometry(0.012, 0.0025, 8, 24), 'seal', 0.502, q[1], q[0]); m.rotation.y = PI / 2; });
    });
    var headFront = [[-0.108, DECK + 0.005], [0.108, DECK + 0.005], [0.112, 0.335], [0.06, 0.363], [-0.06, 0.363], [-0.112, 0.335]];
    E('front_head_cover', 0.46, 0.30, 0, function (g) {
      g.plateX(headFront, 0.008, 'alu', 0.562, [[-CAM_Z, CAM_Y, 0.022]]);
      g.tube(headFront.map(function (q) { return [0.53, q[1], q[0]]; }), 0.007, 'alu', true, 0.02);
      g.box(0.056, 0.008, 0.12, 'alu', 0.532, 0.36, 0);
      [-1, 1].forEach(function (s) { g.box(0.056, 0.12, 0.007, 'alu', 0.532, 0.275, s * 0.108); });
    });
    E('front_head_cover_seal', 0.36, 0.30, 0, function (g) {
      g.tube(headFront.map(function (q) { return [0.502, q[1], q[0]]; }), 0.003, 'seal', true, 0.02);
    });

    /* ---- timing drive ---- */
    var CX = 0.522;
    function chainPath() {
      var c = [[-CAM_Z, CAM_Y, 0.056], [CAM_Z, CAM_Y, 0.056], [0, 0, 0.029]];   // [z, y, r]
      var pts = [];
      function arc(k, a0, a1) { for (var i = 0; i <= 10; i++) { var a = a0 + (a1 - a0) * i / 10; pts.push([CX, c[k][1] + Math.sin(a) * c[k][2], c[k][0] + Math.cos(a) * c[k][2]]); } }
      arc(2, -0.13, -PI + 0.13); arc(0, PI + 0.13, PI / 2); arc(1, PI / 2, -0.13);
      return pts;
    }
    E('timing_chain', 0.25, 0.04, 0, function (g) {
      var pts = chainPath();
      [-0.006, 0.006].forEach(function (dx) {                              // duplex chain: two rows
        g.tube(pts.map(function (q) { return [q[0] + dx, q[1], q[2]]; }), 0.0042, 'chain', true, 0.1);
      });
    });
    E('crankshaft_sprocket', 0.34, 0, 0, function (g) {
      [-0.006, 0.006].forEach(function (dx) { g.sprocket(CX + dx, 0, 0, 0.03, 0.006, 'steel', 19, 0.022); });
      g.cyl(0.024, 0.02, 'steel', CX, 0, 0, 'x');
    });
    E('exhaust_cam_sprocket', 0.34, 0.45, 0.08, function (g) {
      [-0.006, 0.006].forEach(function (dx) { g.sprocket(CX + dx, CAM_Y, CAM_Z, 0.055, 0.005, 'steel', 38, 0.012); });
      g.cyl(0.022, 0.02, 'steel', CX - 0.006, CAM_Y, CAM_Z, 'x');
    });
    E('cam_sprocket_bolts', 0.5, 0.45, 0.08, function (g) {
      [0, 1, 2].forEach(function (i) {
        var a = i * PI * 2 / 3;
        g.bolt(CX + 0.02, CAM_Y + Math.cos(a) * 0.015, CAM_Z + Math.sin(a) * 0.015, [-1, 0, 0], 0.035, 0.0045, 'dark');
      });
    });
    E('camshaft_adjuster', 0.30, 0.45, -0.1, function (g) {
      [-0.006, 0.006].forEach(function (dx) { g.sprocket(CX + dx, CAM_Y, -CAM_Z, 0.055, 0.005, 'steel', 38, 0.028); });
      g.ring(0.036, 0.022, 0.03, 'alu', CX + 0.015, CAM_Y, -CAM_Z, 'x');
    });
    E('adjuster_control_plunger', 0.40, 0.45, -0.1, function (g) {
      g.cyl(0.02, 0.045, 'steel', CX + 0.008, CAM_Y, -CAM_Z, 'x');
      for (var i = 0; i < 5; i++) g.ring(0.0212, 0.018, 0.003, 'dark', CX - 0.008 + i * 0.008, CAM_Y, -CAM_Z, 'x');
    });
    E('adjuster_flange_shaft_nut', 0.48, 0.45, -0.1, function (g) {
      g.cyl(0.02, 0.012, 'zinc', CX + 0.028, CAM_Y, -CAM_Z, 'x', 0.02, 6);
      g.ring(0.012, 0.007, 0.04, 'steel', CX + 0.006, CAM_Y, -CAM_Z, 'x');
    });
    E('adjuster_armature', 0.56, 0.45, -0.1, function (g) {
      g.cyl(0.016, 0.014, 'steel', CX + 0.04, CAM_Y, -CAM_Z, 'x');
      g.bolt(CX + 0.05, CAM_Y, -CAM_Z, [-1, 0, 0], 0.03, 0.0035, 'dark');
    });
    E('adjuster_solenoid_magnet', 0.70, 0.45, -0.1, function (g) {
      g.cyl(0.033, 0.028, 'black', 0.583, CAM_Y, -CAM_Z, 'x');
      g.ring(0.039, 0.02, 0.005, 'dark', 0.569, CAM_Y, -CAM_Z, 'x');
      g.box(0.02, 0.022, 0.024, 'black', 0.585, CAM_Y + 0.036, -CAM_Z);
    });
    E('solenoid_screws_seal', 0.82, 0.45, -0.1, function (g) {
      [0, 1, 2].forEach(function (i) {
        var a = i * PI * 2 / 3 + 0.5;
        g.bolt(0.578, CAM_Y + Math.cos(a) * 0.033, -CAM_Z + Math.sin(a) * 0.033, [-1, 0, 0], 0.016, 0.0028, 'zinc');
      });
      var m = g.mesh(new THREE.TorusGeometry(0.025, 0.002, 8, 28), 'seal', 0.566, CAM_Y, -CAM_Z); m.rotation.y = PI / 2;
    });
    E('chain_tensioner', 0.27, 0.12, 0.34, function (g) {
      g.cyl(0.013, 0.07, 'steel', CX, 0.195, 0.085, 'z');
      g.cyl(0.02, 0.018, 'zinc', CX, 0.195, 0.125, 'z', 0.02, 6);
      g.cyl(0.008, 0.018, 'steel', CX, 0.195, 0.045, 'z');
    });
    E('chain_tensioner_seals', 0.27, 0.12, 0.44, function (g) {
      [0.11, 0.138].forEach(function (z) { var m = g.mesh(new THREE.TorusGeometry(0.017, 0.0025, 8, 24), 'copper', CX, 0.195, z); });
    });
    E('tensioning_rail', 0.24, -0.02, 0.24, function (g) {
      g.tube([[CX, 0.035, 0.047], [CX, 0.11, 0.053], [CX, 0.18, 0.07], [CX, 0.245, 0.102]], 0.006, 'black');
      g.tube([[CX, 0.035, 0.056], [CX, 0.11, 0.063], [CX, 0.18, 0.079], [CX, 0.245, 0.11]], 0.0045, 'alu');
      g.cyl(0.011, 0.022, 'steel', CX, 0.035, 0.055, 'x');
    });
    E('guide_rail_lower', 0.24, -0.02, -0.24, function (g) {
      g.tube([[CX, 0.025, -0.043], [CX, 0.09, -0.062], [CX, 0.17, -0.092], [CX, 0.235, -0.113]], 0.006, 'black');
      [0.045, 0.19].forEach(function (y) { g.cyl(0.009, 0.022, 'alu', CX, y, -0.05 - y * 0.33, 'x'); });
    });
    E('guide_rail_head', 0.24, 0.66, 0, function (g) {
      g.tube([[CX, 0.358, -0.05], [CX, 0.354, -0.02], [CX, 0.356, 0.02], [CX, 0.358, 0.05]], 0.0055, 'black');
      [-0.035, 0.035].forEach(function (z) { g.cyl(0.008, 0.028, 'alu', CX, 0.36, z, 'x'); });
    });
    E('guide_rail_pins', 0.5, 0.66, 0, function (g) {
      [[0.36, -0.035], [0.36, 0.035]].forEach(function (q) { g.cyl(0.0045, 0.045, 'zinc', CX + 0.01, q[0], q[1], 'x'); });
      g.cyl(0.0055, 0.045, 'zinc', CX + 0.01, 0.035, 0.055, 'x');
    });

    /* ============================================ cylinder head and valvetrain */
    var headOutline = [[0.045, -0.105], [0.5, -0.105], [0.5, 0.105], [0.045, 0.105]];
    E('head_gasket', 0, 0.27, 0, function (g) {
      var holes = CYL.map(function (x) { return [x, 0, R_BORE + 0.002]; });
      [0.165, 0.265, 0.365].forEach(function (x) { holes.push([x, -0.066, 0.006]); holes.push([x, 0.066, 0.006]); });
      g.plateY([[0.045, -0.095], [0.5, -0.095], [0.5, 0.095], [0.045, 0.095]], 0.004, 'gasket', DECK + 0.002, holes);
    });
    E('cylinder_head', 0, 0.42, 0, function (g) {
      g.plateY(headOutline, 0.018, 'alu', DECK + 0.013, CYL.map(function (x) { return [x, 0, 0.038]; }));
      g.plateY(headOutline, 0.01, 'alu', HEAD_TOP - 0.006, [[[0.07, -0.085], [0.47, -0.085], [0.47, -0.022], [0.07, -0.022]], [[0.07, 0.022], [0.47, 0.022], [0.47, 0.085], [0.07, 0.085]]]);
      [-1, 1].forEach(function (s) {
        g.box(0.455, 0.07, 0.008, 'alu', 0.2725, 0.256, s * 0.101);
        CYL.forEach(function (x) {                                          // port flanges
          g.box(0.055, 0.042, 0.008, 'alu', x, 0.248, s * 0.108);
          g.ring(0.02, 0.015, 0.006, 'dark', x, 0.248, s * 0.112, 'z');
        });
      });
      g.box(0.008, 0.08, 0.2, 'alu', 0.049, 0.26, 0);
      CYL.forEach(function (x) { g.ring(0.017, 0.012, 0.075, 'alu', x, 0.258, 0); });   // plug wells
    });
    E('head_bolts', 0, 0.60, 0, function (g) {
      [0.075, 0.165, 0.265, 0.365, 0.465].forEach(function (x) {
        [-0.066, 0.066].forEach(function (z) { g.bolt(x, HEAD_TOP - 0.01, z, [0, -1, 0], 0.1, 0.006, 'dark'); });
      });
    });
    E('head_to_timing_cover_bolts', 0.2, 0.62, 0, function (g) {
      [-0.085, 0.085].forEach(function (z) { g.bolt(0.515, 0.228, z, [0, -1, 0], 0.05, 0.0045, 'dark'); });
    });
    E('head_dowel_sleeves', 0, 0.22, 0.24, function (g) {
      [0.075, 0.465].forEach(function (x) { g.ring(0.009, 0.0065, 0.018, 'zinc', x, DECK, 0.066); });
    });
    E('head_core_plugs', -0.34, 0.42, 0, function (g) {
      [-0.06, 0, 0.06].forEach(function (z) { g.cyl(0.015, 0.006, 'zinc', 0.042, 0.25, z, 'x'); });
    });

    // valve geometry: s = -1 intake, +1 exhaust. Stem runs from the chamber up to the tappet.
    var VX = [-0.019, 0.019];
    function valveAt(s, t) { return [0.217 + 0.075 * t, s * (0.022 + 0.034 * t)]; }   // [y, z]
    function eachValve(fn) { CYL.forEach(function (c) { VX.forEach(function (d) { [-1, 1].forEach(function (s) { fn(c + d, s); }); }); }); }
    function along(x, s, t) { var q = valveAt(s, t); return [x, q[0], q[1]]; }
    function orient(m, s) { m.quaternion.setFromUnitVectors(UP, V(0, 0.075, s * 0.034).normalize()); return m; }
    function valveSet(g, s, headR, col) {
      CYL.forEach(function (c) {
        VX.forEach(function (d) {
          var x = c + d, a = along(x, s, 0);
          orient(g.cyl(headR, 0.004, col, a[0], a[1], a[2], undefined, headR * 0.75), s);
          var b = along(x, s, 0.06);
          orient(g.cyl(headR * 0.75, 0.008, col, b[0], b[1], b[2], undefined, 0.004), s);
          g.bar(a, along(x, s, 0.92), 0.0036, col);
        });
      });
    }
    E('intake_valve', 0, 0.42, -0.34, function (g) { valveSet(g, -1, 0.0172, 'steel'); });
    E('exhaust_valve', 0, 0.42, 0.34, function (g) { valveSet(g, 1, 0.0158, 'dark'); });
    function seatSet(g, s, r) {
      CYL.forEach(function (c) { VX.forEach(function (d) { var a = along(c + d, s, 0.0); orient(g.ring(r + 0.003, r - 0.002, 0.006, 'copper', a[0], a[1], a[2]), s); }); });
    }
    E('valve_seat_intake', -0.48, 0.30, -0.08, function (g) { seatSet(g, -1, 0.0172); });
    E('valve_seat_exhaust', -0.48, 0.30, 0.08, function (g) { seatSet(g, 1, 0.0158); });
    E('valve_guide', -0.48, 0.48, 0, function (g) {
      eachValve(function (x, s) { var a = along(x, s, 0.4); orient(g.ring(0.0063, 0.0037, 0.0375, 'brass', a[0], a[1], a[2]), s); });
    });
    E('valve_spring_seat', 0, 0.62, 0, function (g) {
      eachValve(function (x, s) { var a = along(x, s, 0.47); orient(g.ring(0.0135, 0.0055, 0.0025, 'steel', a[0], a[1], a[2]), s); });
    });
    E('valve_stem_seal', 0, 0.69, 0, function (g) {
      eachValve(function (x, s) { var a = along(x, s, 0.57); orient(g.ring(0.0072, 0.004, 0.01, 'seal', a[0], a[1], a[2]), s); });
    });
    E('valve_spring', 0, 0.77, 0, function (g) {
      eachValve(function (x, s) { g.coil(along(x, s, 0.49), along(x, s, 0.82), 0.0115, 0.0018, 5, 'dark'); });
    });
    E('valve_spring_retainer', 0, 0.85, 0, function (g) {
      eachValve(function (x, s) { var a = along(x, s, 0.83); orient(g.ring(0.0138, 0.0055, 0.004, 'steel', a[0], a[1], a[2]), s); });
    });
    E('valve_keepers', 0, 0.91, 0, function (g) {
      eachValve(function (x, s) { var a = along(x, s, 0.87); orient(g.ring(0.0062, 0.0038, 0.007, 'zinc', a[0], a[1], a[2]), s); });
    });
    E('hydraulic_tappet', 0, 0.98, 0, function (g) {
      eachValve(function (x, s) { var a = along(x, s, 0.98); orient(g.cyl(0.0172, 0.022, 'steel', a[0], a[1] - 0.004, a[2]), s); });
    });
    function camshaft(g, s) {
      var y = CAM_Y + 0.012, z = s * CAM_Z;
      g.cyl(0.0115, 0.455, 'dark', 0.285, y, z, 'x');
      CYL.forEach(function (c, i) {
        VX.forEach(function (d, j) {
          var m = g.cyl(0.017, 0.015, 'steel', c + d, y, z, 'x');
          var a = (i * 2 + j * 0.3) * PI / 2 + (s > 0 ? 0.6 : 0);
          m.position.y += Math.cos(a) * 0.004; m.position.z += Math.sin(a) * 0.004;
        });
      });
      [0.066, 0.165, 0.265, 0.365, 0.464].forEach(function (x) { g.cyl(0.0135, 0.02, 'steel', x, y, z, 'x'); });
    }
    E('camshaft_intake', 0, 1.08, -0.06, function (g) { camshaft(g, -1); });
    E('camshaft_exhaust', 0, 1.08, 0.06, function (g) { camshaft(g, 1); });
    var CAPX = [0.066, 0.165, 0.265, 0.365, 0.464];
    E('camshaft_bearing_caps', 0, 1.19, 0, function (g) {
      CAPX.forEach(function (x) {
        [-1, 1].forEach(function (s) {
          var z = s * CAM_Z, y = CAM_Y + 0.012, pts = [[z - 0.03, y - 0.012], [z - 0.0135, y - 0.012], [z - 0.0135, y], [z - 0.01, y + 0.009], [z, y + 0.0136], [z + 0.01, y + 0.009], [z + 0.0135, y], [z + 0.0135, y - 0.012], [z + 0.03, y - 0.012], [z + 0.026, y + 0.012], [z, y + 0.022], [z - 0.026, y + 0.012]];
          g.plateX(pts, 0.018, 'alu', x);
        });
      });
    });
    E('camshaft_cap_bolts', 0, 1.27, 0, function (g) {
      CAPX.forEach(function (x) { [-1, 1].forEach(function (s) { [-0.023, 0.023].forEach(function (d) { g.bolt(x, CAM_Y + 0.026, s * CAM_Z + d, [0, -1, 0], 0.035, 0.0032, 'dark'); }); }); });
    });

    /* ============================================ covers and breather */
    var COVER = [[0.045, -0.1], [0.5, -0.1], [0.5, 0.1], [0.045, 0.1]];
    E('cam_cover_gasket', 0, 1.36, 0, function (g) {
      g.tube(COVER.map(function (q) { return [q[0], HEAD_TOP + 0.002, q[1]]; }), 0.0035, 'seal', true, 0.02);
    });
    // Engine top as on the car. Heights, bottom to top:
    // cover face TOP, stickers TOP+0.8 mm, red plate, lettering. Nothing shares a face with anything else.
    var TOP = 0.383, CAPZ = -0.094, CAPXO = 0.345;
    // solid with chamfered edges from a [x, z] outline, spanning exactly y0..y1
    function slab(g, pts, y0, y1, col, bev, hole) {
      var s = new THREE.Shape(pts.map(function (q) { return new THREE.Vector2(q[0], q[1]); }));
      if (hole) { var h = new THREE.Path(); h.setFromPoints(hole.map(function (q) { return new THREE.Vector2(q[0], q[1]); })); s.holes.push(h); }
      var b = bev || 0;
      var geo = new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 20 });
      geo.rotateX(PI / 2);
      return g.mesh(geo, col, 0, y1 - b, 0);
    }
    function paint(mesh, color, metal, rough) {
      mesh.material = new THREE.MeshStandardMaterial({ color: color, metalness: metal, roughness: rough, side: THREE.DoubleSide });
      return mesh;
    }
    // printed face lying flat, reading upright when seen from the front of the car
    function printed(g, geo, x, y, z, w, h, draw, fallback) {
      geo.rotateX(-PI / 2); geo.rotateY(PI / 2);
      var m = g.mesh(geo, fallback, x, y, z);
      if (typeof document !== 'undefined') {
        var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        draw(cv.getContext('2d'), w, h);
        var tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
        m.material = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, metalness: 0.05 });
      }
      return m;
    }

    E('cam_cover', 0, 1.47, 0, function (g) {
      // one casting: narrow over the camshafts, boss round the filler, wide at the front
      var outline = [[0.045, -0.09], [0.058, -0.103], [0.29, -0.103], [0.305, -0.122], [0.33, -0.132], [0.385, -0.137], [0.4, -0.146], [0.48, -0.146], [0.494, -0.134],
        [0.494, 0.134], [0.48, 0.146], [0.405, 0.146], [0.37, 0.108], [0.058, 0.104], [0.045, 0.09]];
      var trough = [[0.072, -0.027], [0.37, -0.027], [0.37, 0.027], [0.072, 0.027]];
      slab(g, outline, 0.304, TOP, 'silver', 0.009, trough);
      g.box(0.31, 0.006, 0.062, 'silver', 0.221, 0.349, 0);                   // floor of the coil trough
      // side ribs of the casting
      [-1, 1].forEach(function (s) {
        for (var i = 0; i < 4; i++) {
          var x = 0.1 + i * 0.075, wall = s > 0 ? 0.104 + 0.004 * (x - 0.058) / 0.312 : 0.103;
          g.box(0.012, 0.04, 0.007, 'silver', x, 0.335, s * wall);
        }
      });
      // bosses under the bolt heads
      [[0.094, -0.084], [0.256, -0.088], [0.41, -0.129], [0.474, -0.129], [0.41, 0.129], [0.474, 0.129], [0.465, 0]].forEach(function (q) {
        g.cyl(0.0125, 0.006, 'silver', q[0], TOP - 0.0018, q[1]);             // top 1.2 mm proud
      });
      g.cyl(0.04, 0.012, 'silver', CAPXO, TOP - 0.003, CAPZ);                 // filler neck boss, top TOP+3 mm
      paint(g.cyl(0.0165, 0.004, 'silver', 0.078, TOP - 0.0006, 0.082), 0x8f9290, 0.4, 0.6);   // blanking boss rear passenger corner

      // front cover carrying the three-pointed star, a separate step ahead of the cam cover
      slab(g, [[0.497, -0.14], [0.575, -0.138], [0.597, -0.12], [0.6, -0.07], [0.6, 0.07], [0.597, 0.12], [0.575, 0.138], [0.497, 0.14]], 0.318, TOP - 0.002, 'silver', 0.01);
      g.box(0.012, 0.014, 0.03, 'silver', 0.601, 0.34, -0.012);                // moulded tab on the nose
      var SX = 0.54, SZ = -0.03, R = 0.031;
      var ring = g.mesh(new THREE.TorusGeometry(R, 0.0024, 8, 48), 'steel', SX, TOP - 0.0012, SZ); ring.rotation.x = PI / 2;
      var star = [];
      for (var i = 0; i < 6; i++) {
        var an = PI + i * PI / 3, rr = i % 2 ? 0.0055 : R - 0.001;            // one arm points rearward
        star.push([SX + rr * Math.cos(an), SZ + rr * Math.sin(an)]);
      }
      slab(g, star, TOP - 0.005, TOP + 0.0006, 'steel');

      // grey patch left where a label came off
      var patch = g.cyl(0.03, 0.002, 'silver', 0.428, TOP - 0.0002, -0.082);
      patch.scale.set(0.92, 1, 1.25); paint(patch, 0x8e918f, 0.25, 0.75);

      // yellow high-voltage sticker beside the red plate
      printed(g, new THREE.PlaneGeometry(0.028, 0.046), 0.073, TOP + 0.0008, -0.07, 112, 184, function (c, w, h) {
        c.fillStyle = '#e8c21e'; c.fillRect(0, 0, w, h);
        c.fillStyle = '#b3261a';
        c.beginPath(); c.moveTo(66, 16); c.lineTo(28, 96); c.lineTo(52, 92); c.lineTo(40, 166); c.lineTo(88, 70); c.lineTo(62, 74); c.lineTo(84, 16); c.closePath(); c.fill();
        c.fillStyle = '#222'; for (var i = 0; i < 6; i++) c.fillRect(10, 30 + i * 22, 7, 16);
      }, 'yellow');
    });
    E('cam_cover_bolts', 0, 1.56, 0, function (g) {
      [[0.094, -0.084], [0.256, -0.088], [0.41, -0.129], [0.474, -0.129], [0.41, 0.129], [0.474, 0.129], [0.465, 0], [0.078, 0.082]].forEach(function (q, i) {
        var y = TOP + (i === 7 ? 0.0028 : 0.0024);
        g.ring(0.0095, 0.004, 0.0022, 'zinc', q[0], y, q[1]);
        g.bolt(q[0], y + 0.0035, q[1], [0, -1, 0], 0.044, 0.004, 'zinc');
      });
    });
    E('spark_plug_tube_seal', 0, 1.62, 0, function (g) {
      CYL.forEach(function (x) { g.ring(0.022, 0.017, 0.012, 'seal', x, 0.349, 0); });
    });
    E('engine_top_cover', 0, 1.74, 0, function (g) {
      // raised red plate: chamfered at the rear, scalloped round the oil filler
      var pts = [[0.03, -0.035], [0.043, -0.05], [0.29, -0.062]];
      [0.3, 0.315, 0.33, 0.345, 0.36, 0.375].forEach(function (x) { pts.push([x, CAPZ + Math.sqrt(0.047 * 0.047 - (x - CAPXO) * (x - CAPXO))]); });
      pts.push([0.385, -0.05], [0.392, -0.04], [0.392, 0.055], [0.38, 0.067], [0.06, 0.07], [0.03, 0.055]);
      var RT = 0.394;
      slab(g, pts, TOP - 0.002, RT, 'red', 0.003);
      var screws = [[0.047, 0.036], [0.172, -0.035], [0.36, 0.028]];          // positions read off the car photo
      screws.forEach(function (q) {
        g.ring(0.0105, 0.0055, 0.0024, 'dark', q[0], RT + 0.0004, q[1]);
        g.cyl(0.0062, 0.004, 'brass', q[0], RT + 0.0004, q[1], undefined, undefined, 6);
      });

      // KOMPRESSOR: raised red letters with silver edges, reading rearward, letter tops toward +z
      // glyphs are [outline, holes...] in a box 0.68 wide x 1 tall
      var GL = {
        K: [[[0, 0], [0.19, 0], [0.19, 0.32], [0.45, 0], [0.68, 0], [0.33, 0.5], [0.66, 1], [0.43, 1], [0.19, 0.66], [0.19, 1], [0, 1]]],
        O: [[[0.14, 0], [0.54, 0], [0.68, 0.14], [0.68, 0.86], [0.54, 1], [0.14, 1], [0, 0.86], [0, 0.14]], [[0.2, 0.19], [0.2, 0.81], [0.48, 0.81], [0.48, 0.19]]],
        M: [[[0, 0], [0.15, 0], [0.15, 0.68], [0.29, 0.34], [0.39, 0.34], [0.53, 0.68], [0.53, 0], [0.68, 0], [0.68, 1], [0.51, 1], [0.34, 0.6], [0.17, 1], [0, 1]]],
        P: [[[0, 0], [0.19, 0], [0.19, 0.4], [0.54, 0.4], [0.68, 0.53], [0.68, 0.87], [0.54, 1], [0, 1]], [[0.19, 0.58], [0.19, 0.82], [0.48, 0.82], [0.48, 0.58]]],
        R: [[[0, 0], [0.19, 0], [0.19, 0.4], [0.3, 0.4], [0.46, 0], [0.68, 0], [0.5, 0.42], [0.68, 0.55], [0.68, 0.87], [0.54, 1], [0, 1]], [[0.19, 0.58], [0.19, 0.82], [0.48, 0.82], [0.48, 0.58]]],
        E: [[[0, 0], [0.66, 0], [0.66, 0.18], [0.19, 0.18], [0.19, 0.41], [0.56, 0.41], [0.56, 0.59], [0.19, 0.59], [0.19, 0.82], [0.66, 0.82], [0.66, 1], [0, 1]]],
        S: [[[0, 0], [0.54, 0], [0.68, 0.13], [0.68, 0.47], [0.54, 0.59], [0.19, 0.59], [0.19, 0.82], [0.68, 0.82], [0.68, 1], [0.14, 1], [0, 0.87], [0, 0.54], [0.14, 0.41], [0.49, 0.41], [0.49, 0.18], [0, 0.18]]]
      };
      var H = 0.031, X0 = 0.304, ZC = 0.017, LT = RT + 0.0022;
      var edge = new THREE.MeshStandardMaterial({ color: 0xe4e5e0, metalness: 0.35, roughness: 0.4 });
      'KOMPRESSOR'.split('').forEach(function (ch, i) {
        var at = function (q) { return [X0 - i * 0.0232 - q[0] * H * 0.94, ZC + (q[1] - 0.5) * H]; };
        var loops = GL[ch].map(function (l) { return l.map(at); });
        slab(g, loops[0], RT - 0.001, LT, 'red', 0, loops[1]);
        loops.forEach(function (l) {
          l.forEach(function (q, j) {
            var r = l[(j + 1) % l.length];
            var m = g.mesh(new THREE.CylinderGeometry(0.0009, 0.0009, Math.hypot(r[0] - q[0], r[1] - q[1]) + 0.0012, 6), 'silver', (q[0] + r[0]) / 2, LT, (q[1] + r[1]) / 2);
            m.material = edge;
            m.quaternion.setFromUnitVectors(UP, V(r[0] - q[0], 0, r[1] - q[1]).normalize());
          });
        });
      });
    });
    E('oil_filler_cap', 0.1, 1.86, 0.08, function (g) {
      var y0 = TOP + 0.0055;
      g.cyl(0.02, 0.02, 'black', CAPXO, y0 - 0.008, CAPZ);                    // neck plug
      g.cyl(0.0315, 0.015, 'black', CAPXO, y0 + 0.0075, CAPZ, undefined, undefined, 40);
      for (var i = 0; i < 24; i++) {                                           // grip knurls
        var a = i / 24 * PI * 2;
        var k = g.box(0.0035, 0.012, 0.0045, 'black', CAPXO + Math.cos(a) * 0.032, y0 + 0.0072, CAPZ + Math.sin(a) * 0.032);
        k.rotation.y = -a;
      }
      printed(g, new THREE.CircleGeometry(0.029, 40), CAPXO, y0 + 0.0156, CAPZ, 256, 256, function (c, w) {
        c.fillStyle = '#1b1c1e'; c.fillRect(0, 0, w, w);
        c.strokeStyle = '#55585c'; c.lineWidth = 6; c.beginPath(); c.arc(128, 128, 112, 0, Math.PI * 2); c.stroke();
        c.fillStyle = '#d9dad6'; c.textAlign = 'center'; c.font = 'bold 19px Arial, sans-serif';
        ['Bei \u00d6lstand \u00fcber  max', 'Gefahr vor Motorsch\u00e4den', '', 'To avoid damage to engine', 'oil must not exceed max'].forEach(function (t, i) { c.fillText(t, 128, 80 + i * 26, 208); });
      }, 'black');
    });
    E('oil_filler_cap_seal', 0.1, 1.79, 0.16, function (g) { g.ring(0.028, 0.0205, 0.004, 'seal', CAPXO, TOP + 0.0042, CAPZ); });
    E('oil_separator', 0, 1.55, 0.30, function (g) {
      // black breather box with two screws, rear passenger side of the cover
      slab(g, [[0.135, 0.074], [0.25, 0.074], [0.256, 0.085], [0.256, 0.15], [0.215, 0.192], [0.135, 0.192]], TOP - 0.001, 0.423, 'black', 0.005);
      [[0.156, 0.09], [0.236, 0.09]].forEach(function (p) {
        g.ring(0.0095, 0.0045, 0.003, 'dark', p[0], 0.4238, p[1]);
        g.cyl(0.0052, 0.004, 'zinc', p[0], 0.4242, p[1], undefined, undefined, 6);
      });
      g.box(0.07, 0.003, 0.05, 'black', 0.19, 0.4236, 0.14);
    });
    E('vent_hose_separator_to_air_filter', 0.1, 1.78, 0.36, function (g) {
      g.tube([[0.15, 0.41, 0.19], [0.12, 0.408, 0.206], [0.19, 0.404, 0.228], [0.36, 0.39, 0.256], [0.5, 0.37, 0.26]], 0.014, 'rubber');
      g.tube([[0.25, 0.408, 0.122], [0.31, 0.41, 0.126], [0.36, 0.409, 0.128], [0.392, 0.385, 0.12]], 0.0145, 'rubber');
      g.bar([0.285, 0.402, 0.132], [0.297, 0.39, 0.155], 0.004, 'brass');
    });
    E('breather_hose_separator_to_intake', -0.1, 1.55, -0.45, function (g) {
      g.tube([[0.14, 0.405, 0.09], [0.08, 0.4, 0.088], [0.02, 0.375, 0.06], [0.004, 0.36, -0.04], [0.015, 0.345, -0.13], [0.04, 0.31, -0.2], [0.16, 0.29, -0.225]], 0.01, 'rubber');
    });
    E('breather_hose_pcv_to_engine', -0.2, 1.4, -0.45, function (g) {
      g.tube([[0.165, 0.312, -0.106], [0.162, 0.288, -0.128], [0.12, 0.22, -0.136], [0.09, 0.08, -0.115]], 0.009, 'rubber');
    });

    /* ============================================ head ancillaries and sensors */
    W('bay_heat_shield', [-0.2, 1.3, 0.5], function (g) {
      // dimpled aluminium sheet, outline traced from the car photo
      var out = [[0.694, 0.193], [0.718, 0.146], [0.752, 0.146], [0.768, 0.17], [0.8, 0.194], [0.87, 0.2], [0.875, 0.282], [0.925, 0.326], [0.928, 0.35], [0.892, 0.374], [0.818, 0.3], [0.787, 0.29], [0.744, 0.23]];
      var tris = THREE.ShapeUtils.triangulateShape(out.map(function (q) { return new THREE.Vector2(q[0], q[1]); }), []);
      var pos = [], N = 36;
      function P(x, z) {
        var dimple = 0.0012 * Math.sin((x + z) * PI / 0.012) * Math.sin((x - z) * PI / 0.012);
        return [x, 0.812 - 0.35 * Math.max(0, z - 0.27) + dimple, z];
      }
      tris.forEach(function (t) {
        var a = out[t[0]], b = out[t[1]], c = out[t[2]];
        function Q(i, j) { return P(a[0] + (b[0] - a[0]) * i / N + (c[0] - a[0]) * j / N, a[1] + (b[1] - a[1]) * i / N + (c[1] - a[1]) * j / N); }
        for (var i = 0; i < N; i++) for (var j = 0; j < N - i; j++) {
          pos.push.apply(pos, Q(i, j).concat(Q(i + 1, j), Q(i, j + 1)));
          if (i + j < N - 1) pos.push.apply(pos, Q(i + 1, j).concat(Q(i + 1, j + 1), Q(i, j + 1)));
        }
      });
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.computeVertexNormals();
      var sheet = g.mesh(geo, 'foil');
      sheet.material.metalness = 0.55; sheet.material.roughness = 0.5;
      var rim = out.map(function (q) { var p = P(q[0], q[1]); return p; });
      rim.forEach(function (p, i) { var q = rim[(i + 1) % rim.length]; g.bar(p, q, 0.0028, 'foil', 6); });
      g.cyl(0.011, 0.004, 'dark', 0.89, 0.799, 0.352);                         // fixing hole
    });
    E('lifting_eye_front', 0.62, 0.55, 0.26, function (g) {
      g.box(0.012, 0.035, 0.03, 'zinc', 0.572, 0.303, 0.082);
      var m = g.mesh(new THREE.TorusGeometry(0.018, 0.006, 8, 24), 'zinc', 0.574, 0.34, 0.082); m.rotation.y = PI / 2;
      g.bolt(0.583, 0.305, 0.082, [-1, 0, 0], 0.025, 0.005, 'dark');
    });
    E('lifting_eye_rear', -0.3, 0.55, 0.22, function (g) {
      g.box(0.012, 0.035, 0.03, 'zinc', 0.038, 0.285, 0.075);
      var m = g.mesh(new THREE.TorusGeometry(0.018, 0.006, 8, 24), 'zinc', 0.034, 0.325, 0.075); m.rotation.y = PI / 2;
      g.bolt(0.027, 0.275, 0.075, [1, 0, 0], 0.025, 0.005, 'dark');
    });
    E('oil_level_sensor', 0.05, -1.0, 0.24, function (g) {
      g.cyl(0.021, 0.012, 'black', 0.11, -0.194, 0.035);
      g.cyl(0.013, 0.06, 'plastic', 0.11, -0.165, 0.035);
      g.box(0.02, 0.022, 0.018, 'black', 0.11, -0.208, 0.035);
    });
    E('oil_level_sensor_oring', 0.05, -0.96, 0.34, function (g) { g.ring(0.023, 0.019, 0.004, 'seal', 0.11, -0.186, 0.035); });

    /* ============================================ oil pan */
    var PAN_Y = -0.0835;
    var panOut = [[0.0, -0.125], [0.515, -0.118], [0.54, -0.06], [0.54, 0.06], [0.515, 0.118], [0.0, 0.125]];
    var panIn = [[0.024, -0.096], [0.5, -0.092], [0.515, -0.05], [0.515, 0.05], [0.5, 0.092], [0.024, 0.096]];
    E('oil_pan_gasket', 0, -0.62, 0, function (g) { g.plateY(panOut, 0.0026, 'gasket', PAN_Y + 0.0074, [panIn]); });
    E('oil_pan', 0, -0.76, 0, function (g) {
      g.plateY(panOut, 0.01, 'alu', PAN_Y, [panIn]);                     // flange
      // deep rear sump, then a raised step that the steering centre link and damper pass under,
      // then the oil pump well at the front
      [-1, 1].forEach(function (s) {
        g.box(0.146, 0.115, 0.007, 'alu', 0.0975, -0.14, s * 0.1);       // deep rear sump
        g.box(0.19, 0.022, 0.007, 'alu', 0.265, -0.093, s * 0.094);      // step over the steering linkage
        g.box(0.155, 0.058, 0.007, 'alu', 0.437, -0.111, s * 0.094);     // pump well
      });
      g.box(0.007, 0.115, 0.207, 'alu', 0.024, -0.14, 0);
      g.box(0.007, 0.094, 0.207, 'alu', 0.17, -0.151, 0);
      g.box(0.153, 0.008, 0.207, 'alu', 0.097, -0.198, 0);
      g.box(0.19, 0.008, 0.195, 'alu', 0.265, -0.104, 0);
      g.box(0.007, 0.04, 0.195, 'alu', 0.36, -0.121, 0);
      g.box(0.155, 0.008, 0.195, 'alu', 0.437, -0.14, 0);
      g.box(0.007, 0.062, 0.195, 'alu', 0.514, -0.111, 0);
      for (var i = 0; i < 6; i++) g.box(0.13, 0.01, 0.006, 'alu', 0.097, -0.207, -0.075 + i * 0.03);
    });
    function panBolts(id, list, len, r) {
      E('oil_pan_bolt_' + id, 0, -0.89, 0, function (g) {
        list.forEach(function (q) { g.bolt(q[0], PAN_Y - 0.008, q[1], [0, 1, 0], len, r, 'zinc'); });
      });
    }
    var m620 = [];
    [0.085, 0.12, 0.155, 0.19, 0.27, 0.31, 0.355, 0.4, 0.445].forEach(function (x) { m620.push([x, -0.11]); m620.push([x, 0.11]); });
    m620.push([0.527, -0.022]); m620.push([0.527, 0.022]);
    panBolts('m6x20', m620, 0.02, 0.0032);
    panBolts('m6x35', [[0.487, -0.106], [0.487, 0.106], [0.524, 0.062]], 0.035, 0.0032);
    panBolts('m6x85', [[0.527, -0.062], [0.515, -0.092], [0.515, 0.092], [0.535, 0]], 0.085, 0.0032);
    panBolts('m8x40', [[0.012, -0.108], [0.048, -0.11], [0.012, 0.108], [0.048, 0.11]], 0.04, 0.0042);
    panBolts('m10x40', [[0.012, -0.045], [0.012, 0.045]], 0.04, 0.0052);
    E('oil_drain_plug', -0.1, -1.04, 0, function (g) {
      g.bolt(0.055, -0.207, -0.045, [0, 1, 0], 0.024, 0.007, 'brass');
    });
    E('oil_drain_seal', -0.1, -0.98, 0, function (g) { g.ring(0.014, 0.0075, 0.0025, 'copper', 0.055, -0.201, -0.045); });
    E('oil_pan_rear_plug_seal', -0.36, -0.7, 0, function (g) {
      var m = g.mesh(new THREE.TorusGeometry(0.02, 0.004, 8, 28), 'seal', 0.018, -0.115, 0.05); m.rotation.y = PI / 2;
    });
    E('oil_baffle_plate', 0, -0.57, 0, function (g) {
      g.plateY([[0.05, -0.082], [0.4, -0.082], [0.43, -0.05], [0.43, 0.05], [0.4, 0.082], [0.05, 0.082]], 0.0025, 'steel', -0.071,
        [[[0.09, -0.055], [0.17, -0.055], [0.17, 0.055], [0.09, 0.055]], [[0.21, -0.055], [0.29, -0.055], [0.29, 0.055], [0.21, 0.055]]]);
      [[0.065, -0.07], [0.065, 0.07], [0.39, -0.07], [0.39, 0.07]].forEach(function (q) { g.bolt(q[0], -0.077, q[1], [0, 1, 0], 0.018, 0.0035, 'zinc'); });
    });

    /* ============================================ oil pump (under the front of the crankcase) */
    var PY = -0.098, PZ = -0.03, PX = 0.46;
    E('oil_pump', 0.30, -0.42, 0, function (g) {
      g.cyl(0.036, 0.04, 'alu', PX - 0.01, PY, PZ, 'x');
      g.box(0.04, 0.03, 0.09, 'alu', PX - 0.01, PY, PZ + 0.04);
      g.cyl(0.014, 0.06, 'alu', PX - 0.04, PY, PZ + 0.055, 'x');          // relief bore
      g.cyl(0.009, 0.06, 'steel', PX + 0.025, PY, PZ, 'x');
    });
    E('oil_pump_gear', 0.42, -0.42, 0, function (g) {
      g.sprocket(PX + 0.016, PY + 0.008, PZ, 0.022, 0.012, 'steel', 9, 0.006);
      g.sprocket(PX + 0.016, PY - 0.017, PZ + 0.012, 0.014, 0.012, 'dark', 7, 0.004);
    });
    E('oil_pump_cover', 0.54, -0.42, 0, function (g) {
      g.cyl(0.037, 0.008, 'alu', PX + 0.027, PY, PZ, 'x');
      [0, 1, 2].forEach(function (i) { var a = i * 2.1; g.bolt(PX + 0.034, PY + Math.cos(a) * 0.027, PZ + Math.sin(a) * 0.027, [-1, 0, 0], 0.012, 0.003, 'zinc'); });
    });
    E('oil_pickup_strainer', 0.22, -0.6, -0.14, function (g) {
      g.tube([[PX - 0.02, PY - 0.02, PZ], [0.35, -0.09, -0.025], [0.24, -0.086, -0.028], [0.14, -0.096, -0.03], [0.097, -0.165, -0.03]], 0.0095, 'steel');
      g.cyl(0.038, 0.018, 'steel', 0.097, -0.174, -0.03);
      g.cyl(0.033, 0.004, 'dark', 0.097, -0.185, -0.03);
    });
    E('relief_valve_plunger', 0.3, -0.44, 0.22, function (g) { g.cyl(0.0085, 0.022, 'steel', PX - 0.015, PY, PZ + 0.055, 'x'); });
    E('relief_valve_filler_pin', 0.24, -0.44, 0.27, function (g) { g.cyl(0.004, 0.022, 'dark', PX - 0.033, PY, PZ + 0.055, 'x'); });
    E('relief_valve_spring', 0.18, -0.44, 0.32, function (g) { g.coil([PX - 0.066, PY, PZ + 0.055], [PX - 0.028, PY, PZ + 0.055], 0.007, 0.0014, 8, 'steel'); });
    E('relief_valve_screw_plug', 0.1, -0.44, 0.37, function (g) { g.bolt(PX - 0.074, PY, PZ + 0.055, [1, 0, 0], 0.012, 0.0085, 'brass'); });
    E('oil_pump_bolts', 0.3, -0.54, 0.06, function (g) {
      [[PX - 0.012, PZ - 0.028], [PX - 0.012, PZ + 0.072], [PX - 0.012, PZ + 0.03]].forEach(function (q) { g.bolt(q[0], PY - 0.026, q[1], [0, 1, 0], 0.055, 0.0042, 'dark'); });
    });
    E('oil_pump_drive_sprocket', 0.42, -0.02, 0, function (g) { g.sprocket(0.502, 0, 0, 0.034, 0.006, 'steel', 23, 0.022); });
    E('oil_pump_chain', 0.42, -0.24, 0, function (g) {
      var pts = [[0.502, PY - 0.026, PZ - 0.008], [0.502, PY - 0.018, PZ + 0.02], [0.502, -0.04, 0.026], [0.502, 0, 0.036], [0.502, 0.035, 0.01], [0.502, 0.012, -0.033], [0.502, PY + 0.008, PZ - 0.026]];
      g.tube(pts, 0.0038, 'chain', true, 0.2);
      g.sprocket(0.5, PY, PZ, 0.027, 0.005, 'steel', 17, 0.009);          // driven sprocket on the pump shaft
    });
    E('oil_pump_chain_tensioner', 0.42, -0.24, -0.18, function (g) {
      g.tube([[0.502, -0.022, -0.044], [0.502, -0.055, -0.052], [0.502, -0.09, -0.066]], 0.0055, 'black');
      g.cyl(0.009, 0.03, 'steel', 0.495, -0.022, -0.05, 'x');
    });
    E('oil_pump_tensioner_spring', 0.42, -0.24, -0.27, function (g) {
      g.coil([0.488, -0.022, -0.05], [0.5, -0.022, -0.05], 0.013, 0.0017, 4, 'dark');
      g.bar([0.494, -0.022, -0.06], [0.494, -0.065, -0.07], 0.0017, 'dark');
    });

    /* ============================================ oil filter and dipstick */
    var FX = 0.47, FZ = -0.203; // outboard of the first intake runner, clear of the front cover
    E('oil_filter_housing', 0.16, 0.18, -0.42, function (g) {
      g.ring(0.047, 0.04, 0.13, 'alu', FX, 0.235, FZ);
      g.cyl(0.047, 0.012, 'alu', FX, 0.166, FZ);
      g.box(0.05, 0.06, 0.064, 'alu', FX, 0.19, FZ + 0.052);
      g.cyl(0.018, 0.08, 'alu', FX - 0.03, 0.15, FZ + 0.035);
    });
    E('oil_filter_element', 0.16, 0.56, -0.42, function (g) {
      g.ring(0.035, 0.012, 0.11, 'paper', FX, 0.238, FZ);
      for (var i = 0; i < 24; i++) { var a = i / 24 * PI * 2; g.box(0.003, 0.108, 0.003, 'paper', FX + Math.cos(a) * 0.036, 0.238, FZ + Math.sin(a) * 0.036); }
    });
    E('oil_filter_cap_oring', 0.16, 0.66, -0.42, function (g) { g.ring(0.046, 0.04, 0.005, 'seal', FX, 0.301, FZ); });
    E('oil_filter_cap', 0.16, 0.76, -0.42, function (g) {
      g.cyl(0.049, 0.022, 'black', FX, 0.313, FZ);
      g.cyl(0.022, 0.018, 'black', FX, 0.332, FZ, undefined, 0.022, 6);
      g.cyl(0.011, 0.11, 'black', FX, 0.25, FZ);                          // stem that carries the element
    });
    E('dipstick', 0, 0.62, 0.5, function (g) {
      g.tube([[0.33, 0.405, 0.185], [0.33, 0.33, 0.182], [0.32, 0.18, 0.17], [0.27, 0.04, 0.125], [0.2, -0.075, 0.08], [0.15, -0.175, 0.062]], 0.0028, 'steel');
      var m = g.mesh(new THREE.TorusGeometry(0.018, 0.0055, 8, 24), 'yellow', 0.33, 0.428, 0.185); m.rotation.y = PI / 2;
    });
    E('dipstick_tube', 0, 0.2, 0.5, function (g) {
      g.tube([[0.33, 0.395, 0.185], [0.33, 0.33, 0.182], [0.32, 0.18, 0.17], [0.27, 0.04, 0.125], [0.25, -0.005, 0.11]], 0.0065, 'zinc');
      g.box(0.022, 0.006, 0.05, 'zinc', 0.33, 0.285, 0.155);
      g.bolt(0.33, 0.292, 0.135, [0, -1, 0], 0.014, 0.004, 'dark');
    });
    E('dipstick_tube_oring', 0, 0.08, 0.5, function (g) { g.ring(0.011, 0.0065, 0.006, 'seal', 0.253, 0.002, 0.112); });

    /* ============================================ brackets for the engine mounts (world) */
    function mountBracket(id, s) {
      var ex = V(0, -0.05, s * 0.36).applyQuaternion(Q).add(BASE);
      make('engine_bracket_' + id, ex, false, function (g) {
        var a = toWorld(0.415, -0.005, s * 0.118), b = toWorld(0.3, -0.01, s * 0.118), c = toWorld(0.36, 0.075, s * 0.115);
        var top = [MOUNT_X, MOUNT_Y + 0.0505, s * (MOUNT_Z - 0.002)];   // pad on the mount, below the supercharger bracket
        var inner = [top[0], top[1], top[2] - s * 0.025];
        // right side: the arms drop to a knee inboard of the supercharger bracket, then run out under it
        var knee = [1.10, 0.338, 0.14];
        if (s > 0) g.bar(knee, inner, 0.0135, 'alu', 10);
        [a, b, c].forEach(function (p) {
          g.bar([p.x, p.y, p.z], s > 0 ? knee : inner, s > 0 ? 0.012 : 0.014, 'alu', 8);
          g.cyl(0.02, 0.022, 'alu', p.x, p.y, p.z, 'z');
        });
        g.bar([a.x, a.y, a.z], [b.x, b.y, b.z], 0.012, 'alu', 8);
        g.bar([a.x, a.y, a.z], [c.x, c.y, c.z], 0.012, 'alu', 8);
        g.bar([b.x, b.y, b.z], [c.x, c.y, c.z], 0.012, 'alu', 8);
        g.box(0.075, 0.008, 0.075, 'alu', top[0], top[1], top[2]);
      });
    }
    mountBracket('left', -1);
    mountBracket('right', 1);
    make('engine_bracket_bolt', V(0, -0.05, 0).add(BASE), false, function (g) {
      [-1, 1].forEach(function (s) {
        [[0.415, -0.005, 0.118], [0.3, -0.01, 0.118], [0.36, 0.075, 0.115]].forEach(function (q) {
          var p = toWorld(q[0], q[1], s * (q[2] + 0.018)), d = V(0, 0, -s).applyQuaternion(Q);
          g.bolt(p.x, p.y, p.z, [d.x, d.y, d.z], 0.038, 0.0055, 'dark');
        });
      });
    });
    W('engine_mount_bolt', [0.55, -0.62, 0], function (g) {
      [-1, 1].forEach(function (s) {
        var z = s * MOUNT_Z;
        g.bolt(MOUNT_X, MOUNT_Y + 0.0635, z, [0, -1, 0], 0.016, 0.0048, 'zinc');
        g.bolt(MOUNT_X - 0.038, MOUNT_Y - 0.012, z, [0, 1, 0], 0.021, 0.0048, 'zinc');
      });
    });
    W('engine_mount_heat_shield', [0.55, -0.3, 0.55], function (g) {
      g.box(0.11, 0.04, 0.003, 'zinc', MOUNT_X + 0.012, MOUNT_Y + 0.048, MOUNT_Z + 0.063);   // between frame rail and rotor housing
      g.box(0.11, 0.003, 0.035, 'zinc', MOUNT_X + 0.012, MOUNT_Y + 0.0695, MOUNT_Z + 0.047);
    });

    /* ============================================ belt drive (world coordinates) */
    var BX = 1.385, B1 = 1.393, B2 = 1.373;   // main belt plane in front, compressor belt behind (assumed)
    // [y, z, radius] - same centres as the accessory units in model_mechanical.js
    var P = {
      crank: [0.36, 0, 0.079], ac: [0.36, -0.25, 0.062], ps: [0.51, -0.25, 0.066], wp: [0.51, 0.055, 0.066],
      i5: [0.448, -0.13, 0.05], alt: [0.27, 0.22, 0.029], i7: [0.49, 0.17, 0.034], i8: [0.37, 0.18, 0.046], sc: [0.43, 0.275, 0.048]
    };
    // exact belt line around the pulleys; wrap +1 = ribbed side, -1 = back of belt (u = -z, v = y)
    function beltPoints(list, x) {
      var c = list.map(function (e) { var p = P[e[0]]; return { u: -p[1], v: p[0], r: p[2] + 0.004, s: e[1] }; });
      var tan = c.map(function (a, i) {
        var b = c[(i + 1) % c.length], du = b.u - a.u, dv = b.v - a.v, L = Math.hypot(du, dv);
        var th = Math.atan2(dv, du) + Math.asin((b.s * b.r - a.s * a.r) / L), nu = -Math.sin(th), nv = Math.cos(th);
        return { from: [a.u + a.s * a.r * nu, a.v + a.s * a.r * nv], to: [b.u + b.s * b.r * nu, b.v + b.s * b.r * nv] };
      });
      var pts = [];
      c.forEach(function (a, i) {
        var inn = tan[(i + c.length - 1) % c.length].to, out = tan[i].from;
        var t0 = Math.atan2(inn[1] - a.v, inn[0] - a.u), t1 = Math.atan2(out[1] - a.v, out[0] - a.u);
        var sweep = a.s > 0 ? t0 - t1 : t1 - t0;
        sweep = ((sweep % (2 * PI)) + 2 * PI) % (2 * PI);
        var n = Math.max(2, Math.ceil(sweep / 0.15));
        for (var j = 0; j <= n; j++) { var t = t0 - a.s * sweep * j / n; pts.push([x, a.v + a.r * Math.sin(t), -(a.u + a.r * Math.cos(t))]); }
        var nxt = tan[i].to;
        for (var m = 1; m < 8; m++) pts.push([x, out[1] + (nxt[1] - out[1]) * m / 8, -(out[0] + (nxt[0] - out[0]) * m / 8)]);
      });
      return pts;
    }
    function belt(g, list, x) {
      var pts = beltPoints(list, x);
      [-0.0065, 0, 0.0065].forEach(function (dx) {
        var curve = new THREE.CatmullRomCurve3(pts.map(function (q) { return V(q[0] + dx, q[1], q[2]); }), true, 'catmullrom', 0.05);
        g.mesh(new THREE.TubeGeometry(curve, 360, 0.0036, 6, true), 'rubber');
      });
    }
    W('main_poly_v_belt', [1.45, 0.14, -0.12], function (g) { belt(g, [['crank', 1], ['i5', -1], ['wp', 1], ['ps', 1], ['ac', 1]], B1); });
    W('supercharger_poly_v_belt', [1.45, 0.04, 0.14], function (g) { belt(g, [['crank', 1], ['i8', -1], ['alt', 1], ['sc', 1], ['i7', -1]], B2); });

    // grooved pulley around the x axis
    function pulley(g, y, z, r, col, x0, x1) {
      var a = x0 === undefined ? BX - 0.017 : x0, b = x1 === undefined ? BX + 0.017 : x1, h = (b - a) / 2;
      var pr = [[r * 0.3, -h], [r, -h]], n = 5;
      for (var i = 0; i < n; i++) {
        var u = -h + 0.004 + i * (2 * h - 0.008) / n, w = (2 * h - 0.008) / n;
        pr.push([r, u], [r - 0.003, u + w / 2], [r, u + w]);
      }
      pr.push([r, h], [r * 0.3, h]);
      var geo = new THREE.LatheGeometry(pr.map(function (q) { return new THREE.Vector2(q[0], q[1]); }), 36);
      geo.rotateZ(-PI / 2);
      g.mesh(geo, col, (a + b) / 2, y, z);
    }
    var CR = P.crank;
    W('crankshaft_vibration_damper', [1.23, 0.1, 0], function (g) {
      pulley(g, CR[0], CR[1], CR[2], 'steel', 1.358, 1.41);
      g.ring(0.066, 0.056, 0.046, 'rubber', 1.384, CR[0], CR[1], 'x');
      g.ring(0.056, 0.028, 0.04, 'dark', 1.386, CR[0], CR[1], 'x');
      g.cyl(0.03, 0.08, 'dark', 1.33, CR[0], CR[1], 'x');                 // hub back to the front seal
    });
    W('crank_pulley_dished_washers', [1.38, 0.1, 0], function (g) {
      [1.41, 1.415, 1.42].forEach(function (x) { g.ring(0.028, 0.01, 0.0035, 'zinc', x, CR[0], CR[1], 'x'); });
    });
    W('crank_pulley_central_bolt', [1.6, 0.1, 0], function (g) { g.bolt(1.431, CR[0], CR[1], [-1, 0, 0], 0.055, 0.009, 'dark'); });
    W('crank_pulley_woodruff_key', [1.05, 0.22, 0], function (g) {
      var s = new THREE.Shape(); s.absarc(0, 0, 0.012, 0, PI, false);
      var geo = new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false });
      g.mesh(geo, 'steel', 1.325, CR[0] + 0.02, -0.003);
    });

    // main tensioner (routing item 5)
    var T = P.i5;
    W('main_tensioner_pulley', [1.28, 0.3, -0.18], function (g) { pulley(g, T[0], T[1], T[2], 'dark', BX - 0.012, BX + 0.022); });
    W('main_tensioner_pulley_nut', [1.42, 0.3, -0.18], function (g) { g.cyl(0.013, 0.01, 'zinc', 1.412, T[0], T[1], 'x', 0.013, 6); });
    W('main_tensioner_pulley_cover', [1.56, 0.3, -0.18], function (g) {
      g.cyl(0.033, 0.006, 'plastic', 1.423, T[0], T[1], 'x', 0.022);
    });
    W('main_tensioner_device', [1.02, 0.3, -0.18], function (g) {
      g.cyl(0.035, 0.045, 'alu', 1.325, 0.40, -0.075, 'x');
      g.bar([1.35, 0.40, -0.075], [1.36, T[0], T[1]], 0.018, 'alu');
      g.cyl(0.018, 0.05, 'alu', 1.36, T[0], T[1], 'x');
      g.box(0.02, 0.07, 0.04, 'alu', 1.305, 0.40, -0.075);
    });
    W('main_tensioner_damper', [1.12, 0.14, -0.22], function (g) {
      g.bar([1.345, 0.415, -0.10], [1.345, 0.33, -0.095], 0.014, 'black');
      g.bar([1.345, 0.33, -0.095], [1.345, 0.27, -0.09], 0.008, 'steel');
      [[0.425, -0.101], [0.262, -0.089]].forEach(function (q) { g.ring(0.015, 0.006, 0.022, 'dark', 1.345, q[0], q[1], 'x'); });
    });
    W('main_tensioner_damper_bolt', [1.3, 0.14, -0.3], function (g) {
      g.bolt(1.366, 0.425, -0.101, [-1, 0, 0], 0.035, 0.0045, 'zinc');
      g.bolt(1.366, 0.262, -0.089, [-1, 0, 0], 0.025, 0.0045, 'zinc');
    });
    W('main_tensioner_damper_washer', [1.22, 0.14, -0.3], function (g) {
      [[0.425, -0.101], [0.262, -0.089]].forEach(function (q) { g.ring(0.01, 0.005, 0.002, 'zinc', 1.36, q[0], q[1], 'x'); });
    });
    W('main_tensioner_upper_bolt', [1.26, 0.42, -0.18], function (g) { g.bolt(1.355, 0.431, -0.064, [-1, 0, 0], 0.055, 0.0045, 'zinc'); });
    W('main_tensioner_lower_bolt', [1.26, 0.2, -0.12], function (g) { g.bolt(1.355, 0.372, -0.064, [-1, 0, 0], 0.055, 0.0045, 'zinc'); });
    W('main_tensioner_washer', [1.16, 0.3, -0.12], function (g) {
      [0.431, 0.372].forEach(function (y) { g.ring(0.01, 0.005, 0.002, 'zinc', 1.351, y, -0.064, 'x'); });
    });
    W('main_tensioner_bracket', [0.82, 0.3, -0.18], function (g) {
      g.box(0.012, 0.11, 0.075, 'alu', 1.29, 0.40, -0.085);
      g.box(0.05, 0.025, 0.03, 'alu', 1.27, 0.40, -0.07);
      g.bolt(1.305, 0.44, -0.11, [-1, 0, 0], 0.035, 0.0045, 'dark');
    });

    // supercharger belt tensioner (item 8) and guide pulley (item 7)
    var S = P.i8, GU = P.i7;
    W('sc_tensioner_pulley', [1.3, 0.02, 0.3], function (g) { pulley(g, S[0], S[1], S[2], 'dark', BX - 0.03, BX + 0.001); });
    W('sc_tensioner_pulley_nut', [1.44, 0.02, 0.3], function (g) { g.cyl(0.012, 0.009, 'zinc', 1.391, S[0], S[1], 'x', 0.012, 6); });
    W('sc_tensioner_pulley_cap', [1.57, 0.02, 0.3], function (g) { g.cyl(0.03, 0.006, 'plastic', 1.402, S[0], S[1], 'x', 0.02); });
    W('sc_tensioner_device', [1.05, 0.02, 0.32], function (g) {
      g.cyl(0.033, 0.04, 'alu', 1.31, 0.325, 0.14, 'x');
      g.bar([1.34, 0.325, 0.14], [1.345, S[0], S[1]], 0.016, 'alu');
      g.cyl(0.016, 0.03, 'alu', 1.343, S[0], S[1], 'x');
      g.box(0.012, 0.05, 0.08, 'alu', 1.288, 0.325, 0.14);
    });
    W('sc_tensioner_bolts', [1.2, -0.08, 0.34], function (g) {
      [[0.345, 0.112], [0.305, 0.112], [0.325, 0.172]].forEach(function (q) { g.bolt(1.338, q[0], q[1], [-1, 0, 0], 0.055, 0.004, 'zinc'); });
    });
    W('sc_guide_pulley', [1.3, 0.3, 0.2], function (g) { pulley(g, GU[0], GU[1], GU[2], 'dark', BX - 0.03, BX + 0.001); });
    W('sc_guide_pulley_bolt', [1.44, 0.3, 0.2], function (g) { g.bolt(1.392, GU[0], GU[1], [-1, 0, 0], 0.06, 0.0048, 'zinc'); });
    W('sc_guide_pulley_cap', [1.57, 0.3, 0.2], function (g) { g.cyl(0.022, 0.006, 'plastic', 1.404, GU[0], GU[1], 'x', 0.015); });

    // accessory pulleys that are not part of the supercharger or cooling catalogues
    W('alternator_pulley', [1.28, -0.02, 0.62], function (g) { pulley(g, P.alt[0], P.alt[1], P.alt[2], 'steel'); });
    W('alternator_pulley_nut', [1.44, -0.02, 0.62], function (g) { g.cyl(0.014, 0.011, 'zinc', 1.409, P.alt[0], P.alt[1], 'x', 0.014, 6); });
    W('ps_pump_pulley', [1.2, 0.3, -0.62], function (g) {
      pulley(g, P.ps[0], P.ps[1], P.ps[2], 'steel');
      g.cyl(0.018, 0.03, 'dark', 1.365, P.ps[0], P.ps[1], 'x');
    });
    // accessory brackets
    W('alternator_bracket', [0.62, -0.18, 0.55], function (g) {
      g.box(0.014, 0.07, 0.11, 'alu', 1.215, 0.30, 0.165);
      g.bar([1.22, 0.33, 0.12], [1.30, 0.34, 0.21], 0.014, 'alu');
      g.bar([1.22, 0.27, 0.12], [1.25, 0.215, 0.215], 0.014, 'alu');
    });
    W('ps_pump_mount_bracket', [0.62, 0.34, -0.52], function (g) {
      g.box(0.014, 0.09, 0.11, 'alu', 1.235, 0.50, -0.21);
      g.bar([1.235, 0.50, -0.17], [1.225, 0.47, -0.10], 0.016, 'alu');
    });
    W('ps_pump_support', [0.92, 0.42, -0.6], function (g) {
      var m = g.mesh(new THREE.TorusGeometry(0.052, 0.006, 8, 30, PI * 1.5), 'alu', 1.355, P.ps[0], P.ps[1]); m.rotation.y = PI / 2;
      g.bar([1.24, 0.47, -0.21], [1.355, 0.458, -0.25], 0.008, 'alu');
    });
    W('ps_pump_stiffener', [0.82, 0.14, -0.55], function (g) {
      g.bar([1.33, 0.465, -0.25], [1.225, 0.415, -0.14], 0.007, 'zinc');
      [[1.33, 0.465, -0.25], [1.225, 0.415, -0.14]].forEach(function (q) { g.cyl(0.012, 0.008, 'zinc', q[0], q[1], q[2], 'x'); });
    });
    W('ac_compressor_bracket', [0.62, -0.28, -0.52], function (g) {
      g.box(0.14, 0.016, 0.125, 'alu', 1.25, 0.279, -0.2025);
      // arms run outboard of the oil pan flange, between the compressor lugs
      [[0.505, -0.068], [0.535, -0.035]].forEach(function (q) {
        var lo = toWorld(q[0], -0.128, -0.138), hi = toWorld(q[0], q[1], -0.137);
        g.bar([lo.x, lo.y, lo.z], [hi.x, hi.y, hi.z], 0.014, 'alu');
      });
    });

    return { parts: parts };
  });
})();
