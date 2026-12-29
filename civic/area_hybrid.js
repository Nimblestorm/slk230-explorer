/* Civic Hybrid, hybrid area: IMA motor, Intelligent Power Unit, high voltage cables, CVT internals, mounts, driveshafts and shifter.
   Shapes and arrangement follow the parts catalog exploded diagrams; sizes and positions are approximate, not measured. */
(function () {
  'use strict';
  var def = window.CIVIC_DEF;
  var HV = 'HIGH VOLTAGE: orange cables and the battery unit can kill. Do not open them; this is a job for someone trained on Honda hybrids. ';

  /* IMA motor */
  def('cv_add_hybrid_stator', 'IMA motor stator', 'Hybrid', HV + 'Ring of copper coils fixed inside the motor housing. The inverter feeds it three phase current to turn the rotor, and it makes current when the car slows.');
  def('cv_add_hybrid_rotor', 'IMA motor rotor', 'Hybrid', 'Magnet ring bolted to the end of the crankshaft, so it always turns with the engine. Its magnets are very strong and can trap fingers during removal.');
  def('cv_add_hybrid_resolver', 'Motor position sensor (resolver)', 'Hybrid', HV + 'Tells the motor controller the exact angle of the rotor. A fault here or in its wiring stops the motor assisting and lights the IMA warning.');

  /* Intelligent Power Unit */
  def('cv_add_hybrid_junction', 'High voltage junction board and main switch', 'Hybrid', HV + 'Holds the main and precharge contactors, precharge resistor, main fuse, battery current sensor and the service main switch. A failed contactor or blown fuse cuts the battery off from the inverter.');
  def('cv_add_hybrid_mcm', 'Motor control module', 'Hybrid', HV + 'Computer that decides when the motor assists and when it charges. Software updates for the hybrid system were issued for these cars.');
  def('cv_add_hybrid_compdriver', 'A/C compressor driver', 'Hybrid', HV + 'Small inverter that runs the electric part of the air conditioning compressor while the engine is stopped.');
  def('cv_add_hybrid_heatsink', 'Control unit heat sink frame', 'Hybrid', HV + 'Metal frame that carries the DC-DC converter and control units and draws heat out of them.');
  def('cv_add_hybrid_busbars', 'Power unit busbars and wiring', 'Hybrid', HV + 'Solid copper links and the harness joining the battery, inverter and DC-DC converter. Corroded or loose joints cause warning lights.');

  /* shifter */
  def('cv_add_hybrid_shifter', 'Shift lever assembly and shift lock', 'Drivetrain', 'Selector lever, gate, park switch and the solenoid that holds it in P until the brake is pressed. If the lever is stuck in P, check the brake lights and the shift lock release.');
  def('cv_add_hybrid_cable', 'Shift control cable', 'Drivetrain', 'Cable from the shift lever to the transmission. A stretched or badly adjusted cable makes the indicator disagree with the gear actually selected.');

  /* CVT internals */
  def('cv_add_hybrid_flywheel', 'Flywheel', 'Drivetrain', 'Plate on the crankshaft behind the IMA rotor that drives the transmission input shaft.');
  def('cv_add_hybrid_input', 'Input shaft, planetary gears, forward clutch and reverse brake', 'Drivetrain', 'Selects forward or reverse ahead of the pulleys. Worn or burnt plates give delayed or harsh engagement.');
  def('cv_add_hybrid_pulleys', 'CVT pulleys and steel belt', 'Drivetrain', 'Two variable width pulleys joined by a steel push belt set the ratio without fixed gears. Whining or slipping here usually means a replacement transmission.');
  def('cv_add_hybrid_startclutch', 'Start clutch and secondary drive gear', 'Drivetrain', 'Wet clutch that takes up drive from rest in place of a torque converter. Shudder when pulling away points here; a fluid change and a relearn are the first steps.');
  def('cv_add_hybrid_diff', 'Differential and final drive gears', 'Drivetrain', 'Last gear reduction, splitting drive between the two front axles. Worn bearings give a hum that rises with road speed.');
  def('cv_add_hybrid_oilpump', 'Transmission oil pump, chain and strainer', 'Drivetrain', 'Chain driven pump that supplies the pressure that clamps the belt and works the clutches. Dirty or wrong fluid damages it and clogs the strainer.');
  def('cv_add_hybrid_valvebody', 'CVT control valve body and solenoids', 'Drivetrain', 'Hydraulic block and solenoids that control pulley pressure and start clutch engagement. Sticking valves cause judder or a fail-safe mode.');
  def('cv_add_hybrid_sensors', 'Transmission speed sensors', 'Drivetrain', 'Pick-ups that read shaft and pulley speeds for the computer. A failed one triggers a warning and poor ratio control.');
  def('cv_add_hybrid_park', 'Range sensor, control lever and parking pawl', 'Drivetrain', 'The cable moves this lever to work the manual valve and the parking lock. A bad range sensor can stop the car starting in P or N.');
  def('cv_add_hybrid_dipstick', 'Transmission dipstick and cooler pipes', 'Drivetrain', 'Checks the CVT fluid level; the pipes carry fluid to the cooler and back. Use only the Honda CVT fluid named in the owner\'s manual.');

  /* the lower torque rod is the only mount at the back of the engine */
  (window.PARTS || []).forEach(function (p) {
    if (p.id === 'cv_mount_rear') { p.name = 'Lower torque rod and bracket'; p.what = 'Links the transmission to the front subframe and stops the engine rocking. Torn rubber lets it move and clunk.'; }
  });

  window.CIVIC_AREAS.push(function (k) {
    var T = k.T, M = k.M, V = k.V, part = k.part, box = k.box, rbox = k.rbox, rod = k.rod, tube = k.tube, mesh = k.mesh, AX = k.AXLE, WR = k.TIRE_R;
    var black = M(0x131416, 0.5, 0.2), plastic = M(0x2b2d31, 0.55, 0.15), rubber = M(0x18191a, 0.92, 0),
      alu = M(0xb6b9bd, 0.42, 0.7), cast = M(0xa3a6a8, 0.62, 0.55), dull = M(0x85878a, 0.6, 0.55), steel = M(0x9c9fa3, 0.35, 0.85),
      bright = M(0xd3d6da, 0.22, 0.9), iron = M(0x55575a, 0.6, 0.6), copper = M(0xb8733a, 0.35, 0.85), orange = M(0xf26a12, 0.6, 0.05),
      red = M(0xc22019, 0.5, 0.05), yellow = M(0xe7c11d, 0.5, 0.05), white = M(0xd9dad2, 0.7, 0), green = M(0x2f5d4a, 0.6, 0.2),
      friction = M(0x6b4a2e, 0.85, 0.1), pcb = M(0x26553f, 0.6, 0.2);
    function fresh(id) { var g = part(id); g.clear(); return g; }

    /* ---- shape helpers; "z" shapes have their axis across the car ---- */
    function extrude(g, mat, shape, z0, z1, bevel) {
      var b = bevel || 0;
      var geo = new T.ExtrudeGeometry(shape, { depth: z1 - z0 - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 24 });
      return mesh(g, geo, mat, 0, 0, z0 + b);
    }
    function circlePath(P, x, y, r) { var p = new P(); p.absarc(x, y, r, 0, Math.PI * 2, false); return p; }
    function ring(g, mat, x, y, z, ro, ri, len) {
      var s = circlePath(T.Shape, x, y, ro); s.holes.push(circlePath(T.Path, x, y, ri));
      return extrude(g, mat, s, z - len / 2, z + len / 2, Math.min(0.003, len / 5));
    }
    function cyl(g, mat, x, y, z, r, len, seg) { return rod(g, mat, [x, y, z - len / 2], [x, y, z + len / 2], r, seg || 32); }
    function gear(g, mat, x, y, z, r, len, teeth, bore) {
      var s = new T.Shape(), h = Math.min(0.008, r * 0.12);
      for (var i = 0; i < teeth * 4; i++) {
        var a = i / (teeth * 4) * Math.PI * 2, rr = (i % 4 < 2) ? r : r - h;
        s[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      if (bore) s.holes.push(circlePath(T.Path, x, y, bore));
      return extrude(g, mat, s, z - len / 2, z + len / 2);
    }
    /* outline wrapped round a set of circles [x, y, r]: transmission castings */
    function hull(circles) {
      var p = [];
      circles.forEach(function (c) { for (var i = 0; i < 36; i++) { var a = i * Math.PI / 18; p.push([c[0] + Math.cos(a) * c[2], c[1] + Math.sin(a) * c[2]]); } });
      p.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
      function cross(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
      function half(q) { var h = []; q.forEach(function (pt) { while (h.length > 1 && cross(h[h.length - 2], h[h.length - 1], pt) <= 0) h.pop(); h.push(pt); }); h.pop(); return h; }
      var out = half(p).concat(half(p.slice().reverse()));
      var s = new T.Shape(); out.forEach(function (pt, i) { s[i ? 'lineTo' : 'moveTo'](pt[0], pt[1]); });
      s.userData = out; return s;
    }
    function bosses(g, mat, outline, z, n, r, len) {
      var p = outline.userData;
      for (var i = 0; i < n; i++) { var q = p[Math.floor(i * p.length / n)]; cyl(g, mat, q[0], q[1], z, r, len, 12); }
    }
    /* solid of revolution from point a to point b; profile = [[t 0..1, radius], ...] */
    function turned(g, mat, a, b, profile, seg) {
      var d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length();
      var m = mesh(g, new T.LatheGeometry(profile.map(function (p) { return new T.Vector2(p[1], p[0] * len); }), seg || 28), mat, a[0], a[1], a[2]);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m;
    }

    var g, i, j;
    /* ================= IMA motor, between engine and transmission ================= */
    var CX = 1.43, CY = 0.45;
    g = fresh('cv_ima_motor');
    ring(g, alu, CX, CY, 0.005, 0.15, 0.128, 0.066);
    ring(g, cast, CX, CY, 0.034, 0.157, 0.138, 0.008); ring(g, cast, CX, CY, -0.024, 0.157, 0.138, 0.008);
    for (i = 0; i < 10; i++) { var a = i * Math.PI / 5 + 0.3; cyl(g, cast, CX + Math.cos(a) * 0.156, CY + Math.sin(a) * 0.156, 0.005, 0.011, 0.066, 12); }
    rbox(g, 0.085, 0.035, 0.06, cast, CX, CY + 0.158, 0.005, 0.008);                /* terminal base on top */
    rbox(g, 0.075, 0.02, 0.05, black, CX, CY + 0.183, 0.005, 0.008);                /* terminal cover */
    [-0.022, 0, 0.022].forEach(function (d) { rod(g, orange, [CX + d, CY + 0.17, 0.005], [CX + d, CY + 0.2, 0.005], 0.008); });

    g = part('cv_add_hybrid_stator');
    ring(g, iron, CX, CY, 0.005, 0.127, 0.104, 0.05);
    for (i = 0; i < 18; i++) {
      a = i * Math.PI / 9;
      var c = rbox(g, 0.03, 0.022, 0.062, copper, CX + Math.cos(a) * 0.105, CY + Math.sin(a) * 0.105, 0.005, 0.006); c.rotation.z = a + Math.PI / 2;
    }
    g = part('cv_add_hybrid_rotor');
    ring(g, dull, CX, CY, 0.005, 0.089, 0.045, 0.044);
    for (i = 0; i < 16; i++) {
      a = i * Math.PI / 8;
      var mg = box(g, 0.026, 0.008, 0.048, black, CX + Math.cos(a) * 0.09, CY + Math.sin(a) * 0.09, 0.005); mg.rotation.z = a + Math.PI / 2;
    }
    ring(g, steel, CX, CY, -0.012, 0.046, 0.018, 0.01);                              /* rotor hub and spacer */
    for (i = 0; i < 6; i++) { a = i * Math.PI / 3; cyl(g, iron, CX + Math.cos(a) * 0.032, CY + Math.sin(a) * 0.032, -0.017, 0.006, 0.006, 6); }
    g = part('cv_add_hybrid_resolver');
    ring(g, black, CX, CY, -0.027, 0.066, 0.048, 0.008);
    rbox(g, 0.022, 0.07, 0.006, black, CX, CY + 0.095, -0.028, 0.002);
    tube(g, orange, [[CX, CY + 0.125, -0.029], [CX + 0.012, CY + 0.17, -0.035], [CX + 0.035, CY + 0.195, -0.028]], 0.006);
    rbox(g, 0.03, 0.02, 0.018, white, CX + 0.048, CY + 0.197, -0.028, 0.004);

    /* ================= CVT: castings ================= */
    var DX = 1.30, DY = 0.37;       /* differential axis */
    var SX = 1.31, SY = 0.52;       /* driven pulley axis */
    var FX = 1.335, FY = 0.475;     /* final drive shaft */
    g = fresh('cv_cvt');
    var fly = hull([[CX, CY, 0.15], [SX, SY, 0.078], [DX, DY, 0.1]]);
    extrude(g, cast, fly, -0.11, -0.031, 0.008);
    bosses(g, alu, fly, -0.04, 12, 0.012, 0.018);
    var main = hull([[CX, CY, 0.108], [SX, SY, 0.096]]);
    extrude(g, alu, main, -0.27, -0.11, 0.014);
    bosses(g, cast, main, -0.118, 11, 0.011, 0.016); bosses(g, cast, main, -0.262, 11, 0.011, 0.016);
    [-0.15, -0.19, -0.23].forEach(function (z) { extrude(g, cast, hull([[CX, CY, 0.112], [SX, SY, 0.1]]), z - 0.004, z + 0.004); });
    var side = hull([[CX, CY, 0.095], [SX, SY, 0.088]]);
    extrude(g, dull, side, -0.282, -0.27);                                           /* intermediate plate */
    extrude(g, cast, hull([[CX, CY, 0.09], [SX, SY, 0.082]]), -0.33, -0.282, 0.016); /* left side cover */
    bosses(g, alu, side, -0.287, 10, 0.01, 0.014);
    cyl(g, alu, SX, SY, -0.334, 0.052, 0.014); cyl(g, alu, CX, CY, -0.333, 0.04, 0.012);
    rbox(g, 0.17, 0.045, 0.15, dull, 1.445, 0.325, -0.195, 0.016);                    /* oil pan */
    ring(g, steel, DX, DY, -0.114, 0.044, 0.03, 0.01);                                /* axle seal */

    g = fresh('cv_cvt_drain');
    cyl(g, steel, 1.47, 0.322, -0.274, 0.014, 0.012, 6); rod(g, copper, [1.47, 0.322, -0.268], [1.47, 0.322, -0.272], 0.018);
    rod(g, steel, [1.53, 0.335, -0.2], [1.545, 0.335, -0.2], 0.014, 6);
    cyl(g, steel, 1.43, 0.4, -0.343, 0.014, 0.012, 6);

    g = part('cv_add_hybrid_dipstick');
    tube(g, steel, [[1.49, 0.43, -0.245], [1.54, 0.5, -0.29], [1.54, 0.64, -0.3], [1.53, 0.68, -0.3]], 0.009);
    mesh(g, new T.TorusGeometry(0.018, 0.006, 8, 20), yellow, 1.53, 0.708, -0.3);
    [[0.49, -0.15], [0.43, -0.21]].forEach(function (p) {
      tube(g, steel, [[1.525, p[0], p[1]], [1.58, p[0], p[1]], [1.62, p[0] - 0.03, p[1] + 0.02]], 0.008);
      tube(g, rubber, [[1.62, p[0] - 0.03, p[1] + 0.02], [1.74, p[0] - 0.09, p[1] + 0.03], [1.9, 0.33, p[1] + 0.05]], 0.012);
    });

    /* ================= CVT: internals ================= */
    g = part('cv_add_hybrid_flywheel');
    ring(g, iron, CX, CY, -0.05, 0.128, 0.02, 0.014);
    gear(g, steel, CX, CY, -0.05, 0.138, 0.01, 72, 0.127);
    ring(g, dull, CX, CY, -0.064, 0.07, 0.02, 0.014);
    for (i = 0; i < 6; i++) { a = i * Math.PI / 3; cyl(g, black, CX + Math.cos(a) * 0.095, CY + Math.sin(a) * 0.095, -0.059, 0.016, 0.006, 16); }

    g = part('cv_add_hybrid_input');
    cyl(g, steel, CX, CY, -0.18, 0.014, 0.24, 16);
    gear(g, bright, CX, CY, -0.082, 0.026, 0.02, 18);                                /* sun */
    for (i = 0; i < 3; i++) { a = i * Math.PI * 2 / 3; gear(g, steel, CX + Math.cos(a) * 0.043, CY + Math.sin(a) * 0.043, -0.082, 0.018, 0.018, 12, 0.005); }
    ring(g, dull, CX, CY, -0.082, 0.076, 0.062, 0.022);                               /* ring gear */
    for (i = 0; i < 40; i++) { a = i * Math.PI / 20; cyl(g, dull, CX + Math.cos(a) * 0.062, CY + Math.sin(a) * 0.062, -0.082, 0.003, 0.022, 6); }
    ring(g, iron, CX, CY, -0.068, 0.056, 0.02, 0.004);                                /* carrier */
    for (i = 0; i < 4; i++) ring(g, i % 2 ? friction : steel, CX, CY, -0.097 - i * 0.0055, i % 2 ? 0.078 : 0.084, 0.058, 0.004);  /* reverse brake */
    ring(g, alu, CX, CY, -0.122, 0.064, 0.05, 0.016);                                 /* forward clutch drum */
    for (i = 0; i < 3; i++) ring(g, i % 2 ? steel : friction, CX, CY, -0.119 - i * 0.004, 0.048, 0.02, 0.003);

    g = part('cv_add_hybrid_pulleys');
    function sheaves(x, y, z, r, halfGap) {
      turned(g, bright, [x, y, z + halfGap + 0.026], [x, y, z + halfGap], [[0, 0.018], [0, r * 0.55], [0.55, r], [0.75, r], [1, 0.022]], 40);
      turned(g, bright, [x, y, z - halfGap - 0.026], [x, y, z - halfGap], [[0, 0.018], [0, r * 0.55], [0.55, r], [0.75, r], [1, 0.022]], 40);
    }
    sheaves(CX, CY, -0.185, 0.066, 0.009); sheaves(SX, SY, -0.185, 0.066, 0.009);
    cyl(g, steel, SX, SY, -0.19, 0.018, 0.14, 20);
    var P = Math.atan2(SY - CY, SX - CX);
    function loop(Ctor, r) {
      var s = new Ctor();
      s.absarc(CX, CY, r, P + Math.PI / 2, P + Math.PI * 1.5, false);
      s.absarc(SX, SY, r, P - Math.PI / 2, P + Math.PI / 2, false);
      s.closePath(); return s;
    }
    var belt = loop(T.Shape, 0.06); belt.holes.push(loop(T.Path, 0.049));
    extrude(g, iron, belt, -0.196, -0.174);
    for (i = 0; i < 20; i++) {
      var t = i / 20, nx = Math.cos(P + Math.PI / 2) * 0.0545, ny = Math.sin(P + Math.PI / 2) * 0.0545;
      [1, -1].forEach(function (s) { var e = box(g, 0.003, 0.014, 0.025, dull, CX + (SX - CX) * t + nx * s, CY + (SY - CY) * t + ny * s, -0.185); e.rotation.z = P; });
    }

    g = part('cv_add_hybrid_startclutch');
    ring(g, alu, SX, SY, -0.262, 0.06, 0.047, 0.03);
    for (i = 0; i < 5; i++) ring(g, i % 2 ? friction : steel, SX, SY, -0.252 - i * 0.0055, 0.046, 0.022, 0.004);
    cyl(g, steel, SX, SY, -0.27, 0.014, 0.05, 16);
    gear(g, bright, SX, SY, -0.116, 0.028, 0.02, 20);

    g = part('cv_add_hybrid_diff');
    gear(g, steel, DX, DY, -0.07, 0.088, 0.022, 56, 0.056);                           /* final driven (ring) gear */
    ring(g, dull, DX, DY, -0.07, 0.058, 0.02, 0.012);
    turned(g, iron, [DX, DY, -0.105], [DX, DY, -0.035], [[0, 0.02], [0.05, 0.034], [0.3, 0.055], [0.7, 0.055], [0.95, 0.034], [1, 0.02]]);
    ring(g, bright, DX, DY, -0.104, 0.042, 0.02, 0.012); ring(g, bright, DX, DY, -0.038, 0.042, 0.02, 0.012);
    cyl(g, steel, FX, FY, -0.09, 0.012, 0.09, 16);
    gear(g, bright, FX, FY, -0.07, 0.025, 0.026, 16);                                 /* final drive pinion */
    gear(g, steel, FX, FY, -0.116, 0.027, 0.018, 20);                                 /* secondary driven gear */

    g = part('cv_add_hybrid_oilpump');
    rbox(g, 0.062, 0.062, 0.03, alu, 1.475, 0.39, -0.255, 0.012); cyl(g, steel, 1.475, 0.39, -0.275, 0.012, 0.015, 16);
    gear(g, steel, 1.475, 0.39, -0.276, 0.024, 0.006, 16, 0.008); gear(g, steel, CX, CY, -0.276, 0.034, 0.006, 24, 0.016);
    tube(g, iron, [[CX - 0.015, CY + 0.031, -0.276], [CX - 0.034, CY, -0.276], [1.46, 0.375, -0.276], [1.485, 0.368, -0.276], [1.498, 0.392, -0.276], [CX + 0.032, CY + 0.012, -0.276], [CX + 0.012, CY + 0.033, -0.276], [CX - 0.015, CY + 0.031, -0.276]], 0.004);
    tube(g, steel, [[1.475, 0.37, -0.25], [1.49, 0.355, -0.22], [1.47, 0.342, -0.19]], 0.007);
    rbox(g, 0.09, 0.012, 0.08, black, 1.46, 0.334, -0.17, 0.005);                     /* strainer */

    g = part('cv_add_hybrid_valvebody');
    rbox(g, 0.13, 0.022, 0.11, cast, 1.45, 0.351, -0.17, 0.004); box(g, 0.132, 0.003, 0.112, steel, 1.45, 0.364, -0.17);
    rbox(g, 0.1, 0.016, 0.085, alu, 1.445, 0.373, -0.17, 0.004);
    for (i = 0; i < 4; i++) box(g, 0.008, 0.003, 0.07, iron, 1.413 + i * 0.022, 0.382, -0.17);
    [-0.14, -0.175, -0.21].forEach(function (z) {
      rod(g, black, [1.505, 0.355, z], [1.545, 0.355, z], 0.013); rod(g, steel, [1.545, 0.355, z], [1.556, 0.355, z], 0.009);
      tube(g, plastic, [[1.556, 0.355, z], [1.555, 0.385, z - 0.01], [1.52, 0.4, -0.215]], 0.003);
    });

    g = part('cv_add_hybrid_sensors');
    [[1.42, 0.557, -0.15], [1.28, 0.617, -0.2], [1.4, 0.555, -0.245]].forEach(function (p) {
      rod(g, black, [p[0], p[1] - 0.012, p[2]], [p[0], p[1] + 0.03, p[2]], 0.012); rbox(g, 0.038, 0.016, 0.022, plastic, p[0] + 0.01, p[1] + 0.035, p[2], 0.004);
      box(g, 0.022, 0.004, 0.014, steel, p[0] - 0.016, p[1] + 0.008, p[2]);
    });

    g = part('cv_add_hybrid_park');
    cyl(g, steel, 1.345, 0.62, -0.135, 0.008, 0.014); rod(g, steel, [1.345, 0.55, -0.135], [1.345, 0.645, -0.135], 0.007);
    var lv = rbox(g, 0.075, 0.008, 0.02, dull, 1.318, 0.648, -0.135, 0.003); lv.rotation.y = 0.2;
    rod(g, bright, [1.287, 0.645, -0.129], [1.287, 0.665, -0.129], 0.005);
    rbox(g, 0.055, 0.028, 0.045, black, 1.36, 0.622, -0.135, 0.008);                  /* range sensor */
    gear(g, iron, SX, SY, -0.14, 0.046, 0.008, 14, 0.02);                             /* parking gear and pawl */
    var pw = rbox(g, 0.018, 0.075, 0.008, bright, SX - 0.052, SY + 0.012, -0.14, 0.003); pw.rotation.z = -0.3;
    cyl(g, steel, SX - 0.061, SY - 0.022, -0.14, 0.008, 0.02, 12);

    /* ================= drive axles ================= */
    function axle(g, a, b) {
      var at = function (t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
      var L = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).length(), u = function (m) { return m / L; };
      var boot = [[0, 0.04], [0.08, 0.042], [0.2, 0.031], [0.32, 0.038], [0.45, 0.027], [0.58, 0.033], [0.7, 0.022], [0.82, 0.027], [0.92, 0.018], [1, 0.019]];
      turned(g, iron, at(0), at(u(0.085)), [[0, 0.012], [0.02, 0.032], [0.2, 0.042], [0.95, 0.042], [1, 0.036]], 9);   /* inboard tripod housing */
      turned(g, rubber, at(u(0.083)), at(u(0.165)), boot);
      rod(g, steel, at(u(0.15)), at(1 - u(0.14)), 0.014);
      turned(g, rubber, at(1 - u(0.075)), at(1 - u(0.155)), boot);
      turned(g, iron, at(1 - u(0.078)), at(1), [[0, 0.041], [0.35, 0.046], [0.7, 0.036], [0.85, 0.018], [1, 0.016]]);  /* outboard joint bell */
      rod(g, bright, at(1), at(1 + u(0.045)), 0.012); rod(g, dull, at(1 + u(0.036)), at(1 + u(0.052)), 0.022, 6);
      [u(0.088), u(0.158), 1 - u(0.15), 1 - u(0.08)].forEach(function (t) { rod(g, bright, at(t - u(0.004)), at(t + u(0.004)), t < u(0.1) || t > 1 - u(0.1) ? 0.044 : 0.022); });
    }
    g = fresh('cv_axle_l'); axle(g, [DX, DY, -0.116], [AX, WR, -0.615]);
    rod(g, iron, [1.313, 0.356, -0.3], [1.319, 0.35, -0.355], 0.028);                  /* dynamic damper */
    g = fresh('cv_axle_r');
    cyl(g, steel, DX, DY, 0.1, 0.016, 0.28, 16);                                        /* intermediate half shaft */
    ring(g, alu, DX, DY, 0.225, 0.038, 0.017, 0.028); ring(g, dull, DX, DY, 0.225, 0.028, 0.017, 0.034);  /* support bearing */
    rbox(g, 0.05, 0.022, 0.024, cast, DX + 0.05, DY + 0.018, 0.225, 0.006);
    rod(g, cast, [DX + 0.02, DY + 0.02, 0.225], [DX + 0.055, DY + 0.07, 0.225], 0.01);
    ring(g, dull, DX, DY, 0.17, 0.026, 0.022, 0.07);                                    /* heat cover */
    axle(g, [DX, DY, 0.24], [AX, WR, 0.615]);

    /* ================= mounts ================= */
    g = fresh('cv_mount_r');
    turned(g, cast, [1.43, 0.53, 0.52], [1.43, 0.6, 0.52], [[0, 0.02], [0.05, 0.04], [0.5, 0.05], [1, 0.056]]);     /* fluid chamber */
    turned(g, rubber, [1.43, 0.6, 0.52], [1.43, 0.655, 0.52], [[0, 0.05], [0.4, 0.056], [1, 0.03]]);
    rod(g, steel, [1.43, 0.65, 0.52], [1.43, 0.71, 0.52], 0.012);
    [-0.065, 0.065].forEach(function (d) { rbox(g, 0.045, 0.012, 0.035, cast, 1.43 + d, 0.597, 0.52, 0.004); });
    rbox(g, 0.07, 0.022, 0.15, cast, 1.43, 0.69, 0.475, 0.008);                                                    /* stay to the engine */
    rbox(g, 0.075, 0.075, 0.018, cast, 1.43, 0.655, 0.41, 0.006);
    tube(g, iron, [[1.38, 0.64, 0.41], [1.39, 0.705, 0.45], [1.43, 0.71, 0.52]], 0.009);

    g = fresh('cv_mount_l');
    var mt = new T.Shape(); mt.moveTo(1.32, 0.52); mt.lineTo(1.44, 0.52); mt.lineTo(1.42, 0.625); mt.lineTo(1.34, 0.625); mt.closePath();
    var mh = circlePath(T.Path, 1.38, 0.575, 0.03); mt.holes.push(mh);
    extrude(g, cast, mt, -0.47, -0.4, 0.008);                                                                       /* cast housing */
    ring(g, rubber, 1.38, 0.575, -0.435, 0.031, 0.012, 0.064); cyl(g, steel, 1.38, 0.575, -0.435, 0.012, 0.085, 12);
    rbox(g, 0.1, 0.022, 0.1, iron, 1.375, 0.637, -0.4, 0.008);                                                      /* stay */
    rbox(g, 0.09, 0.03, 0.075, iron, 1.36, 0.615, -0.345, 0.01); rbox(g, 0.07, 0.07, 0.02, iron, 1.36, 0.59, -0.322, 0.006);
    [1.31, 1.45].forEach(function (x) { rbox(g, 0.04, 0.02, 0.07, black, x, 0.525, -0.435, 0.006); });                /* body mounting base */

    g = fresh('cv_mount_rear');
    var A = [1.245, 0.31, -0.015], B = [1.07, 0.29, -0.015];
    ring(g, iron, A[0], A[1], A[2], 0.033, 0.019, 0.045); ring(g, rubber, A[0], A[1], A[2], 0.02, 0.008, 0.05);
    ring(g, iron, B[0], B[1], B[2], 0.047, 0.031, 0.055); ring(g, rubber, B[0], B[1], B[2], 0.032, 0.012, 0.06);
    cyl(g, steel, B[0], B[1], B[2], 0.011, 0.085, 10);
    [-0.014, 0.014].forEach(function (d) { rod(g, iron, [A[0] - 0.028, A[1] + d * 0.6, A[2]], [B[0] + 0.042, B[1] + d, B[2]], 0.011); });
    rbox(g, 0.075, 0.05, 0.022, cast, 1.28, 0.33, 0.015, 0.008); rbox(g, 0.075, 0.05, 0.022, cast, 1.28, 0.33, -0.045, 0.008);   /* lower bracket */
    rbox(g, 0.05, 0.022, 0.08, cast, 1.305, 0.352, -0.015, 0.006);

    /* ================= Intelligent Power Unit behind the rear seat back ================= */
    var XF = -1.215;
    g = fresh('cv_ipu_case');
    rbox(g, 0.012, 0.47, 0.012, dull, XF, 0.775, -0.525, 0.003); rbox(g, 0.012, 0.47, 0.012, dull, XF, 0.775, 0.525, 0.003);
    var cover = new T.Shape(); cover.moveTo(-0.53, 0.55); cover.lineTo(0.53, 0.55); cover.lineTo(0.53, 0.965); cover.lineTo(0.47, 1.012); cover.lineTo(-0.47, 1.012); cover.lineTo(-0.53, 0.965); cover.closePath();
    var cg = new T.ExtrudeGeometry(cover, { depth: 0.006, bevelEnabled: false });
    mesh(g, cg, dull, XF - 0.003, 0, 0).rotation.y = Math.PI / 2;                        /* front cover */
    function brace(y0, z0, y1, z1) { rod(g, cast, [XF + 0.005, y0, z0], [XF + 0.005, y1, z1], 0.006, 8); }
    [[-0.5, -0.17], [-0.15, 0.13], [0.3, 0.5]].forEach(function (p) {
      brace(0.58, p[0], 0.98, p[1]); brace(0.98, p[0], 0.58, p[1]);
      brace(0.58, p[0], 0.58, p[1]); brace(0.98, p[0], 0.98, p[1]); brace(0.58, p[0], 0.98, p[0]); brace(0.58, p[1], 0.98, p[1]);
    });
    rbox(g, 0.006, 0.17, 0.065, iron, XF + 0.007, 0.77, 0.215, 0.002);                    /* main switch lid */
    [-0.535, 0.535].forEach(function (z) {                                               /* side frames */
      box(g, 0.28, 0.016, 0.012, iron, -1.355, 0.56, z); box(g, 0.25, 0.016, 0.012, iron, -1.34, 0.995, z);
      box(g, 0.016, 0.45, 0.012, iron, -1.225, 0.775, z); box(g, 0.016, 0.45, 0.012, iron, -1.46, 0.775, z);
      rod(g, iron, [-1.225, 0.57, z], [-1.46, 0.98, z], 0.007, 8);
    });
    [-0.5, 0.15, 0.51].forEach(function (z) { box(g, 0.28, 0.01, 0.025, iron, -1.355, 0.548, z); });
    box(g, 0.02, 0.02, 1.07, iron, -1.465, 0.56, 0); box(g, 0.02, 0.02, 1.07, iron, -1.465, 0.995, 0);
    [-0.42, 0.45].forEach(function (z) { rbox(g, 0.12, 0.025, 0.06, dull, -1.27, 1.022, z, 0.008); });   /* upper stays */

    g = fresh('cv_hv_battery');
    for (i = 0; i < 4; i++) for (j = 0; j < 5; j++) {
      var x = -1.27 - i * 0.054, y = 0.605 + j * 0.052;
      cyl(g, green, x, y, -0.17, 0.0245, 0.585, 18);
      [-0.466, 0.126].forEach(function (z) { cyl(g, steel, x, y, z, 0.01, 0.01, 10); });
    }
    [-0.478, 0.138].forEach(function (z) {
      rbox(g, 0.222, 0.27, 0.012, black, -1.351, 0.709, z, 0.004);                      /* perforated end plates */
      for (i = 0; i < 4; i++) for (j = 0; j < 5; j++) cyl(g, copper, -1.27 - i * 0.054, 0.605 + j * 0.052, z + (z < 0 ? -0.007 : 0.007), 0.007, 0.004, 8);
      for (j = 0; j < 4; j++) box(g, 0.012, 0.035, 0.004, copper, -1.297 - (j % 2) * 0.108, 0.631 + j * 0.052, z + (z < 0 ? -0.01 : 0.01));
    });
    [-0.32, -0.02].forEach(function (z) {
      box(g, 0.228, 0.008, 0.02, plastic, -1.351, 0.578, z); box(g, 0.228, 0.008, 0.02, plastic, -1.351, 0.842, z);
      box(g, 0.006, 0.27, 0.02, plastic, -1.242, 0.71, z); box(g, 0.006, 0.27, 0.02, plastic, -1.461, 0.71, z);
    });

    g = part('cv_add_hybrid_junction');
    rbox(g, 0.012, 0.33, 0.11, plastic, -1.272, 0.73, 0.215, 0.004);
    rbox(g, 0.038, 0.06, 0.055, black, -1.246, 0.835, 0.215, 0.008);                    /* main contactor */
    [0.2, 0.23].forEach(function (z) { rod(g, copper, [-1.246, 0.862, z], [-1.246, 0.878, z], 0.007); });
    rbox(g, 0.028, 0.038, 0.038, black, -1.252, 0.585, 0.19, 0.006);                    /* precharge contactor */
    rbox(g, 0.022, 0.055, 0.03, white, -1.255, 0.6, 0.24, 0.004);                       /* precharge resistor */
    rod(g, white, [-1.252, 0.66, 0.175], [-1.252, 0.66, 0.245], 0.012); [0.175, 0.245].forEach(function (z) { rod(g, copper, [-1.252, 0.66, z - 0.008], [-1.252, 0.66, z + 0.008], 0.014); }); /* main fuse */
    rbox(g, 0.036, 0.07, 0.05, red, -1.246, 0.765, 0.215, 0.006); box(g, 0.012, 0.045, 0.016, orange, -1.228, 0.765, 0.215);   /* main switch */
    ring(g, black, -1.25, 0.71, 0.185, 0.018, 0.008, 0.024);                            /* current sensor */
    tube(g, copper, [[-1.262, 0.88, 0.2], [-1.262, 0.71, 0.172], [-1.262, 0.66, 0.167]], 0.005);
    tube(g, copper, [[-1.262, 0.66, 0.253], [-1.262, 0.78, 0.258], [-1.262, 0.87, 0.232]], 0.005);

    g = fresh('cv_inverter');                                                           /* power drive unit with its heat sink */
    rbox(g, 0.085, 0.23, 0.2, alu, -1.33, 0.715, 0.388, 0.008);
    for (i = 0; i < 17; i++) box(g, 0.075, 0.23, 0.005, cast, -1.41, 0.715, 0.296 + i * 0.0115);
    rbox(g, 0.014, 0.2, 0.175, plastic, -1.281, 0.715, 0.388, 0.004);                    /* PDU covers */
    rbox(g, 0.07, 0.022, 0.18, plastic, -1.325, 0.84, 0.388, 0.006);
    [0.33, 0.37, 0.41].forEach(function (z) { rbox(g, 0.02, 0.022, 0.022, black, -1.266, 0.63, z, 0.004); rod(g, orange, [-1.256, 0.63, z], [-1.246, 0.63, z], 0.007); });

    g = part('cv_add_hybrid_heatsink');
    [-0.475, -0.165, 0.165, 0.47].forEach(function (z) { box(g, 0.012, 0.135, 0.012, cast, -1.335, 0.92, z); });
    [0.857, 0.985].forEach(function (y) { box(g, 0.018, 0.012, 0.96, cast, -1.335, y, -0.002); });
    box(g, 0.006, 0.11, 0.93, dull, -1.33, 0.92, 0);
    for (i = 0; i < 30; i++) box(g, 0.022, 0.1, 0.004, dull, -1.347, 0.92, -0.45 + i * 0.011);

    g = fresh('cv_dcdc');
    rbox(g, 0.07, 0.11, 0.25, iron, -1.29, 0.92, -0.32, 0.01);
    [-0.37, -0.27].forEach(function (z) { rbox(g, 0.006, 0.065, 0.075, dull, -1.252, 0.915, z, 0.002); });
    rbox(g, 0.035, 0.028, 0.045, black, -1.29, 0.987, -0.42, 0.008); rod(g, red, [-1.29, 0.995, -0.42], [-1.29, 1.01, -0.42], 0.007);   /* 12 V terminal */
    for (i = 0; i < 9; i++) box(g, 0.004, 0.08, 0.008, black, -1.253, 0.92, -0.193 - i * 0.0005);

    g = part('cv_add_hybrid_mcm');
    rbox(g, 0.038, 0.11, 0.2, alu, -1.303, 0.92, -0.03, 0.006); rbox(g, 0.006, 0.085, 0.16, plastic, -1.281, 0.92, -0.035, 0.002);
    rbox(g, 0.03, 0.085, 0.024, black, -1.3, 0.92, 0.084, 0.004);

    g = part('cv_add_hybrid_compdriver');
    rbox(g, 0.07, 0.11, 0.22, cast, -1.29, 0.92, 0.31, 0.012); cyl(g, black, -1.251, 0.94, 0.25, 0.012, 0.02);
    rbox(g, 0.008, 0.055, 0.09, plastic, -1.253, 0.905, 0.34, 0.002); rbox(g, 0.026, 0.028, 0.03, orange, -1.29, 0.92, 0.434, 0.006);

    g = fresh('cv_ipu_fan');
    var fx = -1.43, fy = 0.935, fz = 0.39;                                              /* scroll blower after the inverter fins */
    var sc = new T.Shape();
    for (i = 0; i <= 40; i++) { a = i / 40 * Math.PI * 2; var rr = 0.062 + 0.022 * i / 40; sc[i ? 'lineTo' : 'moveTo'](fz + Math.cos(a) * rr, fy + Math.sin(a) * rr); }
    var sg = new T.ExtrudeGeometry(sc, { depth: 0.055, bevelEnabled: false });
    mesh(g, sg, plastic, fx + 0.028, 0, 0).rotation.y = -Math.PI / 2;
    rod(g, black, [fx - 0.055, fy, fz], [fx - 0.025, fy, fz], 0.042); rod(g, dull, [fx - 0.062, fy, fz], [fx - 0.055, fy, fz], 0.022);
    for (i = 0; i < 24; i++) { a = i * Math.PI / 12; box(g, 0.012, 0.004, 0.012, white, fx - 0.033, fy + Math.cos(a) * 0.052, fz + Math.sin(a) * 0.052).rotation.x = a; }
    tube(g, plastic, [[-1.41, 0.85, 0.39], [-1.42, 0.875, 0.39]], 0.045);                   /* duct from the inverter fins */
    /* inlet duct from the vent in the rear shelf down to the battery */
    tube(g, plastic, [[-1.3, 1.07, -0.26], [-1.39, 1.02, -0.26], [-1.43, 0.93, -0.22], [-1.42, 0.87, -0.18]], 0.038);
    rbox(g, 0.06, 0.012, 0.15, black, -1.29, 1.077, -0.26, 0.004);
    rbox(g, 0.19, 0.03, 0.5, plastic, -1.355, 0.868, -0.19, 0.01);                          /* air plenum over the modules */
    rbox(g, 0.2, 0.018, 0.82, plastic, -1.355, 0.566, -0.03, 0.006);                        /* outlet duct below */

    g = part('cv_add_hybrid_busbars');
    [[0.33, 0.6], [0.37, 0.585]].forEach(function (p) { tube(g, copper, [[-1.26, 0.62, p[0]], [-1.245, p[1], p[0] - 0.05], [-1.245, p[1], 0.26], [-1.255, 0.62, 0.23]], 0.006); });
    tube(g, orange, [[-1.262, 0.62, 0.17], [-1.245, 0.585, 0.11], [-1.245, 0.59, -0.42], [-1.248, 0.63, -0.46], [-1.262, 0.63, -0.468]], 0.007);
    tube(g, orange, [[-1.255, 0.88, 0.23], [-1.243, 0.862, 0.12], [-1.243, 0.858, -0.19], [-1.26, 0.875, -0.22]], 0.007);
    tube(g, black, [[-1.25, 0.965, -0.3], [-1.242, 0.99, -0.14], [-1.242, 0.99, 0.2], [-1.25, 0.965, 0.34], [-1.248, 0.85, 0.4]], 0.008);
    [-0.12, 0.08, 0.3].forEach(function (z) { rbox(g, 0.018, 0.022, 0.035, white, -1.244, 0.99, z, 0.004); });

    /* ================= high voltage cables ================= */
    g = fresh('cv_hv_cables');
    [-0.027, 0, 0.027].forEach(function (d) {
      tube(g, orange, [[-1.248, 0.63, 0.37 + d * 1.4], [-1.21, 0.52, 0.2 + d], [-1.15, 0.4, -0.22 + d], [-0.95, 0.268, -0.3 + d], [-0.75, 0.262, -0.3 + d], [-0.55, 0.262, -0.3 + d], [0.1, 0.262, -0.3 + d], [0.6, 0.262, -0.3 + d], [0.86, 0.28, -0.28 + d], [1.04, 0.45, -0.22 + d], [1.08, 0.66, -0.16 + d], [1.2, 0.715, -0.07 + d], [1.36, 0.71, 0.005 + d], [CX + d * 0.8, 0.655, 0.005]], 0.011);
    });
    [-0.011, 0.011].forEach(function (d) {
      tube(g, orange, [[-1.29, 0.92, 0.445 + d], [-1.21, 0.62, 0.26 + d], [-1.12, 0.38, -0.2 + d], [-0.9, 0.258, -0.245 + d], [-0.65, 0.258, -0.245 + d], [-0.2, 0.258, -0.245 + d], [0.3, 0.258, -0.245 + d], [0.6, 0.258, -0.245 + d], [0.9, 0.3, -0.22 + d], [1.05, 0.5, -0.16 + d], [1.14, 0.69, -0.06 + d], [1.5, 0.66, -0.045 + d], [1.6, 0.56, 0.02 + d], [1.64, 0.46, 0.22 + d], [1.62, 0.43, 0.29 + d]], 0.008);
    });
    [-0.6, 0.1, 0.6].forEach(function (x) { rbox(g, 0.045, 0.012, 0.13, dull, x, 0.248, -0.285, 0.004); });   /* cable stays */
    rbox(g, 0.1, 0.02, 0.1, black, 1.083, 0.64, -0.16, 0.006);                                               /* firewall protector */

    /* ================= shift lever and control cable ================= */
    g = part('cv_add_hybrid_shifter');
    var sh = new T.Shape(); sh.moveTo(0.3, 0.405); sh.lineTo(0.52, 0.405); sh.lineTo(0.5, 0.46); sh.lineTo(0.45, 0.525); sh.lineTo(0.36, 0.525); sh.lineTo(0.3, 0.45); sh.closePath();
    sh.holes.push(circlePath(T.Path, 0.35, 0.445, 0.02)); sh.holes.push(circlePath(T.Path, 0.465, 0.438, 0.016));
    [[-0.05, -0.042], [0.042, 0.05]].forEach(function (z) { extrude(g, plastic, sh, z[0], z[1]); });
    rbox(g, 0.25, 0.012, 0.13, dull, 0.41, 0.402, 0, 0.004);                             /* base */
    cyl(g, steel, 0.42, 0.47, 0, 0.012, 0.1); rod(g, steel, [0.42, 0.45, 0], [0.4, 0.67, 0], 0.01);
    rod(g, black, [0.402, 0.65, 0], [0.399, 0.685, 0], 0.017); rbox(g, 0.052, 0.062, 0.058, black, 0.398, 0.712, 0, 0.022);  /* knob */
    box(g, 0.004, 0.036, 0.024, bright, 0.425, 0.714, 0);
    var es = new T.Shape(); es.moveTo(0.31, -0.06); es.lineTo(0.49, -0.06); es.quadraticCurveTo(0.53, 0, 0.49, 0.06); es.lineTo(0.31, 0.06); es.quadraticCurveTo(0.28, 0, 0.31, -0.06);
    var slot = new T.Path(); slot.moveTo(0.34, -0.012); slot.lineTo(0.47, -0.012); slot.lineTo(0.47, 0.012); slot.lineTo(0.34, 0.012); slot.closePath(); es.holes.push(slot);
    var eg = new T.ExtrudeGeometry(es, { depth: 0.008, bevelEnabled: false });
    mesh(g, eg, bright, 0, 0.555, 0).rotation.x = Math.PI / 2;                            /* gate and indicator */
    rod(g, black, [0.44, 0.47, 0.065], [0.49, 0.47, 0.065], 0.018); rod(g, steel, [0.415, 0.47, 0.065], [0.44, 0.47, 0.065], 0.006);  /* shift lock solenoid */
    rbox(g, 0.03, 0.022, 0.02, red, 0.36, 0.54, 0.062, 0.005);                            /* release lever */
    tube(g, black, [[0.46, 0.47, 0.075], [0.53, 0.43, 0.06], [0.58, 0.42, 0.02]], 0.004);

    g = part('cv_add_hybrid_cable');
    rod(g, steel, [0.41, 0.455, -0.022], [0.53, 0.44, -0.028], 0.004);
    rbox(g, 0.075, 0.03, 0.036, black, 0.565, 0.435, -0.03, 0.01);
    tube(g, black, [[0.6, 0.435, -0.03], [0.82, 0.4, -0.06], [1.0, 0.45, -0.1], [1.07, 0.6, -0.11], [1.13, 0.665, -0.118], [1.19, 0.66, -0.126], [1.23, 0.648, -0.129]], 0.009);
    rbox(g, 0.035, 0.034, 0.034, iron, 1.232, 0.632, -0.129, 0.006);                       /* bracket on the case */
    rod(g, steel, [1.23, 0.648, -0.129], [1.287, 0.655, -0.129], 0.004);
    rbox(g, 0.06, 0.05, 0.05, rubber, 1.068, 0.59, -0.11, 0.015);                          /* firewall grommet */
  });
})();
