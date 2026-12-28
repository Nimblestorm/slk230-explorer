/* E30 cooling fan, heating and air conditioning, seat belts and trunk contents.
   Placed in the free space measured between the existing meshes; shapes are approximate, not measured parts.
   Frame: +x front, +y up, -z driver. The mod has no spare wheel well, so the spare lies on the trunk floor under a raised board. */
(function () {
  'use strict';
  var info = [];
  function def(id, name, group, what) { info.push({ id: 'e30_add_' + id, name: name, group: group, what: what }); }

  def('fan', 'Engine cooling fan', 'Cooling', 'Eleven blade plastic fan that pulls air through the radiator at low speed. Cracked blades can break off without warning and damage the radiator and hood.');
  def('fanclutch', 'Viscous fan clutch', 'Cooling', 'Fluid coupling on the water pump pulley that drives the fan harder when hot. A worn one lets the engine overheat in traffic, or seizes and roars.');
  def('fanshroud', 'Fan shroud', 'Cooling', 'Plastic duct behind the radiator that makes the fan draw air through the whole core. A broken or missing shroud hurts cooling at idle.');
  def('auxfan', 'Auxiliary electric fan', 'Cooling', 'Electric fan in front of the condenser, used with the A/C and when the coolant runs hot. A dead motor, resistor or temperature switch causes overheating in traffic.');
  def('condenser', 'A/C condenser', 'Cooling', 'Sheds heat from the refrigerant ahead of the radiator. Stones and corrosion puncture it and the refrigerant leaks out.');
  def('compressor', 'A/C compressor', 'Cooling', 'Belt driven pump for the refrigerant, engaged by a magnetic clutch. Leaking shaft seals and failed clutches are common; a seized one can throw its belt.');
  def('drier', 'Receiver/drier', 'Cooling', 'Canister that stores liquid refrigerant and traps moisture and dirt. It should be replaced whenever the A/C system is opened.');
  def('blower', 'Heater blower motor and fan', 'Cabin', 'Electric fan that pushes air through the heater and vents. Worn bearings squeal, and a failed resistor leaves only some speeds working.');
  def('heatercore', 'Heater core', 'Cabin', 'Small radiator in the heater box that warms the cabin air with engine coolant. A leak fogs the windscreen, smells sweet and wets the carpet.');
  def('evaporator', 'A/C evaporator and expansion valve', 'Cabin', 'Cold core under the dash that cools and dries the cabin air. It can leak refrigerant or grow mildew, and a blocked drain drips water inside.');
  def('cabinfilter', 'Cabin air microfilter (where fitted)', 'Cabin', 'Filters dust and pollen from the incoming air; not every car has one. A clogged filter weakens airflow and helps the windows mist up.');
  def('belt_fl', 'Seat belt, driver', 'Cabin', 'Three point inertia reel belt with its buckle. Frayed webbing, a weak retractor or a sticking buckle mean it should be replaced.');
  def('belt_fr', 'Seat belt, front passenger', 'Cabin', 'Three point inertia reel belt with its buckle. Frayed webbing, a weak retractor or a sticking buckle mean it should be replaced.');
  def('belt_rear', 'Rear seat belts', 'Cabin', 'Two outer three point belts with reels under the parcel shelf, and their buckles. Old reels stop retracting and buckles stick.');
  def('trunkfloor', 'Trunk floor mat and spare wheel cover', 'Body', 'Lined panel over the spare wheel. Damp or rust underneath points to a leaking trunk or tail light seal.');
  def('sparewheel', 'Spare wheel and tyre', 'Body', 'Stored under the trunk floor. Check its pressure and age, since an old spare is often flat or cracked.');
  def('jack', 'Jack', 'Body', 'Lifts one side of the car at the jacking points under the sills. Rusted jacking points can collapse, and never work under a car held only by this jack.');
  def('toolkit', 'Tool kit', 'Body', 'Tray of basic hand tools on the underside of the trunk lid. Tools go missing and the tray hinges and catches break.');

  function build(T, parts, kit) {
    var V = function (x, y, z) { return new T.Vector3(x, y, z); };
    var M = function (c, r, m, a) { return kit.material(c, r, m, a); };
    var black = M(0x101113, 0.5, 0.2), matte = M(0x18181a, 0.85, 0.05), plastic = M(0x232427, 0.55, 0.1), rubber = M(0x1b1b1c, 0.92, 0),
      alu = M(0xb4b7bb, 0.45, 0.7), dullAlu = M(0x80827f, 0.6, 0.5), steel = M(0x9a9da1, 0.35, 0.85), copper = M(0xa56a42, 0.45, 0.65),
      web = M(0x26272b, 0.95, 0), red = M(0xb5231d, 0.5, 0.05), carpet = M(0x26262a, 0.97, 0), filter = M(0xd9d6c8, 0.95, 0);

    function mesh(g, geo, mat, x, y, z) { var m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); g.add(m); return m; }
    function box(g, sx, sy, sz, mat, x, y, z) { return mesh(g, new T.BoxGeometry(sx, sy, sz), mat, x, y, z); }
    function rod(g, mat, a, b, r, seg) {
      var d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m = mesh(g, new T.CylinderGeometry(r, r, d.length(), seg || 24), mat,
        (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m;
    }
    function tube(g, mat, pts, r) {
      var c = new T.CatmullRomCurve3(pts.map(function (p) { return V(p[0], p[1], p[2]); }), false, 'centripetal');
      mesh(g, new T.TubeGeometry(c, pts.length * 14, r, 10, false), mat);
    }
    /* torus whose axis runs along x */
    function hoop(g, mat, x, y, z, r, t) { mesh(g, new T.TorusGeometry(r, t, 8, 48), mat, x, y, z).rotation.y = Math.PI / 2; }
    function add(id, explode) {
      var g = new T.Group(); kit.add('e30_add_' + id, g);
      parts['e30_add_' + id].explode = V(explode[0], explode[1], explode[2]);
      return g;
    }
    /* finned core standing across the car: thickness along x */
    function core(g, x, y, z, depth, h, w, finMat) {
      box(g, depth * 0.6, h, w, matte, x, y, z);
      var n = Math.round(h / 0.018);
      for (var i = 0; i <= n; i++) box(g, depth, 0.003, w, finMat, x, y - h / 2 + i * h / n, z);
    }
    /* axial fan with its axis along x */
    function rotor(g, mat, x, y, z, blades, r0, r1, chord, pitch) {
      for (var i = 0; i < blades; i++) {
        var arm = new T.Group(); arm.position.set(x, y, z); arm.rotation.x = i / blades * Math.PI * 2; g.add(arm);
        var sh = new T.Shape();
        sh.moveTo(-chord * 0.25, r0); sh.quadraticCurveTo(-chord * 0.6, (r0 + r1) / 2, -chord * 0.45, r1 - 0.008);
        sh.quadraticCurveTo(0, r1 + 0.004, chord * 0.5, r1 - 0.012); sh.quadraticCurveTo(chord * 0.45, (r0 + r1) / 2, chord * 0.25, r0);
        var geo = new T.ExtrudeGeometry(sh, { depth: 0.003, bevelEnabled: false, curveSegments: 6 });
        geo.rotateY(Math.PI / 2); geo.translate(-0.0015, 0, 0);
        mesh(arm, geo, mat).rotation.y = pitch;
      }
    }

    /* ---- engine fan: between the engine front and the radiator core (x 1.793), centred in the mod's shroud ring ---- */
    var FY = 0.5, FZ = -0.023;
    var clutch = add('fanclutch', [0.35, 1.05, 0]);
    rod(clutch, steel, [1.722, FY, FZ], [1.732, FY, FZ], 0.022, 6);
    rod(clutch, alu, [1.732, FY, FZ], [1.752, FY, FZ], 0.052, 32);
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6, cy0 = FY + 0.05 * Math.cos(a), cz0 = FZ + 0.05 * Math.sin(a);
      rod(clutch, dullAlu, [1.736, cy0, cz0], [1.75, cy0, cz0], 0.006, 8);
    }
    rod(clutch, steel, [1.752, FY, FZ], [1.766, FY, FZ], 0.02, 20);

    var fan = add('fan', [0.6, 1.05, 0]);
    hoop(fan, plastic, 1.756, FY, FZ, 0.057, 0.008);
    rotor(fan, plastic, 1.756, FY, FZ, 11, 0.058, 0.195, 0.07, 0.3);

    /* the mod's radiator already has the round shroud ring (behind x 1.784): move it here and add the flat panel */
    var shroud = add('fanshroud', [0.8, 1.35, 0]);
    if (parts.e30_radiator) {
      var moved = [];
      parts.e30_radiator.object.updateMatrixWorld(true);
      parts.e30_radiator.object.traverse(function (o) {
        if (!o.isMesh || o.name !== 'mate30_black') return;
        var P = o.geometry.attributes.position, keep = [], ring = [], v = V(0, 0, 0);
        for (var t = 0; t < P.count; t += 3) {
          var tri = [], front = 0;
          for (var k = 0; k < 3; k++) { v.fromBufferAttribute(P, t + k).applyMatrix4(o.matrixWorld); tri.push(v.x, v.y, v.z); front = Math.max(front, v.x); }
          Array.prototype.push.apply(front < 1.784 ? ring : keep, tri);
        }
        moved.push({ mesh: o, keep: keep, ring: ring });
      });
      moved.forEach(function (m) {
        function geo(list) { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(list, 3)); g.computeVertexNormals(); return g; }
        m.mesh.geometry = geo(m.keep);
        if (m.ring.length) mesh(shroud, geo(m.ring), matte);
      });
    }
    var face = new T.Shape(); /* drawn in (-z, y), then turned to stand across the car */
    face.moveTo(-0.295, 0.285); face.lineTo(0.295, 0.285); face.lineTo(0.295, 0.705); face.lineTo(-0.295, 0.705); face.lineTo(-0.295, 0.285);
    var hole = new T.Path(); hole.absarc(-FZ, FY, 0.212, 0, Math.PI * 2, true); face.holes.push(hole);
    var fg = new T.ExtrudeGeometry(face, { depth: 0.006, bevelEnabled: false, curveSegments: 32 });
    fg.rotateY(Math.PI / 2); mesh(shroud, fg, matte, 1.778, 0, 0);

    /* ---- in front of the radiator: condenser, then the electric fan ---- */
    var cond = add('condenser', [1.25, 0.45, 0]);
    core(cond, 1.834, 0.49, 0, 0.024, 0.35, 0.55, dullAlu);
    [-1, 1].forEach(function (s) { rod(cond, alu, [1.834, 0.31, s * 0.284], [1.834, 0.67, s * 0.284], 0.012, 12); });
    rod(cond, alu, [1.834, 0.64, 0.29], [1.834, 0.655, 0.34], 0.009, 10);
    rod(cond, alu, [1.834, 0.34, 0.29], [1.834, 0.345, 0.34], 0.009, 10);

    var aux = add('auxfan', [1.7, 0.6, 0]), ax = 1.885, ay = 0.53, ar = 0.117;
    hoop(aux, black, 1.868, ay, 0, ar, 0.006);
    hoop(aux, black, 1.904, ay, 0, ar, 0.004);
    rotor(aux, plastic, ax, ay, 0, 5, 0.032, 0.108, 0.06, 0.28);
    rod(aux, black, [1.864, ay, 0], [1.898, ay, 0], 0.034);
    rod(aux, dullAlu, [1.898, ay, 0], [1.914, ay, 0], 0.026);
    [0.9, 2.25, 4.03, 5.38].forEach(function (a) {
      var y = ay + ar * Math.cos(a), z = ar * Math.sin(a);
      rod(aux, black, [1.904, ay, 0], [1.904, y, z], 0.005, 8);
      rod(aux, black, [1.904, y, z], [1.85, y, z], 0.006, 8);
    });
    for (i = 1; i < 4; i++) hoop(aux, black, 1.908, ay, 0, 0.028 * i + 0.01, 0.002);

    /* ---- compressor, low on the passenger side under the exhaust manifold ---- */
    var comp = add('compressor', [0.6, -0.15, 1.2]), cy = 0.325, cz = 0.29;
    rod(comp, dullAlu, [1.490, cy, cz], [1.605, cy, cz], 0.056, 28);
    rod(comp, alu, [1.475, cy, cz], [1.490, cy, cz], 0.05, 28);
    [-0.03, 0.03].forEach(function (d) { rod(comp, steel, [1.459, cy + 0.02, cz + d], [1.475, cy + 0.02, cz + d], 0.011, 10); });
    box(comp, 0.09, 0.03, 0.05, dullAlu, 1.545, cy + 0.045, cz - 0.035);
    rod(comp, black, [1.605, cy, cz], [1.640, cy, cz], 0.055, 32);
    hoop(comp, matte, 1.623, cy, cz, 0.055, 0.004);
    rod(comp, steel, [1.640, cy, cz], [1.649, cy, cz], 0.034, 24);
    rod(comp, steel, [1.649, cy, cz], [1.657, cy, cz], 0.012, 6);

    /* ---- receiver/drier, beside the condenser on the passenger side ---- */
    var drier = add('drier', [1.2, 0.8, 0.8]);
    rod(drier, black, [1.8, 0.49, 0.405], [1.8, 0.635, 0.405], 0.028);
    mesh(drier, new T.SphereGeometry(0.028, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), black, 1.8, 0.635, 0.405).scale.y = 0.6;
    [-0.012, 0.012].forEach(function (d) { rod(drier, steel, [1.8, 0.645, 0.405 + d], [1.8, 0.668, 0.405 + d], 0.007, 8); });
    mesh(drier, new T.TorusGeometry(0.03, 0.004, 8, 32), steel, 1.8, 0.54, 0.405).rotation.x = Math.PI / 2;

    /* ---- heater box parts under the dash, between the radio and the firewall (x 0.99) ---- */
    var hc = add('heatercore', [0, 1.35, -0.55]);
    core(hc, 0.7, 0.585, -0.02, 0.045, 0.14, 0.2, copper);
    [-1, 1].forEach(function (s) { box(hc, 0.05, 0.155, 0.016, black, 0.7, 0.585, -0.02 + s * 0.108); });
    /* pipes to the ends of the two heater hoses that come through the firewall */
    tube(hc, copper, [[0.7, 0.62, -0.13], [0.74, 0.65, -0.15], [0.8, 0.665, -0.14], [0.85, 0.66, -0.12]], 0.012);
    tube(hc, copper, [[0.723, 0.6, -0.02], [0.76, 0.64, -0.018], [0.8, 0.655, -0.012], [0.85, 0.655, -0.01]], 0.012);

    var ev = add('evaporator', [0, 1.1, 0.7]);
    core(ev, 0.815, 0.632, 0.21, 0.065, 0.095, 0.24, alu);
    box(ev, 0.08, 0.012, 0.26, black, 0.815, 0.578, 0.21);
    box(ev, 0.038, 0.045, 0.035, steel, 0.86, 0.635, 0.35);
    tube(ev, alu, [[0.815, 0.662, 0.33], [0.84, 0.66, 0.355], [0.86, 0.645, 0.35]], 0.007);
    tube(ev, alu, [[0.875, 0.645, 0.35], [0.93, 0.65, 0.36], [0.975, 0.655, 0.37]], 0.008);
    tube(ev, alu, [[0.86, 0.615, 0.35], [0.92, 0.6, 0.36], [0.975, 0.6, 0.37]], 0.011);
    tube(ev, rubber, [[0.815, 0.573, 0.12], [0.85, 0.555, 0.12], [0.91, 0.52, 0.13], [0.975, 0.5, 0.14]], 0.008);

    var bl = add('blower', [0, 1.6, 0]), bx = 0.86, by = 0.752;
    rod(bl, black, [bx, by, -0.035], [bx, by, 0.035], 0.04);
    [-1, 1].forEach(function (s) {
      var w = s * 0.085;
      [s * 0.04, s * 0.13].forEach(function (z) { mesh(bl, new T.TorusGeometry(0.058, 0.005, 8, 40), plastic, bx, by, z); });
      for (var k = 0; k < 24; k++) {
        var t = k * Math.PI / 12;
        box(bl, 0.014, 0.0025, 0.09, plastic, bx + 0.056 * Math.cos(t), by + 0.056 * Math.sin(t), w).rotation.z = t + 0.5;
      }
      rod(bl, steel, [bx, by, s * 0.035], [bx, by, s * 0.13], 0.006, 8);
    });

    var cf = add('cabinfilter', [0, 2.0, 0]);
    box(cf, 0.075, 0.008, 0.25, filter, 0.875, 0.825, 0);
    for (i = 0; i < 16; i++) box(cf, 0.075, 0.014, 0.004, filter, 0.875, 0.826, -0.113 + i * 0.015);
    [-1, 1].forEach(function (s) { box(cf, 0.085, 0.018, 0.008, black, 0.875, 0.825, s * 0.129); box(cf, 0.006, 0.018, 0.25, black, 0.875 + s * 0.04, 0.825, 0); });

    /* ---- seat belts ---- */
    /* flat webbing through the points; side is the direction across the strap */
    function strap(g, pts, side) {
      var pos = [], idx = [], w = V(side[0], side[1], side[2]).multiplyScalar(0.023);
      pts.forEach(function (p, i) {
        pos.push(p[0] - w.x, p[1] - w.y, p[2] - w.z, p[0] + w.x, p[1] + w.y, p[2] + w.z);
        if (i) { var a = 2 * i - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      });
      var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      mesh(g, geo, web);
    }
    function buckle(g, x, y, z, fx, fy, fz) {
      rod(g, black, [fx, fy, fz], [x, y - 0.025, z], 0.01, 10);
      box(g, 0.035, 0.06, 0.028, black, x, y, z);
      box(g, 0.024, 0.008, 0.018, red, x, y + 0.033, z);
    }
    [-1, 1].forEach(function (s) {
      var g = add(s < 0 ? 'belt_fl' : 'belt_fr', [0, 0.75, s * 1.15]);
      var guide = [-0.535, 1.0, s * 0.602], anchor = [-0.36, 0.34, s * 0.645], tongue = [-0.45, 0.66, s * 0.635];
      rod(g, black, [-0.585, 0.5, s * 0.676], [-0.585, 0.5, s * 0.708], 0.048);
      strap(g, [[-0.585, 0.545, s * 0.656], [-0.575, 0.75, s * 0.643], [-0.55, 0.93, s * 0.62], guide], [1, 0, 0]);
      box(g, 0.055, 0.03, 0.018, black, guide[0], guide[1] + 0.008, guide[2] + s * 0.004);
      strap(g, [[guide[0], guide[1], guide[2] - s * 0.012], [-0.5, 0.83, s * 0.615], tongue], [1, 0, 0]);
      box(g, 0.035, 0.055, 0.012, steel, tongue[0], tongue[1], tongue[2]);
      strap(g, [tongue, [-0.41, 0.5, s * 0.645], anchor], [1, 0, 0]);
      rod(g, steel, [anchor[0], anchor[1], anchor[2] - s * 0.008], [anchor[0], anchor[1], anchor[2] + s * 0.012], 0.018, 12);
      buckle(g, -0.19, 0.49, s * 0.117, -0.27, 0.37, s * 0.117);
    });

    var rear = add('belt_rear', [-0.35, 1.45, 0]);
    var ray = new T.Raycaster(), seat = parts.e30_seats_r && parts.e30_seats_r.object;
    if (seat) seat.updateMatrixWorld(true);
    function onSeat(z, y) { /* front face of the rear seat back */
      if (seat) { ray.set(V(-0.7, y, z), V(-1, 0, 0)); var h = ray.intersectObject(seat, true)[0]; if (h) return [h.point.x + 0.012, y, z]; }
      return [-0.9 - (y - 0.55) * 0.5, y, z];
    }
    function onCushion(x, z) {
      if (seat) { ray.set(V(x, 0.75, z), V(0, -1, 0)); var h = ray.intersectObject(seat, true)[0]; if (h) return [x, h.point.y + 0.012, z]; }
      return [x, 0.52, z];
    }
    [-1, 1].forEach(function (s) {
      var pts = [[-1.25, 0.8, s * 0.46], [-1.22, 0.885, s * 0.46], [-1.15, 0.915, s * 0.455]];
      [0.84, 0.76, 0.68, 0.6, 0.55].forEach(function (y, i) { pts.push(onSeat(s * (0.45 - i * 0.015), y)); });
      pts.push(onCushion(-0.82, s * 0.38));
      strap(rear, pts, [0, 0, 1]);
      rod(rear, black, [-1.25, 0.785, s * 0.435], [-1.25, 0.785, s * 0.485], 0.038);
      var p = onCushion(-0.82, s * 0.38);
      box(rear, 0.05, 0.012, 0.035, steel, p[0], p[1], p[2]);
      var q = onCushion(-0.8, s * 0.1);
      box(rear, 0.065, 0.028, 0.035, black, q[0], q[1] + 0.008, q[2]);
      box(rear, 0.008, 0.02, 0.024, red, q[0] + 0.035, q[1] + 0.008, q[2]);
    });

    /* ---- trunk: the carpeted floor of the mod is at about y 0.47 ---- */
    var spare = add('sparewheel', [-1.15, 0.6, 0]), sx = -1.772, sz = 0;
    var tyre = [[0.195, -0.06], [0.215, -0.078], [0.262, -0.08], [0.28, -0.062], [0.28, 0.062], [0.262, 0.08], [0.215, 0.078], [0.195, 0.06]]
      .map(function (p) { return new T.Vector2(p[0], p[1]); });
    mesh(spare, new T.LatheGeometry(tyre, 64), rubber, sx, 0.556, sz);
    mesh(spare, new T.CylinderGeometry(0.197, 0.197, 0.13, 48, 1, true), alu, sx, 0.556, sz);
    [0.063, -0.063].forEach(function (d) { mesh(spare, new T.TorusGeometry(0.197, 0.007, 8, 48), alu, sx, 0.556 + d, sz).rotation.x = Math.PI / 2; });
    mesh(spare, new T.CylinderGeometry(0.19, 0.19, 0.012, 48), dullAlu, sx, 0.585, sz);
    mesh(spare, new T.CylinderGeometry(0.055, 0.065, 0.025, 32), alu, sx, 0.598, sz);
    for (i = 0; i < 4; i++) {
      var b = Math.PI / 4 + i * Math.PI / 2;
      mesh(spare, new T.CylinderGeometry(0.009, 0.009, 0.006, 12), matte, sx + 0.05 * Math.cos(b), 0.613, sz + 0.05 * Math.sin(b));
    }
    for (i = 0; i < 12; i++) {
      var c = i * Math.PI / 6;
      mesh(spare, new T.CylinderGeometry(0.02, 0.02, 0.004, 16), matte, sx + 0.135 * Math.cos(c), 0.592, sz + 0.135 * Math.sin(c));
    }

    var floor = add('trunkfloor', [-0.75, 1.15, 0]);
    box(floor, 0.54, 0.012, 0.98, carpet, -1.775, 0.646, 0);
    box(floor, 0.012, 0.165, 0.26, carpet, -1.505, 0.558, -0.33);
    box(floor, 0.012, 0.165, 0.26, carpet, -1.505, 0.558, 0.33);
    box(floor, 0.05, 0.006, 0.12, black, -2.0, 0.654, 0);

    var jack = add('jack', [-1.0, 0.75, 0.9]), jz = 0.41;
    box(jack, 0.3, 0.014, 0.07, black, -1.78, 0.482, jz);
    rod(jack, black, [-1.91, 0.515, jz], [-1.65, 0.515, jz], 0.024, 4);
    box(jack, 0.045, 0.05, 0.06, black, -1.64, 0.525, jz);
    rod(jack, steel, [-1.64, 0.545, jz], [-1.64, 0.575, jz], 0.012, 10);
    rod(jack, steel, [-1.9, 0.56, jz - 0.02], [-1.67, 0.56, jz - 0.02], 0.006, 8);
    rod(jack, steel, [-1.9, 0.56, jz - 0.02], [-1.9, 0.52, jz], 0.006, 8);

    var tools = add('toolkit', [-1.3, 1.45, 0]), lid = parts.ext_trunk && parts.ext_trunk.object, under = 0.862;
    if (lid) {
      lid.updateMatrixWorld(true);
      [-1.92, -1.82, -1.74].forEach(function (x) {
        [-0.17, 0, 0.17].forEach(function (z) {
          ray.set(V(x, 0.6, z), V(0, 1, 0)); var h = ray.intersectObject(lid, true)[0];
          if (h) under = Math.min(under, h.point.y);
        });
      });
    }
    var ty = under - 0.028;
    box(tools, 0.17, 0.034, 0.34, black, -1.83, ty, 0);
    box(tools, 0.15, 0.004, 0.32, plastic, -1.83, ty - 0.019, 0);
    [-0.12, -0.08, -0.04].forEach(function (z, i) { box(tools, 0.12 - i * 0.012, 0.006, 0.016, steel, -1.83, ty - 0.023, z); });
    [0.025, 0.065].forEach(function (z) {
      rod(tools, red, [-1.89, ty - 0.028, z], [-1.83, ty - 0.028, z], 0.011, 10);
      rod(tools, steel, [-1.83, ty - 0.028, z], [-1.77, ty - 0.028, z], 0.004, 8);
    });
    rod(tools, steel, [-1.89, ty - 0.028, 0.12], [-1.77, ty - 0.028, 0.12], 0.012, 6);
    [-0.14, 0.14].forEach(function (z) { rod(tools, steel, [-1.737, ty + 0.012, z - 0.02], [-1.737, ty + 0.012, z + 0.02], 0.006, 8); });
  }

  window.E30_AREAS.push({ info: info, build: build });
})();
