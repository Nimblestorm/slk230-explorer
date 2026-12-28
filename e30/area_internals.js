/* E30 engine internals and front-of-engine drive (M20B25). Load after area_engine.js and area_bay.js.
   Layout follows the mod engine's position and the timing cover in area_engine.js; sizes are typical M20 or close to it,
   and shapes are approximate, not measured parts.
   Engine frame: crank axis along x at y 0.280, z 0. P(x,u,w): u runs up the slanted cylinders, w across toward +z.
   Changes to existing meshes: the mod's flat pulley discs, belt loops and front stub are removed from the engine,
   the block's lower front face is set back behind the timing sprockets, the sump is split off as its own part,
   the mod alternator pulley moves to the alternator, and the lower radiator hose is re-run to the water pump. */
(function () {
  'use strict';
  function A(id, name, what) { return { id: 'e30_add_' + id, name: name, group: 'Engine', what: what }; }
  var info = [
    A('waterpump', 'Water pump', 'Circulates coolant through the block, head and radiator. The bearing or shaft seal wears, giving a leak, play or grinding, and the engine overheats.'),
    A('waterpump_pulley', 'Water pump pulley and hub', 'Driven by the front V-belt; the radiator fan coupling screws on to the nose of the pump shaft. A bent pulley or worn pump bearing makes the fan wobble.'),
    A('drive_belt', 'Alternator and water pump V-belt', 'Turns the water pump and alternator from the crankshaft. If it slips or breaks you get squealing, the battery light and overheating.'),
    A('crank_pulley', 'Crankshaft pulley and vibration damper', 'Drives the accessory belts and damps twisting vibration of the long crankshaft. The damper rubber ages and can crack or let the outer ring move.'),
    A('timing_belt', 'Timing belt', 'Toothed belt that keeps the camshaft and intermediate shaft in step with the crankshaft. The M20 is an interference engine, so if it breaks the pistons hit the valves.'),
    A('cam_sprocket', 'Camshaft sprocket', 'Turns the camshaft at half crankshaft speed. A leaking cam seal behind it soaks the timing belt in oil.'),
    A('crank_sprocket', 'Crankshaft timing sprocket', 'Drives the timing belt from the front of the crankshaft. A damaged key or worn teeth upset the valve timing.'),
    A('int_shaft', 'Intermediate shaft and sprocket', 'Belt-driven shaft low in the block that drives the oil pump. Its front seal can leak oil on to the timing belt.'),
    A('tensioner', 'Timing belt tensioner roller', 'Spring-loaded roller that sets the belt tension when the belt is fitted. A worn bearing growls or seizes and can destroy the belt, so it is usually replaced with it.'),
    A('crankshaft', 'Crankshaft', 'Turns the up and down motion of the pistons into rotation, running in seven main bearings. Oil starvation wears the bearings and causes knocking.'),
    A('pistons', 'Pistons and rings (six)', 'Take the force of combustion in the cylinders. Worn rings burn oil and lose compression; overheating or detonation can damage the crowns.'),
    A('rods', 'Connecting rods (six)', 'Join each piston to the crankshaft. Worn big-end bearings knock, and a failed rod bolt can wreck the engine.'),
    A('camshaft', 'Camshaft', 'Single overhead shaft whose lobes open the twelve valves through rocker arms. Poor oiling wears the lobes and makes the top end noisy.'),
    A('rockers', 'Rocker arms and shafts', 'Twelve levers that pass the cam lobes\' motion to the valves. M20 rockers can crack, and clearance that is out of adjustment ticks.'),
    A('valves', 'Valves and springs (twelve)', 'Let air and fuel into each cylinder and exhaust gas out. Bent valves follow a timing belt failure, and hard valve stem seals cause blue smoke.'),
    A('oilpump', 'Oil pump and pickup', 'Draws oil from the sump through a strainer and pressurises the bearings and camshaft. A blocked strainer or worn pump brings on the oil pressure light.'),
    A('sump', 'Oil pan (sump)', 'Holds the engine oil under the block. It leaks at the gasket or drain plug and can be dented or cracked from below.'),
    A('flywheel', 'Flywheel and ring gear', 'Smooths the engine\'s rotation, carries the clutch and has the ring gear the starter turns. A worn clutch face or damaged teeth cause judder or starting trouble.')
  ];

  window.E30_AREAS.push({ info: info, build: function (THREE, parts, kit) {
    function M(c, r, m) { return kit.material(c, r, m); }
    var alu = M('#b4b2ab', 0.55, 0.45), aluDark = M('#7c7b76', 0.6, 0.5), iron = M('#5c5955', 0.6, 0.45), steel = M('#c4c7cc', 0.35, 0.8),
      dsteel = M('#80848a', 0.4, 0.7), black = M('#141416', 0.5, 0.3), rubber = M('#1b1b1e', 0.85, 0.05), bronze = M('#a98c45', 0.4, 0.7);

    var CY = 0.280, CZ = 0, CU = 0.947, SU = 0.321;
    function P(x, u, w) { return new THREE.Vector3(x, CY + u * CU - (w || 0) * SU, CZ + u * SU + (w || 0) * CU); }
    function V(x, y, z) { return new THREE.Vector3(x, y, z); }
    var AXIS = V(1, 0, 0);
    function group(name, explode) { var g = new THREE.Group(), id = 'e30_add_' + name; kit.add(id, g); parts[id].explode = V(explode[0], explode[1], explode[2]); return g; }
    function mesh(g, geo, m, pos) { var o = new THREE.Mesh(geo, m); if (pos) o.position.copy(pos); g.add(o); return o; }
    function rod(g, m, a, b, r, seg, r2) {
      var d = b.clone().sub(a), o = mesh(g, new THREE.CylinderGeometry(r2 == null ? r : r2, r, d.length(), seg || 20), m);
      o.position.copy(a).addScaledVector(d, 0.5);
      o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
      return o;
    }
    // cylinder along x, centred on (y,z), from x0 to x1
    function drum(g, m, x0, x1, y, z, r, seg) { return rod(g, m, V(x0, y, z), V(x1, y, z), r, seg || 28); }
    function ringX(g, m, x, y, z, r, t) { var o = mesh(g, new THREE.TorusGeometry(r, t, 8, 40), m, V(x, y, z)); o.rotation.y = Math.PI / 2; return o; }
    function tube(g, m, pts, r) {
      var c = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
      mesh(g, new THREE.TubeGeometry(c, pts.length * 12, r, 10, false), m);
    }
    // flat shape drawn in (z, y), extruded from x0 to x1
    function plate(g, m, pts, x0, x1, hole) {
      var s = new THREE.Shape();
      pts.forEach(function (p, i) { if (i) s.lineTo(-p[0], p[1]); else s.moveTo(-p[0], p[1]); });
      if (hole) { var h = new THREE.Path(); h.absarc(-hole[0], hole[1], hole[2], 0, Math.PI * 2, true); s.holes.push(h); }
      var o = mesh(g, new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false, curveSegments: 20 }), m);
      o.rotation.y = Math.PI / 2; o.position.x = x0;
      return o;
    }
    // toothed sprocket with flanged hub and bolt
    function sprocket(g, x, y, z, r, teeth, holes) {
      var pts = [];
      for (var i = 0; i < teeth * 4; i++) {
        var a = i / (teeth * 4) * Math.PI * 2, rr = (i % 4 < 2) ? r : r - 0.0035;
        pts.push([z + rr * Math.cos(a), y + rr * Math.sin(a)]);
      }
      plate(g, dsteel, pts, x - 0.010, x + 0.009);
      drum(g, iron, x + 0.009, x + 0.012, y, z, r * 0.45);
      drum(g, steel, x + 0.012, x + 0.017, y, z, 0.010, 6);
      for (var h = 0; h < holes; h++) {
        var b = h / holes * Math.PI * 2 + 0.4;
        drum(g, black, x + 0.008, x + 0.0095, y + r * 0.66 * Math.sin(b), z + r * 0.66 * Math.cos(b), r * 0.19, 18);
      }
    }
    /* Closed belt round wheels in the y-z plane, listed anticlockwise as seen from the front. side -1 = wheel on the back of the belt. */
    function beltPath(wheels) {
      var n = wheels.length, normals = [], pts = [], i;
      var c = wheels.map(function (w) { return [-w.z, w.y, w.r * (w.side || 1)]; });
      for (i = 0; i < n; i++) {
        var a = c[i], b = c[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
        normals.push(Math.atan2(dy, dx) - Math.acos((a[2] - b[2]) / d));
      }
      for (i = 0; i < n; i++) {
        var from = normals[(i + n - 1) % n], to = normals[i], s = wheels[i].side || 1, sweep = (to - from) * s;
        sweep = ((sweep % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        var steps = Math.max(2, Math.ceil(sweep / 0.1));
        for (var k = 0; k <= steps; k++) {
          var an = from + s * sweep * k / steps;
          pts.push([-(c[i][0] + c[i][2] * Math.cos(an)), c[i][1] + c[i][2] * Math.sin(an)]); // [z, y]
        }
      }
      return pts;
    }
    function belt(g, m, pts, x, width, thick, toothed) {
      var line = new THREE.CurvePath(), i;
      for (i = 0; i < pts.length; i++) {
        var a = pts[i], b = pts[(i + 1) % pts.length];
        if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-5) line.add(new THREE.LineCurve3(V(x, a[1], a[0]), V(x, b[1], b[0])));
      }
      var total = line.getLength(), N = Math.round(total / 0.004), pos = [], idx = [];
      for (i = 0; i <= N; i++) {
        var u = (i % N) / N, p = line.getPointAt(u), t = line.getTangentAt(u), side = V(0, t.z, -t.y).normalize();
        var th = thick * (toothed && i % 3 === 0 ? 1.7 : 1) / 2;
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) {
          pos.push(x + q[0] * width / 2, p.y + side.y * (q[1] < 0 ? -th : thick / 2), p.z + side.z * (q[1] < 0 ? -th : thick / 2));
        });
      }
      for (i = 0; i < N; i++) for (var j = 0; j < 4; j++) {
        var q0 = i * 4 + j, q1 = i * 4 + (j + 1) % 4;
        idx.push(q0, q0 + 4, q1, q1, q0 + 4, q1 + 4);
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      var flat = geo.toNonIndexed(); flat.computeVertexNormals();
      mesh(g, flat, m);
    }
    // move the triangles whose connected piece passes test(box, meshName) out of source (into `into`, or drop them)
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
        if (into) { var moved = new THREE.Mesh(geo(taken), material || m.material); moved.name = m.name; into.add(moved); }
        m.geometry = geo(kept);
      });
    }

    var sump = group('sump', [0.6, 0.12, 0]);
    if (parts.e30_engine) {
      var eng = parts.e30_engine.object;
      // flat pulley discs and belt loops at the front, and the stub where the pump goes
      extract(eng, function (b, name) { return name === 'mate30_black' && b.min.x > 1.64; });
      extract(eng, function (b, name) { return name === 'mate30_metal' && b.min.x > 1.59 && b.min.y > 0.43 && b.max.x > 1.66; });
      if (parts.e30_engine_alternator) extract(eng, function (b, name) { return name === 'mate30_metal' && b.min.x > 1.64 && b.max.z < -0.1; }, parts.e30_engine_alternator.object);
      extract(eng, function (b, name) { return name === 'mate30_black' && b.max.y < 0.36 && b.max.x < 1.64; }, sump, aluDark);
      eng.children.forEach(function (m) { // set back the lower front face so the sprockets are not buried in it
        if (!m.isMesh) return;
        var p = m.geometry.attributes.position;
        for (var i = 0; i < p.count; i++) if (p.getX(i) > 1.636 && p.getY(i) < 0.32) p.setX(i, 1.636);
        p.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingBox(); m.geometry.computeBoundingSphere();
      });
    }

    // the mod leaves a slot between the front of the sump and the block; close it with the sump's flange
    [-0.116, 0.082].forEach(function (z) { mesh(sump, new THREE.BoxGeometry(0.244, 0.070, 0.004), aluDark, V(1.508, 0.293, z)); });
    mesh(sump, new THREE.BoxGeometry(0.004, 0.070, 0.200), aluDark, V(1.628, 0.293, -0.017));

    /* ---- front of engine: timing drive at x 1.648, V-belt at x 1.676 ---- */
    var XT = 1.648, XB = 1.676;
    var CAM = P(0, 0.343, 0), INT = { y: 0.391, z: -0.047 }, TEN = { y: 0.397, z: 0.121 }, WP = { y: 0.465, z: 0 }, ALT = { y: 0.328, z: -0.194 };

    var tb = group('timing_belt', [0.95, 1.25, 0.3]);
    belt(tb, rubber, beltPath([
      { y: CY, z: CZ, r: 0.040 }, { y: INT.y, z: INT.z, r: 0.048 }, { y: CAM.y, z: CAM.z, r: 0.0765 }, { y: TEN.y, z: TEN.z, r: 0.031, side: -1 }
    ]), XT, 0.018, 0.005, true);
    sprocket(group('cam_sprocket', [0.9, 1.45, 0.15]), XT, CAM.y, CAM.z, 0.074, 40, 5);
    sprocket(group('crank_sprocket', [0.82, 0.5, 0.3]), XT, CY, CZ, 0.037, 22, 0);

    var ish = group('int_shaft', [0.7, 0.9, -0.55]);
    sprocket(ish, XT, INT.y, INT.z, 0.045, 26, 3);
    drum(ish, steel, 1.39, XT - 0.01, INT.y, INT.z, 0.014);
    [1.41, 1.60].forEach(function (x) { drum(ish, dsteel, x, x + 0.022, INT.y, INT.z, 0.022); });
    drum(ish, iron, 1.445, 1.468, INT.y, INT.z, 0.021, 14); // drive gear for the oil pump

    var ten = group('tensioner', [0.95, 0.95, 0.65]);
    drum(ten, dsteel, XT - 0.011, XT + 0.011, TEN.y, TEN.z, 0.028);
    drum(ten, steel, XT + 0.011, XT + 0.013, TEN.y, TEN.z, 0.016);
    drum(ten, black, XT + 0.013, XT + 0.017, TEN.y, TEN.z, 0.007, 6);
    plate(ten, iron, [[0.108, 0.385], [0.133, 0.385], [0.135, 0.435], [0.118, 0.442]], 1.636, 1.642);

    var wp = group('waterpump', [0.95, 1.5, -0.25]);
    drum(wp, alu, 1.590, 1.636, WP.y, WP.z, 0.052);
    drum(wp, alu, 1.636, 1.641, WP.y, WP.z, 0.030);
    drum(wp, steel, 1.636, 1.668, WP.y, WP.z, 0.012);
    for (var i = 0; i < 8; i++) { // impeller, inside the block
      var a = i * Math.PI / 4, vane = mesh(wp, new THREE.BoxGeometry(0.014, 0.004, 0.028), bronze, V(1.582, WP.y + 0.024 * Math.sin(a), WP.z + 0.024 * Math.cos(a)));
      vane.rotation.x = -a;
    }
    drum(wp, bronze, 1.575, 1.590, WP.y, WP.z, 0.012);
    rod(wp, alu, V(1.612, WP.y - 0.012, WP.z + 0.035), V(1.600, 0.400, 0.120), 0.027); // inlet for the lower radiator hose

    var wpp = group('waterpump_pulley', [1.2, 1.5, -0.2]);
    drum(wpp, dsteel, XB - 0.009, XB - 0.005, WP.y, WP.z, 0.0695, 40);
    drum(wpp, dsteel, XB - 0.005, XB + 0.005, WP.y, WP.z, 0.0600, 40);
    drum(wpp, dsteel, XB + 0.005, XB + 0.008, WP.y, WP.z, 0.0695, 40);
    drum(wpp, steel, XB + 0.008, XB + 0.011, WP.y, WP.z, 0.030);
    drum(wpp, steel, XB + 0.011, 1.712, WP.y, WP.z, 0.015);
    drum(wpp, steel, 1.712, 1.722, WP.y, WP.z, 0.019, 6); // the fan coupling (area_comfort.js) starts here
    for (var b = 0; b < 4; b++) drum(wpp, black, XB + 0.008, XB + 0.013, WP.y + 0.043 * Math.sin(b * Math.PI / 2 + 0.6), WP.z + 0.043 * Math.cos(b * Math.PI / 2 + 0.6), 0.006, 6);

    var cp = group('crank_pulley', [1.2, 0.55, 0.15]);
    drum(cp, iron, 1.659, 1.663, CY, CZ, 0.072, 40);
    drum(cp, rubber, 1.663, 1.666, CY, CZ, 0.060, 40);
    [[1.666, 1.670, 0.064], [1.670, 1.682, 0.056], [1.682, 1.686, 0.064], [1.686, 1.695, 0.052], [1.695, 1.699, 0.060], [1.699, 1.707, 0.052], [1.707, 1.711, 0.060]]
      .forEach(function (s) { drum(cp, dsteel, s[0], s[1], CY, CZ, s[2], 40); });
    drum(cp, steel, 1.711, 1.714, CY, CZ, 0.024);
    drum(cp, black, 1.714, 1.718, CY, CZ, 0.012, 6);

    var db = group('drive_belt', [1.45, 1.05, -0.45]);
    belt(db, black, beltPath([{ y: CY, z: CZ, r: 0.061 }, { y: ALT.y, z: ALT.z, r: 0.062 }, { y: WP.y, z: WP.z, r: 0.065 }]), XB, 0.0095, 0.008, false);

    /* ---- crankshaft, rods, pistons ---- */
    var R = 0.0375, L = 0.135, BORE = 0.042, PHASE = [0, 240, 120, 120, 240, 0];
    var cs = group('crankshaft', [0.6, 0.4, 0.75]), ps = group('pistons', [0.6, 1.3, -0.75]), rd = group('rods', [0.6, 0.8, -0.8]);
    for (var m = 0; m < 7; m++) drum(cs, steel, 1.0245 + m * 0.091 - 0.017, 1.0245 + m * 0.091 + 0.017, CY, CZ, 0.030);
    drum(cs, steel, 0.930, 1.0245, CY, CZ, 0.040);
    drum(cs, dsteel, 0.930, 0.946, CY, CZ, 0.048); // flywheel flange
    drum(cs, steel, 1.5705, 1.692, CY, CZ, 0.019);
    PHASE.forEach(function (deg, n) {
      var x = 1.07 + n * 0.091, th = deg * Math.PI / 180, pu = R * Math.cos(th), pw = R * Math.sin(th);
      drum(cs, steel, x - 0.022, x + 0.022, P(x, pu, pw).y, P(x, pu, pw).z, 0.0225);
      [-0.023, 0.023].forEach(function (dx) {
        rod(cs, iron, P(x + dx, -0.008 * Math.cos(th), -0.008 * Math.sin(th)), P(x + dx, pu * 1.15, pw * 1.15), 0.022, 10);
        // counterweight: a sector opposite the crankpin
        var pts = [P(0, 0, 0)];
        for (var k = 0; k <= 8; k++) { var an = th + Math.PI - 0.95 + k * 1.9 / 8; pts.push(P(0, 0.066 * Math.cos(an), 0.066 * Math.sin(an))); }
        plate(cs, iron, pts.map(function (q) { return [q.z, q.y]; }), x + dx - 0.006, x + dx + 0.006);
      });
      var pin = pu + Math.sqrt(L * L - pw * pw), big = P(x, pu, pw), small = P(x, pin, 0);
      rod(rd, dsteel, big, small, 0.011, 10, 0.009);
      rod(rd, dsteel, V(x - 0.014, big.y, big.z), V(x + 0.014, big.y, big.z), 0.030, 24);
      rod(rd, dsteel, V(x - 0.012, small.y, small.z), V(x + 0.012, small.y, small.z), 0.018, 20);
      rod(ps, alu, P(x, pin - 0.024, 0), P(x, pin + 0.038, 0), BORE, 32);
      rod(ps, black, P(x, pin + 0.018, 0), P(x, pin + 0.020, 0), BORE + 0.0006, 32);
      rod(ps, black, P(x, pin + 0.024, 0), P(x, pin + 0.026, 0), BORE + 0.0006, 32);
      rod(ps, black, P(x, pin + 0.030, 0), P(x, pin + 0.032, 0), BORE + 0.0006, 32);
      rod(ps, steel, V(x - 0.0425, small.y, small.z), V(x + 0.0425, small.y, small.z), 0.009, 14);
    });

    /* ---- valve train ---- */
    var cam = group('camshaft', [0.6, 1.65, 0.15]), rk = group('rockers', [0.6, 1.95, 0.15]), vv = group('valves', [0.6, 1.4, 0.75]);
    var cy = CAM.y, cz = CAM.z;
    drum(cam, steel, 0.995, 1.640, cy, cz, 0.015);
    for (var j = 0; j < 7; j++) drum(cam, dsteel, 1.0245 + j * 0.091 - 0.009, 1.0245 + j * 0.091 + 0.009, cy, cz, 0.0215);
    [-0.038, 0.038].forEach(function (w) { rod(rk, steel, P(1.0, 0.376, w), P(1.60, 0.376, w), 0.008, 14); });
    for (var c = 0; c < 6; c++) {
      [[-0.022, -1, 0.021], [0.022, 1, 0.018]].forEach(function (v, k) { // intake (driver side), exhaust
        var x = 1.07 + c * 0.091 + (k ? 0.020 : -0.020), s = v[1], an = c * 2.1 + k * 1.9;
        var lc = P(x, 0.343 + 0.006 * Math.cos(an), 0.006 * Math.sin(an));
        drum(cam, iron, x - 0.008, x + 0.008, lc.y, lc.z, 0.019);
        var tip = P(x, 0.372, s * 0.058), head = P(x, 0.214, v[0]);
        rod(vv, steel, head, tip, 0.0035, 10);
        rod(vv, dsteel, head, head.clone().lerp(tip, 0.045), v[2], 28);
        var dir = tip.clone().sub(head).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), dir);
        for (var t = 0; t < 7; t++) mesh(vv, new THREE.TorusGeometry(0.012, 0.0022, 6, 20), black, head.clone().lerp(tip, 0.58 + t * 0.055)).quaternion.copy(q);
        rod(vv, dsteel, head.clone().lerp(tip, 0.95), head.clone().lerp(tip, 0.975), 0.014, 20);
        var pivot = P(x, 0.376, s * 0.038);
        drum(rk, dsteel, x - 0.009, x + 0.009, pivot.y, pivot.z, 0.013);
        rod(rk, dsteel, pivot, P(x, 0.366, s * 0.012), 0.008, 10);
        rod(rk, dsteel, pivot, P(x, 0.378, s * 0.058), 0.007, 10);
      });
    }

    /* ---- oil pump in the sump, driven down from the intermediate shaft ---- */
    var op = group('oilpump', [0.6, 0.45, -0.9]);
    rod(op, steel, V(1.456, 0.215, -0.092), V(1.456, INT.y - 0.016, INT.z - 0.008), 0.007, 12);
    drum(op, iron, 1.445, 1.468, INT.y - 0.030, INT.z - 0.012, 0.012, 14);
    rod(op, alu, V(1.456, 0.175, -0.095), V(1.456, 0.215, -0.095), 0.036, 24);
    rod(op, aluDark, V(1.456, 0.166, -0.095), V(1.456, 0.175, -0.095), 0.040, 24);
    tube(op, steel, [V(1.47, 0.195, -0.09), V(1.51, 0.19, -0.075), V(1.54, 0.165, -0.055), V(1.545, 0.152, -0.05)], 0.011);
    rod(op, black, V(1.545, 0.142, -0.05), V(1.545, 0.154, -0.05), 0.033, 24);

    /* ---- flywheel, inside the bellhousing ---- */
    var fw = group('flywheel', [-0.15, 0.55, 0.75]);
    drum(fw, iron, 0.901, 0.930, CY, CZ, 0.110, 56);
    drum(fw, dsteel, 0.900, 0.901, CY, CZ, 0.095, 56);
    ringX(fw, steel, 0.920, CY, CZ, 0.111, 0.004);
    for (var g = 0; g < 90; g++) {
      var ag = g / 90 * Math.PI * 2, tooth = mesh(fw, new THREE.BoxGeometry(0.012, 0.005, 0.004), steel, V(0.920, CY + 0.115 * Math.sin(ag), CZ + 0.115 * Math.cos(ag)));
      tooth.rotation.x = -ag;
    }
    for (var h = 0; h < 8; h++) drum(fw, black, 0.8995, 0.902, CY + 0.030 * Math.sin(h * Math.PI / 4), CZ + 0.030 * Math.cos(h * Math.PI / 4), 0.006, 6);

    /* ---- lower radiator hose re-run behind the pulleys to the pump inlet ---- */
    var hose = parts.e30_bay_hose_lower;
    if (hose && hose.object.children.length) {
      var hm = hose.object.children[0].material, pts = [V(1.75, 0.33, 0.344), V(1.70, 0.33, 0.33), V(1.692, 0.305, 0.245), V(1.668, 0.320, 0.195), V(1.634, 0.348, 0.178), V(1.600, 0.400, 0.120)];
      hose.object.clear();
      tube(hose.object, hm, pts, 0.025);
      [[0, 1], [5, 4]].forEach(function (e) { var a = pts[e[0]], d = pts[e[1]].clone().sub(a).setLength(0.007); rod(hose.object, steel, a.clone().add(d).sub(d.clone()), a.clone().add(d).add(d), 0.029); });
    }
  } });
})();
