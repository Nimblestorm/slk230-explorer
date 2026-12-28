/* SLK Explorer: vario roof mechanism in detail, one clickable part per entry of research/roof.json.
   Load AFTER model_cabin.js (and the other model_*.js files).
   Metres. +x front, +y up, +z right. Shapes, sizes and positions are illustrative (for finding and
   understanding parts), not measurements; the motion follows the roof animation in model_cabin.js.
   No web images are used. The painted roof shells belong to model_exterior.js and are not touched. */
(function () {
  'use strict';

  // cabin stand-ins that the detailed parts replace
  var REPLACED = ['cab_roof_cyl_main', 'cab_roof_cyl_trunk', 'cab_roof_cyl_lock', 'cab_roof_linkage', 'cab_roof_lines',
    'cab_roof_switches', 'cab_roof_pump', 'cab_roof_switch', 'cab_roof_module', 'cab_trunk_cover'];

  function strip(result) {
    if (!result || !result.parts) return result;
    REPLACED.forEach(function (id) {
      var p = result.parts[id];
      if (!p) return;
      if (p.object && p.object.parent) p.object.parent.remove(p.object);
      delete result.parts[id];
    });
    // rear shelf stand-in: keep the wall behind the seats and the side ledges, drop the lid and corner flaps
    var shelf = result.parts.cab_rear_shelf;
    if (shelf) shelf.object.children.slice().forEach(function (c) {
      var g = c.geometry && c.geometry.parameters;
      if (c.isGroup || (g && g.width === 0.29 && g.depth === 1.30)) shelf.object.remove(c);
    });
    // rear window: the clickable pane (roof_rear_window_glass) replaces the pane inside the exterior rear section; paint untouched
    var rear = result.parts.ext_roof_rear;
    if (rear) rear.object.children.slice().forEach(function (c) {
      if (c.material && c.material.transparent && c.material.opacity < 0.5) rear.object.remove(c);
    });
    return result;
  }
  window.SLK_MODELS = (window.SLK_MODELS || []).map(function (f) {
    return typeof f === 'function' ? function (THREE) { return strip(f(THREE)); } : f;
  });

  /* ---------- kinematics: same numbers as model_cabin.js ---------- */
  var B0 = { x: -1.131, y: 0.895 }, J0 = { x: -0.76, y: 1.195 }, LID = { x: -1.9, y: 0.86 };
  function seg(t, a, b) { var u = Math.min(Math.max((t - a) / (b - a), 0), 1); return u * u * (3 - 2 * u); }
  function rot(x, y, a) { return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) }; }

  // each frame is a rigid motion of closed-position coordinates: p -> (x, y) + rot(p, a)
  function about(cx, cy, a, nx, ny) { var r = rot(cx, cy, a); return { x: (nx === undefined ? cx : nx) - r.x, y: (ny === undefined ? cy : ny) - r.y, a: a }; }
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
  function frames(t) {
    var m = motion(t);
    var shelf = seg(t, 0.34, 0.40) - seg(t, 0.79, 0.83);
    var lid = about(LID.x, LID.y, m.lidA, LID.x + m.lidShift, LID.y + m.lidLift);
    return {
      s: { x: 0, y: 0, a: 0 },
      r: about(B0.x, B0.y, m.dth),                                          // rear window section
      f: about(J0.x, J0.y, 0, m.J.x, m.J.y),                                // front roof shell
      l: lid,                                                               // trunk lid
      tf: lid,                                                              // tubular frame: latched to the lid's motion for the roof, stays on the body for loading
      c: about(-0.80, 0.90, -0.75 * shelf),                                 // rear cover
      sf: about(-0.92, 0.90, -1.15 * shelf),                                // side flaps
      latch: seg(t, 0.10, 0.16),                                           // front lock released
      catchOpen: seg(t, 0.10, 0.16) - seg(t, 0.96, 0.99)                   // frame catches relock under the closed lid
    };
  }

  function curve(k) {
    return function (x) {
      var n = k.length;
      if (x <= k[0][0]) return k[0][1];
      if (x >= k[n - 1][0]) return k[n - 1][1];
      var i = 0; while (x > k[i + 1][0]) i++;
      var p1 = k[i], p2 = k[i + 1], p0 = k[i - 1] || p1, p3 = k[i + 2] || p2;
      var h = p2[0] - p1[0], t = (x - p1[0]) / h;
      var s = (p2[1] - p1[1]) / h;
      var m1 = (p2[1] - p0[1]) / ((p2[0] - p0[0]) || 1), m2 = (p3[1] - p1[1]) / ((p3[0] - p1[0]) || 1);
      if (s === 0) { m1 = m2 = 0; } else {
        m1 = Math.max(0, Math.min(3, m1 / s)) * s; m2 = Math.max(0, Math.min(3, m2 / s)) * s;
      }
      var t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * h * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * h * m2;
    };
  }

  /* ---------- geometry ---------- */
  var live = null; // updaters, filled when the viewer builds the model

  window.SLK_MODELS.push(function (THREE) {
    var PI = Math.PI, parts = {}, updaters = [];
    var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
    var UP = V(0, 1, 0);
    var COL = {
      alu: [0xaeb4ba, 0.6, 0.4], steel: [0x9aa0a6, 0.7, 0.38], dark: [0x4a4f55, 0.5, 0.55], black: [0x222427, 0.25, 0.7],
      rubber: [0x303033, 0, 0.92], chrome: [0xd5d9dd, 0.85, 0.2], zinc: [0xc4c2b4, 0.6, 0.45], brass: [0xc0a060, 0.6, 0.4],
      blue: [0x2d5fb5, 0.2, 0.45], red: [0xb3151b, 0.1, 0.45], yellow: [0xd9b315, 0.1, 0.5], white: [0xe2dfd2, 0.05, 0.55],
      tank: [0xd9d3b4, 0.05, 0.35], trim: [0x17181a, 0.02, 0.8], cloth: [0x2a2c30, 0, 0.95], glass: [0x7fa4b4, 0.08, 0.2]
    };

    function Part(id, explode) {
      var root = new THREE.Group(), cache = {}, groups = {}, box = [];
      root.name = 'roof_' + id.replace(/^roof_/, ''); // e.g. 'stay_l' -> roof_stay_l
      parts[root.name] = { object: root, explode: explode ? V(explode[0], explode[1], explode[2]) : V(0, 0, 0) };
      var P = {
        root: root,
        mat: function (n) {
          if (!cache[n]) {
            var c = COL[n];
            cache[n] = new THREE.MeshStandardMaterial({ color: c[0], metalness: c[1], roughness: c[2] });
            if (n === 'tank') { cache[n].transparent = true; cache[n].opacity = 0.8; }
            if (n === 'glass') { cache[n].transparent = true; cache[n].opacity = 0.32; cache[n].depthWrite = false; cache[n].side = THREE.DoubleSide; }
          }
          return cache[n];
        },
        // sub-group that follows one of the moving frames
        in: function (frame) {
          if (frame === 's') return root;
          if (!groups[frame]) {
            var g = groups[frame] = new THREE.Group(); root.add(g);
            updaters.push(function (F) { var m = F[frame]; g.position.set(m.x, m.y, 0); g.rotation.z = m.a; });
          }
          return groups[frame];
        },
        mesh: function (parent, geo, n, x, y, z) {
          var m = new THREE.Mesh(geo, P.mat(n));
          m.position.set(x || 0, y || 0, z || 0); parent.add(m); return m;
        },
        box: function (f, n, sx, sy, sz, x, y, z, rz) {
          var m = P.mesh(P.in(f), new THREE.BoxGeometry(sx, sy, sz), n, x, y, z); m.rotation.z = rz || 0; return m;
        },
        cyl: function (f, n, r, len, axis, x, y, z, seg_) {
          var g = new THREE.CylinderGeometry(r, r, len, seg_ || 12);
          if (axis === 'x') g.rotateZ(-PI / 2); else if (axis === 'z') g.rotateX(PI / 2);
          return P.mesh(P.in(f), g, n, x, y, z);
        },
        ring: function (f, n, R, r, x, y, z, arc) { return P.mesh(P.in(f), new THREE.TorusGeometry(R, r, 6, 16, arc || PI * 2), n, x, y, z); },
        rod: function (f, n, a, b, r) {
          var A = V(a[0], a[1], a[2]), d = V(b[0], b[1], b[2]).sub(A);
          var m = P.mesh(P.in(f), new THREE.CylinderGeometry(r, r, d.length(), 8), n);
          m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m;
        },
        tube: function (f, n, pts, r, closed) {
          var c = new THREE.CatmullRomCurve3(pts.map(function (q) { return V(q[0], q[1], q[2]); }), !!closed, 'centripetal');
          return P.mesh(P.in(f), new THREE.TubeGeometry(c, Math.max(10, pts.length * 7), r, 6, !!closed), n);
        },
        // flat plate with side profile [[x,y],..], thickness d, centred on z
        plate: function (f, n, pts, z, d, holes) {
          var s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]);
          for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
          s.closePath();
          (holes || []).forEach(function (h) { var c = new THREE.Path(); c.absarc(h[0], h[1], h[2], 0, PI * 2, true); s.holes.push(c); });
          var g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 6 });
          g.translate(0, 0, z - d / 2);
          return P.mesh(P.in(f), g, n);
        },
        dyn: function (fn) { updaters.push(fn); }
      };
      return P;
    }

    function at(F, p) { // closed-position point [frame, x, y, z] -> where it is now
      var m = F[p[0]], r = rot(p[1], p[2], m.a);
      return V(m.x + r.x, m.y + r.y, p[3]);
    }

    /* flexible line or cable: one mesh whose vertices are moved, anchors [frame, x, y, z] */
    function flex(P, n, anchors, r, offset) {
      var R = 5, S = (anchors.length - 1) * 4 + 1;
      var pos = new Float32Array(S * R * 3), nor = new Float32Array(S * R * 3), idx = [], i, j;
      for (i = 0; i < S - 1; i++) for (j = 0; j < R; j++) {
        var a = i * R + j, b = i * R + (j + 1) % R, c = a + R, d = b + R;
        idx.push(a, b, c, b, d, c);
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      g.setIndex(idx);
      var mesh = P.mesh(P.root, g, n); mesh.userData.dyn = true;
      var t = V(0, 0, 0), u = V(0, 0, 0), w = V(0, 0, 0), q = V(0, 0, 0), last = '';
      P.dyn(function (F) {
        var pts = anchors.map(function (p) { var v = at(F, p); if (offset) { v.x += offset[0]; v.y += offset[1]; v.z += offset[2]; } return v; });
        var key = pts.map(function (v) { return v.x.toFixed(4) + v.y.toFixed(4); }).join();
        if (key === last) return;
        last = key;
        var cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
        for (i = 0; i < S; i++) {
          cv.getPoint(i / (S - 1), q); cv.getTangent(i / (S - 1), t);
          u.set(0, 0, 1); if (Math.abs(t.z) > 0.9) u.set(0, 1, 0);
          u.cross(t).normalize(); w.crossVectors(t, u);
          for (j = 0; j < R; j++) {
            var a = j / R * PI * 2, cx = Math.cos(a), sx = Math.sin(a), o = (i * R + j) * 3;
            var nx = u.x * cx + w.x * sx, ny = u.y * cx + w.y * sx, nz = u.z * cx + w.z * sx;
            nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz;
            pos[o] = q.x + nx * r; pos[o + 1] = q.y + ny * r; pos[o + 2] = q.z + nz * r;
          }
        }
        g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
        g.boundingBox = null; g.computeBoundingSphere();
      });
    }

    // group whose +y runs from a to c; returns the current length
    function aim(g, a, c) {
      var d = c.clone().sub(a), L = d.length();
      g.position.copy(a); g.quaternion.setFromUnitVectors(UP, d.normalize());
      return L;
    }
    function dynGroup(P) { var g = new THREE.Group(); g.userData.dyn = true; P.root.add(g); return g; }

    // two-bar swinging linkage between anchors a and c, bar lengths l1 and l2
    function elbow(P, n, a, c, l1, l2, side, w, th) {
      var g1 = dynGroup(P), g2 = dynGroup(P), pin = dynGroup(P);
      var b1 = P.mesh(g1, new THREE.BoxGeometry(w, 1, th), n), b2 = P.mesh(g2, new THREE.BoxGeometry(w, 1, th), n);
      [g1, g2].forEach(function (g) { var e = P.mesh(g, new THREE.CylinderGeometry(w * 0.75, w * 0.75, th * 1.6, 10), 'dark'); e.rotation.x = PI / 2; });
      var e2 = P.mesh(pin, new THREE.CylinderGeometry(w * 0.6, w * 0.6, th * 2.4, 10), 'zinc'); e2.rotation.x = PI / 2;
      P.dyn(function (F) {
        var A = at(F, a), C = at(F, c), dx = C.x - A.x, dy = C.y - A.y, d = Math.hypot(dx, dy) || 1e-6;
        var x = Math.min(Math.max((l1 * l1 - l2 * l2 + d * d) / (2 * d), -l1), l1), h = Math.sqrt(Math.max(l1 * l1 - x * x, 0)) * side;
        var K = V(A.x + dx / d * x - dy / d * h, A.y + dy / d * x + dx / d * h, A.z);
        var L1 = aim(g1, A, K), L2 = aim(g2, C, K);
        b1.scale.y = L1; b1.position.y = L1 / 2; b2.scale.y = L2; b2.position.y = L2 / 2;
        pin.position.copy(K);
      });
    }

    /* hydraulic cylinder from anchor a (barrel end) to anchor c (rod eye) */
    function ram(P, a, c, len, r) {
      var barrel = dynGroup(P), rodG = dynGroup(P);
      P.mesh(barrel, new THREE.CylinderGeometry(r, r, len, 16), 'dark', 0, 0.012 + len / 2);
      P.mesh(barrel, new THREE.CylinderGeometry(r * 1.18, r * 1.18, 0.022, 16), 'black', 0, len);
      var eye = P.mesh(barrel, new THREE.TorusGeometry(r * 0.72, r * 0.36, 8, 16), 'dark');
      eye.userData.keep = true;
      [0.045, len - 0.03].forEach(function (y) { P.mesh(barrel, new THREE.CylinderGeometry(0.006, 0.006, r * 1.2, 8), 'brass', 0, y, r * 1.05).rotation.x = PI / 2; });
      var rod = P.mesh(rodG, new THREE.CylinderGeometry(r * 0.45, r * 0.45, 1, 12), 'chrome');
      P.mesh(rodG, new THREE.TorusGeometry(r * 0.62, r * 0.32, 8, 16), 'steel');
      P.dyn(function (F) {
        var A = at(F, a), C = at(F, c), L = aim(barrel, A, C);
        var from = Math.min(len * 0.6, L * 0.6);
        aim(rodG, C, A); rod.scale.y = L - from; rod.position.y = (L - from) / 2;
      });
      return barrel;
    }
    // something carried along a cylinder, d metres from its barrel end
    function onRam(P, a, c, d, fill) {
      var g = dynGroup(P); fill(g);
      P.dyn(function (F) { var A = at(F, a), C = at(F, c); var u = C.clone().sub(A).normalize(); aim(g, A.addScaledVector(u, d), C); });
    }

    var LR = [['l', -1], ['r', 1]];
    var k, P;

    /* ================================================ cylinders, pins */
    var RA = function (s) { return ['s', -1.02, 0.72, s * 0.645]; };       // roof cylinder, barrel end in main mount
    var RC = function (s) { return ['r', -1.00, 1.02, s * 0.645]; };       // rod eye on the rear section
    var TA = function (s) { return ['s', -1.45, 0.62, s * 0.60]; };        // trunk cylinder, front end
    var TC = function (s) { return ['tf', -1.70, 0.89, s * 0.60]; };       // rear end on the tubular frame
    var LA = ['f', -0.19, 1.232, -0.13], LC = ['f', -0.19, 1.232, 0.02];   // front lock cylinder
    var lockEnd = ['f', -0.19, 1.232, 0.02];

    LR.forEach(function (q) {
      var s = q[1];
      P = Part('cylinder_' + q[0], [-0.1, 1.55, s * 0.75]); ram(P, RA(s), RC(s), 0.19, 0.024);
      P = Part('trunk_cylinder_' + q[0], [-1.0, 1.15, s * 0.75]); ram(P, TA(s), TC(s), 0.22, 0.021);
    });
    P = Part('front_lock_cylinder', [0.35, 1.7, 0]);
    var lockRod = null;
    (function () {
      P.cyl('f', 'dark', 0.015, 0.11, 'z', -0.19, 1.232, -0.075);
      P.cyl('f', 'black', 0.018, 0.012, 'z', -0.19, 1.232, -0.022);
      [-0.11, -0.04].forEach(function (z) { P.cyl('f', 'brass', 0.005, 0.02, 'x', -0.21, 1.232, z); });
      lockRod = P.cyl('f', 'chrome', 0.007, 0.07, 'z', -0.19, 1.232, -0.008); lockRod.userData.dyn = true;
      var eye = P.ring('f', 'steel', 0.009, 0.004, -0.19, 1.232, 0.03); eye.userData.dyn = true;
      P.dyn(function (F) { lockRod.position.z = -0.022 + 0.04 * F.latch; eye.position.z = 0.016 + 0.04 * F.latch; });
    })();

    // pins: both sides in one part
    function pins(id, a, explode, frameless) {
      var Q = Part(id, explode);
      [-1, 1].forEach(function (s) {
        var p = a(s), z = p[3];
        Q.cyl(p[0], 'zinc', 0.009, 0.07, 'z', p[1], p[2], z);
        Q.cyl(p[0], 'zinc', 0.015, 0.006, 'z', p[1], p[2], z + s * 0.036);
        Q.ring(p[0], 'steel', 0.011, 0.002, p[1], p[2], z - s * 0.031);
      });
      return Q;
    }
    pins('cyl_pin_roof', RC, [0.1, 2.0, 0]);
    pins('cyl_pin_trunk_front', TA, [-0.6, 1.35, 0]);
    pins('cyl_pin_trunk_rear', TC, [-1.4, 1.55, 0]);
    var ends = [];
    [-1, 1].forEach(function (s) { ends.push(RA(s), RC(s), TA(s), TC(s)); });
    P = Part('cyl_bushing', [-0.4, 2.2, 0]);
    ends.forEach(function (p) { var s = p[3] < 0 ? -1 : 1; [-0.022, 0.022].forEach(function (d) { P.ring(p[0], 'brass', 0.013, 0.004, p[1], p[2], p[3] + d * s); }); });
    P = Part('cyl_seal_ring', [-0.6, 2.45, 0]);
    [-1, 1].forEach(function (s) {
      [[RA(s), RC(s), 0.205, 0.024], [TA(s), TC(s), 0.235, 0.021]].forEach(function (c) {
        onRam(P, c[0], c[1], c[2], function (g) { P.mesh(g, new THREE.TorusGeometry(c[3] * 0.72, 0.0045, 6, 16), 'red').rotation.x = PI / 2; });
      });
    });

    /* ================================================ main mounts and body hardware */
    LR.forEach(function (q) {
      var side = q[0], s = q[1];
      P = Part('main_mount_' + side, [-0.2, 0.9, s * 1.15]);
      P.plate('s', 'alu', [[-1.20, 0.66], [-0.99, 0.66], [-0.95, 0.74], [-0.98, 0.885], [-1.09, 0.90], [-1.17, 0.885], [-1.20, 0.76]], s * 0.685, 0.022,
        [[-1.13, 0.73, 0.022], [-1.03, 0.82, 0.018]]);
      [[-1.02, 0.72], [-1.06, 0.86], [-1.15, 0.88], [-1.10, 0.662]].forEach(function (p) { P.cyl('s', 'zinc', 0.015, 0.038, 'z', p[0], p[1], s * 0.668); });
      [[-1.18, 0.69], [-0.99, 0.69]].forEach(function (p) { P.cyl('s', 'dark', 0.01, 0.014, 'z', p[0], p[1], s * 0.70, 6); });

      P = Part('inner_wheelhouse_bracket_' + side, [-0.5, 0.35, s * 1.3]);
      P.plate('s', 'zinc', [[-1.25, 0.58], [-1.05, 0.58], [-1.00, 0.665], [-1.22, 0.665]], s * 0.61, 0.012, [[-1.14, 0.62, 0.016]]);
      P.box('s', 'zinc', 0.22, 0.01, 0.05, -1.11, 0.667, s * 0.60);

      P = Part('reinforcement_' + side, [-0.2, 0.25, s * 1.55]);
      P.plate('s', 'steel', [[-1.34, 0.52], [-0.98, 0.52], [-0.95, 0.62], [-1.06, 0.66], [-1.28, 0.66], [-1.34, 0.60]], s * 0.624, 0.008, [[-1.2, 0.57, 0.02], [-1.08, 0.57, 0.02]]);

      P = Part('main_mount_rubber_strap_' + side, [-0.1, 1.35, s * 1.0]);
      flex(P, 'rubber', [['s', -1.03, 0.90, s * 0.665], ['s', -1.00, 0.92, s * 0.65], ['sf', -0.98, 0.892, s * 0.615]], 0.008);
      P.ring('s', 'zinc', 0.012, 0.003, -1.03, 0.90, s * 0.665);

      P = Part('main_mount_cable_' + side, [-0.55, 1.45, s * 1.0]);
      flex(P, 'black', [['s', -1.09, 0.895, s * 0.668], ['s', -1.11, 0.95, s * 0.63], ['sf', -1.07, 0.893, s * 0.58]], 0.0035);
      P.ring('s', 'steel', 0.008, 0.0025, -1.09, 0.895, s * 0.668);

      /* side frame: rail on the rear section, rail on the front shell, swing link and guide arm */
      P = Part('side_frame_' + side, [0, 1.75, s * 0.8]);
      P.tube('r', 'alu', [[-1.14, 0.975, s * 0.645], [-1.00, 1.035, s * 0.625], [-0.90, 1.11, s * 0.59], [-0.83, 1.16, s * 0.56], [-0.765, 1.19, s * 0.545]], 0.012);
      P.tube('r', 'alu', [[-1.131, 0.895, s * 0.645], [-1.14, 0.975, s * 0.645]], 0.016);
      P.cyl('s', 'zinc', 0.022, 0.06, 'z', -1.131, 0.895, s * 0.66);
      P.plate('r', 'alu', [[-1.16, 0.955], [-0.97, 1.0], [-0.99, 1.045], [-1.15, 1.0]], s * 0.645, 0.012, [[-1.12, 0.975, 0.012]]);
      P.plate('r', 'alu', [[-0.80, 1.14], [-0.745, 1.19], [-0.765, 1.21], [-0.83, 1.17]], s * 0.545, 0.012);
      P.cyl('r', 'dark', 0.017, 0.045, 'z', -0.76, 1.192, s * 0.545);
      P.tube('f', 'alu', [[-0.755, 1.19, s * 0.53], [-0.60, 1.195, s * 0.53], [-0.40, 1.205, s * 0.535], [-0.20, 1.19, s * 0.53]], 0.011);
      [-0.66, -0.38, -0.22].forEach(function (x) { P.box('f', 'alu', 0.04, 0.026, 0.018, x, 1.197, s * 0.53); });
      elbow(P, 'alu', ['s', -1.15, 0.88, s * 0.605], ['r', -1.12, 0.955, s * 0.605], 0.17, 0.17, -1, 0.024, 0.012);
      elbow(P, 'steel', ['s', -1.06, 0.86, s * 0.60], ['f', -0.60, 1.185, s * 0.52], 0.29, 0.29, 1, 0.024, 0.012);

      P = Part('stop_buffer_adjustable_' + side, [0.1, 2.35, s * 0.9]);
      P.cyl('r', 'zinc', 0.006, 0.04, 'x', -0.775, 1.215, s * 0.51); P.cyl('r', 'zinc', 0.011, 0.007, 'x', -0.775, 1.215, s * 0.51, 6);
      P.cyl('r', 'rubber', 0.012, 0.012, 'x', -0.752, 1.215, s * 0.51); P.box('r', 'alu', 0.012, 0.035, 0.02, -0.79, 1.20, s * 0.51);
    });
    function pad_(id, frame, x, y, z, explode) {
      var Q = Part(id, explode);
      [-1, 1].forEach(function (s) { Q.box(frame, 'rubber', 0.07, 0.016, 0.028, x, y, s * z); Q.box(frame, 'zinc', 0.085, 0.004, 0.022, x, y - 0.01, s * z); });
    }
    pad_('pad_front', 'f', -0.31, 1.222, 0.515, [0.2, 2.1, 0]);
    pad_('pad_rear', 'r', -1.05, 1.04, 0.595, [-0.5, 2.1, 0]);
    pad_('pad_lower', 'r', -0.91, 1.075, 0.57, [-0.2, 2.35, 0]);

    /* ================================================ front lock and header */
    P = Part('front_lock_assembly', [0.55, 1.9, 0]);
    P.plate('f', 'steel', [[-0.235, 1.212], [-0.135, 1.212], [-0.135, 1.224], [-0.235, 1.224]], 0, 0.16);
    P.cyl('f', 'dark', 0.022, 0.016, 'x', -0.135, 1.222, 0.07); P.cyl('f', 'black', 0.007, 0.02, 'x', -0.13, 1.222, 0.07, 6); // manual override
    [0, -0.075, 0.075].forEach(function (z) { P.cyl('f', 'zinc', 0.007, 0.008, 'y', -0.215, 1.228, z, 6); });
    [-1, 1].forEach(function (s) {
      var rod = P.rod('f', 'zinc', [-0.175, 1.218, s * 0.05], [-0.175, 1.214, s * 0.42], 0.006); rod.userData.dyn = true;
      P.box('f', 'dark', 0.07, 0.016, 0.05, -0.175, 1.208, s * 0.445);
      var g = new THREE.Group(); g.userData.dyn = true; g.position.set(-0.16, 1.204, s * 0.445); P.in('f').add(g);
      var hook = P.mesh(g, new THREE.TorusGeometry(0.02, 0.0065, 6, 16, PI * 1.35), 'yellow'); hook.rotation.z = -0.4;
      var z0 = rod.position.z;
      P.dyn(function (F) { rod.position.z = z0 - s * 0.018 * F.latch; g.rotation.z = -1.25 + 1.5 * (1 - F.latch); });
    });

    LR.forEach(function (q) {
      var side = q[0], s = q[1];
      P = Part('header_catch_' + side, [0.75, 0.95, s * 0.35]);
      P.box('s', 'black', 0.05, 0.02, 0.09, -0.125, 1.19, s * 0.445);
      P.ring('s', 'steel', 0.013, 0.004, -0.15, 1.198, s * 0.445, PI);
      [-0.032, 0.032].forEach(function (d) { P.cyl('s', 'zinc', 0.007, 0.01, 'y', -0.122, 1.202, s * 0.445 + d, 6); });
      P = Part('header_catch_shim_' + side, [0.75, 0.7, s * 0.35]);
      P.plate('s', 'zinc', [[-0.155, 1.173], [-0.10, 1.173], [-0.10, 1.178], [-0.155, 1.178]], s * 0.445, 0.095);
      P = Part('stay_' + side, [0.5, 2.25, s * 0.5]);
      P.rod('f', 'steel', [-0.19, 1.222, s * 0.30], [-0.12, 1.214, s * 0.34], 0.006);
      P.cyl('f', 'zinc', 0.012, 0.008, 'y', -0.19, 1.224, s * 0.30);
    });

    /* ================================================ C-pillar catches and cables */
    LR.forEach(function (q) {
      var side = q[0], s = q[1], z = s * 0.605;
      P = Part('c_pillar_latch_' + side, [-0.35, 2.0, s * 1.1]);
      P.box('r', 'dark', 0.075, 0.028, 0.012, -0.87, 1.10, z, 0.65);
      var slide = P.box('r', 'zinc', 0.055, 0.012, 0.014, -0.845, 1.12, s * 0.597, 0.65); slide.userData.dyn = true;
      P.cyl('r', 'brass', 0.01, 0.018, 'z', -0.895, 1.082, z);
      P.dyn(function (F) { slide.position.set(-0.845 - 0.012 * F.latch, 1.12 - 0.009 * F.latch, s * 0.597); });
      P = Part('c_pillar_latch_spring_' + side, [-0.35, 2.3, s * 1.25]);
      var coil = []; for (k = 0; k <= 48; k++) { var u = k / 48, a = u * PI * 2 * 6; coil.push([-0.905 + u * 0.05 + 0.007 * Math.sin(a) * -0.6, 1.052 + u * 0.038 + 0.007 * Math.sin(a) * 0.8, z + 0.007 * Math.cos(a)]); }
      P.tube('r', 'steel', coil, 0.0018);
      P = Part('c_pillar_latch_bracket_' + side, [-0.65, 1.85, s * 1.25]);
      P.plate('r', 'zinc', [[-0.925, 1.035], [-0.82, 1.11], [-0.835, 1.135], [-0.94, 1.06]], s * 0.62, 0.004, [[-0.915, 1.055, 0.006]]);
      P = Part('c_pillar_latch_spacer_' + side, [-0.65, 2.15, s * 1.4]);
      P.ring('r', 'white', 0.011, 0.004, -0.895, 1.082, s * 0.613);
      var cab = [['f', -0.35, 1.19, s * 0.505], ['f', -0.60, 1.162, s * 0.515], ['r', -0.775, 1.15, s * 0.535], ['r', -0.845, 1.10, s * 0.552]]; // inside the pillar trim
      P = Part('c_pillar_cable_' + side, [0.1, 2.55, s * 1.0]);
      flex(P, 'black', cab, 0.0035);
      P = Part('release_cable_bracket_' + side, [0.35, 2.4, s * 1.25]);
      P.box('f', 'zinc', 0.02, 0.022, 0.026, -0.60, 1.182, s * 0.548); P.ring('f', 'black', 0.006, 0.002, -0.60, 1.182, s * 0.557);
    });

    /* ================================================ trunk: tubular frame, catches, cables */
    P = Part('tubular_frame', [-1.1, 1.85, 0]);
    P.tube('tf', 'dark', [[-1.28, 0.80, -0.625], [-1.45, 0.825, -0.645], [-1.70, 0.855, -0.645], [-1.86, 0.855, -0.58], [-1.87, 0.855, 0], [-1.86, 0.855, 0.58], [-1.70, 0.855, 0.645], [-1.45, 0.825, 0.645], [-1.28, 0.80, 0.625]], 0.014);
    P.tube('tf', 'dark', [[-1.70, 0.86, -0.645], [-1.71, 0.875, 0], [-1.70, 0.86, 0.645]], 0.011);
    [-1, 1].forEach(function (s) { P.cyl('tf', 'zinc', 0.018, 0.04, 'z', -1.86, 0.855, s * 0.60); P.box('tf', 'dark', 0.04, 0.05, 0.012, -1.70, 0.875, s * 0.62); });

    LR.forEach(function (q) {
      var side = q[0], s = q[1];
      var cz = s * 0.67;
      P = Part('trunk_frame_catch_' + side, [-0.4, 0.55, s * 1.05]);
      P.plate('s', 'zinc', [[-1.33, 0.71], [-1.22, 0.71], [-1.22, 0.775], [-1.245, 0.80], [-1.26, 0.765], [-1.30, 0.765], [-1.33, 0.78]], s * 0.662, 0.022, [[-1.31, 0.73, 0.007], [-1.24, 0.73, 0.007]]);
      var g = new THREE.Group(); g.userData.dyn = true; g.position.set(-1.29, 0.775, s * 0.645); P.root.add(g);
      P.mesh(g, new THREE.TorusGeometry(0.019, 0.006, 6, 14, PI * 1.3), 'yellow');
      (function (pawl) { P.dyn(function (F) { pawl.rotation.z = -0.5 + 1.3 * F.catchOpen; }); })(g);
      P = Part('trunk_frame_catch_socket_' + side, [-0.75, 1.55, s * 1.15]);
      P.box('tf', 'steel', 0.05, 0.022, 0.03, -1.285, 0.805, s * 0.63);
      P.cyl('tf', 'chrome', 0.007, 0.04, 'z', -1.28, 0.785, s * 0.645);
      [-0.018, 0.018].forEach(function (d) { P.cyl('tf', 'dark', 0.006, 0.008, 'y', -1.285 + d, 0.819, s * 0.63, 6); });
      P = Part('trunk_catch_cylinder_cable_' + side, [-0.85, 0.85, s * 1.3]);
      flex(P, 'black', [['s', -1.305, 0.77, cz], ['s', -1.36, 0.735, cz], ['s', -1.42, 0.67, s * 0.645], ['s', -1.47, 0.63, s * 0.625]], 0.0035);
      P = Part('trunk_catch_emergency_cable_' + side, [-0.35, -0.1, s * 1.5]);
      flex(P, 'red', [['s', -1.305, 0.765, cz], ['s', -1.38, 0.79, s * 0.695], ['s', -1.52, 0.77, s * 0.70], ['s', -1.64, 0.74, s * 0.695]], 0.003);
      P.ring('s', 'red', 0.016, 0.004, -1.657, 0.736, s * 0.695);

      /* trunk hinge hardware */
      P = Part('trunk_hinge_bracket_' + side, [-1.6, 0.45, s * 0.85]);
      P.plate('s', 'zinc', [[-1.915, 0.77], [-1.83, 0.77], [-1.84, 0.855], [-1.885, 0.862], [-1.915, 0.82]], s * 0.565, 0.012, [[-1.87, 0.795, 0.008]]);
      P = Part('trunk_guide_' + side, [-1.1, 0.4, s * 1.5]);
      P.tube('s', 'white', [[-1.52, 0.83, s * 0.70], [-1.56, 0.87, s * 0.69], [-1.62, 0.885, s * 0.68]], 0.009);
      P.box('s', 'dark', 0.03, 0.04, 0.012, -1.54, 0.82, s * 0.70);
      P = Part('trunk_stop_' + side, [-1.4, 0.95, s * 1.45]);
      P.cyl('s', 'zinc', 0.008, 0.03, 'y', -1.33, 0.86, s * 0.69); P.cyl('s', 'rubber', 0.017, 0.016, 'y', -1.33, 0.882, s * 0.69);
      P = Part('trunk_hinge_filler_' + side, [-1.9, 0.75, s * 0.8]);
      P.box('s', 'white', 0.06, 0.012, 0.035, -1.875, 0.755, s * 0.565);
    });
    P = Part('trunk_hinge_assembly', [-1.75, 1.15, 0]);
    [-1, 1].forEach(function (s) {
      var z = s * 0.545;
      // front links that carry the lid up and over the rear window when it is opened for luggage
      // (both at z = 0.587: inboard of the gas strut, outboard of the side flap tails and the rear shocks)
      elbow(P, 'steel', ['tf', -1.34, 0.83, s * 0.588], ['l', -1.22, 0.93, s * 0.588], 0.20, 0.20, -1, 0.022, 0.01);
      elbow(P, 'steel', ['tf', -1.40, 0.82, s * 0.587], ['l', -1.34, 0.928, s * 0.587], 0.23, 0.23, -1, 0.016, 0.008);
      elbow(P, 'steel', ['s', -1.90, 0.84, z], ['tf', -1.78, 0.90, z], 0.095, 0.095, -1, 0.022, 0.01);
      elbow(P, 'steel', ['s', -1.84, 0.82, s * 0.52], ['tf', -1.66, 0.89, s * 0.52], 0.16, 0.16, -1, 0.018, 0.008);
    });
    P = Part('trunk_switching_cable', [-1.5, 1.45, 0]);
    flex(P, 'white', [['l', -1.885, 0.895, 0.02], ['l', -1.86, 0.88, 0.30], ['l', -1.84, 0.87, 0.52], ['s', -1.87, 0.80, 0.56], ['s', -1.72, 0.70, 0.68]], 0.003);
    P = Part('trunk_lock', [-1.7, 0.85, 0]);
    P.box('l', 'dark', 0.05, 0.055, 0.09, -1.855, 0.855, 0); P.ring('l', 'zinc', 0.018, 0.005, -1.86, 0.82, 0, PI * 1.4);

    /* ================================================ rear cover, flaps, luggage cover */
    P = Part('rear_cover', [-0.3, 2.35, 0]);
    // one moulded panel: it reaches back to the trunk lid, is cut in around the roll bar pods and
    // carries a raised tongue between them
    function panel(frame, n, outline, lift, thick) {
      var sh = new THREE.Shape(); sh.moveTo(outline[0][0], outline[0][1]);
      for (var i = 1; i < outline.length; i++) sh.lineTo(outline[i][0], outline[i][1]);
      sh.closePath();
      var g = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.006, bevelSegments: 2 });
      g.rotateX(PI / 2);
      var a = g.attributes.position; // climbs from the ledge behind the seats up to the lid
      for (i = 0; i < a.count; i++) a.setY(i, a.getY(i) + lift + 0.042 * Math.min(1, Math.max(0, (-0.83 - a.getX(i)) / 0.33)));
      g.computeVertexNormals();
      return P.mesh(P.in(frame), g, n);
    }
    function both(half) { return half.concat(half.slice().reverse().map(function (q) { return [q[0], -q[1]]; })); }
    panel('c', 'trim', both([[-0.815, 0.10], [-0.825, 0.15], [-0.90, 0.175], [-1.035, 0.19], [-1.045, 0.30], [-1.045, 0.45], [-1.075, 0.485], [-1.135, 0.475], [-1.16, 0.40], [-1.17, 0.20]].reverse()), 0.914, 0.014);
    panel('c', 'cloth', both([[-1.075, 0.02], [-1.075, 0.40], [-1.082, 0.42], [-1.09, 0.40], [-1.09, 0.02]]), 0.917, 0.003); // stitched seam across the panel
    LR.forEach(function (q) {
      var side = q[0], s = q[1];
      P = Part('side_flap_' + side, [-0.45, 1.75, s * 0.95]);
      panel('sf', 'trim', [[-0.935, 0.50], [-1.05, 0.49], [-1.14, 0.485], [-1.155, 0.55], [-1.13, 0.625], [-1.03, 0.655], [-0.93, 0.645], [-0.915, 0.57]].map(function (q) { return [q[0], s * q[1]]; }), 0.908, 0.012);
      P = Part('rear_cover_insert_' + side, [-0.6, 2.75, s * 0.5]);
      P.box('c', 'cloth', 0.13, 0.006, 0.075, -0.93, 0.921, s * 0.075);
      P = Part('rear_cover_support_' + side, [-0.1, 1.15, s * 0.75]);
      P.plate('s', 'zinc', [[-0.93, 0.79], [-0.80, 0.79], [-0.80, 0.885], [-0.83, 0.885]], s * 0.145, 0.008, [[-0.83, 0.82, 0.008]]);
      P = Part('rear_cover_link_' + side, [-0.55, 1.45, s * 0.55]);
      elbow(P, 'steel', ['s', -0.90, 0.80, s * 0.12], ['c', -0.95, 0.89, s * 0.12], 0.085, 0.085, 1, 0.016, 0.008);
      P = Part('rear_cover_hinge_' + side, [0.25, 1.75, s * 0.55]);
      P.box('c', 'zinc', 0.055, 0.005, 0.05, -0.828, 0.892, s * 0.12);
      P.box('s', 'zinc', 0.035, 0.005, 0.05, -0.782, 0.887, s * 0.12);
      P.cyl('s', 'dark', 0.008, 0.052, 'z', -0.80, 0.893, s * 0.12);
      P = Part('rear_cover_hinge_rod_' + side, [0.4, 1.45, s * 0.65]);
      P.cyl('s', 'chrome', 0.0035, 0.11, 'z', -0.80, 0.893, s * 0.14);
      P = Part('rear_cover_hinge_bracket_' + side, [0.3, 1.2, s * 0.6]);
      P.plate('s', 'steel', [[-0.815, 0.83], [-0.77, 0.83], [-0.77, 0.89], [-0.79, 0.902], [-0.815, 0.89]], s * 0.14, 0.01, [[-0.80, 0.893, 0.005]]);
      P = Part('rear_cover_hinge_cover_' + side, [0.45, 2.05, s * 0.6]);
      P.box('s', 'trim', 0.05, 0.018, 0.12, -0.79, 0.9005, s * 0.14);
    });

    P = Part('luggage_cover_blind', [-1.1, 0.6, 0]);
    P.cyl('s', 'dark', 0.028, 1.06, 'z', -1.18, 0.55, 0);
    // slightly below the roller so it passes under the PSE pump in the right trim hump
    P.box('s', 'cloth', 0.50, 0.006, 1.02, -1.44, 0.533, 0);
    P.cyl('s', 'alu', 0.009, 1.12, 'z', -1.69, 0.533, 0);
    P.box('s', 'black', 0.03, 0.018, 0.12, -1.71, 0.533, 0);
    [-1, 1].forEach(function (s) { P.box('s', 'black', 0.04, 0.035, 0.02, -1.69, 0.531, s * 0.569); P.box('s', 'black', 0.05, 0.06, 0.035, -1.18, 0.55, s * 0.545); });

    /* ================================================ hydraulic unit */
    // behind the rear tyre: DX shifts the whole unit (and the line ports) aft of the wheel arch
    var DX = -0.26, PX = -1.43 + DX, PZ = 0.70;
    P = Part('hydraulic_unit', [-1.1, 0.85, 1.35]);
    P.box('s', 'dark', 0.20, 0.022, 0.085, PX, 0.515, PZ);
    P.box('s', 'alu', 0.04, 0.085, 0.08, PX, 0.545, PZ);
    [-1.515, -1.345].forEach(function (x) { P.cyl('s', 'rubber', 0.012, 0.016, 'y', x + DX, 0.498, PZ); });
    P = Part('pump_motor', [-0.8, 0.85, 1.7]);
    P.cyl('s', 'alu', 0.048, 0.12, 'x', -1.35 + DX, 0.565, PZ, 20);
    P.cyl('s', 'black', 0.036, 0.022, 'x', -1.279 + DX, 0.565, PZ);
    P = Part('pump_reservoir', [-1.6, 0.95, 1.55]);
    P.cyl('s', 'tank', 0.042, 0.11, 'y', -1.50 + DX, 0.566, PZ, 20);
    [[0.595, PI], [0.545, 0]].forEach(function (m) {
      var tri = P.mesh(P.root, new THREE.CircleGeometry(0.009, 3), 'black', -1.50 + DX, m[0], PZ - 0.0428); tri.rotation.set(0, PI, m[1] ? -PI / 2 : PI / 2);
    });
    P = Part('pump_filler_screw', [-1.6, 1.45, 1.55]);
    P.cyl('s', 'black', 0.017, 0.014, 'y', -1.50 + DX, 0.629, PZ, 8); P.cyl('s', 'red', 0.008, 0.006, 'y', -1.50 + DX, 0.639, PZ);
    P = Part('pump_valve_block', [-1.0, 1.45, 1.6]);
    P.box('s', 'blue', 0.075, 0.045, 0.075, PX, 0.612, 0.695);
    [-1.45, -1.41].forEach(function (x) { P.cyl('s', 'dark', 0.015, 0.035, 'y', x + DX, 0.652, 0.71); P.box('s', 'black', 0.014, 0.012, 0.014, x + DX, 0.675, 0.71); });
    for (k = 0; k < 5; k++) [0.598, 0.624].forEach(function (y) { P.cyl('s', 'brass', 0.0055, 0.014, 'z', -1.46 + DX + k * 0.0155, y, 0.652, 6); });
    P = Part('pump_thermocouple', [-0.45, 1.35, 1.75]);
    P.cyl('s', 'brass', 0.008, 0.028, 'x', -1.33 + DX, 0.618, PZ); P.box('s', 'black', 0.012, 0.012, 0.012, -1.31 + DX, 0.618, PZ);
    flex(P, 'yellow', [['s', -1.305 + DX, 0.618, PZ], ['s', -1.29 + DX, 0.66, 0.70], ['s', -1.27 + DX, 0.66, 0.70]], 0.002);
    P = Part('pump_emergency_valve', [-1.4, 0.85, 0.75]);
    P.cyl('s', 'red', 0.011, 0.028, 'z', PX, 0.55, 0.65, 8); P.box('s', 'red', 0.004, 0.02, 0.005, PX, 0.55, 0.634);
    P = Part('hydraulic_relay', [-0.55, 1.75, 1.5]);
    P.box('s', 'black', 0.045, 0.038, 0.038, -1.27 + DX, 0.64, 0.70); [-0.012, 0.012].forEach(function (d) { P.box('s', 'zinc', 0.004, 0.012, 0.016, -1.27 + DX + d, 0.615, 0.70); });
    P = Part('pump_console', [-1.1, 0.0, 1.4]);
    P.box('s', 'white', 0.31, 0.014, 0.10, -1.655, 0.462, 0.70);
    P.box('s', 'white', 0.016, 0.20, 0.07, -1.81, 0.555, 0.695);
    [-1.785, -1.53].forEach(function (x) { P.cyl('s', 'zinc', 0.009, 0.01, 'y', x, 0.474, 0.73, 6); });
    P = Part('pump_support', [-1.9, 0.4, 1.25]);
    P.plate('s', 'zinc', [[-1.805, 0.47], [-1.525, 0.47], [-1.525, 0.487], [-1.545, 0.487], [-1.545, 0.475], [-1.785, 0.475], [-1.785, 0.487], [-1.805, 0.487]], PZ, 0.07);

    /* ================================================ hydraulic lines (numbers as on the removal pages) */
    var port = function (k) { return ['s', -1.46 + DX + (k % 5) * 0.0155, k < 5 ? 0.598 : 0.624, 0.648]; };
    function line(n, pts, explode) { var Q = Part('hydraulic_line_' + n, explode); flex(Q, 'black', pts, 0.0048);
      var a = pts[0]; Q.cyl('s', 'brass', 0.0075, 0.016, 'z', a[1], a[2], a[3] - 0.008, 6); return Q; }
    [['20', 0, 0.012], ['22', 1, -0.012]].forEach(function (c, i) {
      var d = c[2], z = -0.60;
      line(c[0], [port(c[1]), ['s', -1.74 - d, 0.50 + d, 0.60], ['s', -1.66 - d, 0.475 + d, 0.25], ['s', -1.60 - d, 0.475 + d, -0.30], ['s', -1.50 - d, 0.52 + d, -0.59],
        ['s', -1.47 - Math.abs(d), 0.645 + d, z - 0.024]], [-1.0, 0.35 + i * 0.25, -1.1]);
    });
    [['21', 2, 0.012], ['23', 3, -0.012]].forEach(function (c, i) {
      var d = c[2];
      line(c[0], [port(c[1]), ['s', -1.64 + d, 0.655 + d, 0.655], ['s', -1.53 + d, 0.67 + d, 0.65], ['s', -1.46 + d, 0.655 + d, 0.625]], [-1.5, 0.55 + i * 0.25, 0.55]);
    });
    [['41', 5, 0.012], ['42', 6, -0.012]].forEach(function (c, i) {
      var d = c[2];
      line(c[0], [port(c[1]), ['s', -1.58, 0.668 + d, 0.662 + d / 2], ['s', -1.34, 0.67 + d, 0.655 + d / 2], ['s', -1.18, 0.69 + d, 0.645 + d], ['s', -1.06 + d, 0.73 + d, 0.678]], [-0.3, 0.6 + i * 0.25, 1.3]);
    });
    [['43', 7, 0.012], ['44', 8, -0.012]].forEach(function (c, i) {
      var d = c[2];
      line(c[0], [port(c[1]), ['s', -1.62, 0.53 + d, 0.60], ['s', -1.45, 0.50 + d, 0.55], ['s', -1.33, 0.52 + d, 0.55], ['s', -1.30 + d, 0.49 + d, 0.20], ['s', -1.30 + d, 0.49 + d, -0.40], ['s', -1.16 + d, 0.64 + d, -0.575], ['s', -1.06 + d, 0.73 + d, -0.678]], [-0.3, 0.45 + i * 0.25, -1.3]);
    });
    [['31', 4, 0.008, -0.11], ['33', 9, -0.008, -0.04]].forEach(function (c, i) {
      var d = c[2];
      line(c[0], [port(c[1]), ['s', -1.56, 0.69 + d, 0.66], ['s', -1.25, 0.70 + d, 0.66], ['s', -1.12 + d, 0.80, 0.70], ['s', -1.075 + d, 0.93, 0.66],
        ['r', -0.96, 1.085 + d, 0.60], ['r', -0.84, 1.175 + d, 0.555], ['f', -0.70, 1.21 + d, 0.515], ['f', -0.45, 1.225 + d, 0.515],
        ['f', -0.24 - d, 1.225 + d, 0.44], ['f', -0.225 - d, 1.23, 0.15], ['f', -0.21, 1.232, c[3]]], [0.2, 2.6 + i * 0.3, 0.6]);
    });

    /* ================================================ switches, module */
    function sw(id, frame, x, y, z, explode, lead) {
      var Q = Part(id, explode);
      Q.box(frame, 'black', 0.03, 0.022, 0.02, x, y, z);
      Q.cyl(frame, 'yellow', 0.0055, 0.014, 'y', x, y + 0.017, z);
      Q.box(frame, 'white', 0.012, 0.012, 0.014, x - 0.021, y - 0.003, z);
      if (lead) flex(Q, 'yellow', [[frame, x - 0.027, y - 0.003, z]].concat(lead), 0.002);
      return Q;
    }
    sw('switch_s69_1', 's', -0.128, 1.212, 0.405, [1.2, 1.55, 0.6]);
    sw('switch_s69_2', 'f', -0.215, 1.225, 0.41, [0.75, 2.55, 0.55]);
    sw('switch_s69_3', 'f', -0.215, 1.225, -0.41, [0.75, 2.55, -0.55]);
    sw('switch_s69_7', 's', -1.265, 0.745, -0.64, [-0.6, 0.95, -1.5], [['s', -1.33, 0.71, -0.66]]);
    sw('switch_s69_8', 's', -1.265, 0.745, 0.64, [-0.6, 0.95, 1.5], [['s', -1.33, 0.71, 0.66]]);
    sw('switch_s69_9', 's', -1.14, 0.80, 0.625, [0.15, 1.15, 1.6], [['s', -1.22, 0.73, 0.66]]);
    sw('switch_s69_10', 's', -1.20, 0.585, 0.60, [-0.2, 0.5, 1.8], [['s', -1.27, 0.60, 0.65]]);
    sw('switch_s69_11', 's', -0.985, 0.80, 0.665, [0.35, 0.95, 1.55], [['s', -1.05, 0.72, 0.70]]);
    sw('switch_s69_12', 'l', -1.865, 0.885, 0.02, [-2.0, 1.2, 0]);

    P = Part('control_module', [0.6, 1.0, 0.7]);
    P.box('s', 'dark', 0.17, 0.045, 0.14, 0.67, 0.83, 0.56);
    [0.035, -0.035].forEach(function (d) { P.box('s', 'white', 0.035, 0.032, 0.055, 0.57, 0.83, 0.56 + d); });
    P = Part('switch', [0, 1.3, 0.35]);
    P.box('s', 'steel', 0.085, 0.012, 0.05, -0.155, 0.543, 0.062, 0.05);
    P.box('s', 'black', 0.05, 0.022, 0.03, -0.155, 0.555, 0.062, 0.05);
    P.box('s', 'red', 0.008, 0.004, 0.012, -0.14, 0.569, 0.062);

    /* ================================================ seals */
    function frontArch(dx, dy, x0) { // across the front edge of the roof
      var p = [], i; for (i = -6; i <= 6; i++) { var q = i / 6; p.push([x0 + dx - 0.072 * q * q, 1.212 + dy + 0.038 * (1 - q * q), q * 0.56]); }
      return p;
    }
    P = Part('seal_front', [0.85, 2.2, 0]); P.tube('f', 'rubber', frontArch(0, -0.004, -0.098), 0.009);
    P = Part('seal_windshield_frame', [1.1, 1.2, 0]); P.tube('s', 'rubber', frontArch(0, -0.022, -0.082), 0.009);
    var lower = [[-1.27, 0.952, 0.565], [-1.20, 0.955, 0.633], [-1.05, 0.958, 0.70], [-0.975, 0.96, 0.712], [-0.90, 1.055, 0.652], [-0.83, 1.14, 0.61], [-0.765, 1.188, 0.575]];
    function shifted(s, dz, dy) { return lower.map(function (p) { return [p[0], p[1] + dy, s * (p[2] - dz)]; }); }
    function around_(dz, dy) {
      return shifted(-1, dz, dy).reverse().concat([[-1.285, 0.962 + dy, -(0.40 - dz)], [-1.29, 0.966 + dy, 0], [-1.285, 0.962 + dy, 0.40 - dz]], shifted(1, dz, dy));
    }
    P = Part('seal_surround', [-1.0, 1.9, 0]); P.tube('r', 'rubber', around_(0, 0), 0.01);
    P = Part('seal_surround_strip', [-1.2, 1.65, 0]); P.tube('r', 'black', around_(0.018, -0.012), 0.005);
    P = Part('seal_rear', [-1.35, 2.2, 0]);
    P.tube('r', 'rubber', [[-1.255, 0.935, -0.55], [-1.27, 0.94, -0.30], [-1.272, 0.942, 0], [-1.27, 0.94, 0.30], [-1.255, 0.935, 0.55]], 0.011);

    function pillar(s, dx, dy, dz) { // just behind the windscreen pillar
      var a = [0.415, 0.916, 0.707], b = [-0.16, 1.208, 0.562], p = [], i;
      for (i = 0; i <= 6; i++) { var t = i / 6, bow = Math.sin(PI * t) * 0.016; p.push([a[0] + (b[0] - a[0]) * t + bow - 0.022 + dx, a[1] + (b[1] - a[1]) * t + bow * 1.6 - 0.022 + dy, s * (a[2] + (b[2] - a[2]) * t - 0.004 + dz)]); }
      return p;
    }
    LR.forEach(function (q) {
      var side = q[0], s = q[1];
      P = Part('seal_side_' + side, [0.15, 1.9, s * 1.35]);
      P.tube('f', 'rubber', [[-0.755, 1.182, s * 0.585], [-0.60, 1.192, s * 0.591], [-0.40, 1.198, s * 0.588], [-0.17, 1.184, s * 0.583]], 0.009);
      P = Part('seal_side_rail_' + side, [0.15, 2.25, s * 1.2]);
      P.tube('f', 'alu', [[-0.755, 1.196, s * 0.566], [-0.60, 1.208, s * 0.572], [-0.40, 1.215, s * 0.57], [-0.17, 1.198, s * 0.565]], 0.0055);
      P = Part('seal_surround_retainer_' + side, [-0.85, 2.35, s * 1.0]);
      P.tube('r', 'alu', shifted(s, 0.032, -0.004), 0.0045);
      P = Part('corner_reinforcement_' + side, [-1.5, 1.5, s * 0.95]);
      P.plate('r', 'zinc', [[-1.225, 0.93], [-1.145, 0.933], [-1.145, 0.95], [-1.195, 0.965], [-1.225, 0.96]], s * 0.575, 0.006, [[-1.205, 0.947, 0.005]]);
      P = Part('seal_corner_' + side, [0.8, 2.55, s * 1.1]);
      P.plate('f', 'rubber', [[-0.19, 1.172], [-0.145, 1.172], [-0.145, 1.20], [-0.17, 1.21], [-0.19, 1.19]], s * 0.578, 0.016);
      P.plate('f', 'zinc', [[-0.186, 1.177], [-0.152, 1.177], [-0.152, 1.193], [-0.186, 1.193]], s * 0.588, 0.004);
      P = Part('seal_a_pillar_' + side, [0.9, 0.85, s * 1.3]); P.tube('s', 'rubber', pillar(s, 0, 0, 0), 0.009);
      P = Part('seal_a_pillar_rail_' + side, [1.1, 1.0, s * 1.05]); P.tube('s', 'alu', pillar(s, 0.018, -0.002, -0.012), 0.0045);
      P = Part('header_retainer_' + side, [1.1, 1.45, s * 0.6]);
      P.tube('s', 'alu', [[-0.085, 1.212, s * 0.20], [-0.105, 1.205, s * 0.38], [-0.145, 1.19, s * 0.54]], 0.0055);
      P = Part('header_filler_' + side, [1.1, 1.65, s * 0.95]);
      P.box('s', 'black', 0.035, 0.022, 0.03, -0.158, 1.182, s * 0.565);
      P = Part('seal_body_side_' + side, [-0.2, 2.0, s * 1.4]);
      P.tube('s', 'rubber', [[-0.79, 0.93, s * 0.625], [-0.90, 0.925, s * 0.655], [-1.05, 0.915, s * 0.675], [-1.16, 0.91, s * 0.66]], 0.008);
    });
    P = Part('seal_body_center', [-0.7, 3.0, 0]);
    P.tube('s', 'rubber', [[-1.055, 0.90, -0.47], [-1.065, 0.903, 0], [-1.055, 0.90, 0.47]], 0.008);

    /* ---------- rear window pane: same surface as the exterior rear section ---------- */
    P = Part('rear_window_glass', [-0.8, 2.0, 0]);
    (function () {
      var win = window.SLK_REAR_WINDOW;
      var nu = 20, nv = 32, pos = [], idx = [], i, j;
      for (i = 0; i <= nu; i++) for (j = 0; j <= nv; j++) { var p = win(i / nu, j / nv); pos.push(p.x, p.y, p.z); }
      for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var a = i * (nv + 1) + j, c = a + nv + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      P.mesh(P.in('r'), g, 'glass');
    })();

    /* ---------- finish: fix ids, merge still meshes, set take-apart directions ---------- */
    function merge(group) {
      group.children.forEach(function (c) { if (c.isGroup) merge(c); });
      var by = new Map();
      group.children.forEach(function (c) {
        if (!c.isMesh || c.userData.dyn) return;
        if (!by.has(c.material)) by.set(c.material, []);
        by.get(c.material).push(c);
      });
      by.forEach(function (list, mat) {
        if (list.length < 2) return;
        var pos = [], nor = [];
        list.forEach(function (m) {
          m.updateMatrix();
          var g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
          g.applyMatrix4(m.matrix);
          var p = g.attributes.position.array, n = g.attributes.normal.array, i;
          for (i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); }
          m.geometry.dispose(); g.dispose(); group.remove(m);
        });
        var out = new THREE.BufferGeometry();
        out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
        group.add(new THREE.Mesh(out, mat));
      });
    }
    // meshes that move on their own are flagged dyn, so merge leaves them alone
    Object.keys(parts).forEach(function (id) { merge(parts[id].object); });

    live = { updaters: updaters, frames: frames };
    update(0);
    return { parts: parts };
  });

  function update(t) {
    if (!live) return;
    var F = live.frames(t);
    for (var i = 0; i < live.updaters.length; i++) live.updaters[i](F);
  }

  // Opening the trunk by hand: only the lid and what is mounted on it moves; its front links unfold.
  window.SLK_ROOF_LID = function (angle, x, y, dx, dy) {
    if (!live) return;
    var F = live.frames(0); // the tubular frame stays latched to the body
    F.l = about(x, y, angle, x + (dx || 0), y + (dy || 0));
    for (var i = 0; i < live.updaters.length; i++) live.updaters[i](F);
  };

  // run with the existing roof animation
  (window.SLK_ANIMATIONS || []).forEach(function (a) {
    if (a.id !== 'vario_roof') return;
    var set = a.set;
    a.set = function (t, parts) { set(t, parts); update(Math.min(Math.max(t, 0), 1)); };
  });
})();
