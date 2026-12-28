/* SLK Explorer: front suspension, subframe, steering, front hubs, wheels and tyres, one clickable part per
   entry of research/front_suspension.json (entries owned by the engine and cabin files are not repeated).
   Load AFTER model.js and the other model_*.js files.
   Metres. +x front, +y up, +z right. Shapes, sizes and routing are illustrative, not measurements. */
(function () {
  'use strict';

  // Old stand-in shapes replaced by the parts below, and what stands for each in the moving systems.
  var REPLACED = {
    control_arm_bushings_front: ['fr_lower_arm_bushing', 'fr_upper_arm_bushing'],
    ext_wheels: ['fr_wheel_front', 'fr_wheel_rear', 'fr_tire_front', 'fr_tire_rear', 'fr_wheel_bolt', 'fr_wheel_center_cap'],
    mech_front_arms: ['fr_lower_arm_left', 'fr_lower_arm_right', 'fr_upper_arm_left', 'fr_upper_arm_right', 'fr_knuckle_left', 'fr_knuckle_right', 'fr_lower_ball_joint', 'fr_upper_ball_joint'],
    mech_front_springs: ['fr_front_spring'],
    mech_front_shocks: ['fr_front_shock'],
    mech_steering_box: ['fr_steering_box', 'fr_steering_coupling'],
    mech_steering_linkage: ['fr_pitman_arm', 'fr_drag_link', 'fr_tie_rod_left', 'fr_tie_rod_right', 'fr_idler_arm', 'fr_steering_damper'],
    mech_ps_pump: ['fr_ps_pump']
  };
  // Stand-ins that hold both axles under one id: only the front half is replaced here.
  var FRONT_HALF = ['sway_bar_bushings', 'mech_sway_bars'];

  function rearBarOwned() {
    return (window.PARTS || []).some(function (q) { return q.id === 'rr_rear_stabilizer_bar'; });
  }
  // every parts file has loaded by now, so this does not depend on their order
  if (rearBarOwned()) window.PARTS = window.PARTS.filter(function (q) { return FRONT_HALF.indexOf(q.id) < 0; });

  function strip(THREE, result) {
    if (!result || !result.parts) return result;
    Object.keys(REPLACED).forEach(function (id) {
      var p = result.parts[id];
      if (!p) return;
      if (p.object && p.object.parent) p.object.parent.remove(p.object);
      delete result.parts[id];
    });
    FRONT_HALF.forEach(function (id) {
      var p = result.parts[id];
      if (!p || !p.object) return;
      if (rearBarOwned()) {                  // the rear file has its own rear bar parts: nothing left to show
        if (p.object.parent) p.object.parent.remove(p.object);
        delete result.parts[id];
        return;
      }
      var front = [];
      p.object.traverse(function (o) {
        if (!o.geometry) return;
        o.geometry.computeBoundingBox();
        var c = o.geometry.boundingBox.getCenter(new THREE.Vector3());
        c.applyQuaternion(o.quaternion).add(o.position);
        if (c.x > 0) front.push(o);
      });
      front.forEach(function (o) { o.parent.remove(o); });
    });
    return result;
  }
  if (typeof window.buildModel === 'function') {
    var base = window.buildModel;
    window.buildModel = function (THREE) {
      var r = strip(THREE, base(THREE));
      // the see-through stand-in wheels and the unclickable front links/axle beam of model.js
      var wheels = r.body && r.body.getObjectByName('wheels');
      if (wheels) wheels.parent.remove(wheels);
      var chassis = r.root && r.root.getObjectByName('chassis');
      if (chassis) {
        var links = chassis.getObjectByName('links');
        if (links) links.visible = false;
        chassis.children.slice().forEach(function (o) {
          if (!o.geometry) return;
          o.geometry.computeBoundingBox();
          var b = o.geometry.boundingBox;
          if ((b.min.x + b.max.x) / 2 + o.position.x > 0.8) chassis.remove(o);
        });
      }
      return r;
    };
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

  /* ------------------------------------------------------------------ geometry */
  window.SLK_MODELS.push(function (THREE) {
    retargetFlows();
    var PI = Math.PI, parts = {}, geos = {};
    var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
    var UP = V(0, 1, 0);
    var COL = {
      arm: [0x51565d, 0.55, 0.5], frame: [0x3f444b, 0.5, 0.6], iron: [0x6f747b, 0.55, 0.55], steel: [0x9aa0a6, 0.75, 0.35],
      alu: [0xaeb4ba, 0.55, 0.45], zinc: [0xc4c2b4, 0.7, 0.4], brass: [0xc0a060, 0.6, 0.4], black: [0x222427, 0.3, 0.55],
      rubber: [0x2b2b2e, 0, 0.9], spring: [0x3d4046, 0.5, 0.45], wheel: [0x1b1c20, 0.6, 0.35], chrome: [0xd5d9dd, 0.85, 0.2],
      white: [0xd8d6cc, 0.1, 0.6], red: [0x8c2f28, 0.3, 0.5], yellow: [0xc9b23a, 0.3, 0.55]
    };
    function geo(key, make) { return geos[key] || (geos[key] = make()); }   // shared geometries
    function cylGeo(r, len, seg) {
      return geo('c' + r + ',' + len + ',' + seg, function () { return new THREE.CylinderGeometry(r, r, len, seg); });
    }

    // part(id, explodeX, explodeY, explodeZ): group with its own materials.
    function part(id, ex, ey, ez) {
      var group = new THREE.Group(), cache = {};
      group.name = 'fr_' + id;
      parts['fr_' + id] = { object: group, explode: V(ex, ey, ez) };
      function mat(n) {
        if (!cache[n]) cache[n] = new THREE.MeshStandardMaterial({ color: COL[n][0], metalness: COL[n][1], roughness: COL[n][2], side: THREE.DoubleSide });
        return cache[n];
      }
      var k = {
        g: group,
        mesh: function (g, n, x, y, z) {
          var m = new THREE.Mesh(g, mat(n));
          m.position.set(x || 0, y || 0, z || 0);
          group.add(m);
          return m;
        },
        box: function (n, sx, sy, sz, x, y, z) {
          return k.mesh(geo('b' + sx + ',' + sy + ',' + sz, function () { return new THREE.BoxGeometry(sx, sy, sz); }), n, x, y, z);
        },
        cyl: function (n, r, len, axis, x, y, z, seg) {
          var m = k.mesh(cylGeo(r, len, seg || 16), n, x, y, z);
          if (axis === 'x') m.rotation.z = -PI / 2; else if (axis === 'z') m.rotation.x = PI / 2;
          return m;
        },
        rod: function (n, a, b, r, seg) {
          var A = V(a[0], a[1], a[2]), d = V(b[0], b[1], b[2]).sub(A);
          var m = k.mesh(cylGeo(r, +d.length().toFixed(4), seg || 10), n);
          m.position.copy(A).addScaledVector(d, 0.5);
          m.quaternion.setFromUnitVectors(UP, d.normalize());
          return m;
        },
        ball: function (n, r, x, y, z) {
          return k.mesh(geo('s' + r, function () { return new THREE.SphereGeometry(r, 12, 8); }), n, x, y, z);
        },
        tube: function (n, pts, r, seg) {
          var c = new THREE.CatmullRomCurve3(pts.map(function (q) { return V(q[0], q[1], q[2]); }), false, 'catmullrom', 0.25);
          return k.mesh(new THREE.TubeGeometry(c, seg || pts.length * 8, r, 8, false), n);
        },
        ring: function (n, R, r, axis, x, y, z) {
          var m = k.mesh(geo('t' + R + ',' + r, function () { return new THREE.TorusGeometry(R, r, 8, 24); }), n, x, y, z);
          if (axis === 'x') m.rotation.y = PI / 2; else if (axis === 'y') m.rotation.x = PI / 2;
          return m;
        },
        // surface of revolution; profile [[radius, along]]
        lathe: function (n, prof, axis, x, y, z, seg) {
          var g = geo('l' + JSON.stringify(prof) + (seg || 24), function () {
            return new THREE.LatheGeometry(prof.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), seg || 24);
          });
          var m = k.mesh(g, n, x, y, z);
          if (axis === 'x') m.rotation.z = -PI / 2; else if (axis === 'z') m.rotation.x = PI / 2;
          return m;
        },
        washer: function (n, ro, ri, t, axis, x, y, z) {
          return k.lathe(n, [[ri, -t / 2], [ro, -t / 2], [ro, t / 2], [ri, t / 2], [ri, -t / 2]], axis, x, y, z);
        },
        // hex nut or bolt head
        hex: function (n, r, t, axis, x, y, z) { return k.cyl(n, r, t, axis, x, y, z, 6); }
      };
      return k;
    }
    var S = [-1, 1], k;
    function side(s) { return s < 0 ? 'left' : 'right'; }

    var HY = 0.31;                                   // front wheel axis height used by the brake models
    var LOW_F = [1.38, 0.24, 0.36], LOW_R = [1.07, 0.24, 0.36], LBJ = [1.2, 0.21, 0.585];
    var UP_F = [1.31, 0.57, 0.47], UP_R = [1.07, 0.57, 0.47], UBJ = [1.2, 0.55, 0.62];
    function m(p, s) { return [p[0], p[1], s * p[2]]; }

    /* ---------------- crossmember (front axle carrier) */
    k = part('crossmember', 0, -0.85, 0);
    [1.10, 1.17].forEach(function (x) {
      // ends run into the side rails below the compressor (left) and regulator (right)
      k.tube('frame', [[x, 0.252, -0.318], [x, 0.215, -0.285], [x, 0.175, -0.19], [x, 0.18, 0.13], [x, 0.195, 0.21], [x, 0.225, 0.265], [x, 0.255, 0.318]], 0.022, 40);
    });
    k.box('frame', 0.10, 0.008, 0.24, 1.135, 0.17, 0);
    S.forEach(function (s) {
      k.tube('frame', [[1.45, 0.295, s * 0.335], [1.38, 0.29, s * 0.325], [1.31, 0.248, s * 0.318], [1.22, 0.235, s * 0.315], [1.13, 0.262, s * 0.305], [1.06, 0.30, s * 0.315], [1.00, 0.31, s * 0.33], [0.965, 0.31, s * 0.338]], 0.026, 24);
      k.box('frame', 0.108, 0.014, 0.075, 1.118, 0.284, s * 0.275);            // engine mount pad
      [LOW_F, LOW_R].forEach(function (p) {                                    // clevis ears for the lower arm
        [-0.036, 0.036].forEach(function (dx) { k.box('frame', 0.008, 0.075, 0.07, p[0] + dx, p[1] + 0.008, s * (p[2] - 0.008)); });
      });
      [[1.43, 0.32], [0.97, 0.33]].forEach(function (q) {                     // body bolts
        k.washer('zinc', 0.024, 0.009, 0.006, 'y', q[0], q[1], s * 0.34);
        k.hex('steel', 0.013, 0.012, 'y', q[0], q[1] + 0.008, s * 0.34);
      });
    });

    /* ---------------- lower control arms, bushes, cam bolts, lower ball joints */
    S.forEach(function (s) {
      k = part('lower_arm_' + side(s), 0.1, -0.45, s * 0.45);
      [LOW_F, LOW_R].forEach(function (p) {
        k.washer('arm', 0.040, 0.030, 0.042, 'x', p[0], p[1], s * p[2]);
        var mid = [(p[0] + 1.2) / 2 + (p[0] > 1.2 ? -0.01 : 0.01), 0.213, s * 0.51];
        k.tube('arm', [[p[0], p[1] - 0.008, s * (p[2] + 0.035)], mid, m(LBJ, s)], 0.025, 14);
      });
      k.washer('arm', 0.078, 0.036, 0.012, 'y', 1.2, 0.215, s * 0.49);       // spring seat
      k.ring('arm', 0.070, 0.008, 'y', 1.2, 0.222, s * 0.49);
      k.tube('arm', [[1.29, 0.214, s * 0.49], [1.2, 0.205, s * 0.425], [1.11, 0.214, s * 0.49]], 0.016, 10);
      k.box('arm', 0.05, 0.035, 0.07, 1.12, 0.215, s * 0.545);               // shock eye lug
      k.washer('arm', 0.034, 0.022, 0.028, 'y', LBJ[0], LBJ[1], s * LBJ[2]);  // ball joint bore
    });

    k = part('lower_arm_bushing', 0.1, -0.75, 0);
    S.forEach(function (s) {
      [LOW_F, LOW_R].forEach(function (p) {
        k.lathe('rubber', [[0.011, -0.030], [0.036, -0.030], [0.0288, -0.020], [0.0288, 0.020], [0.036, 0.030], [0.011, 0.030], [0.011, -0.030]], 'x', p[0], p[1], s * p[2]);
        k.washer('steel', 0.011, 0.007, 0.066, 'x', p[0], p[1], s * p[2]);
      });
    });

    k = part('lower_arm_pivot_bolt', 0.1, -1.05, 0);
    S.forEach(function (s) {
      [LOW_F, LOW_R].forEach(function (p) {
        var y = p[1], z = s * p[2];
        k.cyl('zinc', 0.0065, 0.105, 'x', p[0], y, z, 10);
        k.hex('brass', 0.0125, 0.012, 'x', p[0] + 0.052, y, z);
        k.cyl('brass', 0.019, 0.005, 'x', p[0] + 0.043, y + 0.006, z);        // eccentric washer
        k.cyl('brass', 0.019, 0.005, 'x', p[0] - 0.043, y + 0.006, z);
        k.hex('steel', 0.012, 0.012, 'x', p[0] - 0.052, y, z);
      });
    });

    k = part('lower_ball_joint', 0.2, -0.6, 0);
    S.forEach(function (s) {
      var z = s * LBJ[2];
      k.cyl('iron', 0.022, 0.034, 'y', 1.2, 0.208, z);
      k.lathe('rubber', [[0.022, 0], [0.026, 0.008], [0.014, 0.022], [0.009, 0.024]], 'y', 1.2, 0.226, z);
      k.cyl('steel', 0.008, 0.045, 'y', 1.2, 0.258, z, 10);
      k.hex('zinc', 0.015, 0.012, 'y', 1.2, 0.276, z);
    });

    /* ---------------- upper arms, bushes, bolts, ball joints */
    S.forEach(function (s) {
      k = part('upper_arm_' + side(s), 0.05, 0.55, s * 0.55);
      [UP_F, UP_R].forEach(function (p) {
        k.washer('arm', 0.027, 0.020, 0.038, 'x', p[0], p[1], s * p[2]);
        k.tube('arm', [[p[0], p[1], s * (p[2] + 0.022)], [(p[0] + 1.2) / 2, 0.565, s * 0.56], [1.2 + (p[0] > 1.2 ? 0.012 : -0.012), 0.556, s * 0.61]], 0.015, 12);
      });
      k.tube('arm', [[1.262, 0.565, s * 0.545], [1.138, 0.565, s * 0.545]], 0.009, 4);
      k.cyl('arm', 0.026, 0.022, 'y', UBJ[0], UBJ[1] + 0.004, s * UBJ[2]);
    });

    k = part('upper_arm_bushing', 0.05, 0.85, 0);
    S.forEach(function (s) {
      [UP_F, UP_R].forEach(function (p) {
        k.lathe('rubber', [[0.008, -0.025], [0.025, -0.025], [0.0188, -0.018], [0.0188, 0.018], [0.025, 0.025], [0.008, 0.025], [0.008, -0.025]], 'x', p[0], p[1], s * p[2]);
      });
    });

    k = part('upper_arm_bolt', -0.45, 0.6, 0);
    S.forEach(function (s) {
      var y = UP_F[1], z = s * UP_F[2];
      k.cyl('zinc', 0.006, 0.31, 'x', 1.19, y, z, 10);
      k.hex('brass', 0.012, 0.012, 'x', 1.35, y, z);
      k.hex('steel', 0.012, 0.012, 'x', 1.035, y, z);
      k.washer('zinc', 0.016, 0.006, 0.003, 'x', 1.342, y, z);
    });

    k = part('upper_ball_joint', 0.05, 0.75, 0);
    S.forEach(function (s) {
      var z = s * UBJ[2];
      k.ball('iron', 0.017, 1.2, 0.548, z);
      k.lathe('rubber', [[0.007, 0], [0.018, 0.004], [0.020, 0.018], [0.015, 0.024]], 'y', 1.2, 0.516, z);
      k.cyl('steel', 0.007, 0.045, 'y', 1.2, 0.51, z, 10);
      k.hex('zinc', 0.012, 0.010, 'y', 1.2, 0.488, z);
    });

    /* ---------------- spring, pad, shock, mounts, bump stop */
    k = part('front_spring', 0, 0.85, 0);
    S.forEach(function (s) {
      var pts = [], turns = 7, n = turns * 12;
      for (var i = 0; i <= n; i++) {
        var t = i / n, a = t * turns * PI * 2;
        pts.push([1.2 + 0.048 * Math.cos(a), 0.232 + 0.374 * t, s * (0.49 - 0.018 * t) + 0.048 * Math.sin(a)]);
      }
      k.tube('spring', pts, 0.0068, turns * 16);
    });

    k = part('spring_pad', 0, 1.2, 0);
    S.forEach(function (s) {
      k.lathe('rubber', [[0.028, -0.012], [0.060, -0.012], [0.064, -0.004], [0.052, 0.004], [0.052, 0.020], [0.034, 0.024], [0.028, -0.012]], 'y', 1.2, 0.622, s * 0.471);
    });

    k = part('front_shock', 0.42, 0.95, 0);
    S.forEach(function (s) {
      k.washer('iron', 0.021, 0.010, 0.040, 'x', 1.12, 0.245, s * 0.535);
      k.rod('black', [1.12, 0.262, s * 0.535], [1.128, 0.55, s * 0.55], 0.028, 14);
      k.rod('chrome', [1.128, 0.55, s * 0.55], [1.136, 0.835, s * 0.55], 0.010);
      k.cyl('zinc', 0.010, 0.085, 'x', 1.12, 0.245, s * 0.535, 8);             // lower bolt
      k.hex('zinc', 0.015, 0.010, 'x', 1.165, 0.245, s * 0.535);
      k.cyl('frame', 0.047, 0.006, 'y', 1.1345, 0.79, s * 0.551);              // body tower plate (context)
    });

    k = part('front_shock_mount', 0.42, 1.35, 0);
    S.forEach(function (s) {
      [0.778, 0.802].forEach(function (y) {
        k.lathe('rubber', [[0.011, -0.008], [0.026, -0.008], [0.030, 0], [0.026, 0.008], [0.011, 0.008], [0.011, -0.008]], 'y', 1.1345, y, s * 0.551);
      });
      [0.767, 0.813].forEach(function (y) { k.washer('zinc', 0.031, 0.011, 0.003, 'y', 1.1345, y, s * 0.551); });
      k.hex('steel', 0.014, 0.012, 'y', 1.1355, 0.822, s * 0.55);
    });

    k = part('front_bump_stop', 0.65, 1.1, 0);
    S.forEach(function (s) {
      k.lathe('yellow', [[0.012, 0], [0.026, 0.006], [0.023, 0.025], [0.027, 0.04], [0.022, 0.065], [0.012, 0.065]], 'y', 1.131, 0.665, s * 0.553);
    });

    /* ---------------- stabiliser bar */
    var BAR = [[1.22, 0.228, -0.55], [1.30, 0.258, -0.53], [1.40, 0.28, -0.50], [1.48, 0.28, -0.40], [1.48, 0.28, -0.30], [1.48, 0.28, 0.30], [1.48, 0.28, 0.40], [1.40, 0.28, 0.50], [1.30, 0.258, 0.53], [1.22, 0.228, 0.55]];
    var ARMB = [1.30, 0.258, 0.53], FRAMEB = 0.30;
    var yawArm = Math.atan2(-0.03, -0.10);                                     // bar direction at the arm bush
    k = part('stabilizer_bar', 0.75, -0.55, 0);
    k.tube('black', BAR, 0.012, 72);

    function barBush(k, s, atArm) {
      var g = new THREE.Group();
      if (atArm) { g.position.set(ARMB[0], ARMB[1], s * ARMB[2]); g.rotation.y = s * yawArm + (s < 0 ? PI : 0); }
      else g.position.set(1.48, 0.28, s * FRAMEB);
      k.g.add(g);
      return g;
    }
    k = part('stabilizer_bush_frame', 1.0, -0.55, 0);
    S.forEach(function (s) {
      k.lathe('rubber', [[0.012, -0.024], [0.027, -0.024], [0.023, -0.016], [0.023, 0.016], [0.027, 0.024], [0.012, 0.024], [0.012, -0.024]], 'z', 1.48, 0.28, s * FRAMEB);
    });
    k = part('stabilizer_bush_arm', 0.9, -0.8, 0);
    S.forEach(function (s) {
      var g = barBush(k, s, true);
      var b = k.lathe('rubber', [[0.012, -0.022], [0.026, -0.022], [0.022, -0.014], [0.022, 0.014], [0.026, 0.022], [0.012, 0.022], [0.012, -0.022]], 'x', 0, 0, 0);
      g.add(b);
    });
    function clamp(k, g, along) {                                              // U strap with two bolt ears
      var strap = k.ring('zinc', 0.026, 0.005, along, 0, 0, 0);
      strap.scale.z = 3;
      g.add(strap);
      [-1, 1].forEach(function (d) {
        var ex = along === 'z' ? d * 0.038 : 0, ez = along === 'x' ? d * 0.038 : 0;
        g.add(k.box('zinc', 0.026, 0.006, 0.026, ex, 0.024, ez));
        g.add(k.hex('steel', 0.009, 0.010, 'y', ex, 0.031, ez));
      });
    }
    k = part('stabilizer_clamp_frame', 1.2, -0.35, 0);
    S.forEach(function (s) { clamp(k, barBush(k, s, false), 'z'); });
    k = part('stabilizer_clamp_arm', 1.05, -0.95, 0);
    S.forEach(function (s) { clamp(k, barBush(k, s, true), 'x'); });

    S.forEach(function (s) {
      k = part('stabilizer_lever_' + side(s), 0.55, -0.8, s * 0.5);
      k.rod('zinc', [1.30, 0.245, s * 0.53], [1.205, 0.195, s * 0.545], 0.009);
      k.rod('zinc', [1.27, 0.252, s * 0.522], [1.175, 0.20, s * 0.525], 0.007);
      k.box('zinc', 0.05, 0.008, 0.05, 1.19, 0.192, s * 0.535);
      k.box('zinc', 0.045, 0.008, 0.045, ARMB[0], 0.232, s * 0.53);
    });
    k = part('stabilizer_mount_plate', 0.3, -1.05, 0);
    S.forEach(function (s) {
      k.box('iron', 0.07, 0.006, 0.065, 1.19, 0.182, s * 0.535);
      [-0.022, 0.022].forEach(function (d) { k.hex('steel', 0.008, 0.010, 'y', 1.19 + d, 0.174, s * 0.535); });
    });

    /* ---------------- knuckles */
    S.forEach(function (s) {
      k = part('knuckle_' + side(s), 0.2, 0, s * 0.62);
      function z(v) { return s * v; }
      k.tube('iron', [[1.2, 0.245, z(LBJ[2])], [1.188, 0.31, z(0.602)], [1.22, 0.42, z(0.592)], [1.218, 0.466, z(0.592)], [1.2, 0.49, z(0.612)]], 0.024, 14);
      k.cyl('iron', 0.018, 0.035, 'y', 1.2, 0.488, z(0.62));                   // upper eye
      k.cyl('iron', 0.022, 0.035, 'y', 1.2, 0.255, z(LBJ[2]));                 // lower eye
      k.cyl('iron', 0.042, 0.022, 'z', 1.2, HY, z(0.622));                     // spindle flange
      k.cyl('steel', 0.0170, 0.04, 'z', 1.2, HY, z(0.651));                    // kingpin, inner seat
      k.cyl('steel', 0.0106, 0.07, 'z', 1.2, HY, z(0.70));                      // outer seat and thread
      k.rod('iron', [1.19, 0.30, z(0.595)], [1.075, 0.285, z(0.588)], 0.017);   // steering arm, inboard of the splash shield
      k.cyl('iron', 0.020, 0.026, 'y', 1.075, 0.285, z(0.59));
    });

    /* ---------------- hubs, bearings, seal, nut, cap (axis along z) */
    function hubSet(id, ex, ey, fn) { var h = part(id, ex, ey, 0); S.forEach(function (s) { fn(h, s); }); }
    function along(h, n, prof, s, z) {                                         // lathe with +along = outboard
      var o = h.lathe(n, prof, 'z', 1.2, HY, s * z, 28);
      if (s < 0) o.rotation.x = -PI / 2;
      return o;
    }
    hubSet('hub_seal', 0.42, 0.55, function (h, s) {
      along(h, 'red', [[0.019, -0.005], [0.031, -0.005], [0.031, 0.004], [0.022, 0.006], [0.019, -0.005]], s, 0.639);
    });
    function bearing(h, s, z, ro, ri) {
      var rc = (ro + ri) / 2;
      along(h, 'chrome', [[ro - 0.004, -0.0085], [ro, -0.0085], [ro, 0.0085], [ro - 0.001, 0.0085], [ro - 0.004, -0.0085]], s, z);
      along(h, 'steel', [[ri, -0.0085], [ri + 0.004, -0.0085], [ri + 0.002, 0.0085], [ri, 0.0085], [ri, -0.0085]], s, z);
      for (var i = 0; i < 12; i++) {
        var a = i * PI / 6;
        h.cyl('zinc', 0.0036, 0.012, 'z', 1.2 + rc * Math.cos(a), HY + rc * Math.sin(a), s * z, 6);
      }
    }
    hubSet('bearing_inner', 0.6, 0.55, function (h, s) { bearing(h, s, 0.653, 0.030, 0.0175); });
    hubSet('front_hub', 0.8, 0.55, function (h, s) {
      along(h, 'iron', [[0.031, -0.026], [0.040, -0.026], [0.040, 0.008], [0.074, 0.016], [0.074, 0.028], [0.036, 0.028], [0.024, 0.040], [0.023, 0.020], [0.031, -0.026]], s, 0.67);
      h.ring('steel', 0.047, 0.004, 'z', 1.2, HY, s * 0.649);                  // toothed rotor for the speed sensor
      for (var i = 0; i < 24; i++) {
        var a = i * PI / 12;
        h.box('steel', 0.004, 0.004, 0.008, 1.2 + 0.052 * Math.cos(a), HY + 0.052 * Math.sin(a), s * 0.649);
      }
      for (var j = 0; j < 5; j++) {                                            // wheel bolt bosses, 112 mm circle
        var b = j * PI * 2 / 5 + PI / 2;
        h.cyl('zinc', 0.009, 0.006, 'z', 1.2 + 0.056 * Math.cos(b), HY + 0.056 * Math.sin(b), s * 0.701, 8);
      }
    });
    hubSet('bearing_outer', 1.0, 0.55, function (h, s) { bearing(h, s, 0.699, 0.0226, 0.011); });
    hubSet('clamp_nut', 1.15, 0.55, function (h, s) {
      h.cyl('zinc', 0.018, 0.013, 'z', 1.2, HY, s * 0.716, 14);
      h.box('zinc', 0.012, 0.012, 0.012, 1.2, HY + 0.02, s * 0.716);
      h.cyl('black', 0.0035, 0.016, 'x', 1.2, HY + 0.021, s * 0.716, 6);
    });
    hubSet('grease_cap', 1.3, 0.55, function (h, s) {
      along(h, 'alu', [[0, 0.022], [0.020, 0.020], [0.024, 0.012], [0.024, -0.006], [0.027, -0.008]], s, 0.720);
    });

    /* ---------------- steering */
    // Centre link behind the axle line, under the stepped part of the oil pan, just ahead of its deep rear sump;
    // the damper lies alongside it. Keep in step with the oil pan in model_engine.js.
    var LX = 0.985, LY = 0.242, DX = 0.933;
    k = part('steering_box', 0, 0.8, -0.8);
    k.box('iron', 0.13, 0.095, 0.10, 1.02, 0.395, -0.45);
    k.cyl('iron', 0.042, 0.06, 'y', 1.02, 0.34, -0.45);
    k.cyl('alu', 0.046, 0.022, 'y', 1.02, 0.455, -0.45);
    k.rod('iron', [0.99, 0.43, -0.444], [0.945, 0.458, -0.437], 0.024, 14);
    k.rod('steel', [0.96, 0.449, -0.439], [0.915, 0.475, -0.433], 0.010);      // input shaft
    k.cyl('steel', 0.014, 0.046, 'y', 1.02, 0.295, -0.45);                     // output (sector) shaft
    [[-0.045, -0.028], [-0.045, 0.028], [0.045, -0.028], [0.045, 0.028]].forEach(function (q) {
      k.hex('steel', 0.009, 0.012, 'z', 1.02 + q[0], 0.395 + q[1], -0.507);
    });

    k = part('steering_box_seal', -0.25, 0.3, -0.8);
    k.washer('red', 0.028, 0.0145, 0.008, 'y', 1.02, 0.305, -0.45);
    k.ring('steel', 0.024, 0.0022, 'y', 1.02, 0.299, -0.45);

    k = part('steering_coupling', -0.45, 0.8, -0.8);
    var cp = new THREE.Group(); cp.position.set(0.902, 0.482, -0.4315); cp.rotation.set(0, 0.12, -0.53); k.g.add(cp);
    cp.add(k.cyl('rubber', 0.033, 0.018, 'x', 0, 0, 0));
    cp.add(k.cyl('steel', 0.015, 0.02, 'x', 0.018, 0, 0, 10));
    cp.add(k.cyl('steel', 0.015, 0.02, 'x', -0.018, 0, 0, 10));
    [0, 1, 2, 3].forEach(function (i) {
      var a = i * PI / 2 + PI / 4;
      cp.add(k.hex('zinc', 0.0065, 0.026, 'x', 0, 0.021 * Math.cos(a), 0.021 * Math.sin(a)));
    });

    k = part('pitman_arm', -0.1, -0.35, -0.75);
    k.cyl('iron', 0.026, 0.028, 'y', 1.02, 0.291, -0.45);
    k.rod('iron', [1.02, 0.289, -0.45], [LX, 0.272, -0.39], 0.016);
    k.cyl('iron', 0.018, 0.024, 'y', LX, 0.268, -0.39);
    k.hex('zinc', 0.010, 0.064, 'x', 1.035, 0.291, -0.45);                     // clamp bolt

    function joint(k, x, y, z) {
      k.ball('iron', 0.019, x, y, z);
      k.lathe('rubber', [[0.009, 0], [0.018, 0.004], [0.012, 0.017]], 'y', x, y + 0.006, z);
      k.cyl('steel', 0.0065, 0.022, 'y', x, y + 0.028, z, 8);
      k.hex('zinc', 0.011, 0.009, 'y', x, y + 0.035, z);
    }
    k = part('drag_link', -0.45, -0.35, 0);
    k.rod('steel', [LX, LY, -0.39], [LX, LY, 0.39], 0.015);
    S.forEach(function (s) {
      joint(k, LX, LY, s * 0.39);
      joint(k, LX, LY, s * 0.33);                                         // inner tie rod joint, part of the drag link
    });

    S.forEach(function (s) {
      k = part('tie_rod_' + side(s), -0.15, -0.35, s * 0.55);
      var a = [LX, LY, s * 0.33], b = [1.075, 0.285, s * 0.59];
      function at(t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
      k.rod('steel', at(0.06), at(0.62), 0.010);
      k.rod('zinc', at(0.60), at(0.74), 0.015, 8);                             // clamping ring
      k.rod('steel', at(0.72), b, 0.011);
      joint(k, b[0], b[1], b[2]);
    });

    k = part('idler_arm', -0.1, -0.5, 0.75);
    k.box('iron', 0.07, 0.085, 0.022, 1.025, 0.33, 0.484);                     // bracket on the frame rail
    k.box('iron', 0.05, 0.016, 0.05, 1.02, 0.352, 0.46);
    k.box('iron', 0.05, 0.016, 0.05, 1.02, 0.300, 0.46);
    k.cyl('steel', 0.008, 0.075, 'y', 1.02, 0.326, 0.45, 10);                  // pivot bolt
    k.hex('zinc', 0.014, 0.012, 'y', 1.02, 0.368, 0.45);
    k.cyl('iron', 0.020, 0.026, 'y', 1.02, 0.290, 0.45);
    k.rod('iron', [1.02, 0.287, 0.45], [LX, 0.272, 0.39], 0.016);
    k.cyl('iron', 0.018, 0.024, 'y', LX, 0.268, 0.39);

    k = part('idler_arm_bushing', -0.1, 0.3, 0.75);
    k.washer('rubber', 0.023, 0.009, 0.026, 'y', 1.02, 0.326, 0.45);
    k.washer('brass', 0.028, 0.009, 0.004, 'y', 1.02, 0.340, 0.45);

    k = part('idler_heat_shield', 0.25, -0.65, 0.75);
    var hs = k.mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.09, 14, 1, true, PI * 0.62, PI * 0.76), 'alu', 1.02, 0.325, 0.46);
    hs.rotation.x = PI / 2;
    k.box('alu', 0.02, 0.05, 0.004, 1.064, 0.335, 0.43);
    k.hex('zinc', 0.007, 0.008, 'z', 1.064, 0.352, 0.425);

    k = part('steering_damper', -0.7, -0.4, 0);
    k.rod('black', [DX, LY, 0.04], [DX, LY, 0.31], 0.022, 14);
    k.rod('chrome', [DX, LY, -0.09], [DX, LY, 0.04], 0.010);
    [-0.09, 0.325].forEach(function (z) {
      k.washer('rubber', 0.017, 0.007, 0.022, 'y', DX, LY, z);
      k.hex('zinc', 0.010, 0.040, 'y', DX, LY, z);
    });
    k.box('iron', LX - DX + 0.01, 0.008, 0.02, (LX + DX) / 2, LY - 0.017, -0.09); // lug on the drag link
    k.box('iron', 0.03, 0.05, 0.02, DX, LY + 0.03, 0.335);                     // body bracket

    /* ---------------- power steering hydraulics */
    k = part('ps_pump', 0.55, 0.35, -0.75);
    k.cyl('iron', 0.050, 0.095, 'x', 1.30, 0.51, -0.25, 18);
    k.cyl('alu', 0.056, 0.022, 'x', 1.342, 0.51, -0.25, 18);
    k.cyl('steel', 0.011, 0.04, 'x', 1.37, 0.51, -0.25, 10);                   // drive shaft (pulley belongs to the engine set)
    // reservoir: squarish black tank with rounded corners, filler neck on top
    (function () {
      var w = 0.044, c = 0.018, sh = new THREE.Shape();
      sh.moveTo(-w + c, -w); sh.lineTo(w - c, -w); sh.quadraticCurveTo(w, -w, w, -w + c);
      sh.lineTo(w, w - c); sh.quadraticCurveTo(w, w, w - c, w); sh.lineTo(-w + c, w);
      sh.quadraticCurveTo(-w, w, -w, w - c); sh.lineTo(-w, -w + c); sh.quadraticCurveTo(-w, -w, -w + c, -w);
      var geo = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelOffset: -0.006, bevelSegments: 2 });
      geo.rotateX(-Math.PI / 2); geo.translate(1.28, 0.556, -0.272);
      k.mesh(geo, 'black');
    })();

    k = part('ps_reservoir_cap', 0.55, 0.65, -0.75);
    k.cyl('black', 0.024, 0.018, 'y', 1.28, 0.644, -0.272, 18);
    for (var lobe = 0; lobe < 6; lobe++) { var la = lobe * Math.PI / 3; k.cyl('black', 0.009, 0.016, 'y', 1.28 + Math.cos(la) * 0.025, 0.644, -0.272 + Math.sin(la) * 0.025, 10); }
    k.cyl('black', 0.012, 0.004, 'y', 1.28, 0.655, -0.272, 16);
    k.rod('yellow', [1.28, 0.636, -0.272], [1.28, 0.572, -0.272], 0.003, 6);   // dipstick

    function hose(k, pts, r) {
      k.tube('rubber', pts, r, pts.length * 8);
      [pts[0], pts[pts.length - 1]].forEach(function (p) { k.ball('zinc', r * 1.5, p[0], p[1], p[2]); });
    }
    k = part('ps_pressure_hose', 0.3, 0.55, -1.0);
    hose(k, [[1.255, 0.50, -0.27], [1.20, 0.47, -0.36], [1.12, 0.45, -0.44], [1.075, 0.42, -0.45]], 0.011);
    k = part('ps_return_hose_lower', 0.5, -0.35, -1.0);
    hose(k, [[1.06, 0.385, -0.49], [1.15, 0.33, -0.52], [1.35, 0.27, -0.48], [1.54, 0.235, -0.38]], 0.012);
    k = part('ps_cooler_tube', 0.95, -0.35, 0);
    k.tube('steel', [[1.54, 0.235, -0.38], [1.575, 0.235, -0.20], [1.575, 0.235, 0.18], [1.60, 0.245, 0.21], [1.615, 0.255, 0.16], [1.61, 0.262, -0.20], [1.58, 0.265, -0.34]], 0.007, 56);
    [-0.2, 0.12].forEach(function (z) { k.box('zinc', 0.05, 0.035, 0.008, 1.595, 0.25, z); });
    k = part('ps_return_hose_upper', 0.75, 0.35, -0.8);
    hose(k, [[1.58, 0.265, -0.34], [1.52, 0.38, -0.36], [1.42, 0.54, -0.33], [1.34, 0.59, -0.29], [1.315, 0.59, -0.275]], 0.012);

    /* ---------------- wheels, tyres, bolts, caps, valves. Local +z is outboard, origin at the wheel centre. */
    var WHEELS = [
      { x: 1.2, z: 0.744, w: 0.1778, tw: 0.205, R: 0.316, front: true },
      { x: -1.2, z: 0.7425, w: 0.2032, tw: 0.225, R: 0.3155, front: false }
    ];
    var FACE = -0.02;                                                          // wheel mounting flange
    function corner(k, a, s) {
      var g = new THREE.Group();
      g.position.set(a.x, a.R, s * a.z);
      if (s < 0) g.rotation.y = PI;
      k.g.add(g);
      return g;
    }
    function tyre(id, a, ex) {
      var k = part(id, ex, 0.25, 0), h = a.tw / 2, R = a.R;
      S.forEach(function (s) {
        var g = corner(k, a, s);
        g.add(k.lathe('rubber', [[0.205, -h * 0.82], [0.235, -h * 0.96], [0.27, -h], [R - 0.014, -h * 0.93], [R - 0.003, -h * 0.75], [R, -h * 0.6], [R, h * 0.6], [R - 0.003, h * 0.75], [R - 0.014, h * 0.93], [0.27, h], [0.235, h * 0.96], [0.205, h * 0.82]], 'z', 0, 0, 0, 40));
        [-0.4, 0, 0.4].forEach(function (f) { g.add(k.ring('black', R, 0.0022, 'z', 0, 0, h * f)); });
      });
    }
    var spoke = null;
    function wheel(id, a, ex) {
      var k = part(id, ex, 0.25, 0), h = a.w / 2;
      spoke = spoke || (function () {
        var sh = new THREE.Shape();
        sh.moveTo(-0.03, 0.098); sh.lineTo(0.03, 0.098); sh.lineTo(0.03, 0.197); sh.lineTo(-0.03, 0.197); sh.closePath();
        return new THREE.ExtrudeGeometry(sh, { depth: 0.016, bevelEnabled: false });
      })();
      var zf = h - 0.022; // the measured wheel face is nearly flush with the rim
      S.forEach(function (s) {
        var g = corner(k, a, s);
        // barrel with flanges, then the centre disc with its bolt holes and the seven spokes
        g.add(k.lathe('wheel', [[0.214, -h - 0.004], [0.214, -h + 0.004], [0.198, -h + 0.012], [0.186, -0.02], [0.190, h - 0.02], [0.205, h - 0.004], [0.214, h], [0.214, h + 0.004], [0.198, h + 0.004], [0.190, h - 0.014]], 'z', 0, 0, 0, 40));
        g.add(k.lathe('wheel', [[0.033, FACE], [0.072, FACE], [0.107, zf - 0.016], [0.105, zf], [0.033, zf], [0.033, FACE]], 'z', 0, 0, 0, 28));
        for (var i = 0; i < 7; i++) {
          var sp = k.mesh(spoke, 'wheel', 0, 0, zf - 0.016);
          sp.rotation.set(0, 0, i * PI * 2 / 7 - s * 0.279); // parked angle
          g.add(sp);
        }
        g.add(k.ring('wheel', 0.194, 0.008, 'z', 0, 0, zf - 0.002));
        g.add(k.rod('wheel', [0, 0.194, zf], [0, 0.210, h], 0.006));
      });
    }
    wheel('wheel_front', WHEELS[0], 0.95);
    wheel('wheel_rear', WHEELS[1], -0.95);
    tyre('tire_front', WHEELS[0], 1.6);
    tyre('tire_rear', WHEELS[1], -1.6);

    function everyCorner(fn) { WHEELS.forEach(function (a) { S.forEach(function (s) { fn(a, s); }); }); }
    k = part('wheel_bolt', 0, 0.75, 0);
    everyCorner(function (a, s) {
      var g = corner(k, a, s);
      for (var i = 0; i < 5; i++) {
        var t = i * PI * 2 / 5 + PI / 2, x = 0.056 * Math.cos(t), y = 0.056 * Math.sin(t);
        g.add(k.hex('black', 0.0105, 0.012, 'z', x, y, a.w / 2 - 0.027));
        g.add(k.cyl('zinc', 0.006, 0.042, 'z', x, y, a.w / 2 - 0.055, 8));
      }
    });
    k = part('wheel_center_cap', 0, 1.0, 0);
    everyCorner(function (a, s) {
      var g = corner(k, a, s);
      var cz = a.w / 2 - 0.018; // silver cap with ring and star
      g.add(k.cyl('zinc', 0.037, 0.01, 'z', 0, 0, cz, 28));
      g.add(k.ring('chrome', 0.028, 0.003, 'z', 0, 0, cz + 0.006));
      [0, 1, 2].forEach(function (n) {
        var t = n * PI * 2 / 3;
        g.add(k.rod('chrome', [0, 0, cz + 0.006], [-Math.sin(t) * 0.027, Math.cos(t) * 0.027, cz + 0.006], 0.0028, 4));
      });
    });
    function valve(id, ey, fn) {
      var k = part(id, 0, ey, 0);
      everyCorner(function (a, s) {
        var g = corner(k, a, s), t = -PI / 2 + PI / 7;
        fn(k, g, 0.193 * Math.cos(t), 0.193 * Math.sin(t), a.w / 2 - 0.016);
      });
    }
    valve('tire_valve', 1.2, function (k, g, x, y, z) {
      g.add(k.cyl('rubber', 0.007, 0.028, 'z', x, y, z, 8));
      g.add(k.cyl('brass', 0.0035, 0.016, 'z', x, y, z + 0.021, 8));
    });
    valve('tire_valve_cap', 1.4, function (k, g, x, y, z) { g.add(k.cyl('black', 0.0055, 0.011, 'z', x, y, z + 0.033, 8)); });

    /* ---------------- spare wheel in the trunk floor, lying flat (position approximate) */
    var SP = [-1.56, 0.39, 0]; // under the trunk floor panel
    k = part('spare_wheel', -0.45, 1.25, 0);
    k.lathe('iron', [[0.192, -0.057], [0.200, -0.050], [0.174, -0.035], [0.174, 0.035], [0.200, 0.050], [0.192, 0.057]], 'y', SP[0], SP[1], SP[2], 28);
    k.lathe('yellow', [[0.033, 0.012], [0.082, 0.014], [0.120, -0.012], [0.176, 0.004]], 'y', SP[0], SP[1], SP[2], 28);
    k = part('spare_tire', -0.45, 1.65, 0);
    k.lathe('rubber', [[0.194, -0.052], [0.230, -0.070], [0.268, -0.064], [0.280, -0.040], [0.280, 0.040], [0.268, 0.064], [0.230, 0.070], [0.194, 0.052]], 'y', SP[0], SP[1], SP[2], 32);
    k = part('spare_wheel_bolt', -0.45, 2.0, 0);
    [0, 1, 2].forEach(function (i) {
      var t = i * PI * 2 / 3, x = SP[0] + 0.056 * Math.cos(t), z = SP[2] + 0.056 * Math.sin(t);
      k.hex('brass', 0.0105, 0.016, 'y', x, SP[1] + 0.045, z);
      k.cyl('brass', 0.006, 0.032, 'y', x, SP[1] + 0.022, z, 8);
    });

    Object.keys(parts).forEach(function (id) { bake(parts[id].object); });
    return { parts: parts };

    // One mesh per material in each part, to keep the phone's draw calls down.
    function bake(group) {
      group.updateMatrixWorld(true);
      var byMat = new Map(), made = [];
      group.traverse(function (o) {
        if (!o.isMesh) return;
        if (!byMat.has(o.material)) byMat.set(o.material, []);
        byMat.get(o.material).push(o);
      });
      byMat.forEach(function (list, material) {
        var pos = [], nor = [], idx = [], base = 0, v = V(0, 0, 0), nm = new THREE.Matrix3();
        list.forEach(function (o) {
          var g = o.geometry, P = g.attributes.position, N = g.attributes.normal, i;
          nm.getNormalMatrix(o.matrixWorld);
          for (i = 0; i < P.count; i++) {
            v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); pos.push(v.x, v.y, v.z);
            v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z);
          }
          if (g.index) for (i = 0; i < g.index.count; i++) idx.push(base + g.index.getX(i));
          else for (i = 0; i < P.count; i++) idx.push(base + i);
          base += P.count;
        });
        var out = new THREE.BufferGeometry();
        out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
        out.setIndex(idx);
        made.push(new THREE.Mesh(out, material));
      });
      group.clear();
      made.forEach(function (mesh) { group.add(mesh); });
      Object.keys(geos).forEach(function (key) { geos[key].dispose(); });
    }
  });
})();
