/* Civic Hybrid engine area: LDA2 internals and externals, intake, exhaust, EVAP canister.
   Shapes follow the arrangement in the Honda parts diagrams; sizes and positions are approximate.
   Cylinders are at z 0.09 to 0.345 (timing chain at the passenger end), crank axis at x 1.43, y 0.45. */
(function () {
  'use strict';
  var def = window.CIVIC_DEF;
  function add(k, name, group, what) { def('cv_add_engine_' + k, name, group, what); }

  add('crankshaft', 'Crankshaft and bearings', 'Engine', 'Turns piston movement into rotation and drives the IMA motor. Low oil level or pressure damages the bearings and causes knocking.');
  add('pistons', 'Pistons, rings and connecting rods', 'Engine', 'Four pistons in the block. Worn or stuck rings cause oil burning and low compression.');
  add('camshaft', 'Camshaft', 'Engine', 'Single overhead cam that works the valves. Poor oil changes wear the lobes.');
  add('rockers', 'Rocker arms and shafts', 'Engine', 'Pass cam movement to the valves; oil pressure switches them to close valves for cylinder shutdown. Sludge can stick the switching pins, and wrong valve clearance causes ticking or rough running.');
  add('valves', 'Valves and springs', 'Engine', 'One intake and one exhaust valve per cylinder. Check clearance if the engine idles roughly or ticks.');
  add('chain', 'Timing chain, sprockets and guides', 'Engine', 'Drives the camshaft from the crankshaft. A stretched chain or worn tensioner rattles and can set a timing code.');
  add('chaincase', 'Timing chain case', 'Engine', 'Cover over the timing chain, sealed with liquid gasket. Oil seeps from the seal or joint.');
  add('oilpump', 'Oil pump and pickup strainer', 'Engine', 'Draws oil from the pan and pressurises the engine. A blocked strainer or worn pump lights the oil pressure lamp: stop the engine.');
  add('flywheel', 'Drive plate (flywheel)', 'Engine', 'Plate at the transmission end of the crankshaft, behind the IMA motor, that passes drive to the CVT.');
  add('injectors', 'Fuel rail and injectors', 'Fuel', 'Four injectors spray fuel into the intake ports. A clogged or leaking one causes a misfire or fuel smell.');
  add('vtec', 'VTEC oil control solenoids', 'Engine', 'Send oil pressure to the rocker arms. Leaking gaskets drip oil; clogged screens set engine codes.');
  add('pcv', 'PCV valve and breather tubes', 'Engine', 'Draws crankcase fumes back into the intake. A stuck valve or split tube causes oil leaks or a rough idle.');
  add('egr', 'EGR valve and pipe', 'Intake', 'Returns some exhaust to the intake to cut emissions and pumping loss. Carbon build-up can stick it and cause a rough idle or a code.');
  add('purge', 'EVAP purge valve and hoses', 'Fuel', 'Lets stored fuel vapour into the engine. A stuck valve sets an evaporative code or causes hard starting after refuelling.');
  add('sensors', 'Engine sensors', 'Electrical', 'Crank, cam, knock, manifold pressure and coolant sensors and the oil pressure switch. A failed one usually sets a check engine code.');
  add('harness', 'Engine wire harness', 'Electrical', 'Wiring to the coils, injectors and sensors. Heat-hardened or chafed wires cause intermittent faults.');
  add('tensioner', 'Drive belt auto tensioner', 'Engine', 'Spring loaded pulley that keeps the belt tight. A worn one squeals or rattles.');
  add('waterhoses', 'Engine coolant hoses and pipe', 'Cooling', 'Small hoses between the engine, heater and throttle body. Check for swelling and crusted coolant at the clamps.');
  add('resonator', 'Air inlet duct and resonator chambers', 'Intake', 'Draws cold air from the front to the air filter box; the hollow chambers quieten intake noise. Cracks after front end damage.');
  add('heatshields', 'Exhaust heat shields', 'Exhaust', 'Thin metal plates that keep exhaust heat off the floor. A loose one rattles.');
  add('hangers', 'Exhaust rubber hangers', 'Exhaust', 'Rubber loops that carry the exhaust. A broken one lets the pipe knock against the body.');

  window.CIVIC_AREAS.push(function (k) {
    var T = k.T, M = k.M, part = k.part, mesh = k.mesh, box = k.box, rbox = k.rbox, rod = k.rod, tube = k.tube;
    var black = M(0x131416, 0.5, 0.2), plastic = M(0x2b2d31, 0.55, 0.15), rubber = M(0x18191a, 0.92, 0), alu = M(0xb6b9bd, 0.42, 0.7), dull = M(0x85878a, 0.6, 0.55),
      steel = M(0x9c9fa3, 0.35, 0.85), bright = M(0xd3d6da, 0.22, 0.95), iron = M(0x55575a, 0.6, 0.6), rust = M(0x8a6f5c, 0.6, 0.55), brass = M(0xa8894a, 0.4, 0.7),
      white = M(0xd9dad2, 0.7, 0), yellow = M(0xe7c11d, 0.5, 0.05), blue = M(0x2c5f9e, 0.6, 0.1), copper = M(0xa0623c, 0.45, 0.7), shield = M(0xc3c6c9, 0.5, 0.75);
    var X = 1.43, CY = 0.45, CZ = [0.09, 0.175, 0.26, 0.345];

    function fresh(id) { var g = part(id); g.clear(); return g; }
    function mine(n) { return part('cv_add_engine_' + n); }
    /* cylinder along z (across the car) and along y */
    function dz(g, mat, x, y, z, r, len, seg) { var m = mesh(g, new T.CylinderGeometry(r, r, len, seg || 28), mat, x, y, z); m.rotation.x = Math.PI / 2; return m; }
    function dy(g, mat, x, y, z, r, len, seg) { return mesh(g, new T.CylinderGeometry(r, r, len, seg || 24), mat, x, y, z); }
    function ball(g, mat, x, y, z, r) { return mesh(g, new T.SphereGeometry(r, 16, 12), mat, x, y, z); }
    function cone(g, mat, a, b, r0, r1) { var m = rod(g, mat, a, b, r0, 20), h = m.geometry.parameters.height; m.geometry.dispose(); m.geometry = new T.CylinderGeometry(r1, r0, h, 20); return m; }
    function torusZ(g, mat, x, y, z, R, r) { return mesh(g, new T.TorusGeometry(R, r, 8, 36), mat, x, y, z); }
    /* side outline [x, y] extruded across the car from z0 to z1 */
    function prism(g, mat, pts, z0, z1, bev) {
      var s = new T.Shape(); pts.forEach(function (p, i) { s[i ? 'lineTo' : 'moveTo'](p[0], p[1]); });
      var b = bev == null ? 0.008 : bev;
      var geo = new T.ExtrudeGeometry(s, { depth: z1 - z0 - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2 });
      return mesh(g, geo, mat, 0, 0, z0 + b);
    }
    var g, i;

    /* ---------- block, pan, head ---------- */
    g = fresh('cv_block');
    prism(g, dull, [[1.335, 0.33], [1.525, 0.33], [1.53, 0.42], [1.505, 0.47], [1.505, 0.583], [1.32, 0.583], [1.32, 0.47], [1.33, 0.42]], 0.04, 0.4, 0.012);
    for (i = 0; i < 5; i++) { var rz = 0.048 + i * 0.085; box(g, 0.012, 0.19, 0.012, dull, 1.509, 0.48, rz); box(g, 0.012, 0.19, 0.012, dull, 1.316, 0.48, rz); }
    rod(g, dull, [1.515, 0.52, 0.05], [1.515, 0.52, 0.39], 0.011);
    CZ.forEach(function (z) { rod(g, iron, [1.5, 0.535, z + 0.02], [1.511, 0.535, z + 0.02], 0.016); });
    dz(g, dull, X, CY, 0.035, 0.14, 0.018, 36);
    rod(g, alu, [1.5, 0.37, 0.3], [1.575, 0.36, 0.3], 0.026);

    CZ.concat([0.432]).forEach(function (z) { var zc = z - 0.043; box(g, 0.13, 0.028, 0.02, iron, X, 0.408, zc); });
    rbox(g, 0.14, 0.022, 0.012, iron, X, 0.4, 0.052, 0.004); box(g, 0.014, 0.014, 0.34, iron, X - 0.05, 0.4, 0.215); box(g, 0.014, 0.014, 0.34, iron, X + 0.05, 0.4, 0.215);
    rbox(g, 0.012, 0.09, 0.11, alu, 1.311, 0.53, 0.13, 0.004); [0.105, 0.13, 0.155].forEach(function (z) { box(g, 0.006, 0.065, 0.007, dull, 1.304, 0.53, z); });

    g = fresh('cv_sump');
    prism(g, alu, [[1.335, 0.33], [1.525, 0.33], [1.515, 0.295], [1.475, 0.285], [1.455, 0.245], [1.36, 0.245], [1.345, 0.27]], 0.055, 0.39, 0.012);
    box(g, 0.21, 0.008, 0.37, alu, X, 0.328, 0.222);
    for (i = 0; i < 6; i++) box(g, 0.08, 0.012, 0.01, alu, 1.405, 0.243, 0.1 + i * 0.048);
    rod(g, iron, [1.36, 0.262, 0.34], [1.33, 0.258, 0.34], 0.013, 6);

    g = fresh('cv_oil_filter');
    rod(g, white, [1.575, 0.36, 0.3], [1.645, 0.346, 0.3], 0.036);
    rod(g, iron, [1.645, 0.346, 0.3], [1.662, 0.343, 0.3], 0.03, 14);
    rod(g, steel, [1.567, 0.362, 0.3], [1.576, 0.36, 0.3], 0.038);

    g = fresh('cv_head');
    prism(g, alu, [[1.32, 0.588], [1.505, 0.588], [1.53, 0.615], [1.53, 0.665], [1.505, 0.71], [1.325, 0.71], [1.3, 0.67], [1.3, 0.61]], 0.045, 0.4, 0.008);
    prism(g, black, [[1.33, 0.71], [1.5, 0.71], [1.485, 0.748], [1.455, 0.765], [1.37, 0.765], [1.342, 0.748]], 0.05, 0.395, 0.012);
    CZ.forEach(function (z) { box(g, 0.12, 0.006, 0.014, black, 1.413, 0.768, z); rod(g, iron, [1.303, 0.635, z], [1.29, 0.635, z], 0.022); });

    g = fresh('cv_cover');
    prism(g, plastic, [[1.19, 0.772], [1.45, 0.772], [1.47, 0.785], [1.44, 0.812], [1.3, 0.822], [1.21, 0.81]], -0.09, 0.335, 0.012);
    rbox(g, 0.085, 0.008, 0.2, white, 1.34, 0.822, 0.12, 0.003); /* IMA badge */
    rbox(g, 0.035, 0.012, 0.36, black, 1.405, 0.815, 0.12, 0.004); box(g, 0.014, 0.004, 0.14, shield, 1.405, 0.822, 0.12);
    for (i = 0; i < 4; i++) box(g, 0.01, 0.006, 0.39, black, 1.215 + i * 0.02, 0.816 + i * 0.002, 0.12);
    [[1.23, -0.05], [1.23, 0.29], [1.43, -0.05], [1.43, 0.29]].forEach(function (p) { dy(g, rubber, p[0], 0.77, p[1], 0.012, 0.03); });

    g = fresh('cv_oil_cap');
    dy(g, black, 1.45, 0.775, 0.37, 0.02, 0.03); dy(g, black, 1.45, 0.797, 0.37, 0.034, 0.018, 12);
    box(g, 0.055, 0.008, 0.012, black, 1.45, 0.808, 0.37);
    tube(g, iron, [[1.5, 0.45, 0.385], [1.545, 0.58, 0.385], [1.555, 0.72, 0.38]], 0.008);
    var loop = mesh(g, new T.TorusGeometry(0.018, 0.005, 8, 20), yellow, 1.556, 0.742, 0.378); loop.rotation.y = 0.5;

    /* ---------- plugs and coils ---------- */
    var cf = fresh('cv_coils_f'), cr = fresh('cv_coils_r'), pl = fresh('cv_plugs');
    CZ.forEach(function (z) {
      [[cf, 1], [cr, -1]].forEach(function (c) {
        var d = c[1], x0 = 1.415 + d * 0.085;
        var P = function (t) { return [x0 + d * 0.075 * t, 0.66 + 0.11 * t, z + d * 0.012]; };
        rod(pl, steel, P(-0.18), P(0.02), 0.007); rod(pl, bright, P(0.02), P(0.14), 0.011, 6); cone(pl, white, P(0.14), P(0.38), 0.008, 0.006); rod(pl, steel, P(0.38), P(0.45), 0.004);
        rod(c[0], rubber, P(0.36), P(0.62), 0.012); rod(c[0], black, P(0.6), P(0.92), 0.017);
        var top = P(1); rbox(c[0], 0.042, 0.032, 0.046, black, top[0], top[1], top[2], 0.008);
        box(c[0], 0.022, 0.018, 0.022, white, top[0] + d * 0.028, top[1], top[2]);
      });
    });

    /* ---------- rotating parts inside the block ---------- */
    g = mine('crankshaft');
    dz(g, steel, X, CY, 0.215, 0.022, 0.37);
    CZ.forEach(function (z, n) {
      var up = n === 0 || n === 3 ? 1 : -1;
      [-0.022, 0.022].forEach(function (d) { prism(g, iron, [[X - 0.035, CY], [X - 0.018, CY + up * 0.047], [X + 0.018, CY + up * 0.047], [X + 0.035, CY], [X + 0.045, CY - up * 0.035], [X, CY - up * 0.055], [X - 0.045, CY - up * 0.035]], z + d - 0.007, z + d + 0.007, 0.002); });
      dz(g, bright, X, CY + up * 0.033, z, 0.017, 0.032);
    });
    dz(g, steel, X, CY, 0.425, 0.014, 0.05); dz(g, iron, X, CY, 0.022, 0.045, 0.016);

    g = mine('pistons');
    CZ.forEach(function (z, n) {
      var up = n === 0 || n === 3 ? 1 : -1, py = up > 0 ? 0.56 : 0.54;
      dy(g, alu, X, py, z, 0.036, 0.042);
      [0.016, 0.008, 0.001].forEach(function (d) { var r = mesh(g, new T.TorusGeometry(0.036, 0.0018, 6, 32), black, X, py + d, z); r.rotation.x = Math.PI / 2; });
      dz(g, bright, X, py - 0.008, z, 0.008, 0.06);
      rod(g, steel, [X, CY + up * 0.033, z], [X, py - 0.008, z], 0.009, 10);
      dz(g, steel, X, CY + up * 0.033, z, 0.025, 0.018);
    });

    /* ---------- valve gear ---------- */
    g = mine('camshaft');
    dz(g, steel, 1.41, 0.672, 0.225, 0.012, 0.37);
    CZ.forEach(function (z, n) {
      [-0.022, 0, 0.022].forEach(function (d, j) {
        var lobe = dz(g, bright, 1.41, 0.672, z + d, 0.018, 0.011, 18), a = n * 1.57 + j * 0.9;
        lobe.position.x += Math.cos(a) * 0.004; lobe.position.y += Math.sin(a) * 0.004;
      });
    });

    g = mine('rockers');
    [1, -1].forEach(function (d) {
      dz(g, bright, 1.41 + d * 0.038, 0.698, 0.218, 0.008, 0.34);
      CZ.forEach(function (z) {
        [-0.012, 0.012].forEach(function (o) { tube(g, iron, [[1.41 + d * 0.012, 0.692, z + o], [1.41 + d * 0.038, 0.701, z + o], [1.41 + d * 0.066, 0.69, z + o]], 0.0065); });
        dz(g, iron, 1.41 + d * 0.038, 0.698, z, 0.012, 0.036, 14);
      });
    });

    g = mine('valves');
    CZ.forEach(function (z) {
      [1, -1].forEach(function (d) {
        var a = [1.41 + d * 0.03, 0.594, z], b = [1.41 + d * 0.068, 0.685, z], at = function (t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z]; };
        cone(g, steel, at(0), at(0.1), d > 0 ? 0.017 : 0.015, 0.004); rod(g, bright, at(0.08), b, 0.0035, 10);
        for (var c = 0; c < 5; c++) {
          var p = at(0.5 + c * 0.09), ring = mesh(g, new T.TorusGeometry(0.01, 0.0022, 6, 20), iron, p[0], p[1], z);
          ring.quaternion.setFromUnitVectors(k.V(0, 0, 1), k.V(b[0] - a[0], b[1] - a[1], 0).normalize());
        }
        rod(g, dull, at(0.9), at(0.95), 0.012);
      });
    });

    /* ---------- timing chain and case ---------- */
    g = mine('chain');
    dz(g, iron, 1.41, 0.672, 0.412, 0.05, 0.008, 36); dz(g, steel, 1.41, 0.672, 0.412, 0.016, 0.016);
    for (i = 0; i < 6; i++) dz(g, black, 1.41 + Math.cos(i * 1.047) * 0.031, 0.672 + Math.sin(i * 1.047) * 0.031, 0.417, 0.008, 0.004, 12);
    dz(g, iron, X, CY, 0.412, 0.026, 0.012);
    var ch = [];
    for (i = 0; i <= 8; i++) { var a = i * Math.PI / 8; ch.push([1.41 + Math.cos(a) * 0.054, 0.672 + Math.sin(a) * 0.054, 0.412]); }
    ch.push([1.368, 0.57, 0.412]);
    for (i = 0; i <= 6; i++) { a = Math.PI + i * Math.PI / 6; ch.push([X + Math.cos(a) * 0.03, CY + Math.sin(a) * 0.03, 0.412]); }
    ch.push([1.462, 0.57, 0.412], ch[0]);
    tube(g, steel, ch, 0.0055);
    tube(g, black, [[1.378, 0.64, 0.412], [1.352, 0.565, 0.412], [1.385, 0.47, 0.412]], 0.007);
    tube(g, black, [[1.473, 0.645, 0.412], [1.476, 0.565, 0.412], [1.463, 0.475, 0.412]], 0.007);
    rod(g, alu, [1.315, 0.555, 0.412], [1.35, 0.563, 0.412], 0.014);

    g = mine('chaincase');
    prism(g, alu, [[1.385, 0.335], [1.49, 0.335], [1.52, 0.42], [1.495, 0.53], [1.492, 0.685], [1.455, 0.738], [1.365, 0.738], [1.325, 0.685], [1.315, 0.54], [1.34, 0.43]], 0.42, 0.432, 0.004);
    tube(g, alu, [[1.385, 0.338, 0.43], [1.49, 0.338, 0.43], [1.518, 0.42, 0.43], [1.493, 0.53, 0.43], [1.49, 0.683, 0.43], [1.455, 0.735, 0.43], [1.365, 0.735, 0.43], [1.328, 0.683, 0.43], [1.318, 0.54, 0.43], [1.343, 0.43, 0.43], [1.385, 0.338, 0.43]], 0.006);
    torusZ(g, black, X, CY, 0.433, 0.026, 0.006);

    g = mine('oilpump');
    torusZ(g, alu, X, CY, 0.393, 0.04, 0.016); dz(g, alu, X, 0.385, 0.388, 0.034, 0.026);
    rod(g, alu, [1.475, 0.375, 0.39], [1.475, 0.475, 0.39], 0.016); rod(g, iron, [1.475, 0.36, 0.39], [1.475, 0.375, 0.39], 0.012, 6);
    tube(g, steel, [[1.43, 0.355, 0.36], [1.42, 0.295, 0.31], [1.41, 0.272, 0.24]], 0.012);
    dy(g, iron, 1.41, 0.266, 0.23, 0.033, 0.018);

    g = mine('flywheel');
    dz(g, steel, X, CY, -0.036, 0.13, 0.006, 48); torusZ(g, iron, X, CY, -0.036, 0.133, 0.007); dz(g, iron, X, CY, -0.036, 0.042, 0.014);
    for (i = 0; i < 8; i++) dz(g, black, X + Math.cos(i * 0.785) * 0.085, CY + Math.sin(i * 0.785) * 0.085, -0.036, 0.016, 0.0075, 14);

    /* ---------- intake ---------- */
    g = fresh('cv_intake');
    CZ.forEach(function (z, n) {
      tube(g, plastic, [[1.535, 0.64, z], [1.595, 0.648, z], [1.645, 0.695, z], [1.64, 0.742, z - (z - 0.215) * 0.2], [1.6, 0.752, z - (z - 0.215) * 0.3]], 0.026);
      rbox(g, 0.014, 0.05, 0.066, plastic, 1.54, 0.64, z, 0.005);
    });
    rod(g, plastic, [1.595, 0.742, 0.07], [1.595, 0.742, 0.33], 0.042);
    ball(g, plastic, 1.595, 0.742, 0.33, 0.042); ball(g, plastic, 1.595, 0.742, 0.07, 0.042);
    rod(g, plastic, [1.595, 0.742, 0.07], [1.595, 0.742, 0.02], 0.034);

    rbox(g, 0.022, 0.055, 0.35, alu, 1.538, 0.64, 0.215, 0.006);
    rod(g, plastic, [1.56, 0.6, 0.3], [1.52, 0.52, 0.3], 0.008, 8);

    g = fresh('cv_throttle');
    rod(g, alu, [1.595, 0.742, 0.02], [1.595, 0.742, -0.03], 0.038);
    torusZ(g, iron, 1.595, 0.742, -0.028, 0.034, 0.005);
    rbox(g, 0.055, 0.06, 0.045, black, 1.595, 0.692, -0.004, 0.012); box(g, 0.02, 0.025, 0.03, white, 1.628, 0.69, -0.004);

    g = fresh('cv_intake_duct');
    tube(g, rubber, [[1.595, 0.742, -0.03], [1.585, 0.75, -0.075], [1.62, 0.742, -0.12], [1.66, 0.725, -0.15]], 0.038);
    [-0.05, -0.066, -0.082].forEach(function (z, n) { var r = torusZ(g, rubber, 1.586 + n * 0.006, 0.749, z, 0.04, 0.006); r.rotation.y = n * 0.25; });
    torusZ(g, bright, 1.595, 0.743, -0.033, 0.04, 0.004);

    g = fresh('cv_airbox');
    prism(g, plastic, [[1.6, 0.6], [1.77, 0.6], [1.79, 0.68], [1.59, 0.68]], -0.35, -0.14, 0.012);
    box(g, 0.205, 0.01, 0.215, rubber, 1.69, 0.684, -0.245);
    prism(g, black, [[1.595, 0.69], [1.785, 0.69], [1.76, 0.735], [1.63, 0.752]], -0.345, -0.145, 0.01);
    for (i = 0; i < 4; i++) { var rib = box(g, 0.125, 0.005, 0.012, plastic, 1.695, 0.747, -0.31 + i * 0.043); rib.rotation.z = -0.13; }
    rbox(g, 0.05, 0.03, 0.035, black, 1.66, 0.755, -0.16, 0.008); box(g, 0.018, 0.02, 0.022, white, 1.63, 0.76, -0.16); /* air flow meter */
    rbox(g, 0.07, 0.09, 0.07, plastic, 1.625, 0.69, -0.38, 0.016);

    g = mine('resonator');
    prism(g, black, [[1.855, 0.645], [1.975, 0.645], [1.99, 0.665], [1.955, 0.695], [1.87, 0.705]], -0.03, 0.2, 0.01);
    for (i = 0; i < 6; i++) box(g, 0.075, 0.005, 0.012, plastic, 1.912, 0.702, 0.0 + i * 0.033);
    tube(g, black, [[1.775, 0.645, -0.2], [1.85, 0.665, -0.18], [1.885, 0.668, -0.1], [1.91, 0.67, -0.03]], 0.031);
    torusZ(g, rubber, 1.895, 0.669, -0.065, 0.033, 0.007);
    tube(g, black, [[1.85, 0.665, -0.18], [1.87, 0.61, -0.21], [1.9, 0.57, -0.24]], 0.014);
    rbox(g, 0.075, 0.07, 0.1, black, 1.93, 0.55, -0.38, 0.02); tube(g, black, [[1.9, 0.57, -0.24], [1.92, 0.57, -0.29], [1.93, 0.56, -0.34]], 0.018);

    /* ---------- fuel, vapour and emission plumbing ---------- */
    g = mine('injectors');
    CZ.forEach(function (z) {
      var a = [1.53, 0.668, z + 0.033], b = [1.565, 0.71, z + 0.033];
      rod(g, steel, a, [1.542, 0.682, z + 0.033], 0.006); rod(g, blue, [1.542, 0.682, z + 0.033], b, 0.011); box(g, 0.022, 0.016, 0.018, black, 1.575, 0.705, z + 0.033);
    });
    rod(g, bright, [1.568, 0.716, 0.09], [1.568, 0.716, 0.39], 0.01);
    dz(g, dull, 1.568, 0.716, 0.4, 0.017, 0.024);
    tube(g, black, [[1.568, 0.716, 0.09], [1.55, 0.72, 0.03], [1.4, 0.74, -0.03], [1.22, 0.76, -0.06]], 0.007);

    g = mine('vtec');
    [[1.34, 0.02], [1.47, 0.02]].forEach(function (p) {
      rbox(g, 0.055, 0.045, 0.04, alu, p[0], 0.655, p[1], 0.008); rod(g, black, [p[0], 0.677, p[1]], [p[0], 0.722, p[1]], 0.017); box(g, 0.02, 0.018, 0.03, black, p[0], 0.724, p[1] - 0.018);
    });

    g = mine('pcv');
    dy(g, brass, 1.54, 0.565, 0.13, 0.012, 0.035, 8);
    tube(g, black, [[1.515, 0.545, 0.13], [1.55, 0.56, 0.13], [1.575, 0.62, 0.125], [1.59, 0.705, 0.13]], 0.009);
    tube(g, rubber, [[1.38, 0.76, 0.06], [1.42, 0.79, -0.04], [1.53, 0.79, -0.1], [1.6, 0.775, -0.11]], 0.009);

    g = mine('egr');
    rbox(g, 0.06, 0.03, 0.07, alu, 1.515, 0.725, -0.0, 0.008); dy(g, alu, 1.515, 0.758, 0.0, 0.026, 0.04); dy(g, black, 1.515, 0.79, 0.0, 0.031, 0.026); dy(g, black, 1.515, 0.81, 0.0, 0.018, 0.014);
    box(g, 0.022, 0.018, 0.028, white, 1.515, 0.806, -0.028);
    tube(g, rust, [[1.315, 0.64, 0.05], [1.33, 0.7, 0.01], [1.43, 0.722, -0.01], [1.485, 0.732, 0.0]], 0.011);
    tube(g, steel, [[1.545, 0.735, 0.0], [1.575, 0.74, 0.03], [1.595, 0.742, 0.05]], 0.011);

    g = mine('purge');
    rbox(g, 0.045, 0.04, 0.05, black, 1.6, 0.805, 0.07, 0.01); box(g, 0.02, 0.018, 0.022, white, 1.632, 0.807, 0.07);
    tube(g, rubber, [[1.6, 0.785, 0.07], [1.595, 0.76, 0.09], [1.59, 0.748, 0.1]], 0.007);
    tube(g, black, [[1.6, 0.805, 0.04], [1.54, 0.815, -0.04], [1.38, 0.83, -0.1], [1.15, 0.8, -0.12]], 0.007);

    g = fresh('cv_canister');
    prism(g, plastic, [[-1.7, 0.37], [-1.57, 0.37], [-1.54, 0.4], [-1.54, 0.45], [-1.57, 0.48], [-1.7, 0.48]], -0.49, -0.25, 0.018);
    for (i = 0; i < 3; i++) box(g, 0.17, 0.008, 0.012, black, -1.62, 0.484, -0.44 + i * 0.07);
    [-0.4, -0.35, -0.3].forEach(function (z) { dy(g, black, -1.6, 0.497, z, 0.009, 0.035, 10); });
    rbox(g, 0.05, 0.05, 0.06, black, -1.72, 0.42, -0.3, 0.012); box(g, 0.025, 0.02, 0.02, white, -1.72, 0.455, -0.3);
    rbox(g, 0.1, 0.065, 0.07, black, -1.64, 0.425, -0.55, 0.025); tube(g, black, [[-1.66, 0.43, -0.49], [-1.66, 0.43, -0.52]], 0.012);
    tube(g, black, [[-1.6, 0.51, -0.35], [-1.55, 0.53, -0.34], [-1.3, 0.47, -0.3], [-1.02, 0.42, -0.2]], 0.008);
    tube(g, black, [[-1.6, 0.51, -0.4], [-1.52, 0.55, -0.42], [-1.45, 0.58, -0.55], [-1.38, 0.74, -0.7]], 0.008);

    /* ---------- sensors and harness ---------- */
    g = mine('sensors');
    var sensor = function (x, y, z, ax, ay, az) {
      rod(g, brass, [x, y, z], [x + ax * 0.018, y + ay * 0.018, z + az * 0.018], 0.012, 8);
      rod(g, black, [x + ax * 0.018, y + ay * 0.018, z + az * 0.018], [x + ax * 0.045, y + ay * 0.045, z + az * 0.045], 0.011, 10);
    };
    sensor(1.505, 0.53, 0.22, 1, 0, 0); /* knock */
    sensor(1.52, 0.41, 0.36, 1, 0, 0); /* crank */
    sensor(1.3, 0.69, 0.1, -1, 0, 0); /* cam */
    sensor(1.52, 0.4, 0.2, 1, 0, 0); /* oil pressure */
    sensor(1.31, 0.625, 0.385, -1, 0, 0); /* coolant temperature */
    rbox(g, 0.04, 0.025, 0.055, black, 1.595, 0.795, 0.27, 0.008); /* manifold pressure */

    g = mine('harness');
    tube(g, black, [[1.33, 0.755, -0.02], [1.3, 0.76, 0.06], [1.3, 0.76, 0.2], [1.3, 0.76, 0.37], [1.36, 0.765, 0.405], [1.47, 0.765, 0.405], [1.535, 0.74, 0.38], [1.555, 0.725, 0.25], [1.555, 0.725, 0.1], [1.52, 0.75, -0.02], [1.42, 0.75, -0.08], [1.33, 0.755, -0.02]], 0.009);
    CZ.forEach(function (z) { tube(g, black, [[1.3, 0.76, z - 0.02], [1.29, 0.785, z - 0.012], [1.295, 0.772, z - 0.012]], 0.005); tube(g, black, [[1.555, 0.725, z + 0.02], [1.575, 0.708, z + 0.033]], 0.005); });
    tube(g, black, [[1.555, 0.725, 0.22], [1.55, 0.62, 0.21], [1.545, 0.53, 0.22]], 0.007);
    tube(g, black, [[1.535, 0.74, 0.38], [1.56, 0.56, 0.37], [1.56, 0.41, 0.36]], 0.007);
    tube(g, black, [[1.42, 0.75, -0.08], [1.35, 0.77, -0.25], [1.36, 0.76, -0.45], [1.44, 0.72, -0.57]], 0.015);

    /* ---------- cooling on the engine ---------- */
    g = fresh('cv_water_pump');
    dz(g, alu, 1.36, 0.53, 0.41, 0.048, 0.035); tube(g, alu, [[1.35, 0.53, 0.405], [1.32, 0.52, 0.39], [1.315, 0.49, 0.36]], 0.024);
    dz(g, steel, 1.36, 0.53, 0.445, 0.055, 0.024); torusZ(g, iron, 1.36, 0.53, 0.457, 0.053, 0.004);
    dz(g, iron, 1.36, 0.53, 0.46, 0.02, 0.01, 12);
    for (i = 0; i < 3; i++) dz(g, bright, 1.36 + Math.cos(i * 2.09) * 0.033, 0.53 + Math.sin(i * 2.09) * 0.033, 0.459, 0.006, 0.006, 8);

    g = fresh('cv_thermostat');
    rbox(g, 0.05, 0.065, 0.065, alu, 1.53, 0.465, 0.075, 0.014);
    rod(g, alu, [1.55, 0.465, 0.075], [1.6, 0.465, 0.08], 0.02); torusZ(g, alu, 1.595, 0.465, 0.08, 0.022, 0.004).rotation.y = Math.PI / 2;
    [0.045, 0.105].forEach(function (z) { rod(g, steel, [1.552, 0.465, z], [1.564, 0.465, z], 0.008, 6); });

    g = mine('waterhoses');
    rbox(g, 0.075, 0.055, 0.04, alu, 1.405, 0.635, 0.022, 0.012); rod(g, alu, [1.38, 0.64, 0.02], [1.34, 0.645, -0.01], 0.018);
    tube(g, steel, [[1.545, 0.465, 0.11], [1.555, 0.47, 0.2], [1.55, 0.52, 0.32], [1.49, 0.55, 0.385], [1.42, 0.55, 0.4]], 0.013);
    tube(g, rubber, [[1.3, 0.635, 0.06], [1.24, 0.66, 0.0], [1.14, 0.72, 0.03], [1.04, 0.72, 0.07]], 0.014);
    tube(g, rubber, [[1.315, 0.49, 0.36], [1.27, 0.55, 0.25], [1.2, 0.69, 0.14], [1.04, 0.68, 0.12]], 0.014);
    tube(g, steel, [[1.53, 0.5, 0.08], [1.535, 0.56, 0.06], [1.535, 0.62, 0.025]], 0.01);
    tube(g, rubber, [[1.535, 0.62, 0.025], [1.555, 0.66, 0.0], [1.592, 0.68, -0.01]], 0.01);

    /* ---------- belt drive: pulleys in the z = 0.445 plane ---------- */
    g = fresh('cv_belt');
    dz(g, iron, X, CY, 0.447, 0.07, 0.03, 40); [0.066, 0.045].forEach(function (r) { torusZ(g, steel, X, CY, 0.463, r, 0.004); });
    dz(g, bright, X, CY, 0.466, 0.017, 0.012, 6);
    /* belt: the outline round the three driving pulleys, with the tensioner pressing in on the slack top run */
    var cloud = [];
    [[1.36, 0.53, 0.058], [X, CY, 0.074], [1.6, 0.34, 0.058]].forEach(function (c) { for (var n = 0; n < 48; n++) cloud.push([c[0] + Math.cos(n * Math.PI / 24) * c[2], c[1] + Math.sin(n * Math.PI / 24) * c[2]]); });
    cloud.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    var half = function (list) { var h = []; list.forEach(function (p) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (p[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (p[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(p); }); h.pop(); return h; };
    var hull = half(cloud).concat(half(cloud.slice().reverse())), path = [], j;
    hull.forEach(function (p, n) {
      var q = hull[(n + 1) % hull.length];
      path.push(k.V(p[0], p[1], 0.445));
      if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.08) return;
      if (p[0] > q[0] && (p[1] + q[1]) / 2 > 0.45) path.push(k.V(1.5, 0.49, 0.445), k.V(1.485, 0.492, 0.445));
      else for (j = 1; j < 4; j++) path.push(k.V(p[0] + (q[0] - p[0]) * j / 4, p[1] + (q[1] - p[1]) * j / 4, 0.445));
    });
    var line = new T.CurvePath();
    path.forEach(function (p, n) { line.add(new T.LineCurve3(p, path[(n + 1) % path.length])); });
    mesh(g, new T.TubeGeometry(line, 400, 0.007, 8, false), rubber);

    g = mine('tensioner');
    dz(g, steel, 1.492, 0.525, 0.446, 0.028, 0.024); dz(g, black, 1.492, 0.525, 0.461, 0.009, 0.012, 6);
    rod(g, alu, [1.492, 0.525, 0.43], [1.465, 0.595, 0.425], 0.014); dz(g, alu, 1.462, 0.6, 0.422, 0.03, 0.03);

    g = fresh('cv_starter');
    rod(g, iron, [1.25, 0.39, -0.08], [1.25, 0.39, -0.2], 0.044); rod(g, black, [1.25, 0.39, -0.2], [1.25, 0.39, -0.215], 0.038);
    rbox(g, 0.085, 0.085, 0.045, alu, 1.265, 0.4, -0.06, 0.016); rod(g, steel, [1.29, 0.42, -0.035], [1.29, 0.42, -0.015], 0.018, 12);
    rod(g, dull, [1.25, 0.448, -0.075], [1.25, 0.448, -0.16], 0.024); rod(g, copper, [1.25, 0.448, -0.16], [1.25, 0.448, -0.175], 0.007, 8);

    /* ---------- exhaust ---------- */
    g = fresh('cv_exh_manifold');
    CZ.forEach(function (z) { tube(g, rust, [[1.3, 0.635, z], [1.255, 0.63, z - (z - 0.215) * 0.3], [1.215, 0.595, 0.215]], 0.021); });
    cone(g, rust, [1.215, 0.61, 0.215], [1.195, 0.545, 0.205], 0.038, 0.068);
    rod(g, shield, [1.195, 0.545, 0.205], [1.19, 0.39, 0.185], 0.072);
    cone(g, rust, [1.19, 0.39, 0.185], [1.19, 0.34, 0.18], 0.068, 0.03);
    [0.52, 0.47, 0.42].forEach(function (y) { var r = mesh(g, new T.TorusGeometry(0.073, 0.004, 6, 32), dull, 1.193, y, 0.196); r.rotation.x = Math.PI / 2; });
    rbox(g, 0.008, 0.12, 0.25, shield, 1.262, 0.655, 0.235, 0.003);

    function sensorO2(id, a, d, lead) {
      var s = fresh(id), at = function (t) { return [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t]; };
      rod(s, brass, at(0), at(0.014), 0.014, 6); rod(s, bright, at(0.014), at(0.048), 0.01); rod(s, black, at(0.048), at(0.062), 0.008);
      tube(s, black, [at(0.062)].concat(lead), 0.004);
    }
    sensorO2('cv_o2_front', [1.17, 0.578, 0.245], [-0.7, 0.5, 0.5], [[1.1, 0.66, 0.31], [1.14, 0.74, 0.37], [1.24, 0.76, 0.39]]);
    sensorO2('cv_o2_rear', [0.3, 0.245, 0.06], [0, 0.95, 0.3], [[0.34, 0.31, 0.12], [0.55, 0.3, 0.15], [0.9, 0.34, 0.2], [1.02, 0.52, 0.22]]);

    function flange(gr, x, y, z) { rbox(gr, 0.014, 0.06, 0.11, iron, x, y, z, 0.006); [-0.042, 0.042].forEach(function (o) { rod(gr, steel, [x - 0.018, y, z + o], [x + 0.018, y, z + o], 0.008, 8); }); }
    g = fresh('cv_exh_cat');
    tube(g, rust, [[1.19, 0.34, 0.18], [1.14, 0.245, 0.14], [1.04, 0.215, 0.09], [0.8, 0.215, 0.06], [0.3, 0.22, 0.06], [-0.3, 0.215, 0.06], [-0.55, 0.21, 0.11], [-0.78, 0.215, 0.24], [-1.0, 0.24, 0.33]], 0.027);
    rod(g, shield, [0.98, 0.215, 0.075], [0.86, 0.215, 0.064], 0.037); for (i = 0; i < 6; i++) { var r = mesh(g, new T.TorusGeometry(0.037, 0.003, 6, 24), iron, 0.87 + i * 0.02, 0.215, 0.065 + i * 0.002); r.rotation.y = Math.PI / 2; }
    var cat = rod(g, shield, [0.68, 0.227, 0.06], [0.46, 0.227, 0.06], 0.055, 24); cat.scale.z = 0.75;
    cone(g, rust, [0.73, 0.22, 0.06], [0.68, 0.227, 0.06], 0.027, 0.052); cone(g, rust, [0.46, 0.227, 0.06], [0.41, 0.22, 0.06], 0.052, 0.027);
    flange(g, 0.34, 0.22, 0.06); flange(g, 1.09, 0.228, 0.115);
    var mid = rod(g, shield, [-0.18, 0.228, 0.06], [-0.48, 0.228, 0.06], 0.058, 28); mid.scale.z = 1.25;
    cone(g, rust, [-0.13, 0.22, 0.06], [-0.18, 0.228, 0.06], 0.027, 0.058); cone(g, rust, [-0.48, 0.228, 0.06], [-0.53, 0.215, 0.09], 0.058, 0.027);

    g = fresh('cv_exh_muffler');
    tube(g, rust, [[-1.0, 0.24, 0.33], [-1.17, 0.33, 0.34], [-1.35, 0.46, 0.36], [-1.6, 0.43, 0.42], [-1.82, 0.4, 0.45]], 0.027);
    var shell = dz(g, shield, -1.93, 0.4, 0.33, 0.1, 0.46, 40); shell.scale.set(1.3, 1, 0.82);
    [0.1, 0.56].forEach(function (z) { var e = mesh(g, new T.TorusGeometry(0.1, 0.007, 8, 40), iron, -1.93, 0.4, z); e.scale.set(1.3, 0.82, 1); });
    [0.25, 0.41].forEach(function (z) { var e = mesh(g, new T.TorusGeometry(0.102, 0.003, 6, 40), iron, -1.93, 0.4, z); e.scale.set(1.3, 0.82, 1); });
    tube(g, steel, [[-2.0, 0.37, 0.5], [-2.09, 0.345, 0.54], [-2.17, 0.33, 0.55], [-2.23, 0.325, 0.55]], 0.028);
    rod(g, bright, [-2.19, 0.328, 0.55], [-2.25, 0.324, 0.55], 0.034);
    flange(g, -1.02, 0.25, 0.33);

    g = mine('heatshields');
    var plate = function (x0, x1, y, z) {
      var w = x1 - x0, cx = (x0 + x1) / 2;
      box(g, w, 0.005, 0.14, shield, cx, y, z);
      [-0.085, 0.085].forEach(function (o) { var f = box(g, w, 0.005, 0.038, shield, cx, y - 0.011, z + o); f.rotation.x = o > 0 ? 0.6 : -0.6; });
      for (var n = 1; n < 4; n++) box(g, 0.01, 0.006, 0.14, dull, x0 + w * n / 4, y + 0.003, z);
    };
    plate(0.36, 0.84, 0.3, 0.06); plate(-0.5, 0.26, 0.28, 0.07); plate(-1.0, -0.56, 0.3, 0.23);
    box(g, 0.34, 0.005, 0.5, shield, -1.93, 0.54 - 0.03, 0.33);

    g = mine('hangers');
    [[0.2, 0.25, 0.11], [-0.35, 0.25, 0.12], [-1.66, 0.49, 0.44], [-1.9, 0.49, 0.17], [-2.04, 0.45, 0.52]].forEach(function (p) {
      var h = mesh(g, new T.TorusGeometry(0.022, 0.009, 8, 20), rubber, p[0], p[1], p[2]); h.scale.y = 1.3; h.rotation.y = Math.PI / 2;
      rod(g, steel, [p[0] - 0.035, p[1] - 0.025, p[2]], [p[0] + 0.035, p[1] - 0.025, p[2]], 0.005, 8);
    });
  });
})();
