/* Civic Hybrid, cabin area: interior trim, seats, belts, door internals, latches, hinges, linings and structure panels.
   Arrangement follows the parts catalog exploded diagrams; sizes and positions are approximate, not measured.
   Ids ending _fl/_fr/_rl/_rr are inside (or on) a door and should swing with it. Nothing else uses those endings. */
(function () {
  'use strict';
  var def = window.CIVIC_DEF;
  var AIRBAG = 'AIRBAG SYSTEM: it contains explosive charges. Disconnect the 12 volt battery and wait before unplugging anything, and check the VIN at nhtsa.gov/recalls. ';
  var SIDES = [['l', -1, 'driver'], ['r', 1, 'passenger']];
  var DOORS = [['fl', -1, true, 'front driver'], ['fr', 1, true, 'front passenger'], ['rl', -1, false, 'rear driver'], ['rr', 1, false, 'rear passenger']];
  function add(id, name, group, what) { def('cv_add_cabin_' + id, name, group, what); }

  /* ---------- dash, console, trim ---------- */
  add('dash_beam', 'Steering hanger beam', 'Cabin', 'Steel tube across the car inside the dash that carries the steering column, dash panel and passenger airbag.');
  add('glovebox', 'Glove box', 'Cabin', 'Drops open in front of the passenger. It comes out to reach the cabin air filter behind it.');
  add('airbag_pass', 'Passenger airbag', 'Cabin', AIRBAG + 'Sits under a lid in the top of the dash.');
  add('vents', 'Dash air vents', 'Cabin', 'Outlets that aim the heated or cooled air. The thin slats and tabs break if forced.');
  add('meter_visor', 'Instrument visor and driver lower cover', 'Cabin', 'Hoods over the two level display and the covers around the column. They unclip to reach the meter and switches.');
  add('ducts', 'Floor and rear heater ducts', 'Cabin', 'Carry warm air from the heater box to the floor and rear seat.');
  add('carpet', 'Floor carpet', 'Cabin', 'Moulded carpet over the floor. A damp patch means a leaking door seal, blocked cowl drain, A/C drain or heater.');
  add('mat_driver', 'Driver floor mat', 'Cabin', 'Keep it hooked on its holder so it cannot slide under the pedals.');
  add('mat_passenger', 'Passenger floor mat', 'Cabin', 'Removable mat.');
  add('mat_rear', 'Rear floor mat', 'Cabin', 'Removable mat for the rear footwells.');
  add('headliner', 'Roof lining', 'Cabin', 'Moulded ceiling trim. Stains along the edge point to a water leak.');
  add('visor_l', 'Sun visor, driver', 'Cabin', 'Sun visors on this generation are known for splitting along the seam and flopping down.');
  add('visor_r', 'Sun visor, passenger', 'Cabin', 'Sun visors on this generation are known for splitting along the seam and flopping down.');
  add('rearview', 'Rear view mirror', 'Cabin', 'Mounted to the windshield on a button bonded to the glass.');
  add('grab_handles', 'Grab handles', 'Cabin', 'Folding handles above the side doors.');
  SIDES.forEach(function (s) {
    add('garnish_' + s[0], 'Pillar and sill trim, ' + s[2] + ' side', 'Cabin', 'Plastic covers over the pillars, cowl side and door sill. Side curtain airbags run behind the upper trim, so use only the correct clips.');
    add('belt_' + s[0], (s[1] < 0 ? 'Driver' : 'Passenger') + ' seat belt and buckle', 'Cabin', AIRBAG + 'Retractor in the center pillar and buckle beside the seat. Replace a belt that is frayed or was worn in a crash.');
    add('curtain_' + s[0], 'Side curtain airbag, ' + s[2] + ' side', 'Cabin', AIRBAG + 'Folded along the roof edge behind the lining.');
  });
  add('belt_rear', 'Rear seat belts and buckles', 'Cabin', 'Three belts with retractors under the rear shelf.');

  /* ---------- doors ---------- */
  DOORS.forEach(function (d) {
    var k = d[0], n = d[3];
    add('lining_' + k, 'Door lining and armrest, ' + n, 'Cabin', 'Trim panel held by clips and a few screws. Pry at the clips only, and unplug the switch before pulling it away.');
    add('winswitch_' + k, (k === 'fl' ? 'Power window master switch' : 'Window switch') + ', ' + n, 'Electrical', k === 'fl' ? 'Controls all four windows and the mirrors. A dead or sticky window is often this switch.' : 'Switch for this window only.');
    add('regulator_' + k, 'Window regulator and motor, ' + n, 'Body', 'Raises and lowers the glass. Grinding, a slow window or glass that drops into the door means it or the motor has failed.');
    add('run_' + k, 'Glass run channel and sash, ' + n, 'Body', 'Rubber lined tracks that guide the glass. Dry or torn channel makes the window slow and noisy.');
    add('latch_' + k, 'Door latch and lock actuator, ' + n, 'Body', 'Catches the striker on the body. The built-in lock motor can wear out, leaving one door that will not lock or unlock.');
    add('cables_' + k, 'Latch cables and rods, ' + n, 'Body', 'Link the inside and outside handles to the latch. A stretched or unhooked cable gives a handle that does nothing.');
    add('ihandle_' + k, 'Inside door handle, ' + n, 'Body', 'Pull handle that works the latch through a cable.');
    add('doorframe_' + k, 'Door inner panel and side impact beam, ' + n, 'Body', 'Steel structure behind the lining with access holes and a crash beam.');
    add('seal_' + k, 'Door weatherstrip, ' + n, 'Body', 'Rubber seal around the door. A torn or flattened seal lets in wind noise and water.');
    add('molding_' + k, 'Door side molding, ' + n, 'Body', 'Protective strip on the outer skin, stuck on with tape.');
  });
  SIDES.forEach(function (s) {
    add('hinges_' + s[0], 'Door hinges and checks, ' + s[2] + ' side', 'Body', 'Two hinges and a check strap per door. Oil them if they squeak; a worn check lets the door swing loose.');
    add('strikers_' + s[0], 'Door strikers, ' + s[2] + ' side', 'Body', 'Steel loops on the body that the latches catch. Adjusting one changes how the door shuts.');
  });

  /* ---------- hood, trunk, shields, bumpers ---------- */
  add('hood_hinges', 'Hood hinges', 'Body', 'Two hinges at the back of the hood. Their position sets the panel gaps.');
  add('hood_latch', 'Hood latch', 'Body', 'Holds the front of the hood, with a safety catch. Grease it if the hood does not pop up.');
  add('hood_cable', 'Hood release cable and lever', 'Body', 'Runs from the lever at the driver knee to the latch. A seized latch can snap it.');
  add('hood_rod', 'Hood prop rod', 'Body', 'Holds the hood open; it clips down along the front when not in use.');
  add('hood_insulator', 'Hood insulator and seals', 'Body', 'Sound and heat pad under the hood with its rubber seals.');
  add('trunk_hinges', 'Trunk hinges and torsion bars', 'Body', 'Curved arms with spring bars that lift the lid. Weak or unhooked bars let the lid sag.');
  add('trunk_latch', 'Trunk latch, striker and lock cylinder', 'Body', 'Locks the lid. It can be released by cable from the driver seat or by the key.');
  add('opener', 'Trunk and fuel door opener lever and cables', 'Body', 'Levers on the floor beside the driver seat, with cables running back to the trunk latch and fuel door.');
  add('trunk_seal', 'Trunk weatherstrip', 'Body', 'Seal around the trunk opening. Check it if the trunk is damp.');
  add('trunk_trim', 'Trunk side and rear linings', 'Cabin', 'Felt linings that cover the wheel arches, latch area and lid hinges.');
  add('trunk_board', 'Trunk floor board', 'Cabin', 'Lifts to reach the spare wheel and tools.');
  add('lid_trim', 'Trunk lid lining', 'Cabin', 'Clipped liner under the lid.');
  add('rear_shelf', 'Rear shelf trim and speaker grilles', 'Cabin', 'Tray behind the rear seat. It includes the vents for hybrid battery cooling air: do not cover them.');
  add('brake_light_high', 'High mount brake light', 'Electrical', 'Third brake light at the rear window.');
  add('liner_front_l', 'Front wheel arch liner, driver', 'Body', 'Plastic splash liner. A torn or loose one rubs the tire and lets water and grit in.');
  add('liner_front_r', 'Front wheel arch liner, passenger', 'Body', 'Plastic splash liner. A torn or loose one rubs the tire and lets water and grit in.');
  add('liner_rear', 'Rear wheel arch liners', 'Body', 'Plastic splash liners in the rear arches.');
  add('splash_shield', 'Engine splash shield', 'Body', 'Plastic tray under the front. Often torn or missing from kerbs and poor refitting.');
  add('floor_covers', 'Underfloor covers and rear strakes', 'Body', 'Plastic aero panels under the floor that help the hybrid fuel economy.');
  add('beam_front', 'Front bumper beam and absorber', 'Body', 'Steel beam on crush boxes with a foam block behind the bumper cover.');
  add('beam_rear', 'Rear bumper beam and absorber', 'Body', 'Impact bar behind the rear bumper cover.');

  /* ---------- structure ---------- */
  add('floor_front', 'Front floor panel and inner sills', 'Body', 'Stamped steel floor with the center tunnel. Check from below for jacking damage and rust.');
  add('floor_rear', 'Rear floor, trunk floor and crossmembers', 'Body', 'Floor under the rear seat and trunk, with the spare wheel well.');
  add('rear_frames', 'Rear frame rails', 'Body', 'Box rails under the trunk that carry the bumper beam.');
  add('firewall', 'Firewall (dashboard panel) and cowl box', 'Body', 'Steel wall between engine bay and cabin. Failed grommets let in water, fumes and noise.');
  add('dash_insulator', 'Firewall sound insulator', 'Cabin', 'Thick pad on the cabin side of the firewall.');
  add('front_frames', 'Front side frames', 'Body', 'Main crash rails. Kinks or poor repairs here mean the car has been in a heavy collision.');
  add('rad_support', 'Radiator support frame', 'Body', 'Front frame that holds the radiator, condenser, hood latch and headlights.');
  add('strut_towers', 'Strut towers and inner fender aprons', 'Body', 'Upper mounts for the front struts. Look for rust or cracked paint around them.');
  add('pillars', 'Inner pillars and roof rails', 'Body', 'Welded reinforcements around the cabin. Do not cut or drill them.');
  add('rear_structure', 'Rear wheelhouses and parcel shelf panel', 'Body', 'Inner rear quarter structure and the steel shelf behind the back seat.');

  window.CIVIC_AREAS.push(function (kit) {
    var T = kit.T, M = kit.M, V = kit.V, box = kit.box, rbox = kit.rbox, rod = kit.rod, tube = kit.tube, mesh = kit.mesh;
    var black = M(0x141517, 0.5, 0.2), matte = M(0x222326, 0.85, 0.05), plastic = M(0x2d3035, 0.55, 0.15), trim = M(0x8d8a83, 0.8, 0.05), trim2 = M(0x4a4c51, 0.75, 0.05),
      cloth = M(0x5d6068, 0.97, 0), cloth2 = M(0x71747c, 0.97, 0), carpet = M(0x303238, 0.99, 0), liner = M(0xa9a69e, 0.95, 0), rubber = M(0x18191a, 0.92, 0),
      steel = M(0x9c9fa3, 0.35, 0.85), iron = M(0x55575a, 0.6, 0.6), primer = M(0x7b8087, 0.6, 0.45), chrome = M(0xd2d5d8, 0.2, 0.9),
      red = M(0xb01418, 0.3, 0.2), yellow = M(0xe7c11d, 0.5, 0.05), foam = M(0xd8d8d2, 0.95, 0), mirrorGlass = M(0x9fb4c4, 0.05, 0.9), blue = M(0x3fa9ff, 0.3, 0.1);

    function p(id) { return kit.part('cv_add_cabin_' + id); }
    function old(id) { var g = kit.part('cv_' + id); g.clear(); return g; }
    function shape(pts, holes) {
      var s = new T.Shape(pts.map(function (q) { return new T.Vector2(q[0], q[1]); }));
      (holes || []).forEach(function (h) { s.holes.push(new T.Path(h.map(function (q) { return new T.Vector2(q[0], q[1]); }))); });
      return s;
    }
    /* side outline [x, y] given thickness across the car, centred on z */
    function plate(g, pts, z, th, mat, holes, bev) {
      var b = bev || 0, geo = new T.ExtrudeGeometry(shape(pts, holes), { depth: th - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 8 });
      geo.translate(0, 0, -(th - 2 * b) / 2); return mesh(g, geo, mat, 0, 0, z);
    }
    /* plan outline [x, z] given thickness upward from y */
    function flat(g, pts, y, th, mat, holes) {
      var f = function (q) { return [q[0], -q[1]]; };
      var geo = new T.ExtrudeGeometry(shape(pts.map(f), (holes || []).map(function (h) { return h.map(f); })), { depth: th, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2); return mesh(g, geo, mat, 0, y, 0);
    }
    /* surface from fn(u, v) -> [x, y, z], u and v from 0 to 1 */
    function sheet(g, mat, nu, nv, fn) {
      var pos = [], idx = [], i, j;
      for (i = 0; i <= nu; i++) for (j = 0; j <= nv; j++) { var q = fn(i / nu, j / nv); pos.push(q[0], q[1], q[2]); }
      for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, b + 1, a, b + 1, a + 1); }
      var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      return mesh(g, geo, mat);
    }
    function disc(g, mat, x, y, z, r, len, axis, seg) {
      var m = mesh(g, new T.CylinderGeometry(r, r, len, seg || 28), mat, x, y, z);
      if (axis === 'z') m.rotation.x = Math.PI / 2; else if (axis === 'x') m.rotation.z = Math.PI / 2; return m;
    }
    function ring(g, mat, x, y, z, r, w, axis) {
      var m = mesh(g, new T.TorusGeometry(r, w, 8, 36), mat, x, y, z);
      if (axis === 'x') m.rotation.y = Math.PI / 2; else if (axis === 'y') m.rotation.x = Math.PI / 2; return m;
    }
    function mir(pts, s) { return pts.map(function (q) { return [q[0], q[1], s * q[2]]; }); }
    function bar(g, mat, pts, r, s) { return tube(g, mat, s == null ? pts : mir(pts, s), r); }

    /* ================= dash ================= */
    var g = old('dash'), i;
    plate(g, [[0.7, 0.735], [0.675, 0.8], [0.672, 0.86], [0.71, 0.875], [0.83, 0.885], [0.98, 0.9], [1.005, 0.86], [0.96, 0.75], [0.84, 0.72]], 0, 1.42, plastic, null, 0.018);
    plate(g, [[0.73, 0.886], [0.76, 0.915], [0.9, 0.93], [1.01, 0.925], [1.0, 0.895], [0.86, 0.878]], 0, 1.38, matte, null, 0.008); /* upper pad */
    for (i = 0; i < 9; i++) box(g, 0.012, 0.004, 0.09, black, 0.95, 0.932, -0.4 + i * 0.1); /* defroster slots */
    /* center stack, angled toward the driver */
    var cs = new T.Group(); cs.position.set(0.66, 0.775, -0.03); cs.rotation.y = -0.14; g.add(cs);
    rbox(cs, 0.055, 0.19, 0.25, black, 0, 0, 0, 0.02);
    box(cs, 0.004, 0.06, 0.17, matte, -0.03, 0.035, 0); box(cs, 0.004, 0.045, 0.17, trim2, -0.03, -0.045, 0);
    [-0.06, 0, 0.06].forEach(function (z) { disc(cs, chrome, -0.036, -0.045, z, 0.014, 0.012, 'x'); });
    rbox(g, 0.05, 0.02, 0.48, trim2, 0.672, 0.87, 0.4, 0.006); /* passenger trim strip */

    g = p('meter_visor');
    /* high speedometer hood and low tachometer hood */
    var hood = function (x, y, z, r, len, a0, a1) {
      var m = mesh(g, new T.CylinderGeometry(r, r, len, 28, 1, true, a0, a1), black, x, y, z); m.rotation.z = Math.PI / 2; return m;
    };
    hood(0.78, 0.928, -0.38, 0.047, 0.1, 0, Math.PI).scale.set(1, 1, 2.6);
    box(g, 0.004, 0.032, 0.17, blue, 0.79, 0.95, -0.38);
    hood(0.665, 0.868, -0.38, 0.06, 0.06, 0, Math.PI).scale.set(1, 1, 2.2);
    disc(g, matte, 0.69, 0.875, -0.38, 0.055, 0.008, 'x'); ring(g, chrome, 0.685, 0.875, -0.38, 0.055, 0.003, 'x');
    rbox(g, 0.07, 0.09, 0.3, plastic, 0.69, 0.71, -0.45, 0.03); /* lower cover */
    rbox(g, 0.06, 0.045, 0.14, matte, 0.677, 0.79, -0.61, 0.012); /* switch pocket */
    rbox(g, 0.13, 0.08, 0.11, black, 0.7, 0.795, -0.38, 0.025); /* column covers */

    g = p('vents');
    [[-0.62, 0.825], [-0.215, 0.82], [0.16, 0.825], [0.63, 0.825]].forEach(function (v) {
      var x = 0.655, j;
      rbox(g, 0.03, 0.078, 0.1, black, x, v[1], v[0], 0.012);
      for (j = -2; j <= 2; j++) box(g, 0.006, 0.004, 0.084, trim2, x - 0.017, v[1] + j * 0.013, v[0]);
      box(g, 0.008, 0.018, 0.012, chrome, x - 0.022, v[1], v[0]);
    });

    g = p('glovebox');
    plate(g, [[0.665, 0.76], [0.69, 0.61], [0.76, 0.615], [0.775, 0.72], [0.69, 0.765]], 0.41, 0.4, plastic, null, 0.012);
    rbox(g, 0.012, 0.018, 0.09, black, 0.662, 0.738, 0.41, 0.004);
    [0.24, 0.58].forEach(function (z) { disc(g, iron, 0.73, 0.615, z, 0.012, 0.05, 'z'); });

    g = p('airbag_pass');
    rbox(g, 0.11, 0.075, 0.33, iron, 0.84, 0.855, 0.4, 0.02); rbox(g, 0.13, 0.012, 0.35, matte, 0.83, 0.931, 0.4, 0.004);
    disc(g, yellow, 0.905, 0.855, 0.4, 0.012, 0.05, 'x');

    g = p('dash_beam');
    rod(g, primer, [0.87, 0.78, -0.73], [0.87, 0.78, 0.73], 0.027);
    [-0.74, 0.74].forEach(function (z) { rbox(g, 0.08, 0.14, 0.02, primer, 0.88, 0.78, z, 0.008); });
    [-0.14, 0.12].forEach(function (z) { bar(g, primer, [[0.87, 0.78, z], [0.82, 0.62, z * 0.9], [0.78, 0.42, z * 0.8]], 0.014); });
    [-0.44, -0.31].forEach(function (z) { bar(g, primer, [[0.87, 0.78, z], [0.82, 0.73, z], [0.79, 0.73, z]], 0.012); });

    /* ================= console ================= */
    g = old('console');
    [-1, 1].forEach(function (s) {
      plate(g, [[-0.17, 0.395], [0.55, 0.395], [0.72, 0.47], [0.72, 0.72], [0.66, 0.72], [0.5, 0.56], [0.14, 0.55], [-0.17, 0.555]], s * 0.108, 0.016, plastic, null, 0.004);
    });
    flat(g, [[0.14, -0.1], [0.5, -0.1], [0.5, 0.1], [0.14, 0.1]], 0.535, 0.014, matte,
      [[[0.17, -0.078], [0.27, -0.078], [0.27, 0.078], [0.17, 0.078]]]);
    [-0.04, 0.04].forEach(function (z) { disc(g, black, 0.22, 0.5, z, 0.037, 0.075, 'y'); ring(g, chrome, 0.22, 0.551, z, 0.037, 0.003, 'y'); });
    /* shifter bezel; the lever itself is the hybrid area's shifter part */
    flat(g, [[0.33, -0.065], [0.49, -0.055], [0.49, 0.055], [0.33, 0.065]], 0.55, 0.008, black);
    /* center box and armrest */
    rbox(g, 0.28, 0.14, 0.19, matte, -0.02, 0.47, 0, 0.025);
    rbox(g, 0.27, 0.055, 0.19, cloth, -0.02, 0.585, 0, 0.024);
    disc(g, black, -0.165, 0.565, 0, 0.012, 0.19, 'z');
    rbox(g, 0.025, 0.15, 0.19, plastic, -0.175, 0.47, 0, 0.008); disc(g, black, -0.19, 0.5, 0.04, 0.018, 0.012, 'x');

    g = p('ducts');
    [-1, 1].forEach(function (s) {
      bar(g, matte, [[0.86, 0.52, 0.13], [0.74, 0.37, 0.16], [0.4, 0.345, 0.27], [-0.05, 0.345, 0.33], [-0.3, 0.37, 0.34]], 0.022, s);
      rbox(g, 0.1, 0.03, 0.1, black, -0.3, 0.375, s * 0.34, 0.01);
    });

    /* ================= floor covering ================= */
    g = p('carpet');
    [-1, 1].forEach(function (s) {
      flat(g, [[-0.5, s * 0.13], [0.84, s * 0.13], [0.84, s * 0.68], [-0.5, s * 0.68]], 0.317, 0.008, carpet);
      sheet(g, carpet, 2, 2, function (u, v) { return [0.84 + u * 0.13, 0.325 + u * 0.19, s * (0.13 + v * 0.55)]; });
      sheet(g, carpet, 2, 2, function (u, v) { return [-0.17 + v * 1.0, 0.323 + u * 0.07, s * (0.135 - u * 0.02)]; });
    });
    flat(g, [[-0.5, -0.115], [0.83, -0.115], [0.83, 0.115], [-0.5, 0.115]], 0.387, 0.006, carpet);
    [['mat_driver', -0.41], ['mat_passenger', 0.41]].forEach(function (m) {
      var h = p(m[0]), z = m[1];
      flat(h, [[0.33, z - 0.2], [0.8, z - 0.17], [0.82, z], [0.8, z + 0.17], [0.33, z + 0.2], [0.29, z]], 0.326, 0.007, black);
      for (var j = 0; j < 6; j++) box(h, 0.012, 0.003, 0.22, matte, 0.42 + j * 0.06, 0.335, z);
    });
    g = p('mat_rear');
    [-0.4, 0.4].forEach(function (z) { flat(g, [[-0.48, z - 0.21], [-0.33, z - 0.21], [-0.33, z + 0.21], [-0.48, z + 0.21]], 0.326, 0.007, black); });

    /* ================= front seats ================= */
    [[-0.39, 'fl', -1], [0.39, 'fr', 1]].forEach(function (s) {
      var z = s[0], o = s[2], h = old('seat_' + s[1]);
      /* cushion: center panel and side bolsters */
      plate(h, [[-0.23, 0.45], [-0.21, 0.515], [0.05, 0.505], [0.24, 0.535], [0.285, 0.5], [0.26, 0.45]], z, 0.3, cloth2, null, 0.015);
      [-0.19, 0.19].forEach(function (d) { plate(h, [[-0.25, 0.44], [-0.23, 0.55], [0.0, 0.545], [0.23, 0.56], [0.29, 0.51], [0.27, 0.44]], z + d, 0.11, cloth, null, 0.032); });
      /* back */
      plate(h, [[-0.21, 0.53], [-0.255, 0.7], [-0.31, 0.86], [-0.37, 1.04], [-0.385, 1.09], [-0.43, 1.085], [-0.39, 0.9], [-0.33, 0.66], [-0.29, 0.52]], z, 0.3, cloth2, null, 0.018);
      [-0.19, 0.19].forEach(function (d) {
        plate(h, [[-0.17, 0.53], [-0.19, 0.66], [-0.27, 0.86], [-0.355, 1.0], [-0.37, 1.07], [-0.435, 1.07], [-0.4, 0.9], [-0.34, 0.66], [-0.3, 0.52]], z + d, 0.11, cloth, null, 0.034);
      });
      for (var j = 0; j < 3; j++) box(h, 0.006, 0.006, 0.28, trim2, -0.262 - j * 0.042, 0.7 + j * 0.125, z).rotation.z = 0.32;
      /* headrest on two posts */
      [-0.06, 0.06].forEach(function (d) { rod(h, chrome, [-0.405, 1.075, z + d], [-0.43, 1.15, z + d], 0.007); rod(h, black, [-0.404, 1.072, z + d], [-0.408, 1.092, z + d], 0.014); });
      plate(h, [[-0.43, 1.13], [-0.4, 1.16], [-0.405, 1.25], [-0.45, 1.285], [-0.505, 1.25], [-0.49, 1.15]], z, 0.25, cloth, null, 0.035);
      /* side airbag in the outer bolster */
      rbox(h, 0.04, 0.24, 0.025, yellow, -0.36, 0.82, z + o * 0.19, 0.008).rotation.z = 0.3;
      /* reclining covers, frame, slide rails and lever */
      plate(h, [[-0.3, 0.4], [-0.31, 0.56], [-0.24, 0.57], [-0.14, 0.47], [0.2, 0.46], [0.22, 0.4]], z + o * 0.248, 0.022, plastic, null, 0.006);
      disc(h, black, -0.23, 0.49, z - o * 0.248, 0.045, 0.02, 'z');
      rbox(h, 0.13, 0.022, 0.015, black, -0.05, 0.44, z + o * 0.268, 0.006);
      [-0.17, 0.17].forEach(function (d) {
        box(h, 0.52, 0.018, 0.03, iron, 0.01, 0.338, z + d); box(h, 0.4, 0.015, 0.02, steel, 0.02, 0.355, z + d);
        [-0.19, 0.2].forEach(function (x) { box(h, 0.035, 0.08, 0.022, iron, x, 0.395, z + d); });
        box(h, 0.42, 0.035, 0.02, iron, 0.01, 0.43, z + d);
      });
      bar(h, steel, [[0.23, 0.39, z - 0.17], [0.31, 0.38, z - 0.12], [0.31, 0.38, z + 0.12], [0.23, 0.39, z + 0.17]], 0.008);
      if (s[1] === 'fr') rbox(h, 0.12, 0.025, 0.14, black, -0.04, 0.425, z, 0.006); /* occupant sensor unit */
    });

    /* ================= rear seat ================= */
    g = old('seat_rear');
    plate(g, [[-0.92, 0.428], [-0.9, 0.5], [-0.78, 0.495], [-0.56, 0.545], [-0.5, 0.51], [-0.53, 0.428]], 0, 1.28, cloth, null, 0.028);
    [-0.4, 0.4].forEach(function (z) { rbox(g, 0.3, 0.03, 0.36, cloth2, -0.7, 0.515, z, 0.014).rotation.z = 0.12; });
    [[-0.445, 0.39], [0, 0.45], [0.445, 0.39]].forEach(function (c, n) {
      plate(g, [[-0.89, 0.52], [-0.95, 0.56], [-1.07, 0.9], [-1.11, 1.02], [-1.17, 1.02], [-1.14, 0.88], [-1.02, 0.54], [-0.96, 0.5]], c[0], c[1] - 0.012, n === 1 ? cloth : cloth2, null, 0.028);
    });
    [-0.66, 0.66].forEach(function (z) { plate(g, [[-0.86, 0.5], [-0.92, 0.6], [-1.07, 0.96], [-1.15, 0.95], [-1.0, 0.5]], z, 0.09, cloth, null, 0.03); });
    [[-0.43, 0.23, 0.1], [0, 0.17, 0.06], [0.43, 0.23, 0.1]].forEach(function (h) {
      [-0.045, 0.045].forEach(function (d) { rod(g, chrome, [-1.135, 1.015, h[0] + d], [-1.155, 1.06, h[0] + d], 0.006); });
      rbox(g, 0.075, h[2], h[1], cloth, -1.162, 1.055 + h[2] / 2, h[0], 0.03);
    });

    /* ================= roof, mirror, visors ================= */
    function roofY(x) { return kit.yTop(x) - 0.042; }
    g = p('headliner');
    sheet(g, liner, 22, 16, function (u, v) {
      var x = -1.0 + u * 1.08, t = v * 2 - 1, half = 0.555;
      return [x, roofY(x) - 0.03 * t * t * t * t, t * half];
    });
    rbox(g, 0.1, 0.022, 0.17, trim, -0.2, roofY(-0.2) - 0.012, 0, 0.008); /* cabin light housing */
    SIDES.forEach(function (sd) {
      var s = sd[1], h = p('visor_' + sd[0]);
      var v = rbox(h, 0.16, 0.018, 0.36, trim, 0.01, roofY(0.02) - 0.022, s * 0.31, 0.008); v.rotation.z = -0.06;
      rod(h, black, [0.085, roofY(0.085) - 0.012, s * 0.47], [0.085, roofY(0.085) - 0.012, s * 0.14], 0.005);
      h = p('curtain_' + sd[0]);
      bar(h, matte, [[0.42, 1.19, 0.6], [0.12, 1.29, 0.55], [-0.25, 1.33, 0.55], [-0.75, 1.305, 0.55], [-1.02, 1.23, 0.56]], 0.02, s);
      rod(h, yellow, [-1.02, 1.23, s * 0.56], [-1.11, 1.17, s * 0.585], 0.022);
      h = p('garnish_' + sd[0]);
      bar(h, trim, [[0.93, 0.945, 0.715], [0.55, 1.13, 0.64], [0.13, 1.3, 0.54]], 0.02, s);
      plate(h, [[-0.31, 0.36], [-0.19, 0.36], [-0.22, 0.95], [-0.21, 0.97], [-0.29, 0.97], [-0.28, 0.95]], s * 0.705, 0.014, trim, null, 0.004);
      bar(h, trim, [[-0.25, 0.95, 0.705], [-0.25, 1.14, 0.645], [-0.25, 1.32, 0.55]], 0.028, s);
      bar(h, trim, [[-0.98, 1.26, 0.53], [-1.14, 1.17, 0.565], [-1.32, 1.05, 0.645]], 0.03, s);
      plate(h, [[0.86, 0.34], [0.99, 0.42], [0.99, 0.74], [0.86, 0.74]], s * 0.732, 0.012, trim2); /* cowl side */
      rbox(h, 1.0, 0.02, 0.07, trim2, 0.32, 0.345, s * 0.735, 0.008); rbox(h, 0.55, 0.02, 0.07, trim2, -0.6, 0.345, s * 0.735, 0.008);
      /* seat belt */
      h = p('belt_' + sd[0]);
      disc(h, black, -0.265, 0.5, s * 0.68, 0.045, 0.04, 'z'); disc(h, iron, -0.265, 0.5, s * 0.66, 0.018, 0.02, 'z');
      var web = function (a, b) { var d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m = box(h, 0.045, d.length(), 0.004, matte, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
      web([-0.265, 0.54, s * 0.69], [-0.27, 1.12, s * 0.622]); web([-0.27, 1.12, s * 0.622], [-0.22, 0.66, s * 0.665]); web([-0.22, 0.66, s * 0.665], [-0.2, 0.38, s * 0.665]);
      rbox(h, 0.05, 0.14, 0.02, black, -0.27, 1.08, s * 0.66, 0.008); ring(h, steel, -0.268, 1.125, s * 0.622, 0.022, 0.006);
      rbox(h, 0.03, 0.04, 0.012, steel, -0.215, 0.7, s * 0.655, 0.004);
      bar(h, iron, [[-0.2, 0.37, 0.165], [-0.17, 0.47, 0.135]], 0.009, s); rbox(h, 0.04, 0.075, 0.025, black, -0.16, 0.515, s * 0.132, 0.008); box(h, 0.022, 0.008, 0.018, red, -0.16, 0.555, s * 0.132);
    });
    g = p('grab_handles');
    [[0.0, 1], [-0.62, 1], [-0.62, -1]].forEach(function (q) {
      var x = q[0], y = roofY(x) - 0.045;
      bar(g, trim2, [[x - 0.1, y + 0.012, 0.548], [x - 0.07, y - 0.012, 0.525], [x + 0.07, y - 0.012, 0.525], [x + 0.1, y + 0.012, 0.548]], 0.011, q[1]);
    });
    g = p('rearview');
    rod(g, black, [0.205, 1.34, 0], [0.16, 1.3, 0], 0.01); disc(g, black, 0.208, 1.343, 0, 0.02, 0.012, 'x');
    rbox(g, 0.038, 0.072, 0.23, black, 0.14, 1.29, 0, 0.018); box(g, 0.003, 0.05, 0.2, mirrorGlass, 0.119, 1.29, 0);

    g = p('belt_rear');
    [-0.47, 0.47, 0.12].forEach(function (z) {
      disc(g, black, -1.34, 0.975, z, 0.035, 0.045, 'z');
      bar(g, matte, [[-1.34, 1.0, z], [-1.19, 1.035, z], [-1.11, 1.0, z], [-0.98, 0.72, z], [-0.91, 0.54, z]], 0.008);
    });
    [-0.6, -0.17, 0.25, 0.62].forEach(function (z) { rbox(g, 0.035, 0.06, 0.028, black, -0.9, 0.53, z, 0.01); box(g, 0.02, 0.008, 0.02, red, -0.9, 0.562, z); });

    /* ================= doors ================= */
    /* glass plane: half width at height y above the belt line */
    function gz(y) { return 0.79 - Math.max(0, y - 0.955) * 0.52; }
    DOORS.forEach(function (d) {
      var k = d[0], s = d[1], front = d[2], h, X = front ? 0 : -1;
      /* lining */
      h = p('lining_' + k);
      var out = front ? [[0.86, 0.38], [0.87, 0.9], [0.8, 0.915], [0.3, 0.945], [-0.2, 0.955], [-0.21, 0.37], [0.6, 0.355]]
        : [[-0.33, 0.37], [-0.33, 0.955], [-0.8, 0.97], [-1.08, 0.975], [-1.09, 0.66], [-1.0, 0.53], [-0.88, 0.37]];
      plate(h, out, s * 0.742, 0.022, trim2, null, 0.007);
      var x0 = front ? -0.17 : -0.98, x1 = front ? 0.72 : -0.36;
      bar(h, plastic, [[x0, 0.91, 0.725], [(x0 + x1) / 2, 0.905, 0.72], [x1 + (front ? 0.08 : 0), 0.87, 0.725]], 0.022, s);
      plate(h, [[x0 + 0.04, 0.72], [x1 - 0.02, 0.73], [x1 + 0.06, 0.84], [x0 + 0.04, 0.82]], s * 0.728, 0.012, cloth2, null, 0.004);
      /* armrest with pull pocket */
      var ax = front ? [-0.14, 0.4] : [-0.9, -0.44];
      plate(h, [[ax[0], 0.645], [ax[1], 0.66], [ax[1] + 0.09, 0.73], [ax[0], 0.7]], s * 0.705, 0.07, plastic, null, 0.014);
      plate(h, [[x0 + 0.02, 0.4], [x1, 0.4], [x1 + 0.04, 0.53], [x0 + 0.06, 0.5]], s * 0.722, 0.03, plastic, null, 0.008); /* map pocket */
      var sx = front ? 0.72 : -0.47;
      ring(h, black, sx, 0.5, s * 0.728, 0.082, 0.006);
      [0.065, 0.045, 0.025].forEach(function (r) { ring(h, black, sx, 0.5, s * 0.729, r, 0.003); });

      h = p('winswitch_' + k);
      var wx = front ? (k === 'fl' ? 0.29 : 0.27) : -0.56;
      rbox(h, k === 'fl' ? 0.2 : 0.11, 0.022, 0.06, black, wx, 0.722, s * 0.7, 0.007);
      for (var n = 0; n < (k === 'fl' ? 4 : 1); n++) rbox(h, 0.026, 0.014, 0.022, chrome, wx - (k === 'fl' ? 0.055 : 0) + n * 0.038, 0.737, s * 0.7, 0.004);

      h = p('ihandle_' + k);
      var hx = front ? 0.45 : -0.53;
      var cup = ring(h, plastic, hx, 0.82, s * 0.726, 0.04, 0.012); cup.scale.set(1.6, 0.85, 1);
      rbox(h, 0.1, 0.024, 0.018, chrome, hx - 0.008, 0.822, s * 0.712, 0.008); disc(h, black, hx + 0.038, 0.822, s * 0.718, 0.009, 0.026, 'z');

      /* inner steel panel with access holes, and the impact beam */
      h = p('doorframe_' + k);
      var fr = front ? [[0.9, 0.35], [0.91, 0.9], [0.3, 0.935], [-0.22, 0.945], [-0.22, 0.34]] : [[-0.28, 0.34], [-0.28, 0.945], [-1.1, 0.96], [-1.11, 0.67], [-1.02, 0.52], [-0.9, 0.34]];
      var hole = front ? [[[-0.1, 0.45], [0.2, 0.45], [0.16, 0.76], [-0.1, 0.78]], [[0.33, 0.45], [0.58, 0.45], [0.66, 0.78], [0.36, 0.77]]]
        : [[[-0.88, 0.47], [-0.68, 0.46], [-0.7, 0.77], [-0.96, 0.77], [-0.96, 0.62]], [[-0.55, 0.46], [-0.38, 0.46], [-0.38, 0.78], [-0.53, 0.78]]];
      plate(h, fr, s * 0.762, 0.008, primer, hole);
      rod(h, iron, [front ? 0.86 : -0.31, front ? 0.74 : 0.7, s * 0.826], [front ? -0.19 : -1.06, front ? 0.5 : 0.62, s * 0.826], 0.018);

      h = p('regulator_' + k);
      var rx = front ? 0.23 : -0.62, z = s * 0.783;
      var seg = function (a, b, r, mat) { rod(h, mat, [a[0], a[1], z], [b[0], b[1], z], r); };
      seg([rx - 0.08, 0.9], [rx + 0.07, 0.62], 0.012, iron); seg([rx + 0.07, 0.62], [rx - 0.05, 0.39], 0.012, iron);
      seg([rx + 0.08, 0.9], [rx - 0.07, 0.62], 0.012, iron); seg([rx - 0.07, 0.62], [rx + 0.05, 0.39], 0.012, iron);
      seg([rx, 0.37], [rx, 0.92], 0.007, steel);
      [[rx - 0.08, 0.9], [rx + 0.08, 0.9], [rx - 0.05, 0.4], [rx + 0.05, 0.4]].forEach(function (q) { disc(h, steel, q[0], q[1], z, 0.022, 0.018, 'z'); });
      rbox(h, 0.1, 0.035, 0.022, black, rx, 0.875, z, 0.008); /* glass carrier */
      disc(h, steel, rx, 0.62, z, 0.058, 0.02, 'z'); disc(h, black, rx, 0.62, s * 0.766, 0.038, 0.045, 'z');
      rod(h, black, [rx + 0.02, 0.62, s * 0.766], [rx + 0.11, 0.56, s * 0.766], 0.026);

      h = p('run_' + k);
      var frame = front ? [[0.84, 0.935], [0.5, 1.13], [0.13, 1.305], [-0.02, 1.34], [-0.2, 1.345]] : [[-0.31, 1.33], [-0.55, 1.325], [-0.75, 1.29], [-0.89, 1.22], [-0.97, 1.12], [-1.01, 0.96]];
      tube(h, rubber, frame.map(function (q) { return [q[0], q[1], s * (gz(q[1]) - 0.004)]; }), 0.009);
      var sash = function (x, bx, top) { tube(h, rubber, [[x, top, s * gz(top)], [x, 1.15, s * gz(1.15)], [x, 0.95, s * 0.787], [bx, 0.75, s * 0.79], [bx, 0.46, s * 0.795]], 0.01); };
      if (front) { sash(-0.2, -0.17, 1.34); rod(h, rubber, [0.66, 0.92, s * 0.79], [0.62, 0.55, s * 0.795], 0.008); }
      else { sash(-0.31, -0.34, 1.325); sash(-0.9, -0.88, 1.22); rod(h, rubber, [-1.02, 0.96, s * 0.787], [-0.93, 0.95, s * 0.787], 0.008); }

      h = p('latch_' + k);
      var lx = front ? -0.195 : -1.055;
      rbox(h, 0.055, 0.14, 0.05, iron, lx + 0.008, 0.76, s * 0.8, 0.012); rbox(h, 0.075, 0.09, 0.035, black, lx + 0.055, 0.745, s * 0.79, 0.012);
      box(h, 0.012, 0.05, 0.055, steel, lx - 0.022, 0.775, s * 0.8); disc(h, rubber, lx - 0.028, 0.765, s * 0.8, 0.01, 0.012, 'x');

      h = p('cables_' + k);
      tube(h, black, [[hx + 0.02, 0.815, s * 0.735], [hx - 0.1, 0.8, s * 0.77], [(hx + lx) / 2, 0.73, s * 0.785], [lx + 0.09, 0.74, s * 0.79]], 0.006);
      tube(h, black, [[hx + 0.02, 0.8, s * 0.735], [hx - 0.12, 0.74, s * 0.775], [(hx + lx) / 2, 0.69, s * 0.78], [lx + 0.09, 0.71, s * 0.79]], 0.006);
      var ox = front ? -0.09 : -0.96;
      rod(h, steel, [ox - 0.04, 0.835, s * 0.815], [lx + 0.03, 0.8, s * 0.805], 0.004);
      if (k === 'fl') { disc(h, chrome, -0.155, 0.775, s * 0.822, 0.018, 0.045, 'z'); rod(h, steel, [-0.155, 0.775, s * 0.81], [-0.18, 0.74, s * 0.805], 0.004); }

      h = p('seal_' + k);
      var loop = front ? [[0.91, 0.36], [0.92, 0.9], [0.86, 0.94], [0.3, 0.95], [-0.225, 0.962], [-0.228, 0.34], [0.3, 0.33], [0.91, 0.36]]
        : [[-0.265, 0.34], [-0.265, 0.95], [-0.7, 0.975], [-1.115, 0.98], [-1.12, 0.67], [-1.03, 0.51], [-0.91, 0.335], [-0.6, 0.33], [-0.265, 0.34]];
      for (var e = 1; e < loop.length; e++) rod(h, rubber, [loop[e - 1][0], loop[e - 1][1], s * 0.775], [loop[e][0], loop[e][1], s * 0.775], 0.008);

      h = p('molding_' + k);
      rbox(h, front ? 1.08 : 0.68, 0.045, 0.012, trim2, front ? 0.345 : -0.625, 0.6, s * 0.877, 0.005);
    });

    SIDES.forEach(function (sd) {
      var s = sd[1], h = p('hinges_' + sd[0]);
      [0.9, -0.262].forEach(function (x) {
        [0.48, 0.83].forEach(function (y) {
          box(h, 0.045, 0.075, 0.012, iron, x - 0.022, y, s * 0.79); box(h, 0.045, 0.06, 0.012, iron, x + 0.015, y, s * 0.775); disc(h, steel, x, y, s * 0.792, 0.012, 0.09, 'y');
        });
        box(h, 0.12, 0.022, 0.01, steel, x - 0.02, 0.66, s * 0.782); rbox(h, 0.04, 0.05, 0.03, black, x - 0.075, 0.66, s * 0.782, 0.008);
      });
      h = p('strikers_' + sd[0]);
      [-0.245, -1.105].forEach(function (x) {
        rbox(h, 0.012, 0.075, 0.04, iron, x - 0.012, 0.765, s * 0.8, 0.004); ring(h, steel, x + 0.008, 0.765, s * 0.8, 0.022, 0.006, 'y');
      });
    });

    /* ================= hood ================= */
    g = p('hood_hinges');
    [-1, 1].forEach(function (s) {
      box(g, 0.2, 0.012, 0.035, primer, 1.2, 0.915, s * 0.63).rotation.z = -0.1;
      box(g, 0.08, 0.02, 0.05, iron, 1.1, 0.898, s * 0.63); disc(g, steel, 1.11, 0.918, s * 0.63, 0.011, 0.06, 'z');
    });
    g = p('hood_latch');
    rbox(g, 0.045, 0.09, 0.1, iron, 2.02, 0.645, 0, 0.012); ring(g, steel, 2.025, 0.695, 0, 0.022, 0.006, 'x');
    rod(g, red, [2.035, 0.67, 0.03], [2.085, 0.685, 0.07], 0.006);
    g = p('hood_cable');
    tube(g, black, [[2.0, 0.64, -0.04], [1.99, 0.68, -0.35], [1.93, 0.69, -0.64], [1.6, 0.73, -0.71], [1.25, 0.73, -0.72], [1.05, 0.68, -0.69], [0.94, 0.6, -0.68]], 0.006);
    rbox(g, 0.025, 0.04, 0.07, black, 0.93, 0.59, -0.68, 0.01);
    g = p('hood_rod');
    bar(g, steel, [[2.01, 0.685, 0.42], [2.01, 0.695, 0.1], [2.01, 0.695, -0.28], [1.98, 0.695, -0.33]], 0.006);
    [-0.26, 0.38].forEach(function (z) { box(g, 0.025, 0.025, 0.02, black, 2.01, 0.685, z); });
    g = p('hood_insulator');
    sheet(g, matte, 14, 10, function (u, v) { var x = 1.2 + u * 0.68; return [x, kit.yTop(x) - 0.028, (v - 0.5) * (1.08 - u * 0.2)]; });
    [1.16, 1.9].forEach(function (x, n) { rod(g, rubber, [x, kit.yTop(x) - 0.03, -0.55 + n * 0.1], [x, kit.yTop(x) - 0.03, 0.55 - n * 0.1], 0.008); });

    /* ================= trunk ================= */
    g = p('trunk_hinges');
    [-1, 1].forEach(function (s) {
      bar(g, primer, [[-2.0, 0.97, 0.55], [-1.82, 0.995, 0.56], [-1.66, 0.97, 0.58], [-1.6, 0.9, 0.6], [-1.66, 0.84, 0.6]], 0.017, s);
      box(g, 0.1, 0.015, 0.05, iron, -1.99, 0.975, s * 0.55); box(g, 0.06, 0.07, 0.02, iron, -1.65, 0.93, s * 0.625);
    });
    rod(g, steel, [-1.66, 0.94, -0.62], [-1.66, 0.97, 0.56], 0.006); rod(g, steel, [-1.69, 0.95, 0.62], [-1.69, 0.985, -0.56], 0.006);
    g = p('trunk_latch');
    rbox(g, 0.05, 0.09, 0.1, iron, -2.165, 0.955, 0, 0.012); ring(g, steel, -2.17, 0.89, 0, 0.022, 0.007, 'x');
    rbox(g, 0.06, 0.04, 0.09, black, -2.165, 0.85, 0, 0.008); disc(g, chrome, -2.21, 0.955, 0.06, 0.016, 0.05, 'x');
    rod(g, steel, [-2.19, 0.955, 0.06], [-2.17, 0.97, 0.02], 0.004);
    g = p('opener');
    rbox(g, 0.13, 0.05, 0.05, plastic, 0.02, 0.35, -0.695, 0.015);
    [-0.015, 0.055].forEach(function (x) { rbox(g, 0.055, 0.014, 0.035, black, x, 0.382, -0.695, 0.006).rotation.z = 0.25; });
    tube(g, black, [[-0.03, 0.345, -0.7], [-0.4, 0.34, -0.71], [-0.85, 0.42, -0.69], [-1.2, 0.7, -0.66], [-1.4, 0.95, -0.66], [-1.75, 0.98, -0.66], [-2.05, 0.93, -0.5], [-2.15, 0.92, -0.2], [-2.17, 0.94, -0.03]], 0.005);
    tube(g, black, [[-0.03, 0.36, -0.69], [-0.5, 0.355, -0.7], [-0.95, 0.5, -0.67], [-1.2, 0.76, -0.66], [-1.38, 0.875, -0.77]], 0.005);
    g = p('trunk_seal');
    var seal = [[-1.64, 1.04, -0.6], [-1.9, 1.01, -0.62], [-2.12, 0.965, -0.58], [-2.18, 0.94, -0.4], [-2.185, 0.93, 0], [-2.18, 0.94, 0.4], [-2.12, 0.965, 0.58], [-1.9, 1.01, 0.62], [-1.64, 1.04, 0.6], [-1.63, 1.055, 0], [-1.64, 1.04, -0.6]];
    for (i = 1; i < seal.length; i++) rod(g, rubber, seal[i - 1], seal[i], 0.01);

    g = p('rear_shelf');
    flat(g, [[-1.19, -0.64], [-1.19, 0.64], [-1.54, 0.56], [-1.57, 0.2], [-1.57, -0.2], [-1.54, -0.56]], 1.018, 0.012, trim2);
    [-0.4, 0.4].forEach(function (z) { flat(g, [[-1.27, z - 0.09], [-1.27, z + 0.09], [-1.45, z + 0.11], [-1.47, z - 0.11]], 1.031, 0.005, black); });
    for (i = 0; i < 8; i++) box(g, 0.085, 0.005, 0.008, black, -1.27, 1.033, 0.15 + i * 0.018); /* battery cooling vent */
    g = p('brake_light_high');
    rbox(g, 0.05, 0.035, 0.24, black, -1.53, 1.05, 0, 0.012); box(g, 0.008, 0.024, 0.21, red, -1.557, 1.052, 0);

    g = p('trunk_trim');
    [-1, 1].forEach(function (s) {
      plate(g, [[-1.52, 0.62], [-1.52, 0.94], [-1.75, 0.96], [-2.08, 0.9], [-2.09, 0.62], [-1.8, 0.62], [-1.7, 0.7], [-1.58, 0.7]], s * 0.675, 0.014, trim2);
      sheet(g, trim2, 3, 3, function (u, v) { return [-1.5 - u * 0.2, 0.62 + 0.09 * Math.sin(u * Math.PI), s * (0.54 + v * 0.135)]; });
    });
    plate(g, [[-2.105, 0.61], [-2.09, 0.61], [-2.11, 0.86], [-2.125, 0.86]], 0, 1.2, trim2);
    rbox(g, 0.07, 0.025, 1.1, plastic, -2.1, 0.88, 0, 0.01); /* rear sill cap */
    g = p('trunk_board');
    flat(g, [[-1.51, -0.52], [-1.51, 0.52], [-2.08, 0.55], [-2.08, -0.55]], 0.625, 0.014, carpet);
    rbox(g, 0.05, 0.012, 0.13, black, -2.02, 0.645, 0, 0.004);
    g = p('lid_trim');
    sheet(g, matte, 6, 10, function (u, v) { var x = -1.74 - u * 0.36, t = v * 2 - 1; return [x, kit.yTop(x) - 0.05 - 0.01 * t * t, t * 0.5]; });

    /* ================= spare wheel and tools ================= */
    g = old('spare');
    var prof = [[0.16, -0.05], [0.22, -0.058], [0.262, -0.048], [0.277, -0.025], [0.277, 0.025], [0.262, 0.048], [0.22, 0.058], [0.16, 0.05]].map(function (q) { return new T.Vector2(q[0], q[1]); });
    mesh(g, new T.LatheGeometry(prof, 48), rubber, -1.78, 0.528, -0.02);
    ring(g, iron, -1.78, 0.565, -0.02, 0.16, 0.012, 'y'); disc(g, iron, -1.78, 0.528, -0.02, 0.158, 0.05, 'y');
    for (i = 0; i < 6; i++) disc(g, black, -1.78 + Math.cos(i * 1.047) * 0.11, 0.555, -0.02 + Math.sin(i * 1.047) * 0.11, 0.028, 0.004, 'y');
    disc(g, steel, -1.78, 0.56, -0.02, 0.05, 0.012, 'y');
    /* scissor jack and wheel wrench in the tool tray */
    [-0.11, 0.07].forEach(function (z) { box(g, 0.05, 0.012, 0.018, red, -1.78, 0.572, z + 0.0); });
    [[-0.11, -0.065, 0.572, 0.595], [-0.065, -0.02, 0.595, 0.572], [-0.02, 0.025, 0.572, 0.595], [0.025, 0.07, 0.595, 0.572]].forEach(function (a) { rod(g, red, [-1.78, a[2], a[0]], [-1.78, a[3], a[1]], 0.009); });
    rod(g, steel, [-1.78, 0.584, -0.13], [-1.78, 0.584, 0.1], 0.005);
    bar(g, black, [[-1.9, 0.59, -0.12], [-1.9, 0.59, 0.1], [-1.86, 0.59, 0.14]], 0.009);

    /* ================= shields and bumper beams ================= */
    function arch(h, cx, s, z0, z1, a0, a1) {
      sheet(h, matte, 24, 3, function (u, v) {
        var a = a0 + u * (a1 - a0), r = 0.362 - (v > 0.9 ? 0 : 0.004);
        return [cx + Math.cos(a) * r, kit.TIRE_R + Math.sin(a) * r, s * (z0 + v * (z1 - z0))];
      });
      sheet(h, matte, 24, 2, function (u, v) { var a = a0 + u * (a1 - a0), r = 0.362 - v * 0.09; return [cx + Math.cos(a) * r, kit.TIRE_R + Math.sin(a) * r, s * z0]; });
    }
    SIDES.forEach(function (sd) { arch(p('liner_front_' + sd[0]), kit.AXLE, sd[1], 0.655, 0.855, -0.1, Math.PI + 0.1); });
    g = p('liner_rear');
    [-1, 1].forEach(function (s) { arch(g, -kit.AXLE, s, 0.665, 0.855, 0.25, Math.PI - 0.25); });
    g = p('splash_shield');
    flat(g, [[1.62, -0.46], [1.8, -0.56], [2.08, -0.5], [2.13, 0], [2.08, 0.5], [1.8, 0.56], [1.62, 0.46]], 0.215, 0.008, matte);
    [-0.25, 0, 0.25].forEach(function (z) { box(g, 0.3, 0.006, 0.02, black, 1.86, 0.213, z); });
    g = p('floor_covers');
    [-1, 1].forEach(function (s) {
      flat(g, [[0.82, s * 0.45], [0.82, s * 0.7], [0.1, s * 0.72], [0.1, s * 0.45]], 0.232, 0.006, matte);
      flat(g, [[0.06, s * 0.45], [0.06, s * 0.72], [-0.62, s * 0.7], [-0.62, s * 0.45]], 0.232, 0.006, matte);
      plate(g, [[-0.99, 0.24], [-0.96, 0.24], [-0.99, 0.19], [-1.01, 0.19]], s * 0.7, 0.2, black); /* strake */
    });
    flat(g, [[-1.56, -0.3], [-1.56, 0.06], [-1.75, 0.06], [-1.75, -0.3]], 0.33, 0.006, matte);

    g = p('beam_front');
    bar(g, primer, [[2.075, 0.55, -0.55], [2.11, 0.55, -0.28], [2.12, 0.55, 0], [2.11, 0.55, 0.28], [2.075, 0.55, 0.55]], 0.036);
    bar(g, foam, [[2.11, 0.53, -0.48], [2.155, 0.53, -0.25], [2.17, 0.53, 0], [2.155, 0.53, 0.25], [2.11, 0.53, 0.48]], 0.028);
    [-0.47, 0.47].forEach(function (z) { rbox(g, 0.06, 0.085, 0.085, iron, 2.04, 0.5, z, 0.012); });
    g = p('beam_rear');
    bar(g, primer, [[-2.11, 0.64, -0.6], [-2.165, 0.64, -0.3], [-2.175, 0.64, 0], [-2.165, 0.64, 0.3], [-2.11, 0.64, 0.6]], 0.036);
    bar(g, foam, [[-2.15, 0.62, -0.52], [-2.205, 0.62, -0.28], [-2.215, 0.62, 0], [-2.205, 0.62, 0.28], [-2.15, 0.62, 0.52]], 0.022);
    [-0.5, 0.5].forEach(function (z) { rbox(g, 0.07, 0.08, 0.08, iron, -2.095, 0.6, z, 0.012); });

    /* ================= structure ================= */
    g = p('floor_front');
    [-1, 1].forEach(function (s) {
      flat(g, [[-0.5, s * 0.15], [0.86, s * 0.15], [0.86, s * 0.72], [-0.5, s * 0.72]], 0.302, 0.012, primer);
      [0.3, 0.45, 0.6].forEach(function (z) { box(g, 1.2, 0.006, 0.025, primer, 0.15, 0.299, s * z); });
      sheet(g, primer, 2, 2, function (u, v) { return [0.86 + u * 0.14, 0.31 + u * 0.19, s * (0.14 + v * 0.55)]; });
      sheet(g, primer, 2, 2, function (u, v) { return [-0.5 + v * 1.5, 0.308 + u * 0.07 + Math.max(0, v - 0.9) * 1.6, s * (0.15 - u * 0.035)]; }); /* tunnel wall */
      rbox(g, 1.82, 0.085, 0.075, primer, -0.06, 0.29, s * 0.755, 0.02); /* inner sill */
      [-0.12, 0.22].forEach(function (x) { rbox(g, 0.07, 0.03, 0.56, primer, x, 0.314, s * 0.45, 0.008); }); /* seat crossmembers */
    });
    flat(g, [[-0.5, -0.115], [0.86, -0.115], [0.86, 0.115], [-0.5, 0.115]], 0.374, 0.012, primer);

    g = p('floor_rear');
    sheet(g, primer, 4, 4, function (u, v) { return [-0.5 - u * 0.09, 0.305 + u * 0.1, (v - 0.5) * 1.26]; });
    flat(g, [[-0.59, -0.63], [-1.12, -0.63], [-1.12, 0.63], [-0.59, 0.63]], 0.402, 0.012, primer, [[[-0.73, 0.03], [-0.87, 0.03], [-0.87, 0.17], [-0.73, 0.17]]]);
    disc(g, iron, -0.8, 0.416, 0.1, 0.085, 0.004, 'y').scale.set(1, 1, 1);
    sheet(g, primer, 4, 4, function (u, v) { return [-1.12 - u * 0.1, 0.41 + u * 0.125, (v - 0.5) * 1.1]; });
    flat(g, [[-1.22, -0.45], [-1.5, -0.45], [-1.5, 0.45], [-1.22, 0.45]], 0.53, 0.01, primer);
    /* trunk floor around the spare wheel well */
    var well = [], a;
    for (a = 0; a < 32; a++) well.push([-1.78 + Math.cos(a / 32 * Math.PI * 2) * 0.285, -0.02 + Math.sin(a / 32 * Math.PI * 2) * 0.285]);
    flat(g, [[-1.49, -0.53], [-2.09, -0.55], [-2.09, 0.55], [-1.49, 0.53]], 0.53, 0.01, primer, [well]);
    mesh(g, new T.CylinderGeometry(0.288, 0.28, 0.074, 32, 1, true), primer, -1.78, 0.498, -0.02);
    disc(g, primer, -1.78, 0.459, -0.02, 0.28, 0.008, 'y', 32);
    [-0.57, -1.1].forEach(function (x) { rbox(g, 0.075, 0.045, 1.3, primer, x, x > -0.8 ? 0.375 : 0.44, 0, 0.012); });
    rbox(g, 0.06, 0.04, 0.95, primer, -1.48, 0.505, 0, 0.012);

    g = p('rear_frames');
    [-1, 1].forEach(function (s) {
      bar(g, primer, [[-0.55, 0.3, 0.7], [-0.85, 0.36, 0.55], [-1.1, 0.5, 0.45], [-1.45, 0.5, 0.45], [-1.8, 0.52, 0.5], [-2.07, 0.59, 0.5]], 0.035, s);
    });

    g = p('firewall');
    plate(g, [[1.0, 0.45], [1.015, 0.45], [1.045, 0.89], [1.03, 0.89]], 0, 1.3, primer);
    plate(g, [[1.0, 0.45], [1.015, 0.45], [1.015, 0.6], [1.0, 0.6]], 0, 1.36, primer);
    for (i = 0; i < 4; i++) box(g, 0.012, 0.012, 1.22, primer, 1.035 + i * 0.002, 0.55 + i * 0.09, 0);
    disc(g, rubber, 1.035, 0.72, -0.25, 0.05, 0.02, 'x'); disc(g, rubber, 1.04, 0.66, 0.2, 0.035, 0.02, 'x'); disc(g, rubber, 1.04, 0.66, 0.36, 0.022, 0.02, 'x');
    /* cowl box under the wipers */
    rbox(g, 0.12, 0.012, 1.34, primer, 1.04, 0.888, 0, 0.004); rbox(g, 0.012, 0.045, 1.34, primer, 1.085, 0.908, 0, 0.004);

    g = p('dash_insulator');
    plate(g, [[0.975, 0.5], [0.99, 0.5], [1.005, 0.7], [0.99, 0.7]], 0, 1.24, matte);

    g = p('front_frames');
    [-1, 1].forEach(function (s) {
      var pts = [[0.86, 0.29, 0.5], [1.05, 0.34, 0.5], [1.22, 0.47, 0.5], [1.45, 0.49, 0.5], [1.75, 0.47, 0.48], [2.02, 0.47, 0.47]];
      for (var j = 1; j < pts.length; j++) {
        var a0 = pts[j - 1], b0 = pts[j], d0 = V(b0[0] - a0[0], b0[1] - a0[1], 0), m = rbox(g, d0.length() + 0.02, 0.075, 0.06, primer, (a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2, s * (a0[2] + b0[2]) / 2, 0.012);
        m.rotation.z = Math.atan2(d0.y, d0.x);
      }
    });

    g = p('rad_support');
    bar(g, primer, [[1.93, 0.66, -0.66], [1.96, 0.645, -0.4], [1.96, 0.635, 0], [1.96, 0.645, 0.4], [1.93, 0.66, 0.66]], 0.022);
    [-0.385, 0.405].forEach(function (z) { rbox(g, 0.035, 0.38, 0.03, primer, 1.95, 0.455, z, 0.008); });
    rbox(g, 0.06, 0.035, 0.84, primer, 1.95, 0.255, 0, 0.01);

    g = p('strut_towers');
    [-1, 1].forEach(function (s) {
      mesh(g, new T.CylinderGeometry(0.095, 0.12, 0.09, 28, 1, true), primer, 1.27, 0.83, s * 0.565);
      flat(g, (function () { var c = [], j; for (j = 0; j < 24; j++) c.push([1.27 + Math.cos(j / 24 * Math.PI * 2) * 0.096, s * 0.565 + Math.sin(j / 24 * Math.PI * 2) * 0.096]); return c; })(), 0.87, 0.008, primer,
        [[[1.245, s * 0.54], [1.295, s * 0.54], [1.295, s * 0.59], [1.245, s * 0.59]]]);
      for (var j = 0; j < 3; j++) disc(g, steel, 1.27 + Math.cos(j * 2.09) * 0.065, 0.884, s * 0.565 + Math.sin(j * 2.09) * 0.065, 0.011, 0.014, 'y', 8);
      sheet(g, primer, 8, 2, function (u, v) { var x = 1.05 + u * 0.9; return [x, 0.8 - 0.13 * u - v * 0.08, s * (0.66 - v * 0.03)]; });
      bar(g, primer, [[1.0, 0.89, 0.72], [1.35, 0.83, 0.69], [1.75, 0.74, 0.68], [1.95, 0.67, 0.62]], 0.022, s);
    });

    g = p('pillars');
    [-1, 1].forEach(function (s) {
      bar(g, primer, [[0.99, 0.91, 0.755], [0.6, 1.135, 0.67], [0.12, 1.32, 0.565], [-0.25, 1.35, 0.57], [-0.75, 1.32, 0.565], [-0.98, 1.27, 0.57]], 0.016, s);
      bar(g, primer, [[0.99, 0.91, 0.755], [0.945, 0.7, 0.775], [0.94, 0.3, 0.765]], 0.02, s);
      plate(g, [[-0.34, 0.3], [-0.17, 0.3], [-0.22, 0.5], [-0.228, 0.95], [-0.272, 0.95], [-0.285, 0.5]], s * 0.735, 0.022, primer);
      bar(g, primer, [[-0.25, 0.93, 0.74], [-0.25, 1.15, 0.665], [-0.25, 1.34, 0.572]], 0.024, s);
      bar(g, primer, [[-0.95, 1.275, 0.565], [-1.18, 1.18, 0.6], [-1.45, 1.02, 0.69]], 0.028, s);
    });

    g = p('rear_structure');
    [-1, 1].forEach(function (s) {
      var tub = function (u, v) { var a = 0.15 + u * (Math.PI - 0.3); return [-kit.AXLE + Math.cos(a) * 0.378, kit.TIRE_R + Math.sin(a) * 0.378, s * (0.645 + v * 0.14)]; };
      sheet(g, primer, 20, 2, tub);
      plate(g, [[-1.13, 0.63], [-1.3, 0.72], [-1.5, 0.71], [-1.68, 0.62], [-2.05, 0.62], [-2.08, 0.88], [-1.7, 0.99], [-1.42, 1.0], [-1.12, 0.96]], s * 0.705, 0.008, primer,
        [[[-1.8, 0.7], [-1.98, 0.7], [-1.98, 0.84], [-1.8, 0.86]]]);
    });
    flat(g, [[-1.22, -0.69], [-1.22, 0.69], [-1.52, 0.66], [-1.52, -0.66]], 0.997, 0.01, primer,
      [[[-1.29, -0.48], [-1.29, -0.32], [-1.45, -0.32], [-1.45, -0.48]], [[-1.29, 0.32], [-1.29, 0.48], [-1.45, 0.48], [-1.45, 0.32]]]);
  });
})();
