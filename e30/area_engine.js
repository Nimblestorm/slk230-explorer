/* E30 engine area: M20B25 engine and intake detail, matched by eye to two photos of the car.
   Positions come from the mod engine's bounding boxes; shapes are approximate, not measured parts.
   Intake is on the driver side (-z), exhaust and spark plugs on the passenger side (+z). */
(function () {
  'use strict';
  function P(id, name, what) { return { id: 'e30_' + id, name: name, group: 'Engine', what: what }; }
  var info = [
    P('engine_valvecover', 'Valve cover (grey, ribbed "BMW")', 'Aluminium lid over the camshaft and rocker arms. Its gasket hardens with age and leaks oil down the sides of the head.'),
    P('engine_oilcap', 'Oil filler cap', 'Where engine oil is poured in. A perished seal lets oil mist out over the valve cover.'),
    P('engine_oilfilter', 'Oil filter housing', 'Holds the oil filter low on the driver side. The housing gaskets and seals are a usual source of oil leaks.'),
    P('engine_alternator', 'Alternator', 'Belt-driven generator that charges the battery. Worn brushes or a failed voltage regulator bring on the battery light.'),
    P('engine_timingcover', 'Upper timing belt cover', 'Covers the camshaft timing belt. The M20 is an interference engine, so a broken belt bends valves; BMW is widely quoted as saying 60,000 miles or 4 years (check this), and an unknown belt should be replaced.'),
    P('engine_distributor', 'Distributor cap', 'Sends spark from the coil to each cylinder in turn, driven by the camshaft. A cracked or corroded cap or rotor causes misfires and hard starting in damp weather.'),
    P('engine_plugrail', 'Spark plug wire conduit', 'Black channel that keeps the six plug leads tidy along the head. The plastic turns brittle and cracks with heat.'),
    P('engine_plugleads', 'Spark plug leads and boots', 'High-voltage wires from the distributor to the six spark plugs. Old leads break down and misfire.'),
    P('engine_heatshield', 'Exhaust manifold heat shields', 'Metal plates over the exhaust manifolds that protect the plug leads from heat. They rust, loosen and rattle.'),
    P('engine_thermostat', 'Thermostat housing', 'Holds the thermostat and takes the coolant outlet at the front of the head. A stuck thermostat or leaking gasket causes overheating, which can crack the M20 head.'),
    P('engine_hoses', 'Small coolant hoses', 'Feed the throttle body and the cabin heater. They swell, harden and split with age.'),
    P('engine_dipstick', 'Oil dipstick', 'Loop-handled gauge for the oil level. A hardened seal on the tube can weep oil.'),
    P('intake_throttle', 'Throttle body and linkage', 'Butterfly valve that meters the air when you press the accelerator. Dirt and a mis-set throttle position switch give an uneven idle.'),
    P('intake_cable', 'Throttle cable', 'Pulls the throttle open from the pedal. It frays or sticks, and the end bushings wear.'),
    P('intake_idlevalve', 'Idle control valve', 'Electric valve that lets air past the closed throttle to hold idle speed. It gums up and causes hunting or stalling; cleaning often frees it.'),
    P('intake_boot', 'Intake boot', 'Ribbed rubber duct from the air flow meter to the throttle body. Cracks in the folds let in unmetered air, giving rough idle and hesitation.'),
    P('intake_afm', 'Air flow meter', 'A sprung flap measures incoming air for the fuel computer. The internal wiper track wears, causing flat spots and poor running.'),
    P('intake_fuelrail', 'Fuel rail and injectors', 'Supplies six injectors at the intake ports. Old fuel hoses and injector seals leak and are a fire risk.'),
    P('intake_fpr', 'Fuel pressure regulator', 'Keeps fuel pressure steady relative to manifold vacuum. A split diaphragm lets fuel into the vacuum hose.'),
    P('intake_vacuum', 'Vacuum and breather hoses', 'Crankcase breather and vacuum lines, including the one to the brake booster. Splits are a common cause of vacuum leaks.'),
    P('intake_diagcap', 'Diagnostic connector (screw cap)', 'Round capped socket used by service testers and for resetting the service lights. The cap goes missing and the pins corrode.')
  ];

  window.E30_AREAS.push({ info: info, build: function (THREE, parts, kit) {
    function mat(c, r, m) { return kit.material(c, r, m); }
    var alu = mat('#b9b7b0', 0.55, 0.45), aluDark = mat('#85847f', 0.6, 0.5), cover = mat('#8f918f', 0.6, 0.45),
      steel = mat('#c4c7cc', 0.35, 0.8), brass = mat('#a98c45', 0.4, 0.7), black = mat('#121214', 0.55, 0.15),
      rubber = mat('#1c1c1f', 0.85, 0.05), plastic = mat('#26262a', 0.5, 0.1), red = mat('#c3261d', 0.5, 0.1),
      blue = mat('#1c69b8', 0.4, 0.2), white = mat('#e8e8e4', 0.4, 0.2);

    function V(a) { return new THREE.Vector3(a[0], a[1], a[2]); }
    function group(id) { var g = new THREE.Group(); kit.add('e30_' + id, g); return g; }
    function mesh(g, geo, m, pos) { var o = new THREE.Mesh(geo, m); if (pos) o.position.set(pos[0], pos[1], pos[2]); g.add(o); return o; }
    function box(g, m, size, pos) { return mesh(g, new THREE.BoxGeometry(size[0], size[1], size[2]), m, pos); }
    // cylinder from point a to point b
    function rod(g, m, a, b, r, r2) {
      var A = V(a), d = V(b).sub(A), len = d.length();
      var o = mesh(g, new THREE.CylinderGeometry(r2 == null ? r : r2, r, len, 20), m);
      o.position.copy(A).addScaledVector(d, 0.5);
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      return o;
    }
    function curve(points) { return new THREE.CatmullRomCurve3(points.map(V), false, 'centripetal'); }
    function tube(g, m, points, r, segments) {
      var c = curve(points);
      mesh(g, new THREE.TubeGeometry(c, segments || 40, r, 12, false), m);
      mesh(g, new THREE.SphereGeometry(r, 10, 8), m, points[0]);
      mesh(g, new THREE.SphereGeometry(r, 10, 8), m, points[points.length - 1]);
      return c;
    }
    // hose clamp or corrugation ring at fraction t of a curve
    function ring(g, m, c, t, r, thick) {
      var o = mesh(g, new THREE.TorusGeometry(r, thick, 6, 24), m);
      o.position.copy(c.getPointAt(t));
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), c.getTangentAt(t));
    }
    // flat BMW roundel facing +y
    function roundel(g, pos, r) {
      mesh(g, new THREE.CylinderGeometry(r * 1.3, r * 1.3, 0.004, 32), steel, pos);
      mesh(g, new THREE.CylinderGeometry(r * 1.2, r * 1.2, 0.005, 32), black, pos);
      for (var i = 0; i < 4; i++) mesh(g, new THREE.CylinderGeometry(r * 0.82, r * 0.82, 0.007, 12, 1, false, i * Math.PI / 2, Math.PI / 2), i % 2 ? blue : white, pos);
    }

    // Move the connected pieces of a mod mesh that pass `test(box, meshName)` into group `into`.
    function extract(source, test, into, material) {
      source.children.slice().forEach(function (m) {
        if (!m.isMesh) return;
        var pos = m.geometry.attributes.position, parent = [], index = new Map(), ids = [], i, t;
        function find(a) { while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; }
        for (i = 0; i < pos.count; i++) {
          var k = pos.getX(i).toFixed(3) + ',' + pos.getY(i).toFixed(3) + ',' + pos.getZ(i).toFixed(3);
          if (!index.has(k)) { index.set(k, parent.length); parent.push(parent.length); }
          ids.push(index.get(k));
        }
        for (t = 0; t < pos.count; t += 3) { var a = find(ids[t]); parent[find(ids[t + 1])] = a; parent[find(ids[t + 2])] = a; }
        var boxes = new Map(), v = new THREE.Vector3();
        for (i = 0; i < pos.count; i++) {
          var root = find(ids[i]);
          if (!boxes.has(root)) boxes.set(root, new THREE.Box3());
          boxes.get(root).expandByPoint(v.fromBufferAttribute(pos, i));
        }
        var taken = [], kept = [];
        for (i = 0; i < pos.count; i++) (test(boxes.get(find(ids[i])), m.name) ? taken : kept).push(pos.getX(i), pos.getY(i), pos.getZ(i));
        if (!taken.length) return;
        function geo(arr) { var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); g.computeVertexNormals(); return g; }
        var moved = new THREE.Mesh(geo(taken), material || m.material); moved.name = m.name; into.add(moved);
        m.geometry = geo(kept);
      });
    }
    function inside(x0, x1, y0, y1, z0, z1) {
      return function (b) { return b.min.x >= x0 && b.max.x <= x1 && b.min.y >= y0 && b.max.y <= y1 && b.min.z >= z0 && b.max.z <= z1; };
    }
    function rename(id, name, what) {
      (window.PARTS || []).forEach(function (p) { if (p.id === id) { p.name = name; p.what = what; } });
    }

    /* ---- split the mod engine: valve cover, oil cap, oil filter, alternator ---- */
    if (parts.e30_engine) {
      var eng = parts.e30_engine.object;
      var oilcap = group('engine_oilcap'), vc = group('engine_valvecover');
      extract(eng, inside(1.53, 1.63, 0.68, 0.74, 0.11, 0.20), oilcap, black);
      extract(eng, function (b, name) { return name === 'mate30_chrom' && b.min.y > 0.69 && b.min.z > 0.1; }, vc, steel); // lettering and ribs
      extract(eng, function (b, name) { return name === 'mate30_black' && b.min.x < 0.97 && b.max.x > 1.6 && b.min.y > 0.6; }, vc, cover);
      extract(eng, inside(1.41, 1.51, 0.27, 0.47, -0.22, -0.12), group('engine_oilfilter'), aluDark);
      extract(eng, inside(1.52, 1.66, 0.21, 0.41, -0.28, -0.03), group('engine_alternator'), aluDark);
      eng.children.forEach(function (m) { // aged aluminium block and head instead of flat grey
        if (m.name === 'mate30_metal') m.material = mat('#6f706c', 0.7, 0.4);
      });
      rename('e30_engine', 'Engine block and head (M20B25)', '2.5 litre inline six with a belt-driven single overhead camshaft. Overheating can crack the cylinder head.');
    }
    rename('e30_header', 'Exhaust manifolds', 'Two three-into-one manifolds on the passenger side. They can crack or leak at the gasket, giving a ticking noise when cold.');

    /* ---- intake manifold: six curved runners, centre plate with roundel ---- */
    var man;
    if (parts.e30_intake) {
      man = parts.e30_intake.object; man.clear();
      rename('e30_intake', 'Intake manifold (six runners)', 'Cast aluminium manifold that carries air from the throttle body to each cylinder. Its gaskets harden and leak vacuum, upsetting the idle.');
      var XC = 1.285, Z0 = -0.172;
      [[0.212, 0.205], [0.147, 0.14], [0.082, 0.075]].forEach(function (R) {
        [-1, 1].forEach(function (s) {
          var pts = [[XC + s * 0.045, 0.766, Z0 + R[1]]];
          for (var i = 0; i <= 6; i++) {
            var t = i / 6 * Math.PI / 2;
            pts.push([XC + s * (0.062 + R[0] * Math.sin(t)), 0.766 - 0.05 * Math.pow(i / 6, 2), Z0 + R[1] * Math.cos(t)]);
          }
          var end = XC + s * (0.062 + R[0]);
          pts.push([end - s * 0.004, 0.678, Z0 - 0.014], [end - s * 0.022, 0.65, Z0 + 0.01]);
          tube(man, alu, pts, 0.028, 48);
        });
      });
      rod(man, alu, [1.04, 0.648, Z0 + 0.012], [1.535, 0.648, Z0 + 0.012], 0.034); // log the runners end in
      box(man, alu, [0.15, 0.085, 0.19], [XC, 0.708, -0.06]); // plenum body
      [1.075, 1.16, 1.24, 1.345, 1.425, 1.505].forEach(function (x) { rod(man, aluDark, [x, 0.645, Z0 + 0.02], [x, 0.615, -0.02], 0.027); });
      box(man, alu, [0.13, 0.05, 0.215], [XC, 0.768, -0.02]); // centre plate
      for (var k = 0; k < 4; k++) {
        box(man, aluDark, [0.11, 0.003, 0.006], [XC, 0.794, 0.076 - k * 0.012]);
        box(man, aluDark, [0.11, 0.003, 0.006], [XC, 0.794, -0.116 + k * 0.012]);
      }
      roundel(man, [XC, 0.795, -0.02], 0.021);
    }

    /* ---- throttle body, linkage, cable ---- */
    var tb = group('intake_throttle');
    rod(tb, aluDark, [1.265, 0.684, -0.232], [1.36, 0.684, -0.232], 0.045);
    rod(tb, steel, [1.348, 0.684, -0.232], [1.362, 0.684, -0.232], 0.05);
    box(tb, aluDark, [0.075, 0.02, 0.05], [1.295, 0.73, -0.228]);
    rod(tb, steel, [1.295, 0.735, -0.232], [1.295, 0.757, -0.232], 0.027);
    rod(tb, brass, [1.295, 0.757, -0.232], [1.295, 0.766, -0.232], 0.008);
    rod(tb, steel, [1.295, 0.75, -0.232], [1.335, 0.742, -0.255], 0.005);
    box(tb, plastic, [0.04, 0.032, 0.02], [1.29, 0.684, -0.282]); // throttle position switch

    var cab = group('intake_cable');
    var run = tube(cab, black, [[1.27, 0.752, -0.246], [1.17, 0.757, -0.262], [1.06, 0.748, -0.275], [0.96, 0.722, -0.28], [0.875, 0.70, -0.29]], 0.006);
    for (var n = 0; n < 9; n++) ring(cab, rubber, run, 0.16 + n * 0.028, 0.009, 0.0045); // bellows
    rod(cab, brass, [1.245, 0.753, -0.249], [1.265, 0.752, -0.247], 0.011);
    rod(cab, brass, [1.075, 0.75, -0.273], [1.095, 0.751, -0.27], 0.012);
    box(cab, aluDark, [0.018, 0.05, 0.03], [1.085, 0.728, -0.265]);

    /* ---- idle control valve ---- */
    var icv = group('intake_idlevalve');
    rod(icv, black, [1.385, 0.728, -0.262], [1.445, 0.728, -0.27], 0.028);
    rod(icv, steel, [1.445, 0.728, -0.27], [1.485, 0.728, -0.275], 0.03);
    box(icv, plastic, [0.03, 0.025, 0.03], [1.40, 0.756, -0.264]);
    tube(icv, rubber, [[1.485, 0.728, -0.275], [1.515, 0.72, -0.285], [1.515, 0.69, -0.31], [1.485, 0.665, -0.335]], 0.016);
    tube(icv, rubber, [[1.385, 0.728, -0.262], [1.35, 0.725, -0.24], [1.325, 0.705, -0.215]], 0.016);

    /* ---- airbox, air flow meter, boot ---- */
    if (parts.e30_airbox) {
      var ab = parts.e30_airbox.object; ab.clear();
      rename('e30_airbox', 'Air filter box', 'Square box holding the paper air filter at the front corner on the driver side. A clogged filter costs power; broken clips let in dirty air.');
      box(ab, black, [0.135, 0.115, 0.205], [1.637, 0.632, -0.405]);
      box(ab, plastic, [0.14, 0.022, 0.21], [1.637, 0.70, -0.405]);
      for (var r = 0; r < 4; r++) {
        box(ab, black, [0.007, 0.005, 0.18], [1.588 + r * 0.011, 0.712, -0.405]);
        box(ab, black, [0.007, 0.005, 0.18], [1.653 + r * 0.011, 0.712, -0.405]);
      }
      roundel(ab, [1.637, 0.713, -0.405], 0.019);
    }
    var afm = group('intake_afm');
    box(afm, aluDark, [0.11, 0.072, 0.12], [1.515, 0.644, -0.395]);
    box(afm, black, [0.092, 0.032, 0.092], [1.525, 0.697, -0.40]);
    rod(afm, steel, [1.438, 0.652, -0.39], [1.47, 0.652, -0.39], 0.047);
    box(afm, plastic, [0.028, 0.025, 0.03], [1.49, 0.69, -0.45]);

    var boot = group('intake_boot');
    var duct = tube(boot, rubber, [[1.445, 0.652, -0.39], [1.405, 0.658, -0.372], [1.385, 0.67, -0.31], [1.395, 0.682, -0.25], [1.362, 0.684, -0.232]], 0.04, 48);
    for (var q = 1; q < 8; q++) ring(boot, black, duct, 0.08 + q * 0.085, 0.04, 0.006);
    ring(boot, steel, duct, 0.06, 0.043, 0.0045); ring(boot, steel, duct, 0.93, 0.043, 0.0045);

    /* ---- fuel rail, injectors, regulator ---- */
    var rail = group('intake_fuelrail');
    rod(rail, steel, [1.04, 0.69, -0.065], [1.575, 0.69, -0.065], 0.013);
    [1.075, 1.16, 1.24, 1.345, 1.425, 1.505].forEach(function (x) {
      rod(rail, black, [x, 0.69, -0.065], [x, 0.63, -0.03], 0.014);
      box(rail, plastic, [0.022, 0.018, 0.022], [x, 0.682, -0.047]);
    });
    tube(rail, black, [[1.04, 0.69, -0.065], [0.99, 0.685, -0.08], [0.95, 0.63, -0.12], [0.90, 0.55, -0.16]], 0.009);
    var fpr = group('intake_fpr');
    rod(fpr, steel, [1.578, 0.682, -0.072], [1.578, 0.70, -0.072], 0.034);
    rod(fpr, black, [1.578, 0.70, -0.072], [1.578, 0.718, -0.072], 0.028);
    rod(fpr, brass, [1.578, 0.718, -0.072], [1.578, 0.733, -0.072], 0.007);
    tube(fpr, rubber, [[1.578, 0.73, -0.072], [1.555, 0.738, -0.10], [1.51, 0.70, -0.13], [1.47, 0.66, -0.16]], 0.007);

    /* ---- vacuum and breather hoses ---- */
    var vac = group('intake_vacuum');
    var br = tube(vac, rubber, [[1.47, 0.722, 0.085], [1.47, 0.748, 0.03], [1.425, 0.742, -0.07], [1.41, 0.73, -0.19], [1.40, 0.705, -0.30], [1.388, 0.685, -0.31]], 0.017);
    ring(vac, steel, br, 0.06, 0.019, 0.003);
    var bb = tube(vac, rubber, [[1.21, 0.70, -0.13], [1.12, 0.715, -0.21], [1.02, 0.70, -0.24], [0.94, 0.705, -0.34], [0.89, 0.71, -0.40]], 0.014);
    ring(vac, steel, bb, 0.93, 0.016, 0.003);
    tube(vac, black, [[1.27, 0.66, -0.26], [1.20, 0.68, -0.25], [1.09, 0.69, -0.22], [1.0, 0.66, -0.17]], 0.006);

    /* ---- thermostat housing and small coolant hoses ---- */
    var th = group('engine_thermostat');
    rod(th, aluDark, [1.60, 0.645, -0.03], [1.655, 0.645, -0.03], 0.042);
    rod(th, aluDark, [1.63, 0.645, -0.04], [1.65, 0.66, -0.11], 0.025);
    rod(th, aluDark, [1.632, 0.65, -0.045], [1.668, 0.69, -0.045], 0.024); // outlet to the upper radiator hose
    [-0.04, 0.04].forEach(function (d) { rod(th, steel, [1.655, 0.645 + d, -0.03 - d * 0.4], [1.664, 0.645 + d, -0.03 - d * 0.4], 0.008); });

    var hoses = group('engine_hoses');
    var h1 = tube(hoses, rubber, [[1.61, 0.67, -0.055], [1.55, 0.652, -0.115], [1.45, 0.62, -0.20], [1.35, 0.615, -0.235], [1.30, 0.648, -0.232]], 0.012);
    var h2 = tube(hoses, rubber, [[1.27, 0.648, -0.232], [1.20, 0.615, -0.21], [1.08, 0.61, -0.16], [0.98, 0.615, -0.09]], 0.012);
    var h3 = tube(hoses, rubber, [[0.985, 0.62, -0.03], [0.93, 0.66, -0.04], [0.89, 0.67, -0.09], [0.85, 0.66, -0.12]], 0.022);
    var h4 = tube(hoses, rubber, [[0.98, 0.595, 0.07], [0.92, 0.625, 0.09], [0.88, 0.65, 0.05], [0.85, 0.655, -0.01]], 0.022);
    [h1, h2].forEach(function (h) { ring(hoses, steel, h, 0.05, 0.014, 0.003); ring(hoses, steel, h, 0.95, 0.014, 0.003); });
    [h3, h4].forEach(function (h) { ring(hoses, steel, h, 0.1, 0.024, 0.004); });

    /* ---- dipstick and diagnostic connector ---- */
    var dip = group('engine_dipstick');
    tube(dip, steel, [[1.50, 0.40, -0.13], [1.555, 0.52, -0.20], [1.59, 0.63, -0.215], [1.59, 0.70, -0.22]], 0.006);
    rod(dip, black, [1.59, 0.695, -0.22], [1.59, 0.718, -0.22], 0.01);
    mesh(dip, new THREE.TorusGeometry(0.018, 0.0055, 8, 24), red, [1.59, 0.735, -0.22]).rotation.y = Math.PI / 3;

    var dc = group('intake_diagcap');
    rod(dc, black, [1.555, 0.655, -0.165], [1.555, 0.712, -0.165], 0.036);
    rod(dc, plastic, [1.555, 0.712, -0.165], [1.555, 0.727, -0.165], 0.041);
    rod(dc, black, [1.555, 0.727, -0.165], [1.555, 0.732, -0.165], 0.012);

    /* ---- timing cover and distributor at the front of the head ---- */
    var tc = group('engine_timingcover');
    box(tc, plastic, [0.028, 0.14, 0.17], [1.652, 0.545, 0.098]);
    rod(tc, plastic, [1.638, 0.605, 0.11], [1.666, 0.605, 0.11], 0.08);

    var dist = group('engine_distributor');
    rod(dist, plastic, [1.664, 0.605, 0.11], [1.685, 0.605, 0.11], 0.064);
    rod(dist, black, [1.685, 0.605, 0.11], [1.70, 0.605, 0.11], 0.052);
    var towers = [];
    for (var j = 0; j < 7; j++) {
      var an = j * Math.PI / 3, ty = j === 6 ? 0.605 : 0.605 + 0.034 * Math.cos(an), tz = j === 6 ? 0.11 : 0.11 + 0.034 * Math.sin(an);
      rod(dist, black, [1.70, ty, tz], [1.713, ty, tz], 0.01);
      towers.push([1.713, ty, tz]);
    }

    /* ---- plug wire conduit and leads (the coil is in area_bay.js) ---- */
    var pr = group('engine_plugrail');
    box(pr, black, [0.585, 0.026, 0.036], [1.285, 0.642, 0.243]);
    box(pr, plastic, [0.585, 0.006, 0.01], [1.285, 0.658, 0.243]);
    for (var s = 0; s < 22; s++) box(pr, plastic, [0.008, 0.028, 0.038], [1.01 + s * 0.026, 0.642, 0.243]);
    [1.09, 1.45].forEach(function (x) { rod(pr, steel, [x, 0.652, 0.243], [x, 0.668, 0.243], 0.009); });

    var pl = group('engine_plugleads');
    [1.055, 1.15, 1.245, 1.35, 1.445, 1.54].forEach(function (x, i) {
      tube(pl, rubber, [[x + 0.035, 0.632, 0.25], [x + 0.022, 0.605, 0.272], [x, 0.585, 0.26], [x, 0.565, 0.215]], 0.0075, 24);
      rod(pl, black, [x, 0.573, 0.236], [x, 0.552, 0.19], 0.014);
      var y = 0.648 + (i % 3) * 0.012, z = 0.237 + Math.floor(i / 3) * 0.014;
      tube(pl, rubber, [[1.565, y, z], [1.63, y + 0.018, z - 0.005], [1.70, 0.675 - i * 0.004, 0.195 - i * 0.012], [1.714, 0.645, 0.17 - i * 0.022], towers[i]], 0.0065, 32);
    });
    /* ---- exhaust heat shields ---- */
    var hs = group('engine_heatshield');
    [1.143, 1.443].forEach(function (x) {
      var plate = new THREE.Group(); plate.position.set(x, 0.515, 0.32); plate.rotation.x = 0.38; hs.add(plate);
      box(plate, aluDark, [0.27, 0.008, 0.09], [0, 0, 0]);
      box(plate, aluDark, [0.27, 0.03, 0.008], [0, -0.012, 0.047]);
      box(plate, steel, [0.22, 0.004, 0.008], [0, 0.006, -0.01]);
    });
  } });
})();
