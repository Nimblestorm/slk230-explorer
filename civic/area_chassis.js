/* Chassis: front and rear suspension, brakes, steering, pedals, parking brake and wheels.
   Shapes follow the parts catalog exploded diagrams; positions are approximate.
   Frame: +x front, +y up, +z passenger side (driver is -z). */
(function () {
  'use strict';
  var def = window.CIVIC_DEF;
  var SIDES = [['l', 'driver side', -1], ['r', 'passenger side', 1]];

  SIDES.forEach(function (s) {
    var k = s[0], n = s[1];
    def('cv_add_chassis_splash_' + k, 'Front brake splash guard, ' + n, 'Brakes', 'Thin shield behind the rotor. A bent or rusted one scrapes the disc and squeals.');
    def('cv_add_chassis_rknuckle_' + k, 'Rear knuckle, ' + n, 'Suspension', 'Carries the rear hub and brake, held by the trailing arm, upper arm and lower links.');
    def('cv_add_chassis_rhub_' + k, 'Rear hub and bearing, ' + n, 'Suspension', 'Sealed bearing with the wheel studs. A hum or play at the wheel means it is worn.');
    def('cv_add_chassis_backing_' + k, 'Rear brake backing plate, ' + n, 'Brakes', 'Holds the shoes and wheel cylinder and closes the back of the drum.');
    def('cv_add_chassis_shoes_' + k, 'Rear brake shoes, springs and adjuster, ' + n, 'Brakes', 'Lined shoes pushed out against the drum. Worn linings or a stuck adjuster give a long parking brake lever.');
    def('cv_add_chassis_wheelcyl_' + k, 'Rear wheel cylinder, ' + n, 'Brakes', 'Hydraulic cylinder that spreads the shoes. A leak wets the shoes and lowers the fluid level.');
  });
  def('cv_add_chassis_rswaybar', 'Rear stabilizer bar and links', 'Suspension', 'Limits body roll at the back. Worn links or bushings rattle over bumps.');
  def('cv_add_chassis_abs_sensors', 'Wheel speed sensors and wires (four)', 'Brakes', 'Tell the ABS how fast each wheel turns. A broken wire or dirty sensor turns on the ABS light.');
  def('cv_add_chassis_brake_hoses', 'Flexible brake hoses', 'Brakes', 'Rubber hoses that let the brakes move with the suspension. Replace any that are cracked or bulging.');
  def('cv_add_chassis_brake_power', 'Brake power unit and accumulator', 'Brakes', 'Electric pump with a pressure ball that powers the hybrid brake servo. Holds high pressure fluid: have it serviced with a scan tool.');
  def('cv_add_chassis_brake_res', 'Brake fluid filler reservoir', 'Brakes', 'Remote filler with the cap, feeding the reservoir on the master cylinder by a hose. Check the level and use fresh fluid only.');
  def('cv_add_chassis_brake_sensor', 'Brake pedal switch and stroke sensor', 'Brakes', 'Report how far and whether the pedal is pressed, for the brake lights and regeneration. A bad switch leaves the brake lamps on or dead.');
  def('cv_add_chassis_footrest', 'Driver footrest', 'Cabin', 'Rest for the left foot.');
  def('cv_add_chassis_pbrake', 'Parking brake lever', 'Brakes', 'Hand lever between the front seats that pulls the rear shoes through cables.');
  def('cv_add_chassis_pcables', 'Parking brake cables', 'Brakes', 'Run under the floor to both rear drums. Water inside can seize or freeze them.');
  def('cv_add_chassis_eps_motor', 'Power steering motor and harness', 'Steering', 'Electric motor that provides the steering assist.');
  def('cv_add_chassis_rack_shield', 'Steering rack heat shield', 'Steering', 'Pressed metal shield that protects the rack and its boots from exhaust heat.');
  def('cv_add_chassis_col_cover', 'Steering column covers', 'Steering', 'Plastic shrouds around the column behind the wheel.');
  def('cv_add_chassis_col_boot', 'Steering shaft firewall cover', 'Steering', 'Seals the steering shaft where it passes through the firewall. A torn one lets in noise and fumes.');

  window.CIVIC_AREAS.push(function (kit) {
    var T = kit.T, V = kit.V, M = kit.M, box = kit.box, rbox = kit.rbox, rod = kit.rod, tube = kit.tube, mesh = kit.mesh, AX = kit.AXLE, WR = kit.TIRE_R;
    var black = M(0x131416, 0.5, 0.25), rubber = M(0x18191a, 0.92, 0), iron = M(0x55575a, 0.6, 0.6), steel = M(0x9c9fa3, 0.35, 0.85),
      alu = M(0xb6b9bd, 0.42, 0.7), dull = M(0x85878a, 0.6, 0.55), plastic = M(0x2b2d31, 0.55, 0.15), white = M(0xd9dad2, 0.6, 0, 0.92),
      lining = M(0x6e5a45, 0.9, 0.1), yellow = M(0xc9a53a, 0.5, 0.4), chrome = M(0xd8dbdf, 0.18, 0.95), silver = M(0xaeb3b9, 0.32, 0.75),
      shade = M(0x3c3f44, 0.6, 0.5), damper = M(0x1b1c1f, 0.4, 0.5);

    function fresh(id) { var g = kit.part(id); g.clear(); return g; }
    /* cylinder along x, y or z */
    function cyl(g, mat, x, y, z, r, len, axis, seg) {
      var m = mesh(g, new T.CylinderGeometry(r, r, len, seg || 28), mat, x, y, z);
      if (axis === 'z') m.rotation.x = Math.PI / 2; else if (axis === 'x') m.rotation.z = Math.PI / 2;
      return m;
    }
    function ball(g, mat, x, y, z, r) { return mesh(g, new T.SphereGeometry(r, 18, 12), mat, x, y, z); }
    /* turned shape about the axle direction; profile is [radius, distance outboard] */
    function lathe(g, mat, x, y, z, s, prof, seg) {
      var m = mesh(g, new T.LatheGeometry(prof.map(function (p) { return new T.Vector2(p[0], p[1] * s); }), seg || 48), mat, x, y, z);
      m.rotation.x = Math.PI / 2; return m;
    }
    function shapeOf(pts, holes) {
      var sh = new T.Shape(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }));
      (holes || []).forEach(function (h) { var p = new T.Path(); p.absellipse(h[0], h[1], h[2], h[2], 0, Math.PI * 2, true); sh.holes.push(p); });
      return sh;
    }
    function extrude(g, sh, mat, depth) {
      var geo = new T.ExtrudeGeometry(sh, { depth: depth, bevelEnabled: false, curveSegments: 20 });
      geo.translate(0, 0, -depth / 2);
      return mesh(g, geo, mat);
    }
    /* flat stamping seen from the side (x, y) at depth z */
    function side(g, mat, pts, z, thick, holes) { var m = extrude(g, shapeOf(pts, holes), mat, thick); m.position.z = z; return m; }
    /* flat stamping seen from above (x, z) at height y */
    function plan(g, mat, pts, y, thick, holes) { var m = extrude(g, shapeOf(pts, holes), mat, thick); m.rotation.x = Math.PI / 2; m.position.y = y; return m; }
    function coil(g, mat, a, b, r, wire, turns) {
      var p = [], n = turns * 16, A = V(a[0], a[1], a[2]), B = V(b[0], b[1], b[2]), axis = B.clone().sub(A).normalize();
      var u = V(1, 0, 0).cross(axis); if (u.lengthSq() < 0.01) u = V(0, 1, 0).cross(axis); u.normalize();
      var w = axis.clone().cross(u);
      for (var i = 0; i <= n; i++) {
        var t = i / n, an = t * turns * Math.PI * 2;
        p.push(A.clone().lerp(B, t).addScaledVector(u, Math.cos(an) * r).addScaledVector(w, Math.sin(an) * r));
      }
      mesh(g, new T.TubeGeometry(new T.CatmullRomCurve3(p), n, wire, 8, false), mat);
    }
    function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    /* ribbed rubber boot from a to b */
    function boot(g, a, b, r0, r1, ribs) {
      for (var i = 0; i < ribs; i++) {
        var r = r0 + (r1 - r0) * i / ribs;
        rod(g, rubber, lerp(a, b, i / ribs), lerp(a, b, (i + 0.55) / ribs), r);
        rod(g, rubber, lerp(a, b, (i + 0.55) / ribs), lerp(a, b, (i + 1) / ribs), r * 0.72);
      }
    }
    /* rubber bush with steel sleeve, axis along x, y or z */
    function bush(g, x, y, z, r, len, axis) { cyl(g, black, x, y, z, r, len, axis); cyl(g, rubber, x, y, z, r * 0.75, len * 1.08, axis); cyl(g, steel, x, y, z, r * 0.32, len * 1.2, axis); }

    var abs = fresh('cv_add_chassis_abs_sensors'), hoses = fresh('cv_add_chassis_brake_hoses');

    /* ---------- front corners ---------- */
    SIDES.forEach(function (sd) {
      var k = sd[0], s = sd[2], Z = function (d) { return s * d; }, g;

      /* strut: damper with knuckle flange, two spring seats, coil, dust cover, top mount */
      g = fresh('cv_strut_' + k);
      var lo = [AX - 0.018, 0.385, Z(0.605)], seat = [AX - 0.04, 0.555, Z(0.59)], head = [AX - 0.08, 0.845, Z(0.566)];
      var at = function (y) { return lerp(lo, head, (y - lo[1]) / (head[1] - lo[1])); };
      rod(g, damper, lo, at(0.6), 0.029);
      side(g, damper, [[AX - 0.055, 0.385], [AX + 0.02, 0.385], [AX + 0.012, 0.475], [AX - 0.06, 0.475]], Z(0.598), 0.02);
      rod(g, damper, at(0.545), at(0.565), 0.07);
      rod(g, rubber, at(0.566), at(0.576), 0.064);
      coil(g, shade, at(0.585), at(0.795), 0.062, 0.0085, 5);
      rod(g, steel, at(0.6), head, 0.011);
      boot(g, at(0.65), at(0.79), 0.028, 0.032, 6);
      rod(g, rubber, at(0.804), at(0.818), 0.068);
      rod(g, black, at(0.82), at(0.842), 0.078);
      rod(g, rubber, at(0.84), at(0.86), 0.045);
      [0, 1, 2].forEach(function (i) { var a = i * 2.09 + 0.5, x = head[0] + Math.cos(a) * 0.058, z = head[2] + Math.sin(a) * 0.058; rod(g, steel, [x, 0.83, z], [x, 0.865, z], 0.006); });

      /* knuckle, wheel bearing, hub and studs */
      g = fresh('cv_bearing_' + k);
      side(g, iron, [[AX - 0.045, 0.47], [AX - 0.005, 0.47], [AX + 0.012, 0.39], [AX + 0.062, 0.355], [AX + 0.068, 0.3], [AX + 0.028, 0.255], [AX - 0.022, 0.25],
        [AX - 0.04, 0.285], [AX - 0.08, 0.315], [AX - 0.11, 0.33], [AX - 0.108, 0.352], [AX - 0.065, 0.36], [AX - 0.088, 0.385], [AX - 0.082, 0.41], [AX - 0.048, 0.39]],
        Z(0.632), 0.034, [[AX, WR, 0.038]]);
      lathe(g, iron, AX, WR, Z(0.648), s, [[0.04, -0.028], [0.058, -0.028], [0.058, 0.026], [0.04, 0.026]]);
      lathe(g, steel, AX, WR, Z(0.69), s, [[0.018, -0.045], [0.04, -0.045], [0.04, 0.008], [0.066, 0.01], [0.066, 0.022], [0.032, 0.026], [0.03, 0.048], [0.012, 0.048]]);
      for (var i = 0; i < 5; i++) { var a = i * Math.PI * 0.4 + Math.PI / 2; cyl(g, dull, AX + Math.cos(a) * 0.05, WR + Math.sin(a) * 0.05, Z(0.728), 0.0065, 0.03, 'z', 8); }
      cyl(g, black, AX - 0.032, 0.452, Z(0.61), 0.008, 0.05, 'z', 10);

      /* ventilated rotor: two faces joined by vanes, with its hat */
      g = fresh('cv_disc_' + k);
      [-0.0085, 0.0085].forEach(function (d) { lathe(g, steel, AX, WR, Z(0.69 + d), s, [[0.07, -0.0035], [0.131, -0.0035], [0.131, 0.0035], [0.07, 0.0035], [0.07, -0.0035]], 64); });
      for (i = 0; i < 30; i++) { var v = i * Math.PI / 15, m = box(g, 0.052, 0.006, 0.011, iron, AX + Math.cos(v) * 0.101, WR + Math.sin(v) * 0.101, Z(0.69)); m.rotation.z = v + 0.2; }
      lathe(g, iron, AX, WR, Z(0.69), s, [[0.072, 0.012], [0.068, 0.03], [0.064, 0.0345], [0.028, 0.0345], [0.028, 0.029], [0.062, 0.027], [0.066, 0.008]]);

      /* caliper on the rear of the rotor: carrier, piston housing, bridge, two pads */
      g = fresh('cv_caliper_' + k);
      var arc = function (r0, r1, a0, a1) {
        var p = [], n = 14, j;
        for (j = 0; j <= n; j++) { var a = a0 + (a1 - a0) * j / n; p.push([AX + Math.cos(a) * r1, WR + Math.sin(a) * r1]); }
        for (j = n; j >= 0; j--) { var b = a0 + (a1 - a0) * j / n; p.push([AX + Math.cos(b) * r0, WR + Math.sin(b) * r0]); }
        return p;
      };
      var R = Math.PI;
      side(g, iron, arc(0.14, 0.166, R - 0.5, R + 0.42), Z(0.69), 0.07);
      side(g, iron, arc(0.085, 0.142, R - 0.36, R + 0.28), Z(0.723), 0.014);
      side(g, iron, arc(0.09, 0.145, R - 0.34, R + 0.26), Z(0.656), 0.012);
      cyl(g, iron, AX - 0.114, WR - 0.004, Z(0.636), 0.038, 0.038, 'z');
      cyl(g, black, AX - 0.114, WR - 0.004, Z(0.654), 0.029, 0.012, 'z');
      [-0.0165, 0.0165].forEach(function (d) {
        side(g, dull, arc(0.083, 0.133, R - 0.46, R + 0.38), Z(0.69 + d * 1.15), 0.005);
        side(g, lining, arc(0.089, 0.129, R - 0.4, R + 0.32), Z(0.69 + d * 0.86), 0.007);
      });
      [R - 0.56, R + 0.48].forEach(function (a) {
        cyl(g, iron, AX + Math.cos(a) * 0.14, WR + Math.sin(a) * 0.14, Z(0.65), 0.017, 0.03, 'z');
        cyl(g, rubber, AX + Math.cos(a) * 0.14, WR + Math.sin(a) * 0.14, Z(0.672), 0.011, 0.02, 'z');
      });
      cyl(g, steel, AX - 0.135, WR + 0.035, Z(0.61), 0.006, 0.022, 'z', 8);

      g = fresh('cv_add_chassis_splash_' + k);
      mesh(g, new T.RingGeometry(0.068, 0.139, 40, 1, -2.25, 4.5), dull, AX, WR, Z(0.667));
      var lip = mesh(g, new T.TorusGeometry(0.139, 0.004, 6, 48, 4.5), dull, AX, WR, Z(0.668)); lip.rotation.z = -2.25;

      /* lower arm: pressed L shaped arm, two bushes, bolted ball joint */
      g = fresh('cv_lca_' + k);
      plan(g, iron, [[AX - 0.035, Z(0.63)], [AX - 0.075, Z(0.54)], [AX - 0.155, Z(0.44)], [AX - 0.265, Z(0.375)], [AX - 0.26, Z(0.325)], [AX - 0.2, Z(0.335)],
        [AX - 0.11, Z(0.405)], [AX - 0.035, Z(0.425)], [AX + 0.025, Z(0.36)], [AX + 0.07, Z(0.365)], [AX + 0.05, Z(0.48)], [AX + 0.035, Z(0.63)]],
        0.235, 0.022, [[AX - 0.015, Z(0.52), 0.035]]);
      tube(g, iron, [[AX - 0.255, 0.248, Z(0.355)], [AX - 0.15, 0.248, Z(0.45)], [AX - 0.04, 0.248, Z(0.59)], [AX, 0.245, Z(0.63)]], 0.011);
      tube(g, iron, [[AX + 0.05, 0.248, Z(0.36)], [AX + 0.035, 0.248, Z(0.5)], [AX + 0.015, 0.245, Z(0.625)]], 0.011);
      bush(g, AX + 0.05, 0.245, Z(0.358), 0.028, 0.055, 'x');
      bush(g, AX - 0.262, 0.245, Z(0.34), 0.046, 0.045, 'y');
      cyl(g, black, AX, 0.232, Z(0.648), 0.027, 0.03, 'y');
      rod(g, steel, [AX, 0.24, Z(0.648)], [AX, 0.285, Z(0.645)], 0.012);
      ball(g, rubber, AX, 0.252, Z(0.648), 0.023);

      /* tie rod end: inner thread, lock nut, forged end and ball joint */
      g = fresh('cv_tierod_' + k);
      rod(g, steel, [AX - 0.19, 0.39, Z(0.455)], [AX - 0.172, 0.372, Z(0.53)], 0.009);
      rod(g, iron, [AX - 0.174, 0.374, Z(0.522)], [AX - 0.17, 0.37, Z(0.54)], 0.018);
      tube(g, iron, [[AX - 0.17, 0.37, Z(0.54)], [AX - 0.135, 0.348, Z(0.595)], [AX - 0.1, 0.342, Z(0.615)]], 0.013);
      cyl(g, iron, AX - 0.1, 0.342, Z(0.618), 0.022, 0.028, 'y');
      ball(g, rubber, AX - 0.1, 0.36, Z(0.618), 0.017);
      cyl(g, steel, AX - 0.1, 0.375, Z(0.618), 0.008, 0.022, 'y', 10);

      tube(abs, black, [[AX - 0.032, 0.452, Z(0.59)], [AX - 0.07, 0.5, Z(0.565)], [AX - 0.14, 0.53, Z(0.55)], [AX - 0.2, 0.62, Z(0.56)]], 0.0045);
      box(abs, 0.028, 0.022, 0.018, black, AX - 0.2, 0.625, Z(0.56));
      tube(hoses, rubber, [[AX - 0.18, 0.55, Z(0.575)], [AX - 0.12, 0.47, Z(0.55)], [AX - 0.17, 0.4, Z(0.57)], [AX - 0.135, 0.352, Z(0.61)]], 0.007);
      cyl(hoses, steel, AX - 0.18, 0.55, Z(0.575), 0.01, 0.022, 'y', 8);
    });

    /* ---------- front subframe: side rails, rear crossmember, body mounts, rack stiffeners ---------- */
    var g = fresh('cv_subframe_f');
    [-1, 1].forEach(function (s) {
      tube(g, black, [[1.55, 0.29, s * 0.43], [1.44, 0.255, s * 0.405], [1.24, 0.245, s * 0.39], [1.08, 0.255, s * 0.4], [0.99, 0.285, s * 0.43]], 0.027);
      [[1.55, 0.43], [0.99, 0.43]].forEach(function (p) { cyl(g, black, p[0], 0.292, s * p[1], 0.038, 0.034, 'y'); cyl(g, steel, p[0], 0.312, s * p[1], 0.012, 0.01, 'y', 10); });
      rbox(g, 0.07, 0.035, 0.06, black, 1.4, 0.245, s * 0.375, 0.008);
      rbox(g, 0.09, 0.03, 0.07, black, 1.09, 0.245, s * 0.355, 0.008);
      side(g, black, [[1.12, 0.27], [1.21, 0.27], [1.185, 0.352], [1.135, 0.352]], s * 0.3, 0.035);
    });
    tube(g, black, [[1.055, 0.262, -0.4], [1.045, 0.29, -0.24], [1.04, 0.295, 0], [1.045, 0.29, 0.24], [1.055, 0.262, 0.4]], 0.028);
    tube(g, black, [[1.13, 0.262, -0.39], [1.11, 0.285, -0.2], [1.1, 0.29, 0.02], [1.11, 0.285, 0.2], [1.13, 0.262, 0.39]], 0.016);
    [-0.2, 0.2].forEach(function (z) { rbox(g, 0.09, 0.012, 0.05, iron, 1.075, 0.312, z, 0.004); });

    /* stabilizer bar, its two clamped bushes and the drop links to the struts */
    g = fresh('cv_swaybar');
    tube(g, iron, [[1.33, 0.315, -0.555], [1.23, 0.3, -0.53], [1.12, 0.33, -0.44], [1.06, 0.335, -0.35], [1.03, 0.34, -0.2], [1.02, 0.34, 0.2], [1.06, 0.335, 0.35], [1.12, 0.33, 0.44], [1.23, 0.3, 0.53], [1.33, 0.315, 0.555]], 0.0115);
    [-1, 1].forEach(function (s) {
      cyl(g, rubber, 1.047, 0.336, s * 0.315, 0.024, 0.045, 'z');
      var clamp = mesh(g, new T.TorusGeometry(0.027, 0.006, 8, 20, Math.PI), steel, 1.047, 0.336, s * 0.315); clamp.scale.z = 3;
      rod(g, steel, [1.33, 0.315, s * 0.558], [1.335, 0.45, s * 0.558], 0.007);
      [0.315, 0.45].forEach(function (y) { ball(g, black, 1.333, y, s * 0.558, 0.017); cyl(g, steel, 1.333, y, s * 0.575, 0.007, 0.028, 'z', 8); });
    });

    /* steering rack: tube, pinion tower, rubber mounts, ribbed boots */
    g = fresh('cv_rack');
    cyl(g, alu, 1.16, 0.39, 0, 0.026, 0.68, 'z');
    cyl(g, alu, 1.16, 0.39, -0.22, 0.04, 0.11, 'z');
    rod(g, alu, [1.16, 0.39, -0.22], [1.145, 0.455, -0.22], 0.038);
    rod(g, black, [1.145, 0.455, -0.22], [1.14, 0.475, -0.22], 0.03);
    rod(g, steel, [1.14, 0.47, -0.22], [1.128, 0.512, -0.228], 0.011);
    cyl(g, dull, 1.16, 0.352, -0.22, 0.028, 0.035, 'y');
    cyl(g, rubber, 1.16, 0.39, 0.28, 0.04, 0.055, 'z');
    [-1, 1].forEach(function (s) {
      cyl(g, alu, 1.16, 0.39, s * 0.34, 0.033, 0.025, 'z');
      boot(g, [1.16, 0.39, s * 0.35], [1.16, 0.39, s * 0.455], 0.038, 0.02, 7);
    });

    g = fresh('cv_add_chassis_eps_motor');
    cyl(g, alu, 1.12, 0.455, -0.135, 0.043, 0.1, 'z'); cyl(g, black, 1.12, 0.455, -0.072, 0.036, 0.028, 'z');
    rod(g, alu, [1.12, 0.455, -0.185], [1.145, 0.42, -0.22], 0.028);
    tube(g, black, [[1.12, 0.455, -0.058], [1.09, 0.52, -0.05], [1.07, 0.62, -0.1], [1.06, 0.68, -0.14]], 0.008);
    box(g, 0.03, 0.035, 0.03, white, 1.06, 0.69, -0.14);

    g = fresh('cv_add_chassis_rack_shield');
    plan(g, dull, [[1.2, -0.12], [1.2, 0.08], [1.185, 0.12], [1.185, 0.3], [1.125, 0.3], [1.125, -0.02], [1.165, -0.07], [1.165, -0.12]], 0.427, 0.004);
    side(g, dull, [[1.12, 0.385], [1.128, 0.385], [1.128, 0.428], [1.12, 0.428]], 0.06, 0.1);

    /* column: telescopic tube on its bracket, tilt lever, intermediate shaft with two universal joints */
    g = fresh('cv_column');
    rod(g, dull, [0.86, 0.668, -0.373], [0.69, 0.778, -0.378], 0.03);
    rod(g, steel, [0.69, 0.778, -0.378], [0.585, 0.846, -0.38], 0.017);
    side(g, shade, [[0.74, 0.76], [0.84, 0.695], [0.875, 0.73], [0.775, 0.8]], -0.375, 0.085);
    box(g, 0.07, 0.008, 0.15, shade, 0.83, 0.74, -0.375);
    tube(g, black, [[0.73, 0.735, -0.405], [0.67, 0.73, -0.45], [0.655, 0.725, -0.47]], 0.008);
    var uj = function (p, q) {
      var d = V(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(), a = [p[0] - d.x * 0.028, p[1] - d.y * 0.028, p[2] - d.z * 0.028], b = [p[0] + d.x * 0.028, p[1] + d.y * 0.028, p[2] + d.z * 0.028];
      rod(g, iron, a, p, 0.022, 4); rod(g, iron, p, b, 0.022, 4); cyl(g, steel, p[0], p[1], p[2], 0.009, 0.052, 'z', 8);
    };
    var j1 = [0.885, 0.652, -0.368], j2 = [1.118, 0.53, -0.235];
    rod(g, steel, [0.86, 0.668, -0.373], j1, 0.012);
    rod(g, steel, j1, lerp(j1, j2, 0.55), 0.016); rod(g, steel, lerp(j1, j2, 0.55), j2, 0.011);
    uj(j1, j2); uj(j2, [1.135, 0.49, -0.222]);
    rod(g, steel, j2, [1.128, 0.508, -0.227], 0.012);

    g = fresh('cv_add_chassis_col_boot');
    var fw = lerp(j1, j2, 0.72), fw2 = lerp(j1, j2, 0.86);
    rod(g, rubber, lerp(j1, j2, 0.66), fw, 0.032); rod(g, rubber, fw, fw2, 0.055);
    var ring = mesh(g, new T.TorusGeometry(0.058, 0.008, 8, 28), black, fw2[0], fw2[1], fw2[2]);
    ring.quaternion.setFromUnitVectors(V(0, 0, 1), V(j2[0] - j1[0], j2[1] - j1[1], j2[2] - j1[2]).normalize());

    g = fresh('cv_add_chassis_col_cover');
    var shroud = rbox(g, 0.15, 0.085, 0.11, plastic, 0.672, 0.793, -0.378, 0.03); shroud.rotation.z = -0.57;
    tube(g, black, [[0.66, 0.8, -0.43], [0.645, 0.815, -0.5], [0.64, 0.825, -0.53]], 0.01);
    tube(g, black, [[0.66, 0.8, -0.325], [0.645, 0.815, -0.26], [0.64, 0.825, -0.23]], 0.01);

    /* ---------- steering wheel and airbag, in its own tilted frame (+x points away from the driver) ---------- */
    g = fresh('cv_wheel');
    var w = new T.Group(); w.position.set(0.55, 0.868, -0.38); w.rotation.z = -0.52; g.add(w);
    var rim = mesh(w, new T.TorusGeometry(0.181, 0.017, 12, 64), black); rim.rotation.y = Math.PI / 2;
    [-1, 1].forEach(function (s) {
      var grip = mesh(w, new T.TorusGeometry(0.181, 0.021, 10, 16, 0.8), rubber); grip.rotation.order = 'YXZ'; grip.rotation.y = Math.PI / 2; grip.rotation.z = s > 0 ? -0.15 : Math.PI - 0.65;
      tube(w, black, [[0.012, -0.012, s * 0.06], [0.002, -0.008, s * 0.12], [0, -0.004, s * 0.178]], 0.019);
      tube(w, black, [[0.015, -0.04, s * 0.04], [0.006, -0.11, s * 0.062], [0, -0.17, s * 0.063]], 0.015);
      rbox(w, 0.016, 0.034, 0.058, silver, -0.016, -0.012, s * 0.106, 0.008);
      [-0.012, 0.012].forEach(function (d) { box(w, 0.006, 0.016, 0.018, black, -0.027, -0.012, s * 0.106 + d); });
      rbox(w, 0.012, 0.07, 0.012, silver, -0.02, -0.02, s * 0.074, 0.005);
    });
    cyl(w, black, 0.03, -0.01, 0, 0.078, 0.04, 'x');
    var pad = [[-0.058, -0.072], [0.058, -0.072], [0.086, 0.005], [0.072, 0.05], [0, 0.062], [-0.072, 0.05], [-0.086, 0.005]];
    var cover = extrude(w, shapeOf(pad), plastic, 0.045); cover.rotation.y = Math.PI / 2; cover.position.set(-0.008, -0.004, 0);
    var emblem = mesh(w, new T.TorusGeometry(0.019, 0.003, 6, 4), chrome, -0.032, 0, 0); emblem.rotation.order = 'YXZ'; emblem.rotation.y = Math.PI / 2; emblem.rotation.z = Math.PI / 4;
    [-0.006, 0.006].forEach(function (z) { box(w, 0.004, 0.022, 0.003, chrome, -0.033, 0, z); });
    box(w, 0.004, 0.003, 0.012, chrome, -0.033, 0, 0);

    /* the firewall face is at about x 1.04: shift finished groups rearward to sit on it */
    var shift = function (g, dx, dy) { g.children.forEach(function (m) { m.position.x += dx; m.position.y += dy || 0; }); };

    /* ---------- pedals ---------- */
    g = fresh('cv_pedals');
    /* brake: bracket on the firewall, hanging arm, wide pad */
    [-0.445, -0.395].forEach(function (z) { side(g, shade, [[0.96, 0.69], [1.035, 0.645], [1.06, 0.66], [1.06, 0.775], [0.985, 0.76]], z, 0.006); });
    box(g, 0.008, 0.14, 0.09, shade, 1.063, 0.715, -0.42);
    cyl(g, steel, 1.0, 0.73, -0.42, 0.012, 0.075, 'z', 12);
    tube(g, iron, [[1.0, 0.73, -0.42], [0.99, 0.66, -0.42], [0.94, 0.54, -0.42], [0.9, 0.47, -0.42], [0.91, 0.445, -0.42]], 0.011);
    var bp = rbox(g, 0.022, 0.06, 0.11, rubber, 0.9, 0.442, -0.42, 0.006); bp.rotation.z = -0.45;
    coil(g, steel, [1.0, 0.695, -0.385], [1.045, 0.765, -0.385], 0.008, 0.0018, 9);
    /* accelerator: sensor module with a hanging rod and long pad */
    side(g, plastic, [[0.955, 0.6], [1.04, 0.58], [1.05, 0.66], [1.01, 0.705], [0.96, 0.66]], -0.27, 0.045);
    cyl(g, black, 1.0, 0.645, -0.27, 0.026, 0.056, 'z');
    tube(g, steel, [[0.985, 0.63, -0.285], [0.965, 0.55, -0.29], [0.945, 0.51, -0.29], [0.93, 0.47, -0.29]], 0.007);
    var ap = rbox(g, 0.022, 0.15, 0.052, rubber, 0.912, 0.425, -0.29, 0.008); ap.rotation.z = -0.45;

    shift(g, -0.045);

    g = fresh('cv_add_chassis_footrest');
    var fr = rbox(g, 0.035, 0.2, 0.08, plastic, 0.945, 0.375, -0.6, 0.01); fr.rotation.z = -0.6;
    for (var i = -3; i <= 3; i++) { var rb = box(g, 0.006, 0.008, 0.07, black, 0.945 - 0.019 * 0.825 + i * 0.025 * 0.565, 0.375 + 0.019 * 0.565 + i * 0.025 * 0.825, -0.6); rb.rotation.z = -0.6; }

    shift(g, -0.045, 0.095);

    g = fresh('cv_add_chassis_brake_sensor');
    cyl(g, plastic, 1.0, 0.73, -0.47, 0.028, 0.025, 'z'); box(g, 0.025, 0.03, 0.028, white, 1.0, 0.768, -0.47);
    rod(g, yellow, [1.035, 0.655, -0.42], [0.998, 0.675, -0.42], 0.009); box(g, 0.02, 0.022, 0.022, black, 1.042, 0.65, -0.42);

    shift(g, -0.045);

    /* ---------- servo, master cylinder and reservoirs ---------- */
    g = fresh('cv_booster');
    rbox(g, 0.014, 0.135, 0.135, shade, 1.085, 0.805, -0.46, 0.004);
    rod(g, steel, [0.99, 0.68, -0.425], [1.085, 0.8, -0.455], 0.008);
    boot(g, [1.05, 0.77, -0.444], [1.08, 0.805, -0.458], 0.028, 0.035, 3);
    rbox(g, 0.085, 0.125, 0.125, alu, 1.135, 0.81, -0.46, 0.022);
    rbox(g, 0.02, 0.09, 0.09, dull, 1.183, 0.81, -0.46, 0.012);
    cyl(g, alu, 1.245, 0.81, -0.46, 0.029, 0.11, 'x'); cyl(g, dull, 1.305, 0.81, -0.46, 0.022, 0.016, 'x', 8);
    [1.22, 1.27].forEach(function (x) { cyl(g, rubber, x, 0.842, -0.46, 0.016, 0.018, 'y'); cyl(g, steel, x, 0.81, -0.425, 0.009, 0.022, 'z', 6); });
    side(g, white, [[1.16, 0.85], [1.295, 0.85], [1.3, 0.882], [1.265, 0.897], [1.18, 0.897], [1.16, 0.875]], -0.46, 0.07);

    shift(g, -0.035);

    g = fresh('cv_add_chassis_brake_res');
    rbox(g, 0.08, 0.055, 0.085, white, 1.2, 0.858, -0.325, 0.02); cyl(g, white, 1.2, 0.892, -0.325, 0.022, 0.018, 'y');
    cyl(g, black, 1.2, 0.908, -0.325, 0.031, 0.018, 'y');
    side(g, shade, [[1.14, 0.79], [1.19, 0.79], [1.215, 0.83], [1.17, 0.83]], -0.33, 0.06);
    tube(g, rubber, [[1.2, 0.85, -0.365], [1.2, 0.855, -0.39], [1.2, 0.87, -0.425]], 0.011);

    /* ---------- power unit: pump motor, pressure ball, bracket and shield ---------- */
    g = fresh('cv_add_chassis_brake_power');
    var px = 1.115, py = 0.565, pz = 0.37;
    rbox(g, 0.075, 0.07, 0.075, alu, px, py, pz, 0.014);
    cyl(g, dull, px + 0.072, py - 0.005, pz, 0.044, 0.075, 'x'); cyl(g, black, px + 0.115, py - 0.005, pz, 0.03, 0.014, 'x');
    cyl(g, steel, px, py + 0.045, pz, 0.016, 0.026, 'y', 8);
    ball(g, black, px, py + 0.095, pz, 0.047); cyl(g, black, px, py + 0.095, pz, 0.0485, 0.012, 'y'); cyl(g, steel, px, py + 0.145, pz, 0.008, 0.012, 'y', 8);
    side(g, shade, [[px - 0.06, py - 0.065], [px + 0.07, py - 0.065], [px + 0.07, py - 0.045], [px - 0.04, py - 0.045], [px - 0.04, py + 0.06], [px - 0.06, py + 0.06]], pz, 0.09);
    rbox(g, 0.006, 0.17, 0.11, dull, px - 0.068, py + 0.035, pz, 0.002);
    tube(g, steel, [[px, py + 0.02, pz - 0.038], [1.09, 0.7, 0.3], [1.085, 0.76, 0.1], [1.085, 0.77, -0.3], [1.095, 0.78, -0.395]], 0.005);

    /* ---------- ABS modulator: valve block, pump motor, control unit, bracket ---------- */
    g = fresh('cv_abs');
    rbox(g, 0.07, 0.095, 0.095, alu, 1.14, 0.725, 0.55, 0.008);
    cyl(g, dull, 1.14, 0.71, 0.622, 0.043, 0.055, 'z'); cyl(g, alu, 1.14, 0.71, 0.652, 0.033, 0.012, 'z');
    rbox(g, 0.085, 0.1, 0.035, black, 1.14, 0.725, 0.485, 0.008); box(g, 0.04, 0.06, 0.028, plastic, 1.14, 0.725, 0.458);
    [-0.02, 0, 0.02].forEach(function (d) { [0.535, 0.57].forEach(function (z) { if (d || z < 0.55) cyl(g, steel, 1.14 + d, 0.778, z, 0.007, 0.014, 'y', 6); }); });
    plan(g, shade, [[1.09, 0.49], [1.19, 0.49], [1.19, 0.62], [1.09, 0.62]], 0.672, 0.006);
    [0.5, 0.61].forEach(function (z) { cyl(g, rubber, 1.14, 0.668, z, 0.015, 0.018, 'y'); box(g, 0.012, 0.075, 0.02, shade, 1.095, 0.63, z); });

    /* ---------- pipes ---------- */
    g = fresh('cv_brake_lines');
    [[1.185, -0.015], [1.235, 0.015]].forEach(function (p) {
      tube(g, steel, [[p[0], 0.81, -0.422], [1.1, 0.77, -0.33 + p[1]], [1.07, 0.775 + p[1], 0.1], [1.09, 0.8 + p[1], 0.44], [1.14 + p[1], 0.79, 0.54]], 0.0035);
    });
    [-1, 1].forEach(function (s) {
      tube(g, steel, [[1.125, 0.782, 0.55 + s * 0.015], [1.075, 0.74 + s * 0.015, 0.45], [1.065, 0.73 + s * 0.015, s * 0.3], [1.075, 0.66, s * 0.54], [1.17, 0.55, s * 0.575]], 0.0035);
      tube(g, steel, [[1.155, 0.782, 0.55 + s * 0.015], [1.05, 0.75, 0.4], [1.0, 0.5, s * 0.1 + 0.3], [0.95, 0.27, 0.48 + s * 0.02], [0.3, 0.245, s * 0.52], [-0.95, 0.245, s * 0.52], [-1.15, 0.33, s * 0.54], [-1.28, 0.37, s * 0.56]], 0.0035);
    });

    /* ---------- rear corners ---------- */
    SIDES.forEach(function (sd) {
      var k = sd[0], s = sd[2], Z = function (d) { return s * d; }, X = -AX, g;

      g = fresh('cv_drum_' + k);
      lathe(g, iron, X, WR, Z(0.685), s, [[0.117, -0.032], [0.131, -0.032], [0.131, 0.03], [0.124, 0.037], [0.062, 0.037], [0.058, 0.046], [0.031, 0.046], [0.031, 0.038], [0.058, 0.03], [0.116, 0.028], [0.117, -0.032]], 56);
      mesh(g, new T.TorusGeometry(0.131, 0.0045, 8, 56), iron, X, WR, Z(0.662));
      [0.7, 3.84].forEach(function (a) { cyl(g, black, X + Math.cos(a) * 0.083, WR + Math.sin(a) * 0.083, Z(0.722), 0.007, 0.004, 'z', 10); });

      g = fresh('cv_add_chassis_backing_' + k);
      lathe(g, black, X, WR, Z(0.648), s, [[0.05, -0.004], [0.134, -0.004], [0.137, 0.008], [0.134, 0.008], [0.131, 0], [0.05, 0]], 56);
      box(g, 0.05, 0.03, 0.012, iron, X, WR - 0.092, Z(0.656));

      g = fresh('cv_add_chassis_shoes_' + k);
      [-1.0, Math.PI - 1.0].forEach(function (a0) {
        mesh(g, new T.RingGeometry(0.083, 0.104, 32, 1, a0, 2.0), dull, X, WR, Z(0.678)); 
        var lin = mesh(g, new T.CylinderGeometry(0.112, 0.112, 0.033, 32, 1, true, Math.PI / 2 + a0 + 0.12, 1.76), lining, X, WR, Z(0.678)); lin.rotation.x = Math.PI / 2;
        var tb = mesh(g, new T.CylinderGeometry(0.106, 0.106, 0.035, 32, 1, true, Math.PI / 2 + a0, 2.0), dull, X, WR, Z(0.678)); tb.rotation.x = Math.PI / 2;
      });
      coil(g, steel, [X - 0.065, WR + 0.058, Z(0.693)], [X + 0.065, WR + 0.058, Z(0.693)], 0.008, 0.0022, 14);
      coil(g, steel, [X - 0.05, WR - 0.075, Z(0.693)], [X + 0.05, WR - 0.075, Z(0.693)], 0.008, 0.0025, 9);
      rod(g, steel, [X - 0.075, WR + 0.04, Z(0.67)], [X + 0.075, WR + 0.04, Z(0.67)], 0.005);
      cyl(g, yellow, X - 0.02, WR + 0.04, Z(0.67), 0.011, 0.012, 'x', 12);
      side(g, iron, [[X + 0.062, WR + 0.085], [X + 0.085, WR + 0.078], [X + 0.092, WR - 0.02], [X + 0.072, WR - 0.07], [X + 0.062, WR - 0.065], [X + 0.074, WR - 0.015]], Z(0.664), 0.005);

      g = fresh('cv_add_chassis_wheelcyl_' + k);
      cyl(g, alu, X, WR + 0.09, Z(0.67), 0.017, 0.066, 'x');
      [-0.04, 0.04].forEach(function (d) { cyl(g, rubber, X + d, WR + 0.09, Z(0.67), 0.02, 0.016, 'x'); });
      rod(g, steel, [X, WR + 0.09, Z(0.66)], [X, WR + 0.093, Z(0.63)], 0.005);

      g = fresh('cv_add_chassis_rhub_' + k);
      lathe(g, steel, X, WR, Z(0.685), s, [[0.015, -0.055], [0.04, -0.055], [0.04, 0.015], [0.058, 0.02], [0.058, 0.035], [0.028, 0.037], [0.028, 0.055], [0.01, 0.055]]);
      for (var i = 0; i < 5; i++) { var a = i * Math.PI * 0.4 + Math.PI / 2; cyl(g, dull, X + Math.cos(a) * 0.05, WR + Math.sin(a) * 0.05, Z(0.733), 0.0065, 0.026, 'z', 8); }

      g = fresh('cv_add_chassis_rknuckle_' + k);
      side(g, iron, [[X - 0.03, WR + 0.21], [X + 0.012, WR + 0.21], [X + 0.035, WR + 0.08], [X + 0.072, WR + 0.035], [X + 0.072, WR - 0.035], [X + 0.035, WR - 0.085], [X - 0.035, WR - 0.085],
        [X - 0.07, WR - 0.035], [X - 0.068, WR + 0.04], [X - 0.032, WR + 0.085]], Z(0.62), 0.028, [[X, WR, 0.042]]);
      lathe(g, iron, X, WR, Z(0.628), s, [[0.042, -0.018], [0.056, -0.018], [0.056, 0.016], [0.042, 0.016]]);
      bush(g, X - 0.012, WR + 0.195, Z(0.6), 0.022, 0.045, 'x');

      /* upper arm: curved pressed arm, a bush at each end */
      g = fresh('cv_rupper_' + k);
      tube(g, iron, [[X - 0.012, 0.512, Z(0.585)], [X - 0.005, 0.535, Z(0.52)], [X + 0.012, 0.53, Z(0.43)], [X + 0.02, 0.5, Z(0.36)]], 0.019);
      tube(g, iron, [[X - 0.012, 0.497, Z(0.58)], [X - 0.005, 0.51, Z(0.52)], [X + 0.012, 0.507, Z(0.43)], [X + 0.02, 0.492, Z(0.37)]], 0.012);
      bush(g, X + 0.02, 0.498, Z(0.355), 0.027, 0.052, 'x');
      bush(g, X - 0.012, 0.51, Z(0.587), 0.025, 0.04, 'x');

      /* trailing arm with its big front bush, spring arm and control link */
      g = fresh('cv_rarm_' + k);
      tube(g, iron, [[X + 0.53, 0.325, Z(0.57)], [X + 0.35, 0.265, Z(0.585)], [X + 0.16, 0.25, Z(0.595)], [X + 0.03, 0.255, Z(0.605)]], 0.026);
      bush(g, X + 0.54, 0.33, Z(0.57), 0.048, 0.062, 'z');
      side(g, iron, [[X + 0.12, 0.235], [X + 0.01, 0.228], [X - 0.035, 0.248], [X - 0.03, 0.28], [X + 0.12, 0.275]], Z(0.61), 0.02);
      /* lower arm under the spring */
      plan(g, iron, [[X + 0.035, Z(0.61)], [X - 0.035, Z(0.61)], [X - 0.045, Z(0.48)], [X - 0.025, Z(0.3)], [X + 0.025, Z(0.3)], [X + 0.08, Z(0.47)]], 0.25, 0.02);
      cyl(g, iron, X + 0.01, 0.268, Z(0.47), 0.062, 0.016, 'y');
      bush(g, X, 0.25, Z(0.29), 0.027, 0.055, 'x');
      bush(g, X, 0.25, Z(0.6), 0.027, 0.055, 'x');
      /* front control link */
      rod(g, iron, [X + 0.17, 0.285, Z(0.575)], [X + 0.19, 0.31, Z(0.31)], 0.017);
      bush(g, X + 0.19, 0.31, Z(0.3), 0.025, 0.045, 'x'); bush(g, X + 0.17, 0.285, Z(0.578), 0.022, 0.04, 'x');
      /* under-cover on the trailing arm */
      plan(g, plastic, [[X + 0.46, Z(0.535)], [X + 0.46, Z(0.61)], [X + 0.19, Z(0.625)], [X + 0.19, Z(0.565)]], 0.228, 0.004);

      /* spring between the lower arm and body, shock behind it */
      g = fresh('cv_rspring_' + k);
      cyl(g, rubber, X + 0.01, 0.282, Z(0.47), 0.056, 0.014, 'y');
      coil(g, shade, [X + 0.01, 0.29, Z(0.47)], [X + 0.01, 0.55, Z(0.47)], 0.052, 0.0095, 6);
      cyl(g, rubber, X + 0.01, 0.562, Z(0.47), 0.06, 0.022, 'y');
      var b0 = [X - 0.09, 0.3, Z(0.585)], b1 = [X - 0.19, 0.74, Z(0.55)];
      rod(g, damper, b0, lerp(b0, b1, 0.52), 0.028);
      rod(g, steel, lerp(b0, b1, 0.52), b1, 0.01);
      boot(g, lerp(b0, b1, 0.56), lerp(b0, b1, 0.86), 0.03, 0.03, 5);
      cyl(g, black, b1[0], b1[1] - 0.012, b1[2], 0.042, 0.018, 'y'); cyl(g, rubber, b1[0], b1[1] + 0.006, b1[2], 0.028, 0.02, 'y');
      bush(g, b0[0], b0[1], b0[2], 0.022, 0.04, 'z');
      rod(g, iron, b0, [X - 0.04, 0.265, Z(0.605)], 0.012);

      tube(abs, black, [[X - 0.04, WR - 0.01, Z(0.61)], [X - 0.08, 0.37, Z(0.57)], [X + 0.05, 0.43, Z(0.55)], [X + 0.2, 0.45, Z(0.54)]], 0.0045);
      cyl(abs, black, X - 0.035, WR - 0.01, Z(0.612), 0.011, 0.028, 'z', 10);
      box(abs, 0.028, 0.022, 0.018, black, X + 0.2, 0.452, Z(0.54));
      tube(hoses, rubber, [[X + 0.07, 0.37, Z(0.56)], [X + 0.11, 0.42, Z(0.58)], [X + 0.04, 0.425, Z(0.61)], [X, 0.41, Z(0.628)]], 0.007);
      tube(hoses, steel, [[X + 0.07, 0.37, Z(0.56)], [X + 0.02, 0.36, Z(0.555)]], 0.0035);
    });

    /* rear stabilizer bar behind the axle, with clamps and links to the trailing arms */
    g = fresh('cv_add_chassis_rswaybar');
    tube(g, iron, [[-1.41, 0.33, -0.545], [-1.445, 0.34, -0.52], [-1.5, 0.385, -0.43], [-1.52, 0.4, -0.32], [-1.54, 0.45, -0.18], [-1.54, 0.45, 0.18], [-1.52, 0.4, 0.32], [-1.5, 0.385, 0.43], [-1.445, 0.34, 0.52], [-1.41, 0.33, 0.545]], 0.0085);
    [-1, 1].forEach(function (s) {
      cyl(g, rubber, -1.521, 0.404, s * 0.325, 0.02, 0.035, 'z');
      side(g, shade, [[-1.545, 0.39], [-1.5, 0.39], [-1.49, 0.5], [-1.52, 0.5]], s * 0.325, 0.045);
      rod(g, steel, [-1.41, 0.33, s * 0.55], [-1.39, 0.265, s * 0.565], 0.007);
      ball(g, black, -1.41, 0.33, s * 0.55, 0.015); ball(g, black, -1.39, 0.265, s * 0.565, 0.015);
    });

    /* ---------- parking brake ---------- */
    g = fresh('cv_add_chassis_pbrake');
    side(g, shade, [[0.15, 0.45], [0.3, 0.45], [0.27, 0.52], [0.21, 0.545], [0.17, 0.51]], -0.06, 0.035);
    tube(g, steel, [[0.23, 0.515, -0.06], [0.17, 0.56, -0.06], [0.1, 0.595, -0.06]], 0.012);
    tube(g, black, [[0.19, 0.55, -0.06], [0.11, 0.592, -0.06], [0.02, 0.625, -0.06]], 0.019);
    cyl(g, chrome, 0.014, 0.628, -0.06, 0.009, 0.016, 'x');

    g = fresh('cv_add_chassis_pcables');
    tube(g, steel, [[0.23, 0.48, -0.06], [0.1, 0.35, -0.04], [-0.05, 0.245, -0.03]], 0.005);
    box(g, 0.02, 0.012, 0.11, iron, -0.06, 0.245, -0.03);
    [-1, 1].forEach(function (s) {
      tube(g, black, [[-0.065, 0.245, -0.03 + s * 0.045], [-0.3, 0.232, s * 0.2], [-0.55, 0.23, s * 0.47], [-0.95, 0.232, s * 0.49], [-1.14, 0.25, s * 0.52], [-1.24, 0.29, s * 0.6], [-1.3, 0.3, s * 0.635]], 0.006);
      rod(g, steel, [-1.3, 0.3, s * 0.635], [-1.335, 0.29, s * 0.65], 0.004);
    });

    /* ---------- wheels: aero style 15 inch alloy, flat five spoke face and large centre cap ---------- */
    [['fl', AX, -1, 0.75], ['fr', AX, 1, 0.75], ['rl', -AX, -1, 0.766], ['rr', -AX, 1, 0.766]].forEach(function (wh) {
      var g = fresh('cv_wheel_' + wh[0]), x = wh[1], s = wh[2], z = s * wh[3];
      /* tire with four tread grooves */
      var half = [[0.203, 0.074], [0.215, 0.092], [0.248, 0.099], [0.282, 0.097], [0.303, 0.084], [0.314, 0.068], [WR, 0.052], [WR, 0.04], [0.31, 0.038], [0.31, 0.03], [WR, 0.028], [WR, 0.014], [0.31, 0.012], [0.31, 0.004], [WR, 0.002]];
      var prof = half.map(function (p) { return [p[0], -p[1]]; }).concat(half.slice().reverse());
      lathe(g, rubber, x, WR, z, 1, prof, 64);
      /* barrel with both flanges */
      lathe(g, silver, x, WR, z, s, [[0.206, -0.08], [0.21, -0.072], [0.188, -0.06], [0.176, -0.01], [0.178, 0.05], [0.19, 0.066], [0.208, 0.074], [0.206, 0.085], [0.192, 0.083], [0.176, 0.072]], 64);
      lathe(g, silver, x, WR, z, s, [[0.162, 0.068], [0.178, 0.072], [0.19, 0.08], [0.18, 0.084], [0.162, 0.076], [0.162, 0.068]], 64);
      lathe(g, silver, x, WR, z, s, [[0.024, 0.05], [0.072, 0.052], [0.08, 0.06], [0.078, 0.066]], 40);
      /* five broad spokes with a slim raised rib, windows between them */
      for (var i = 0; i < 5; i++) {
        var a = i * Math.PI * 0.4 + Math.PI / 2;
        var pt = function (r, d) { return [Math.cos(a + d) * r, Math.sin(a + d) * r]; };
        var sp = side(g, silver, [pt(0.055, -0.55), pt(0.1, -0.34), pt(0.168, -0.45), pt(0.168, 0.45), pt(0.1, 0.34), pt(0.055, 0.55)], 0, 0.012);
        sp.position.set(x, WR, z + s * 0.068);
        rod(g, chrome, [x + Math.cos(a) * 0.072, WR + Math.sin(a) * 0.072, z + s * 0.076], [x + Math.cos(a) * 0.165, WR + Math.sin(a) * 0.165, z + s * 0.079], 0.006, 8);
      }
      lathe(g, silver, x, WR, z, s, [[0.075, 0.064], [0.07, 0.082], [0.045, 0.09], [0.001, 0.093]], 40);
      var h = mesh(g, new T.TorusGeometry(0.018, 0.0028, 6, 4), chrome, x, WR, z + s * 0.093); h.rotation.z = Math.PI / 4;
      [-0.006, 0.006].forEach(function (d) { box(g, 0.003, 0.02, 0.003, chrome, x + d, WR, z + s * 0.094); });
      box(g, 0.012, 0.003, 0.003, chrome, x, WR, z + s * 0.094);
      rod(g, black, [x + 0.158, WR - 0.06, z + s * 0.066], [x + 0.148, WR - 0.056, z + s * 0.098], 0.005, 8);
    });
  });
})();
