/* Civic Hybrid, systems area: cooling, air conditioning, heater, electrics, lights, SRS and fuel.
   Parts follow the parts catalog list for this car; shapes and positions are approximate, not measured.
   Frame: +x front, +y up, +z passenger side (driver is -z). */
(function () {
  'use strict';
  var def = window.CIVIC_DEF;
  var HV = 'HIGH VOLTAGE: orange cables and the battery unit can kill. Do not open them; this is a job for someone trained on Honda hybrids. ';
  var SRS = 'AIRBAG SYSTEM: disconnect the 12 volt battery and wait a few minutes before touching it. ';
  function add(id, name, group, what) { def('cv_add_systems_' + id, name, group, what); }

  /* the hybrid compressor has a high voltage motor, so its card needs the warning */
  window.PARTS.forEach(function (p) { if (p.id === 'cv_compressor' && p.what.indexOf('HIGH VOLTAGE') < 0) p.what = HV + p.what; });

  /* cooling */
  add('atf_filter', 'Transmission fluid cooler hoses and filter', 'Cooling', 'Hoses take transmission fluid to a cooler in the radiator, with an inline filter. Check the hose ends for seepage.');
  add('heater_pump', 'Electric heater water pump', 'Cooling', 'Small electric pump that keeps hot coolant moving through the heater when the engine stops at lights. If it fails the heat can fade at idle stop.');
  /* air conditioning, heater and ventilation */
  add('ac_pipes', 'A/C hoses, pipes and pressure sensor', 'Cooling', 'Carry refrigerant between compressor, condenser and evaporator. Oily patches at joints point to a leak.');
  add('receiver', 'A/C receiver drier', 'Cooling', 'Filters and dries the refrigerant, mounted on the side of the condenser.');
  add('evaporator', 'Evaporator', 'Cooling', 'Cold core inside the heater unit. A blocked drain leaves water on the passenger floor or a musty smell.');
  add('heater_core', 'Heater core', 'Cooling', 'Small radiator inside the heater unit. A leak fogs the windows and smells sweet.');
  add('blower_motor', 'Blower motor and fan', 'Cabin', 'Pushes air into the cabin. Squeals or works only on some speeds when worn, or when the power transistor fails.');
  add('cabin_filter', 'Cabin air filter', 'Cabin', 'Sits behind the glove box in the blower duct. Easy to change; a clogged one weakens the airflow.');
  add('ducts', 'Defroster and face vent ducts', 'Cabin', 'Carry air from the heater unit to the windshield and the dash vents.');
  add('ac_control', 'Automatic climate control panel', 'Electrical', 'Sets temperature and fan speed. The panel has its own small bulbs.');
  add('ac_sensors', 'Climate sensors (sunlight, outside air)', 'Electrical', 'A sunlight sensor on the dash and an outside air sensor at the front feed the climate control. A bad one gives odd temperatures.');
  /* electrics */
  add('speedometer', 'Upper speedometer display', 'Electrical', 'Digital speed readout, with fuel and battery gauges, high on the dashboard.');
  add('meter', 'Instrument cluster (tachometer and warnings)', 'Electrical', 'Lower cluster behind the steering wheel with the tachometer and warning lights, including the IMA light.');
  add('audio', 'Audio unit', 'Electrical', 'Factory radio and CD player in the center of the dash.');
  add('switches', 'Stalk switches and ignition lock', 'Electrical', 'Light and wiper stalks, key cylinder and immobilizer receiver on the steering column.');
  add('dash_switches', 'Dash switches (hazard, brightness, aux jack)', 'Electrical', 'Hazard button, instrument brightness control and the audio input jack.');
  add('window_switch_fl', 'Power window master switch', 'Electrical', 'Works all the windows from the driver door. Worn contacts stop a window from one switch.');
  add('fusebox_cabin', 'Cabin fuse and relay box', 'Electrical', 'Under the dash on the driver side. Includes fuses for sockets, windows and accessories.');
  add('eps_unit', 'Electric power steering control unit', 'Electrical', 'Computer that runs the steering assist motor. A steering warning light needs a code read.');
  add('harness_engine', 'Engine room wire harness', 'Electrical', 'Main wiring around the engine bay. Look for chafing, corrosion and rodent damage.');
  add('harness_dash', 'Instrument panel wire harness', 'Electrical', 'Wiring behind the dashboard.');
  add('harness_floor', 'Floor and rear wire harness', 'Electrical', 'Runs along both sides of the floor to the trunk and tail lights. Water in the cabin can corrode its connectors.');
  [['fl', 'front driver'], ['fr', 'front passenger'], ['rl', 'rear driver'], ['rr', 'rear passenger']].forEach(function (d) {
    add('harness_' + d[0], 'Door wire harness, ' + d[1], 'Electrical', 'Feeds the window, lock and other items in the door. Wires can break where they flex at the hinge end.');
  });
  add('speaker_fl', 'Door speaker, driver', 'Electrical', '17 cm speaker in the lower front of the door.');
  add('speaker_fr', 'Door speaker, passenger', 'Electrical', '17 cm speaker in the lower front of the door.');
  add('tweeters', 'Tweeters', 'Electrical', 'Small high range speakers at the front corners of the dash.');
  add('speakers_rear', 'Rear shelf speakers', 'Electrical', 'Speakers in the parcel shelf behind the rear seat.');
  add('antenna', 'Radio antenna and feeder', 'Electrical', 'Short mast at the back of the roof with its cable running forward to the radio.');
  add('interior_lights', 'Interior and trunk lights', 'Electrical', 'Front map lights, cabin dome light and the trunk lamp.');
  add('license_lights', 'License plate lights', 'Electrical', 'Two small bulbs above the rear plate.');
  /* SRS */
  add('srs_unit', 'SRS airbag control unit', 'Electrical', SRS + 'Bolted to the floor under the center console. It decides when the airbags fire and stores fault codes.');
  add('crash_sensors', 'Front and side impact sensors', 'Electrical', SRS + 'Tell the SRS unit about a front or side hit.');
  /* fuel */
  add('fuel_pipes', 'Fuel feed and vapor pipes', 'Fuel', 'Run under the floor from the tank to the engine. Check for rust and damage, and smell for leaks.');
  add('tank_bands', 'Fuel tank straps, shield and service lid', 'Fuel', 'Steel bands hold the tank, with a heat shield and the service lid over the pump. Check the bands for rust.');

  window.CIVIC_AREAS.push(function (k) {
    var T = k.T, M = k.M, V = k.V, part = k.part, mesh = k.mesh, box = k.box, rbox = k.rbox, rod = k.rod, tube = k.tube;
    var black = M(0x131416, 0.5, 0.2), matte = M(0x202123, 0.85, 0.05), plastic = M(0x2b2d31, 0.55, 0.15), rubber = M(0x18191a, 0.92, 0),
      alu = M(0xb6b9bd, 0.42, 0.7), dull = M(0x85878a, 0.6, 0.55), steel = M(0x9c9fa3, 0.35, 0.85), iron = M(0x55575a, 0.6, 0.6),
      brass = M(0xb08d57, 0.4, 0.7), orange = M(0xf26a12, 0.6, 0.05), red = M(0xc22019, 0.5, 0.05), blue = M(0x1f7ed0, 0.5, 0.05),
      yellow = M(0xe7c11d, 0.5, 0.05), white = M(0xd9dad2, 0.7, 0), milk = M(0xe4e6da, 0.45, 0, 0.78), filterM = M(0xcfc8b4, 0.9, 0),
      lit = M(0x3fa9ff, 0.3, 0.1), amber = M(0xe08a1e, 0.3, 0.2), loom = M(0x3a3c42, 0.8, 0), lens = M(0xeef2f4, 0.15, 0.2, 0.85);
    function own(id) { var g = part(id); g.clear(); return g; }
    function mine(id) { return part('cv_add_systems_' + id); }
    /* cylinders along each axis */
    function cylY(g, mat, x, y, z, r, len, seg) { return mesh(g, new T.CylinderGeometry(r, r, len, seg || 24), mat, x, y, z); }
    function cylX(g, mat, x, y, z, r, len, seg) { var m = cylY(g, mat, x, y, z, r, len, seg); m.rotation.z = Math.PI / 2; return m; }
    function cylZ(g, mat, x, y, z, r, len, seg) { var m = cylY(g, mat, x, y, z, r, len, seg); m.rotation.x = Math.PI / 2; return m; }
    function ringX(g, mat, x, y, z, r, w) { var m = mesh(g, new T.TorusGeometry(r, w, 8, 40), mat, x, y, z); m.rotation.y = Math.PI / 2; return m; }
    function both(f) { f(-1); f(1); }
    /* a hose or pipe with end clamps */
    function hose(g, mat, pts, r) {
      tube(g, mat, pts, r);
      [[pts[0], pts[1]], [pts[pts.length - 1], pts[pts.length - 2]]].forEach(function (e) {
        var d = V(e[1][0] - e[0][0], e[1][1] - e[0][1], e[1][2] - e[0][2]).normalize();
        rod(g, steel, e[0], [e[0][0] + d.x * 0.012, e[0][1] + d.y * 0.012, e[0][2] + d.z * 0.012], r * 1.18);
      });
    }
    /* height of the outer skin at (x, z), so wipers and nozzles sit on the real surface */
    function skin(ids, x, z, fallback) {
      var list = [];
      ids.forEach(function (id) { part(id).traverse(function (o) { if (o.isMesh) list.push(o); }); });
      var hit = new T.Raycaster(V(x, 3, z), V(0, -1, 0)).intersectObjects(list, false)[0];
      return hit ? hit.point.y : fallback;
    }
    var g, i;

    /* ---------- radiator, fans, hoses, reservoir ---------- */
    g = own('cv_radiator');
    box(g, 0.026, 0.29, 0.62, matte, 1.93, 0.45, 0.02);
    for (i = 0; i < 15; i++) box(g, 0.03, 0.003, 0.61, dull, 1.93, 0.317 + i * 0.019, 0.02);
    rbox(g, 0.058, 0.045, 0.65, black, 1.93, 0.612, 0.02, 0.016); rbox(g, 0.058, 0.045, 0.65, black, 1.93, 0.288, 0.02, 0.016);
    [-0.297, 0.337].forEach(function (z) { box(g, 0.034, 0.3, 0.012, alu, 1.93, 0.45, z); box(g, 0.012, 0.31, 0.012, rubber, 1.95, 0.45, z + (z > 0 ? 0.012 : -0.012)); });
    cylX(g, white, 1.895, 0.288, -0.27, 0.012, 0.02, 8);
    [-0.22, 0.26].forEach(function (z) {
      cylY(g, rubber, 1.93, 0.258, z, 0.018, 0.022); cylY(g, black, 1.93, 0.64, z, 0.009, 0.022);
      box(g, 0.055, 0.008, 0.05, iron, 1.942, 0.652, z); cylY(g, rubber, 1.93, 0.642, z, 0.017, 0.012);
    });

    g = own('cv_fan');
    [-0.135, 0.175].forEach(function (z) {
      /* square shroud with a round opening, one per fan */
      [0.595, 0.305].forEach(function (y) { box(g, 0.018, 0.018, 0.3, black, 1.89, y, z); });
      [-0.145, 0.145].forEach(function (d) { box(g, 0.018, 0.3, 0.016, black, 1.89, 0.45, z + d); });
      ringX(g, black, 1.875, 0.45, z, 0.135, 0.01);
      cylX(g, iron, 1.87, 0.45, z, 0.04, 0.05); cylX(g, plastic, 1.838, 0.45, z, 0.028, 0.016);
      for (var b = 0; b < 7; b++) {
        var a = b * Math.PI * 2 / 7, bl = rbox(g, 0.008, 0.095, 0.05, plastic, 1.852, 0.45 + Math.cos(a) * 0.075, z + Math.sin(a) * 0.075, 0.003);
        bl.rotation.x = a; bl.rotateY(0.45);
      }
      [0.6, 2.7, 4.8].forEach(function (a) { rod(g, black, [1.89, 0.45, z], [1.89, 0.45 + Math.cos(a) * 0.14, z + Math.sin(a) * 0.14], 0.006, 8); });
    });

    g = own('cv_hoses');
    hose(g, rubber, [[1.92, 0.595, 0.3], [1.82, 0.64, 0.38], [1.65, 0.63, 0.43], [1.46, 0.62, 0.41]], 0.022);
    hose(g, rubber, [[1.92, 0.31, -0.25], [1.78, 0.29, -0.14], [1.68, 0.38, 0.03], [1.58, 0.46, 0.09]], 0.022);
    /* water filler neck with the radiator cap, set in the upper hose circuit */
    cylY(g, black, 1.65, 0.65, 0.43, 0.028, 0.06); cylY(g, steel, 1.65, 0.688, 0.43, 0.033, 0.018, 16); cylY(g, black, 1.65, 0.7, 0.43, 0.022, 0.008);

    g = own('cv_reservoir');
    rbox(g, 0.085, 0.15, 0.095, milk, 1.84, 0.52, 0.455, 0.03);
    cylY(g, black, 1.84, 0.61, 0.455, 0.023, 0.028);
    [0.485, 0.565].forEach(function (y) { box(g, 0.004, 0.004, 0.05, black, 1.884, y, 0.455); });
    tube(g, rubber, [[1.84, 0.62, 0.455], [1.87, 0.66, 0.41], [1.93, 0.65, 0.36]], 0.006);

    g = mine('atf_filter');
    hose(g, rubber, [[1.45, 0.36, -0.29], [1.58, 0.33, -0.33], [1.68, 0.33, -0.31]], 0.011);
    cylX(g, black, 1.73, 0.33, -0.31, 0.046, 0.042); cylX(g, steel, 1.73, 0.33, -0.31, 0.048, 0.012); box(g, 0.02, 0.06, 0.008, iron, 1.73, 0.37, -0.352);
    hose(g, rubber, [[1.78, 0.33, -0.31], [1.86, 0.3, -0.29], [1.92, 0.3, -0.29]], 0.011);
    hose(g, rubber, [[1.5, 0.39, -0.27], [1.66, 0.27, -0.22], [1.84, 0.27, -0.12], [1.92, 0.29, -0.1]], 0.011);

    g = mine('heater_pump');
    cylX(g, black, 1.17, 0.705, 0.02, 0.036, 0.07); cylX(g, alu, 1.125, 0.705, 0.02, 0.043, 0.028);
    rod(g, alu, [1.117, 0.705, 0.02], [1.085, 0.72, 0.045], 0.012); box(g, 0.025, 0.02, 0.03, white, 1.215, 0.72, 0.02);
    box(g, 0.06, 0.008, 0.05, iron, 1.17, 0.664, 0.02);

    /* ---------- air conditioning ---------- */
    g = own('cv_condenser');
    box(g, 0.014, 0.32, 0.58, matte, 1.99, 0.45, 0.02);
    for (i = 0; i < 20; i++) box(g, 0.018, 0.003, 0.575, alu, 1.99, 0.298 + i * 0.016, 0.02);
    [-0.29, 0.33].forEach(function (z) { rod(g, alu, [1.99, 0.28, z], [1.99, 0.62, z], 0.015); });
    [-0.24, 0.28].forEach(function (z) { box(g, 0.02, 0.03, 0.035, iron, 1.99, 0.63, z); cylY(g, rubber, 1.99, 0.272, z, 0.012, 0.022); });

    g = mine('receiver');
    cylY(g, alu, 1.99, 0.43, 0.368, 0.022, 0.24); cylY(g, black, 1.99, 0.3, 0.368, 0.018, 0.022);
    box(g, 0.02, 0.012, 0.035, iron, 1.99, 0.5, 0.35);

    g = own('cv_compressor');
    cylZ(g, alu, 1.6, 0.34, 0.325, 0.064, 0.12, 32); cylZ(g, dull, 1.6, 0.34, 0.25, 0.052, 0.04);
    for (i = 0; i < 4; i++) cylZ(g, dull, 1.6, 0.34, 0.285 + i * 0.026, 0.068, 0.008, 32);
    cylZ(g, black, 1.6, 0.34, 0.4, 0.045, 0.04); cylZ(g, steel, 1.6, 0.34, 0.445, 0.055, 0.022); cylZ(g, iron, 1.6, 0.34, 0.462, 0.022, 0.014, 6);
    box(g, 0.055, 0.028, 0.06, alu, 1.6, 0.408, 0.32);
    box(g, 0.04, 0.03, 0.04, orange, 1.62, 0.42, 0.265); tube(g, orange, [[1.62, 0.43, 0.26], [1.54, 0.46, 0.18], [1.5, 0.5, 0.02], [1.42, 0.62, 0.01]], 0.01);
    [[1.665, 0.29], [1.535, 0.29], [1.665, 0.39]].forEach(function (p) { cylZ(g, alu, p[0], p[1], 0.33, 0.016, 0.1); });

    g = mine('ac_pipes');
    hose(g, black, [[1.6, 0.42, 0.34], [1.72, 0.44, 0.38], [1.86, 0.56, 0.4], [1.98, 0.585, 0.345]], 0.014);
    tube(g, alu, [[1.99, 0.3, 0.368], [1.92, 0.265, 0.42], [1.8, 0.27, 0.53], [1.66, 0.55, 0.53], [1.55, 0.74, 0.56], [1.25, 0.77, 0.52], [1.05, 0.7, 0.34], [0.99, 0.66, 0.29]], 0.007);
    hose(g, black, [[1.59, 0.42, 0.3], [1.5, 0.56, 0.45], [1.36, 0.73, 0.46], [1.2, 0.71, 0.45], [1.08, 0.63, 0.33], [0.99, 0.61, 0.26]], 0.016);
    cylY(g, brass, 1.72, 0.465, 0.38, 0.012, 0.04); cylY(g, black, 1.72, 0.49, 0.38, 0.014, 0.012);
    cylY(g, brass, 1.36, 0.755, 0.46, 0.012, 0.035); cylY(g, black, 1.36, 0.777, 0.46, 0.014, 0.012);
    cylY(g, steel, 1.55, 0.765, 0.56, 0.015, 0.04); box(g, 0.022, 0.018, 0.022, black, 1.55, 0.792, 0.56);

    /* ---------- heater unit, blower and ducts behind the dash ---------- */
    g = own('cv_hvac');
    rbox(g, 0.2, 0.22, 0.3, black, 0.89, 0.61, 0.1, 0.05);
    rbox(g, 0.14, 0.05, 0.22, plastic, 0.88, 0.735, 0.08, 0.02);
    var scroll = cylZ(g, plastic, 0.89, 0.62, 0.43, 0.115, 0.14, 36); scroll.scale.set(1, 1, 0.92);
    rbox(g, 0.13, 0.09, 0.14, plastic, 0.88, 0.66, 0.31, 0.02);
    rbox(g, 0.16, 0.07, 0.17, plastic, 0.89, 0.71, 0.48, 0.02);
    cylX(g, iron, 0.775, 0.62, 0.21, 0.032, 0.022); cylZ(g, iron, 0.84, 0.66, -0.065, 0.03, 0.02);
    box(g, 0.035, 0.035, 0.03, white, 0.83, 0.72, 0.575); box(g, 0.03, 0.04, 0.04, black, 0.82, 0.64, -0.065); box(g, 0.03, 0.04, 0.04, black, 0.84, 0.55, -0.065);
    tube(g, rubber, [[0.95, 0.5, 0.12], [1.02, 0.45, 0.14], [1.05, 0.33, 0.15]], 0.009);

    g = mine('evaporator');
    box(g, 0.045, 0.17, 0.2, alu, 0.945, 0.6, 0.14);
    for (i = 0; i < 9; i++) box(g, 0.05, 0.003, 0.2, dull, 0.945, 0.53 + i * 0.018, 0.14);
    rod(g, alu, [0.96, 0.66, 0.29], [0.99, 0.66, 0.29], 0.012); rod(g, alu, [0.96, 0.61, 0.26], [0.99, 0.61, 0.26], 0.014);
    rod(g, alu, [0.95, 0.63, 0.23], [0.96, 0.64, 0.29], 0.01);

    g = mine('heater_core');
    box(g, 0.035, 0.12, 0.17, brass, 0.83, 0.57, 0.06);
    for (i = 0; i < 6; i++) box(g, 0.038, 0.003, 0.17, dull, 0.83, 0.52 + i * 0.02, 0.06);
    tube(g, alu, [[0.83, 0.62, 0.14], [0.87, 0.7, 0.1], [0.96, 0.73, 0.07], [1.04, 0.72, 0.07]], 0.009);
    tube(g, alu, [[0.83, 0.52, 0.14], [0.87, 0.55, 0.02], [0.94, 0.68, 0.11], [1.04, 0.68, 0.12]], 0.009);

    g = mine('blower_motor');
    cylY(g, iron, 0.89, 0.465, 0.43, 0.048, 0.07); cylY(g, black, 0.89, 0.505, 0.43, 0.06, 0.012);
    cylY(g, steel, 0.89, 0.555, 0.43, 0.006, 0.09);
    for (i = 0; i < 24; i++) { var a = i * Math.PI / 12; box(g, 0.006, 0.07, 0.014, white, 0.89 + Math.cos(a) * 0.075, 0.555, 0.43 + Math.sin(a) * 0.075).rotation.y = -a; }
    var r1 = mesh(g, new T.TorusGeometry(0.075, 0.005, 6, 36), white, 0.89, 0.59, 0.43); r1.rotation.x = Math.PI / 2;
    mesh(g, new T.CylinderGeometry(0.078, 0.078, 0.008, 36), white, 0.89, 0.52, 0.43);

    g = mine('cabin_filter');
    box(g, 0.13, 0.018, 0.16, white, 0.89, 0.755, 0.48);
    for (i = 0; i < 9; i++) box(g, 0.006, 0.022, 0.15, filterM, 0.835 + i * 0.0137, 0.755, 0.48);

    g = mine('ducts');
    rbox(g, 0.07, 0.035, 0.85, matte, 0.9, 0.885, 0, 0.012);
    tube(g, plastic, [[0.89, 0.73, 0.04], [0.91, 0.82, 0.02], [0.9, 0.875, 0]], 0.04);
    [-0.62, -0.215, 0.16, 0.63].forEach(function (z) {
      tube(g, plastic, [[0.86, 0.73, 0.06], [0.81, 0.775, z * 0.45], [0.75, 0.82, z], [0.672, 0.823, z]], 0.026);
    });

    g = mine('ac_control');
    rbox(g, 0.03, 0.075, 0.27, plastic, 0.627, 0.765, 0.02, 0.012);
    [-0.065, 0.105].forEach(function (z) { cylX(g, alu, 0.605, 0.765, z, 0.025, 0.018); box(g, 0.004, 0.004, 0.018, black, 0.595, 0.782, z); });
    box(g, 0.004, 0.03, 0.08, lit, 0.61, 0.775, 0.02); for (i = 0; i < 4; i++) box(g, 0.006, 0.012, 0.018, black, 0.61, 0.742, -0.01 + i * 0.022);

    g = mine('ac_sensors');
    mesh(g, new T.SphereGeometry(0.022, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), black, 0.86, 0.933, 0.3);
    cylX(g, black, 2.13, 0.36, 0.22, 0.014, 0.045); box(g, 0.012, 0.035, 0.03, white, 2.1, 0.36, 0.22);

    /* ---------- meters, radio and switches ---------- */
    g = mine('speedometer');
    rbox(g, 0.04, 0.06, 0.24, black, 0.797, 0.952, -0.38, 0.018);
    box(g, 0.004, 0.036, 0.09, lit, 0.774, 0.952, -0.38);
    both(function (s) { for (var j = 0; j < 7; j++) box(g, 0.004, 0.006 + j * 0.003, 0.006, lit, 0.774, 0.94 + j * 0.0015, -0.38 + s * (0.058 + j * 0.008)); });

    g = mine('meter');
    rbox(g, 0.045, 0.105, 0.25, black, 0.69, 0.87, -0.38, 0.035);
    cylX(g, matte, 0.664, 0.87, -0.38, 0.05, 0.008, 40); ringX(g, lit, 0.659, 0.87, -0.38, 0.046, 0.003);
    rod(g, red, [0.656, 0.87, -0.38], [0.656, 0.9, -0.405], 0.003, 8); cylX(g, black, 0.655, 0.87, -0.38, 0.01, 0.008);
    both(function (s) { [0, 1, 2].forEach(function (j) { box(g, 0.004, 0.012, 0.018, j ? amber : lit, 0.665, 0.845 + j * 0.025, -0.38 + s * 0.085); }); });

    g = mine('audio');
    rbox(g, 0.15, 0.085, 0.2, iron, 0.71, 0.838, -0.04, 0.008);
    rbox(g, 0.02, 0.092, 0.25, plastic, 0.628, 0.838, -0.04, 0.008);
    box(g, 0.004, 0.028, 0.12, lit, 0.616, 0.853, -0.04); box(g, 0.006, 0.006, 0.13, black, 0.616, 0.877, -0.04);
    [-0.14, 0.06].forEach(function (z) { cylX(g, alu, 0.608, 0.82, z, 0.015, 0.022); });
    for (i = 0; i < 6; i++) box(g, 0.008, 0.012, 0.018, alu, 0.615, 0.813, -0.095 + i * 0.022);

    g = mine('switches');
    cylX(g, plastic, 0.66, 0.805, -0.38, 0.05, 0.045);
    both(function (s) { rod(g, black, [0.655, 0.815, -0.38 + s * 0.045], [0.62, 0.84, -0.38 + s * 0.17], 0.011, 10); cylZ(g, plastic, 0.62, 0.84, -0.38 + s * 0.17, 0.016, 0.045); });
    cylX(g, steel, 0.68, 0.77, -0.3, 0.022, 0.07); ringX(g, black, 0.642, 0.77, -0.3, 0.025, 0.006); box(g, 0.035, 0.045, 0.04, black, 0.725, 0.76, -0.3);

    g = mine('dash_switches');
    cylX(g, red, 0.618, 0.892, -0.13, 0.016, 0.02); box(g, 0.02, 0.025, 0.04, black, 0.63, 0.79, -0.56); cylX(g, plastic, 0.612, 0.79, -0.56, 0.009, 0.02);
    box(g, 0.03, 0.03, 0.035, black, 0.63, 0.76, 0.2); cylX(g, steel, 0.613, 0.76, 0.2, 0.006, 0.006);

    g = mine('window_switch_fl');
    rbox(g, 0.19, 0.025, 0.06, plastic, 0.3, 0.735, -0.775, 0.008);
    for (i = 0; i < 4; i++) box(g, 0.025, 0.016, 0.018, black, 0.245 + (i >> 1) * 0.045, 0.752, -0.79 + (i % 2) * 0.028);
    box(g, 0.03, 0.01, 0.025, black, 0.36, 0.75, -0.775);

    /* ---------- computers and boxes ---------- */
    g = own('cv_battery12');
    rbox(g, 0.2, 0.015, 0.14, iron, 1.69, 0.567, -0.52, 0.004);
    rbox(g, 0.185, 0.165, 0.125, black, 1.69, 0.658, -0.52, 0.012); box(g, 0.19, 0.022, 0.13, plastic, 1.69, 0.73, -0.52);
    box(g, 0.1, 0.004, 0.07, white, 1.69, 0.743, -0.515);
    cylY(g, brass, 1.63, 0.755, -0.555, 0.011, 0.028); cylY(g, brass, 1.75, 0.755, -0.555, 0.011, 0.028);
    rbox(g, 0.035, 0.028, 0.042, red, 1.63, 0.767, -0.555, 0.008);
    box(g, 0.025, 0.012, 0.15, iron, 1.69, 0.75, -0.52); [-0.595, -0.445].forEach(function (z) { rod(g, steel, [1.69, 0.57, z], [1.69, 0.755, z], 0.005, 8); });
    tube(g, black, [[1.75, 0.765, -0.555], [1.8, 0.73, -0.58], [1.8, 0.62, -0.62], [1.72, 0.55, -0.64]], 0.009);
    tube(g, red, [[1.63, 0.775, -0.555], [1.55, 0.79, -0.58], [1.4, 0.82, -0.63]], 0.01);

    /* insulating box around the battery */
    g = part('cv_battery12');
    [-0.59, -0.45].forEach(function (z) { box(g, 0.2, 0.13, 0.006, matte, 1.69, 0.645, z); });
    [1.593, 1.787].forEach(function (x) { box(g, 0.006, 0.13, 0.14, matte, x, 0.645, -0.52); });

    g = own('cv_fusebox');
    rbox(g, 0.19, 0.065, 0.13, black, 1.3, 0.79, -0.65, 0.015); rbox(g, 0.2, 0.025, 0.14, plastic, 1.3, 0.83, -0.65, 0.01);
    box(g, 0.1, 0.003, 0.07, white, 1.31, 0.844, -0.65);
    [1.23, 1.37].forEach(function (x) { box(g, 0.025, 0.02, 0.145, black, x, 0.815, -0.65); });

    g = own('cv_pcm');
    rbox(g, 0.17, 0.155, 0.038, alu, 1.5, 0.73, -0.71, 0.008);
    for (i = 0; i < 6; i++) box(g, 0.012, 0.14, 0.01, dull, 1.445 + i * 0.022, 0.73, -0.733);
    [0.695, 0.765].forEach(function (y) { box(g, 0.035, 0.055, 0.032, black, 1.399, y, -0.71); });
    box(g, 0.19, 0.175, 0.01, iron, 1.5, 0.725, -0.684);

    g = own('cv_horn');
    [-0.46, 0.46].forEach(function (z) {
      cylX(g, black, 2.07, 0.44, z, 0.052, 0.022, 36); cylX(g, steel, 2.086, 0.44, z, 0.038, 0.012);
      var bell = mesh(g, new T.TorusGeometry(0.036, 0.012, 10, 30, Math.PI * 1.6), black, 2.05, 0.44, z); bell.rotation.y = Math.PI / 2;
      box(g, 0.012, 0.075, 0.02, iron, 2.04, 0.49, z);
    });

    g = mine('fusebox_cabin');
    rbox(g, 0.06, 0.13, 0.17, black, 0.93, 0.67, -0.65, 0.012);
    for (i = 0; i < 12; i++) box(g, 0.012, 0.022, 0.013, [red, blue, yellow, brass][i % 4], 0.895, 0.645 + (i >> 2) * 0.03, -0.69 + (i % 4) * 0.024);
    [-0.7, -0.66].forEach(function (z) { box(g, 0.025, 0.028, 0.028, plastic, 0.892, 0.735, z); });

    g = mine('eps_unit');
    rbox(g, 0.05, 0.1, 0.13, alu, 0.93, 0.66, -0.2, 0.01); box(g, 0.03, 0.025, 0.1, black, 0.93, 0.6, -0.2);
    for (i = 0; i < 4; i++) box(g, 0.01, 0.085, 0.008, dull, 0.9, 0.665, -0.245 + i * 0.03);

    /* ---------- wipers and washer ---------- */
    var front = ['cv_windshield', 'cv_cowl', 'cv_hood'];
    var onGlass = function (x, z, lift) { return [x, skin(front, x, z, 1.02) + lift, z]; };
    g = own('cv_wipers');
    /* pivot z, blade ends */
    [[-0.52, -0.5, 0.13], [0.05, 0.02, 0.57]].forEach(function (w) {
      var pv = onGlass(1.035, w[0], -0.005), mid = (w[1] + w[2]) / 2;
      cylY(g, black, pv[0], pv[1], pv[2], 0.016, 0.03);
      var bl = [0, 0.25, 0.5, 0.75, 1].map(function (t) { var z = w[1] + (w[2] - w[1]) * t; return onGlass(0.98 - 0.05 * t, z, 0.012); });
      tube(g, rubber, bl, 0.007);
      tube(g, black, bl.slice(1, 4).map(function (p) { return [p[0], p[1] + 0.014, p[2]]; }), 0.006);
      tube(g, black, [[pv[0], pv[1] + 0.012, pv[2]], onGlass(1.0, (w[0] + mid) / 2, 0.028), onGlass(0.955, mid, 0.028)], 0.008);
      rod(g, steel, [1.035, pv[1] - 0.02, w[0]], [1.03, 0.89, w[0]], 0.009);
      rod(g, iron, [1.03, 0.895, w[0]], [1.0, 0.895, w[0] + 0.07], 0.008);
    });
    rod(g, steel, [1.0, 0.895, -0.45], [1.0, 0.895, 0.12], 0.007); rod(g, steel, [1.0, 0.895, -0.45], [1.02, 0.88, -0.2], 0.007);
    box(g, 0.035, 0.035, 0.62, iron, 1.035, 0.92, -0.235);
    cylY(g, iron, 1.02, 0.87, -0.2, 0.04, 0.07); cylY(g, alu, 1.02, 0.905, -0.2, 0.048, 0.022); box(g, 0.03, 0.03, 0.035, black, 1.02, 0.85, -0.15);

    g = own('cv_washer');
    rbox(g, 0.12, 0.2, 0.11, milk, 1.78, 0.44, 0.62, 0.035);
    tube(g, black, [[1.76, 0.54, 0.62], [1.7, 0.66, 0.66], [1.6, 0.76, 0.66]], 0.019);
    cylY(g, blue, 1.595, 0.775, 0.66, 0.027, 0.022);
    cylY(g, black, 1.85, 0.39, 0.62, 0.022, 0.085); cylY(g, white, 1.85, 0.442, 0.62, 0.012, 0.02);
    tube(g, black, [[1.85, 0.45, 0.62], [1.84, 0.68, 0.68], [1.6, 0.73, 0.71], [1.2, 0.86, 0.66], [1.15, skin(['cv_hood'], 1.15, 0.3, 0.93) - 0.035, 0.3]], 0.005);
    both(function (s) {
      var y = skin(['cv_hood'], 1.15, s * 0.3, 0.93);
      rbox(g, 0.035, 0.014, 0.03, black, 1.15, y + 0.003, s * 0.3, 0.005);
    });
    tube(g, black, [[1.15, skin(['cv_hood'], 1.15, 0.3, 0.93) - 0.035, 0.3], [1.14, 0.9, 0], [1.15, skin(['cv_hood'], 1.15, -0.3, 0.93) - 0.035, -0.3]], 0.005);

    /* ---------- wire harness main runs ---------- */
    g = mine('harness_engine');
    tube(g, loom, [[1.45, 0.8, -0.66], [1.62, 0.78, -0.7], [1.86, 0.69, -0.62], [1.93, 0.67, -0.4], [1.93, 0.675, 0], [1.93, 0.67, 0.4], [1.88, 0.66, 0.56]], 0.012);
    tube(g, loom, [[1.3, 0.77, -0.66], [1.14, 0.76, -0.68], [1.07, 0.68, -0.5], [1.065, 0.68, 0], [1.07, 0.7, 0.45], [1.18, 0.74, 0.66], [1.5, 0.75, 0.68], [1.7, 0.7, 0.66]], 0.012);
    both(function (s) { tube(g, loom, [[1.9, 0.68, s * 0.55], [1.98, 0.68, s * 0.58], [2.02, 0.68, s * 0.56]], 0.008); box(g, 0.035, 0.028, 0.035, black, 2.02, 0.68, s * 0.56); });
    tube(g, loom, [[1.93, 0.67, -0.4], [2.02, 0.56, -0.44], [2.05, 0.49, -0.46]], 0.006);
    [[1.93, 0.675, -0.1], [1.93, 0.675, 0.2], [1.065, 0.68, 0.2]].forEach(function (p) { box(g, 0.028, 0.028, 0.035, black, p[0], p[1], p[2]); });

    g = mine('harness_dash');
    tube(g, loom, [[0.91, 0.7, -0.66], [0.79, 0.73, -0.55], [0.78, 0.725, -0.2], [0.76, 0.73, 0.2], [0.79, 0.77, 0.55], [0.86, 0.72, 0.68]], 0.013);
    [[[0.78, 0.73, -0.38], [0.68, 0.84, -0.38]], [[0.77, 0.73, -0.04], [0.74, 0.8, -0.04]], [[0.78, 0.73, -0.25], [0.91, 0.69, -0.2]]].forEach(function (p) {
      tube(g, loom, [p[0], p[1]], 0.007); box(g, 0.025, 0.022, 0.03, white, p[1][0], p[1][1], p[1][2]);
    });

    g = mine('harness_floor');
    both(function (s) {
      tube(g, loom, [[0.92, 0.66, s * 0.71], [0.95, 0.45, s * 0.72], [0.8, 0.32, s * 0.7], [-0.2, 0.31, s * 0.7], [-0.85, 0.34, s * 0.68], [-1.05, 0.6, s * 0.66], [-1.35, 0.78, s * 0.62], [-1.7, 0.8, s * 0.62], [-2.05, 0.82, s * 0.6], [-2.17, 0.8, s * 0.55]], 0.012);
      [-0.25, -1.7, -2.17].forEach(function (x) { box(g, 0.035, 0.03, 0.03, black, x, x > -1 ? 0.31 : 0.8, s * (x > -1 ? 0.7 : x > -2 ? 0.62 : 0.55)); });
    });
    tube(g, loom, [[-0.85, 0.34, -0.68], [-0.9, 0.42, -0.35], [-0.8, 0.45, 0.02]], 0.008);

    [['fl', -1, 0.87, 0.2], ['fr', 1, 0.87, 0.2], ['rl', -1, -0.25, -0.75], ['rr', 1, -0.25, -0.75]].forEach(function (d) {
      var g = mine('harness_' + d[0]), s = d[1], a = d[2], b = d[3];
      tube(g, rubber, [[a + 0.05, 0.69, s * 0.74], [a, 0.7, s * 0.79], [a - 0.06, 0.69, s * 0.8]], 0.018);
      tube(g, loom, [[a - 0.06, 0.69, s * 0.8], [a - 0.2, 0.75, s * 0.79], [b + 0.12, 0.74, s * 0.79], [b, 0.66, s * 0.8], [b - 0.03, 0.55, s * 0.8]], 0.007);
      [[b + 0.12, 0.74], [b - 0.03, 0.55]].forEach(function (p) { box(g, 0.03, 0.022, 0.022, white, p[0], p[1], s * 0.795); });
    });

    /* ---------- speakers, antenna ---------- */
    function speaker(g, x, y, z, s, r) {
      cylZ(g, black, x, y, z, r, 0.012, 36); mesh(g, new T.TorusGeometry(r * 0.8, r * 0.09, 8, 36), rubber, x, y, z - s * 0.008);
      var cone = mesh(g, new T.CylinderGeometry(r * 0.75, r * 0.3, 0.03, 36, 1, true), matte, x, y, z + s * 0.012); cone.rotation.x = s * Math.PI / 2;
      cylZ(g, iron, x, y, z + s * 0.035, r * 0.42, 0.028);
      mesh(g, new T.SphereGeometry(r * 0.22, 16, 10), plastic, x, y, z + s * 0.004);
    }
    speaker(mine('speaker_fl'), 0.55, 0.5, -0.785, -1, 0.085);
    speaker(mine('speaker_fr'), 0.55, 0.5, 0.785, 1, 0.085);
    g = mine('tweeters');
    both(function (s) { cylY(g, black, 0.78, 0.94, s * 0.64, 0.033, 0.022); mesh(g, new T.SphereGeometry(0.015, 14, 10), alu, 0.78, 0.952, s * 0.64); });
    g = mine('speakers_rear');
    both(function (s) {
      cylY(g, black, -1.37, 1.035, s * 0.42, 0.085, 0.012, 36); var r = mesh(g, new T.TorusGeometry(0.06, 0.008, 8, 36), rubber, -1.37, 1.043, s * 0.42); r.rotation.x = Math.PI / 2;
      mesh(g, new T.CylinderGeometry(0.058, 0.026, 0.028, 36, 1, true), matte, -1.37, 1.027, s * 0.42); cylY(g, iron, -1.37, 1.008, s * 0.42, 0.035, 0.022);
    });

    g = mine('antenna');
    var ay = skin(['cv_roof'], -0.9, 0, 1.39);
    rbox(g, 0.13, 0.035, 0.05, black, -0.9, ay + 0.012, 0, 0.015);
    rod(g, black, [-0.92, ay + 0.025, 0], [-1.14, ay + 0.14, 0], 0.006, 10);
    tube(g, black, [[-0.9, ay - 0.025, 0], [-0.7, skin(['cv_roof'], -0.7, 0.3, 1.41) - 0.035, 0.3], [-0.1, 1.355, 0.52], [0.3, 1.25, 0.57], [0.66, 1.07, 0.66], [0.8, 0.8, 0.6], [0.77, 0.79, 0.1], [0.77, 0.83, -0.02]], 0.004);

    /* ---------- small lamps ---------- */
    g = mine('interior_lights');
    var dy = skin(['cv_roof'], -0.45, 0, 1.43) - 0.045, my = skin(['cv_roof'], 0.02, 0, 1.41) - 0.045;
    rbox(g, 0.09, 0.022, 0.17, plastic, 0.02, my, 0, 0.008); [-0.042, 0.042].forEach(function (z) { rbox(g, 0.06, 0.01, 0.055, lens, 0.02, my - 0.014, z, 0.004); });
    rbox(g, 0.11, 0.02, 0.15, plastic, -0.45, dy, 0, 0.008); rbox(g, 0.075, 0.01, 0.1, lens, -0.45, dy - 0.014, 0, 0.004);
    rbox(g, 0.05, 0.02, 0.08, lens, -1.6, 0.98, 0.22, 0.006);
    g = mine('license_lights');
    [-0.11, 0.11].forEach(function (z) { rbox(g, 0.02, 0.022, 0.055, black, -2.248, 0.865, z, 0.005); box(g, 0.012, 0.006, 0.038, lens, -2.256, 0.852, z); });

    /* ---------- SRS ---------- */
    g = mine('srs_unit');
    rbox(g, 0.13, 0.035, 0.12, alu, 0.45, 0.373, 0, 0.008); box(g, 0.035, 0.028, 0.08, yellow, 0.365, 0.373, 0);
    [[0.51, -0.068], [0.39, -0.068], [0.45, 0.068]].forEach(function (p) { box(g, 0.025, 0.008, 0.025, iron, p[0], 0.36, p[1]); });
    g = mine('crash_sensors');
    both(function (s) {
      [[2.04, 0.53, s * 0.44], [-0.24, 0.47, s * 0.775], [-0.9, 0.62, s * 0.74]].forEach(function (p, j) {
        rbox(g, 0.045, 0.05, 0.03, black, p[0], p[1], p[2], 0.008); box(g, 0.02, 0.025, 0.035, yellow, p[0] - 0.028, p[1], p[2]);
        if (j === 0) box(g, 0.02, 0.075, 0.012, iron, p[0] + 0.02, p[1], p[2]);
      });
    });
    /* ---------- fuel ---------- */
    g = own('cv_tank');
    rbox(g, 0.5, 0.165, 0.5, black, -0.8, 0.33, -0.27, 0.055);
    rbox(g, 0.46, 0.155, 0.34, black, -0.8, 0.33, 0.305, 0.055);
    rbox(g, 0.4, 0.125, 0.2, black, -0.8, 0.348, 0.06, 0.035);
    both(function (s) { box(g, 0.34, 0.006, 0.02, matte, -0.8, 0.414, s * 0.34); });
    cylY(g, iron, -0.8, 0.412, -0.18, 0.082, 0.008, 36);

    g = own('cv_pump');
    cylY(g, plastic, -0.8, 0.423, -0.18, 0.072, 0.018, 36); ringY(g, white, -0.8, 0.431, -0.18, 0.064, 0.007);
    cylY(g, white, -0.8, 0.345, -0.18, 0.045, 0.13); cylY(g, iron, -0.8, 0.35, -0.18, 0.047, 0.06); cylY(g, filterM, -0.81, 0.272, -0.18, 0.055, 0.018);
    box(g, 0.035, 0.018, 0.035, black, -0.84, 0.44, -0.16); rod(g, white, [-0.8, 0.43, -0.21], [-0.76, 0.445, -0.21], 0.01);
    rod(g, steel, [-0.75, 0.38, -0.18], [-0.68, 0.3, -0.18], 0.004, 8); cylZ(g, brass, -0.67, 0.292, -0.18, 0.022, 0.035);

    g = mine('tank_bands');
    /* heat shield beside the exhaust and the service lid above the pump */
    box(g, 0.42, 0.075, 0.006, alu, -0.8, 0.29, -0.028);
    rbox(g, 0.2, 0.012, 0.2, dull, -0.8, 0.468, -0.18, 0.004);
    [-0.33, 0.33].forEach(function (z) {
      tube(g, iron, [[-0.5, 0.43, z], [-0.535, 0.3, z], [-0.6, 0.238, z], [-1.0, 0.238, z], [-1.065, 0.3, z], [-1.1, 0.43, z]], 0.012);
    });
    rbox(g, 0.36, 0.008, 0.2, matte, -0.8, 0.23, -0.2, 0.003);

    g = own('cv_filler');
    hose(g, black, [[-1.41, 0.875, -0.82], [-1.35, 0.8, -0.73], [-1.2, 0.6, -0.66], [-1.1, 0.43, -0.6], [-1.04, 0.37, -0.45]], 0.027);
    tube(g, black, [[-1.4, 0.9, -0.81], [-1.3, 0.83, -0.69], [-1.14, 0.55, -0.6], [-1.02, 0.42, -0.4]], 0.01);
    cylZ(g, plastic, -1.41, 0.875, -0.835, 0.037, 0.03); cylZ(g, black, -1.41, 0.875, -0.852, 0.043, 0.012, 16); box(g, 0.012, 0.06, 0.012, black, -1.41, 0.875, -0.858);

    g = mine('fuel_pipes');
    [[0.3, 0.007], [0.34, 0.005]].forEach(function (p) {
      tube(g, steel, [[-0.8, 0.445, -0.21], [-0.62, 0.44, -0.05], [-0.53, 0.3, p[0] - 0.05], [-0.3, 0.255, p[0]], [0.4, 0.255, p[0]], [0.9, 0.265, p[0]], [1.03, 0.45, p[0]], [1.09, 0.66, p[0]], [1.22, 0.76, p[0] + 0.02]], p[1]);
    });
    hose(g, rubber, [[1.22, 0.76, 0.32], [1.34, 0.8, 0.36], [1.5, 0.78, 0.38]], 0.011);
    hose(g, rubber, [[1.22, 0.76, 0.36], [1.34, 0.77, 0.4], [1.52, 0.72, 0.42]], 0.008);

    function ringY(g, mat, x, y, z, r, w) { var m = mesh(g, new T.TorusGeometry(r, w, 8, 40), mat, x, y, z); m.rotation.x = Math.PI / 2; return m; }
  });
})();
