/* Civic Hybrid engine, hybrid system, drivetrain, cooling, fuel, exhaust, suspension, brakes, electrics and cabin.
   Layout follows photos of the engine bay and the usual eighth generation arrangement; sizes and positions are approximate.
   Frame: +x front, +y up, +z passenger side (driver is -z). */
(function () {
  'use strict';
  var def = window.CIVIC_DEF;
  var HV = 'HIGH VOLTAGE: orange cables and the battery unit can kill. Do not open them; this is a job for someone trained on Honda hybrids. ';

  /* engine */
  def('cv_block', 'Engine block (LDA2 1.3 L)', 'Engine', '1.3 litre four cylinder, mounted sideways. It can shut cylinders down and the car stops it at lights to save fuel.');
  def('cv_head', 'Cylinder head and valve cover', 'Engine', 'Single cam head with variable valve timing (i-VTEC) and two spark plugs per cylinder. Uses a timing chain, not a belt.');
  def('cv_cover', 'Engine cover (IMA)', 'Engine', 'Plastic cover over the engine. Lifts off to reach the top of the engine.');
  def('cv_sump', 'Oil pan and drain plug', 'Engine', 'Holds the engine oil. Use a new crush washer at every change and the grade in the owner\'s manual.');
  def('cv_oil_filter', 'Oil filter', 'Engine', 'Screw-on filter changed with the oil.');
  def('cv_oil_cap', 'Oil filler cap and dipstick', 'Engine', 'Check the level on flat ground a few minutes after shutting off.');
  def('cv_coils_f', 'Ignition coils, front', 'Engine', 'One coil per front spark plug. A failing coil causes a misfire and a flashing check engine light.');
  def('cv_coils_r', 'Ignition coils, rear', 'Engine', 'The second set of coils, on the firewall side.');
  def('cv_plugs', 'Spark plugs (eight)', 'Engine', 'Two plugs per cylinder, so buy eight (NGK ILFR6J-11K). The rear four are harder to reach. Replace all together.',
    { part_numbers: ['12290-RMX-013'], links: [{ title: 'Honda parts listing for this plug', url: 'https://www.hondapartsnow.com/genuine/honda~spark~plug~12290-rmx-013.html', note: 'From a retailer listing, not checked against your VIN.' }] });
  def('cv_intake', 'Intake manifold', 'Intake', 'Feeds air to the cylinders from the front of the engine.');
  def('cv_throttle', 'Throttle body', 'Intake', 'Electronic throttle. Carbon build-up can cause a rough or hunting idle.');
  def('cv_airbox', 'Air filter box and resonator', 'Intake', 'Holds the engine air filter. A clogged filter costs fuel economy.');
  def('cv_intake_duct', 'Air intake duct', 'Intake', 'Carries filtered air to the throttle. A split or loose clamp causes air leaks.');
  def('cv_exh_manifold', 'Front catalytic converter', 'Exhaust', 'Close-coupled converter at the back of the engine. Catalytic converters are a theft target.');
  def('cv_o2_front', 'Air-fuel ratio sensor', 'Exhaust', 'Measures the exhaust ahead of the converter and controls the fuel mixture.');
  def('cv_o2_rear', 'Rear oxygen sensor', 'Exhaust', 'Watches converter efficiency. A P0420 code is often this sensor, a leak or the converter itself.');
  def('cv_exh_cat', 'Underfloor catalytic converter and front pipe', 'Exhaust', 'Second converter and the pipe under the floor. Check the flex joint and hangers.');
  def('cv_exh_muffler', 'Muffler and tailpipe', 'Exhaust', 'Rear silencer. Rust holes and broken rubber hangers cause noise.');

  /* hybrid */
  def('cv_ima_motor', 'IMA electric motor/generator', 'Hybrid', HV + 'Thin motor between the engine and transmission. It helps the engine, restarts it, and recharges the battery when slowing.');
  def('cv_ipu_case', 'Intelligent Power Unit (IPU) cover', 'Hybrid', HV + 'Metal case behind the rear seat back that holds the battery and power electronics.');
  def('cv_hv_battery', 'IMA high voltage battery (NiMH)', 'Hybrid', HV + 'The best known weak point of this car: it loses capacity with age and heat, with the IMA or check engine light, little assist and poorer economy. Honda extended its warranty on many 2006 and 2007 cars, so check the VIN with a dealer.',
    { links: [{ title: 'Owner reports of IMA trouble (CarComplaints)', url: 'https://www.carcomplaints.com/Honda/Civic_Hybrid/2007/electrical/hybrid_system_loses_power.shtml' }] });
  def('cv_inverter', 'Power drive unit (inverter) and motor controller', 'Hybrid', HV + 'Turns battery DC into AC for the motor and manages charging.');
  def('cv_dcdc', 'DC-DC converter', 'Hybrid', HV + 'Charges the 12 volt battery from the high voltage pack in place of an alternator.');
  def('cv_ipu_fan', 'Battery cooling fan and duct', 'Hybrid', 'Draws cabin air over the battery through a vent by the rear shelf. Keep the vent clear: a blocked or dusty fan overheats the pack.');
  def('cv_hv_cables', 'High voltage cables (orange)', 'Hybrid', HV + 'Run from the power unit under the floor to the motor.');

  /* drivetrain */
  def('cv_cvt', 'CVT automatic transmission', 'Drivetrain', 'Continuously variable transmission with a start clutch. Shudder when pulling away is a common complaint; fresh fluid of exactly the Honda type often helps.');
  def('cv_cvt_drain', 'Transmission drain and filler plugs', 'Drivetrain', 'Change the fluid on schedule and use only the Honda fluid named in the owner\'s manual.');
  def('cv_axle_l', 'Drive axle, driver side', 'Drivetrain', 'CV shaft to the driver front wheel. A torn boot slings grease; clicking on turns means the joint is worn.');
  def('cv_axle_r', 'Drive axle, passenger side', 'Drivetrain', 'CV shaft to the passenger front wheel. A torn boot slings grease; clicking on turns means the joint is worn.');
  def('cv_mount_r', 'Engine mount, passenger side', 'Drivetrain', 'Fluid-filled mount. A leaking or collapsed one causes vibration at idle and a clunk on take-off.');
  def('cv_mount_l', 'Transmission mount, driver side', 'Drivetrain', 'Rubber mount holding the transmission.');
  def('cv_mount_rear', 'Rear torque rod and front mount', 'Drivetrain', 'Stops the engine rocking. Torn rubber lets it move and clunk.');

  /* cooling and air conditioning */
  def('cv_radiator', 'Radiator', 'Cooling', 'Aluminium core with plastic tanks. The tanks crack with age.');
  def('cv_fan', 'Radiator and condenser fans', 'Cooling', 'Electric fans. If one stops the car can overheat in traffic.');
  def('cv_hoses', 'Coolant hoses', 'Cooling', 'Upper and lower radiator hoses. Replace if swollen, soft or crusted at the clamps.');
  def('cv_reservoir', 'Coolant reservoir', 'Cooling', 'Level should sit between the marks. Use Honda type 2 coolant or an exact equivalent.');
  def('cv_water_pump', 'Water pump', 'Cooling', 'Belt-driven pump. Watch for dried coolant trails and bearing noise.');
  def('cv_thermostat', 'Thermostat', 'Cooling', 'Keeps the engine at temperature. Stuck open hurts economy; stuck shut overheats.');
  def('cv_condenser', 'A/C condenser', 'Cooling', 'Sits ahead of the radiator where stones can puncture it.');
  def('cv_compressor', 'A/C compressor (belt and electric)', 'Cooling', 'Can run from the belt or its own electric motor so the air conditioning keeps working when the engine stops. It needs the special non-conductive oil: the wrong oil is dangerous.');
  def('cv_belt', 'Drive belt and pulleys', 'Engine', 'Single belt driving the water pump and compressor. Replace if cracked, glazed or squealing.');

  /* fuel */
  def('cv_tank', 'Fuel tank', 'Fuel', 'Under the rear seat area, ahead of the rear axle.');
  def('cv_pump', 'Fuel pump and filter module', 'Fuel', 'In the tank. A weak pump causes hard starting or stumbling.');
  def('cv_filler', 'Filler neck and cap', 'Fuel', 'A loose or cracked cap seal can set an evaporative leak code.');
  def('cv_canister', 'EVAP charcoal canister', 'Fuel', 'Traps fuel vapour. Overfilling the tank can ruin it.');

  /* suspension, steering, brakes */
  [['l', 'driver'], ['r', 'passenger']].forEach(function (s) {
    var k = s[0], n = s[1] + ' side';
    def('cv_strut_' + k, 'Front strut and spring, ' + n, 'Suspension', 'MacPherson strut. Leaks, bouncing or knocks mean it is worn; replace in pairs and align.');
    def('cv_lca_' + k, 'Front lower control arm and ball joint, ' + n, 'Suspension', 'Rubber bushings and ball joint wear causes clunks and wandering.');
    def('cv_tierod_' + k, 'Tie rod end, ' + n, 'Steering', 'Play here gives loose steering and uneven tire wear. Align after replacing.');
    def('cv_disc_' + k, 'Front brake rotor, ' + n, 'Brakes', 'Vented disc. Replace or machine in pairs.');
    def('cv_caliper_' + k, 'Front caliper and pads, ' + n, 'Brakes', 'Pads wear slowly thanks to regenerative braking, so calipers can seize from lack of use. Check the slide pins.');
    def('cv_drum_' + k, 'Rear brake drum and shoes, ' + n, 'Brakes', 'Drum brake with the parking brake built in.',
      { links: [{ title: 'Rear brake drum listing (Honda parts)', url: 'https://www.hondapartsconnection.com/oem-parts/honda-brake-drum-42610snaa00', note: 'From a retailer listing, not checked against your VIN.' }], part_numbers: ['42610-SNA-A00'] });
    def('cv_rspring_' + k, 'Rear spring and shock, ' + n, 'Suspension', 'Separate spring and shock absorber. A leaking shock lets the tail bounce.');
    def('cv_rupper_' + k, 'Rear upper control arm, ' + n, 'Suspension', 'A known problem on this generation: the stock arm can let the rear wheel tilt in and wear the tire edge. Check the inner edges of the rear tires.');
    def('cv_rarm_' + k, 'Rear trailing arm and lower links, ' + n, 'Suspension', 'Locates the rear wheel. Cracked bushings cause thuds and wandering.');
    def('cv_bearing_' + k, 'Front wheel bearing and knuckle, ' + n, 'Suspension', 'A humming noise that changes in corners points to the bearing.');
  });
  def('cv_subframe_f', 'Front subframe', 'Suspension', 'Carries the lower arms, steering rack and rear engine mount.');
  def('cv_swaybar', 'Front stabilizer bar and links', 'Suspension', 'Worn end links are a common source of rattles over bumps.');
  def('cv_rack', 'Electric power steering rack', 'Steering', 'Electric assist, no fluid. A warning light or heavy steering needs a code read.');
  def('cv_column', 'Steering column', 'Steering', 'Tilt and telescoping column.');
  def('cv_booster', 'Brake booster and master cylinder', 'Brakes', 'Change brake fluid every few years. A pedal that sinks means a leak or bad seal.');
  def('cv_abs', 'ABS and stability modulator', 'Brakes', 'Pump and valves for anti-lock braking.');
  def('cv_brake_lines', 'Brake pipes', 'Brakes', 'Steel pipes under the floor. Check for rust, especially where clipped.');

  /* electrical */
  def('cv_battery12', '12 volt battery', 'Electrical', 'Small battery in the driver front corner. Owners report it failing early; a weak one causes odd warning lights.');
  def('cv_fusebox', 'Under-hood fuse and relay box', 'Electrical', 'Check here first for a dead circuit. The lid has the fuse map.');
  def('cv_pcm', 'Engine computer (PCM)', 'Electrical', 'Controls the engine and transmission. Software updates were issued for the hybrid system.');
  def('cv_starter', '12 volt starter motor (backup)', 'Electrical', 'The IMA motor normally starts the engine; this starter takes over when the battery is very cold or low.');
  def('cv_horn', 'Horn', 'Electrical', 'Behind the front bumper.');
  def('cv_wipers', 'Windshield wipers and linkage', 'Electrical', 'Replace blades yearly. A slow or stuck wiper can be seized pivots.');
  def('cv_washer', 'Washer bottle and pump', 'Electrical', 'Filler with the blue cap in the passenger front corner.');

  /* cabin and trunk */
  def('cv_dash', 'Dashboard and instrument panel', 'Cabin', 'Two level display with the digital speedometer high up. Cracking and sticky surfaces are reported in hot climates.');
  def('cv_wheel', 'Steering wheel and driver airbag', 'Cabin', 'IMPORTANT: this generation was covered by the Takata airbag recalls. Check the VIN at nhtsa.gov/recalls before anything else.',
    { links: [{ title: 'Check your VIN for open recalls (NHTSA)', url: 'https://www.nhtsa.gov/recalls' }] });
  def('cv_console', 'Center console', 'Cabin', 'Holds the cup holders, armrest box and shifter surround.');
  def('cv_seat_fl', 'Driver seat', 'Cabin', 'Has side airbags: disconnect the battery and wait before unplugging anything under it.');
  def('cv_seat_fr', 'Front passenger seat', 'Cabin', 'Has an occupant weight sensor for the airbag.');
  def('cv_seat_rear', 'Rear seat', 'Cabin', 'The cushion comes out to reach the fuel pump area, and the back hides the hybrid battery unit.');
  def('cv_pedals', 'Pedals', 'Cabin', 'Accelerator sensor, brake pedal and switch.');
  def('cv_hvac', 'Heater box, blower and cabin filter', 'Cabin', 'The cabin filter behind the glove box is easy to change and often forgotten.');
  def('cv_spare', 'Spare tire and jack', 'Body', 'Under the trunk floor. Check the pressure now and then.');

  window.CIVIC_AREAS.push(function (k) {
    var T = k.T, M = k.M, part = k.part, box = k.box, rbox = k.rbox, rod = k.rod, tube = k.tube, mesh = k.mesh, AX = k.AXLE, WR = k.TIRE_R;
    var black = M(0x131416, 0.5, 0.2), matte = M(0x1d1e20, 0.85, 0.05), plastic = M(0x2b2d31, 0.55, 0.15), rubber = M(0x18191a, 0.92, 0),
      alu = M(0xb6b9bd, 0.42, 0.7), dull = M(0x85878a, 0.6, 0.55), steel = M(0x9c9fa3, 0.35, 0.85), iron = M(0x55575a, 0.6, 0.6), rust = M(0x8a6f5c, 0.6, 0.55),
      orange = M(0xf26a12, 0.6, 0.05), red = M(0xc22019, 0.5, 0.05), blue = M(0x1f7ed0, 0.5, 0.05), yellow = M(0xe7c11d, 0.5, 0.05), white = M(0xd9dad2, 0.7, 0),
      cloth = M(0x5d6068, 0.97, 0), carpet = M(0x33353a, 0.97, 0), green = M(0x2f5d4a, 0.6, 0.2);
    var sides = [[-1, 'l'], [1, 'r']];
    /* cylinder along z (across the car) */
    function disc(g, mat, x, y, z, r, len, seg) { var m = mesh(g, new T.CylinderGeometry(r, r, len, seg || 32), mat, x, y, z); m.rotation.x = Math.PI / 2; return m; }
    function coil(g, mat, a, b, r, wire, turns) {
      var p = [], n = turns * 14, A = k.V(a[0], a[1], a[2]), B = k.V(b[0], b[1], b[2]), axis = B.clone().sub(A).normalize();
      var u = k.V(1, 0, 0).cross(axis).normalize(), w = axis.clone().cross(u);
      for (var i = 0; i <= n; i++) {
        var t = i / n, an = t * turns * Math.PI * 2;
        p.push(A.clone().lerp(B, t).addScaledVector(u, Math.cos(an) * r).addScaledVector(w, Math.sin(an) * r));
      }
      mesh(g, new T.TubeGeometry(new T.CatmullRomCurve3(p), n, wire, 8, false), mat);
    }

    /* ---------- engine: crank across the car at x 1.43, engine on the passenger side ---------- */
    var g = part('cv_block'); rbox(g, 0.27, 0.27, 0.36, dull, 1.43, 0.45, 0.22, 0.03);
    for (var i = 0; i < 6; i++) box(g, 0.28, 0.012, 0.012, iron, 1.43, 0.4 + (i % 2) * 0.1, 0.07 + i * 0.062);
    g = part('cv_sump'); rbox(g, 0.24, 0.09, 0.33, alu, 1.43, 0.275, 0.22, 0.03); disc(g, iron, 1.4, 0.25, 0.39, 0.018, 0.025, 6);
    g = part('cv_oil_filter'); rod(g, white, [1.57, 0.36, 0.3], [1.66, 0.34, 0.3], 0.038);
    g = part('cv_head'); rbox(g, 0.23, 0.13, 0.36, alu, 1.41, 0.65, 0.22, 0.03); rbox(g, 0.17, 0.055, 0.34, black, 1.41, 0.735, 0.22, 0.025);
    g = part('cv_cover'); rbox(g, 0.27, 0.04, 0.44, plastic, 1.32, 0.795, 0.12, 0.018); rbox(g, 0.09, 0.008, 0.2, white, 1.33, 0.82, 0.12, 0.003);
    for (i = 0; i < 4; i++) box(g, 0.012, 0.006, 0.4, matte, 1.2 + i * 0.022, 0.817, 0.12);
    g = part('cv_oil_cap'); k.rod(g, black, [1.44, 0.75, 0.37], [1.44, 0.82, 0.37], 0.028); tube(g, yellow, [[1.55, 0.66, 0.36], [1.57, 0.78, 0.37], [1.57, 0.81, 0.34]], 0.007);
    var cf = part('cv_coils_f'), cr = part('cv_coils_r'), pl = part('cv_plugs');
    for (i = 0; i < 4; i++) {
      var z = 0.09 + i * 0.085;
      [[cf, 1], [cr, -1]].forEach(function (c) {
        var x0 = 1.41 + c[1] * 0.115;
        rod(c[0], black, [x0 + c[1] * 0.035, 0.73, z], [x0 + c[1] * 0.065, 0.765, z], 0.022);
        rod(pl, white, [x0 - c[1] * 0.01, 0.68, z], [x0 + c[1] * 0.035, 0.73, z], 0.009);
        rod(pl, steel, [x0 - c[1] * 0.035, 0.655, z], [x0 - c[1] * 0.01, 0.68, z], 0.012);
      });
    }
    g = part('cv_intake');
    for (i = 0; i < 4; i++) tube(g, plastic, [[1.52, 0.64, 0.09 + i * 0.085], [1.61, 0.67, 0.09 + i * 0.085], [1.63, 0.73, 0.1 + i * 0.075], [1.58, 0.76, 0.12 + i * 0.065]], 0.028);
    rod(g, plastic, [1.6, 0.74, 0.06], [1.6, 0.74, 0.34], 0.042);
    g = part('cv_throttle'); rod(g, alu, [1.6, 0.74, 0.06], [1.6, 0.74, -0.02], 0.038); box(g, 0.05, 0.05, 0.035, black, 1.6, 0.69, 0.02);
    g = part('cv_airbox'); rbox(g, 0.2, 0.1, 0.26, plastic, 1.68, 0.7, -0.2, 0.03); rbox(g, 0.14, 0.07, 0.13, black, 1.79, 0.68, -0.02, 0.02);
    for (i = 0; i < 6; i++) box(g, 0.19, 0.006, 0.012, matte, 1.68, 0.752, -0.31 + i * 0.044);
    g = part('cv_intake_duct'); tube(g, rubber, [[1.6, 0.74, -0.02], [1.57, 0.76, -0.12], [1.63, 0.74, -0.19]], 0.042);
    g = part('cv_exh_manifold'); tube(g, rust, [[1.3, 0.66, 0.2], [1.2, 0.61, 0.2], [1.19, 0.52, 0.2]], 0.045); rod(g, steel, [1.19, 0.53, 0.2], [1.19, 0.34, 0.18], 0.075);
    g = part('cv_o2_front'); rod(g, steel, [1.19, 0.57, 0.22], [1.12, 0.62, 0.25], 0.012); tube(g, black, [[1.12, 0.62, 0.25], [1.1, 0.72, 0.3], [1.2, 0.76, 0.38]], 0.005);
    g = part('cv_exh_cat'); tube(g, rust, [[1.19, 0.34, 0.18], [1.1, 0.23, 0.12], [0.8, 0.235, 0.06], [-0.3, 0.235, 0.06], [-0.7, 0.215, 0.2], [-1.0, 0.24, 0.33]], 0.028);
    rod(g, steel, [0.68, 0.24, 0.06], [0.38, 0.24, 0.06], 0.05);
    g = part('cv_o2_rear'); rod(g, steel, [0.3, 0.26, 0.06], [0.3, 0.32, 0.06], 0.012);
    g = part('cv_exh_muffler'); tube(g, rust, [[-1.0, 0.24, 0.33], [-1.35, 0.46, 0.36], [-1.6, 0.42, 0.42], [-1.82, 0.39, 0.45]], 0.028);
    rbox(g, 0.24, 0.17, 0.46, steel, -1.93, 0.4, 0.34, 0.07); tube(g, steel, [[-2.02, 0.38, 0.5], [-2.12, 0.36, 0.53], [-2.21, 0.34, 0.54]], 0.03);

    /* ---------- hybrid ---------- */
    g = part('cv_ima_motor'); disc(g, iron, 1.43, 0.45, 0.005, 0.175, 0.065, 48); disc(g, orange, 1.43, 0.45, 0.005, 0.1, 0.075);
    g = part('cv_ipu_case'); rbox(g, 0.035, 0.46, 1.06, dull, -1.21, 0.77, 0, 0.012); box(g, 0.26, 0.02, 1.06, dull, -1.36, 0.555, 0);
    [-0.53, 0.53].forEach(function (z) { box(g, 0.26, 0.45, 0.015, dull, -1.36, 0.77, z); });
    g = part('cv_hv_battery');
    for (i = 0; i < 11; i++) { disc(g, green, -1.29, 0.62, -0.02 + i * 0.001, 0.028, 0.6, 20).position.set(-1.29 - (i % 3) * 0.068, 0.61 + Math.floor(i / 3) * 0.062, -0.16); }
    box(g, 0.21, 0.27, 0.02, black, -1.36, 0.69, 0.15); box(g, 0.21, 0.27, 0.02, black, -1.36, 0.69, -0.47);
    g = part('cv_inverter'); rbox(g, 0.18, 0.2, 0.28, alu, -1.36, 0.69, 0.34, 0.015); for (i = 0; i < 6; i++) box(g, 0.19, 0.006, 0.27, dull, -1.36, 0.8 + i * 0.011, 0.34);
    g = part('cv_dcdc'); rbox(g, 0.16, 0.09, 0.24, iron, -1.36, 0.925, -0.3, 0.01);
    g = part('cv_ipu_fan'); disc(g, black, -1.34, 0.9, 0.08, 0.075, 0.07); tube(g, plastic, [[-1.34, 0.9, 0.11], [-1.33, 0.96, 0.25], [-1.33, 1.0, 0.34]], 0.042);
    g = part('cv_hv_cables');
    [-0.028, 0, 0.028].forEach(function (d) {
      tube(g, orange, [[-1.36, 0.6, 0.34 + d], [-1.2, 0.42, -0.25 + d], [-0.85, 0.27, -0.3 + d], [-0.55, 0.262, -0.3 + d], [0.1, 0.262, -0.3 + d], [0.6, 0.262, -0.3 + d], [0.85, 0.27, -0.3 + d], [1.05, 0.45, -0.25 + d], [1.08, 0.72, -0.24 + d], [1.3, 0.72, -0.12 + d], [1.42, 0.63, 0 + d]], 0.012);
    });

    /* ---------- transmission, axles, mounts ---------- */
    g = part('cv_cvt'); disc(g, alu, 1.43, 0.45, -0.075, 0.155, 0.09, 48); rbox(g, 0.34, 0.25, 0.2, alu, 1.4, 0.43, -0.215, 0.07);
    disc(g, alu, 1.32, 0.4, -0.3, 0.1, 0.08); disc(g, dull, 1.48, 0.48, -0.32, 0.085, 0.07);
    g = part('cv_cvt_drain'); disc(g, steel, 1.4, 0.34, -0.325, 0.02, 0.02, 6); rod(g, yellow, [1.34, 0.55, -0.2], [1.34, 0.64, -0.2], 0.012);
    sides.forEach(function (s) {
      var z = s[0], a = part('cv_axle_' + s[1]), zin = z < 0 ? -0.3 : 0.42;
      rod(a, steel, [1.3, 0.37, zin], [AX, WR, z * 0.64], 0.015);
      [[0.1, 0.05], [0.9, 0.047]].forEach(function (b) {
        var at = function (t) { return [1.3 + (AX - 1.3) * t, 0.37 + (WR - 0.37) * t, zin + (z * 0.64 - zin) * t]; };
        rod(a, rubber, at(b[0] - 0.08), at(b[0] + 0.08), b[1]);
      });
    });
    g = part('cv_mount_r'); rod(g, rubber, [1.43, 0.6, 0.52], [1.43, 0.7, 0.52], 0.06); box(g, 0.08, 0.035, 0.16, dull, 1.43, 0.69, 0.46);
    g = part('cv_mount_l'); rod(g, rubber, [1.38, 0.55, -0.43], [1.38, 0.63, -0.43], 0.055); box(g, 0.07, 0.035, 0.14, dull, 1.38, 0.57, -0.37);
    g = part('cv_mount_rear'); rod(g, iron, [1.28, 0.31, -0.02], [1.08, 0.27, -0.02], 0.02); disc(g, rubber, 1.08, 0.27, -0.02, 0.042, 0.05);
    disc(g, rubber, 1.28, 0.31, -0.02, 0.034, 0.05); rod(g, rubber, [1.63, 0.29, 0.02], [1.7, 0.27, 0.02], 0.035);

    /* ---------- cooling and air conditioning ---------- */
    g = part('cv_radiator'); box(g, 0.035, 0.33, 0.6, matte, 1.93, 0.45, 0.02); for (i = 0; i < 17; i++) box(g, 0.04, 0.004, 0.58, dull, 1.93, 0.3 + i * 0.019, 0.02);
    [-0.31, 0.35].forEach(function (z) { rbox(g, 0.055, 0.36, 0.055, black, 1.93, 0.45, z, 0.012); });
    g = part('cv_condenser'); for (i = 0; i < 18; i++) box(g, 0.02, 0.004, 0.6, alu, 1.99, 0.29 + i * 0.018, 0.02);
    [-0.3, 0.34].forEach(function (z) { rod(g, alu, [1.99, 0.28, z], [1.99, 0.61, z], 0.016); });
    g = part('cv_fan');
    [-0.13, 0.18].forEach(function (z) {
      var ring = mesh(g, new T.TorusGeometry(0.135, 0.012, 8, 40), black, 1.875, 0.45, z); ring.rotation.y = Math.PI / 2;
      rod(g, black, [1.85, 0.45, z], [1.9, 0.45, z], 0.035);
      for (var b = 0; b < 6; b++) { var a = b * Math.PI / 3, bl = box(g, 0.008, 0.11, 0.05, plastic, 1.875, 0.45 + Math.cos(a) * 0.072, z + Math.sin(a) * 0.072); bl.rotation.x = a; }
    });
    g = part('cv_hoses'); tube(g, rubber, [[1.92, 0.6, 0.2], [1.8, 0.66, 0.36], [1.6, 0.62, 0.43], [1.46, 0.62, 0.41]], 0.022);
    tube(g, rubber, [[1.92, 0.3, -0.2], [1.75, 0.3, -0.1], [1.66, 0.4, 0.06], [1.55, 0.46, 0.09]], 0.022);
    g = part('cv_reservoir'); rbox(g, 0.1, 0.17, 0.1, white, 1.84, 0.52, 0.46, 0.03); disc(g, black, 1.84, 0.62, 0.46, 0.024, 0.03).rotation.x = 0;
    g = part('cv_water_pump'); disc(g, alu, 1.36, 0.52, 0.415, 0.05, 0.035); disc(g, steel, 1.36, 0.52, 0.445, 0.058, 0.022);
    g = part('cv_thermostat'); rod(g, alu, [1.53, 0.46, 0.09], [1.58, 0.46, 0.09], 0.032);
    g = part('cv_compressor'); disc(g, alu, 1.6, 0.34, 0.33, 0.072, 0.15); disc(g, steel, 1.6, 0.34, 0.445, 0.055, 0.022); box(g, 0.05, 0.04, 0.07, orange, 1.62, 0.42, 0.3);
    g = part('cv_belt'); disc(g, steel, 1.43, 0.42, 0.445, 0.072, 0.024);
    tube(g, rubber, [[1.36, 0.58, 0.445], [1.33, 0.46, 0.445], [1.38, 0.35, 0.445], [1.45, 0.34, 0.445], [1.6, 0.285, 0.445], [1.66, 0.35, 0.445], [1.58, 0.4, 0.445], [1.45, 0.49, 0.445], [1.38, 0.58, 0.445], [1.36, 0.58, 0.445]], 0.009);

    /* ---------- fuel ---------- */
    g = part('cv_tank'); rbox(g, 0.5, 0.17, 0.95, black, -0.8, 0.33, 0, 0.06);
    g = part('cv_pump'); disc(g, plastic, -0.8, 0.43, 0.1, 0.07, 0.035).rotation.x = 0; rod(g, white, [-0.8, 0.29, 0.1], [-0.8, 0.41, 0.1], 0.045);
    g = part('cv_filler'); tube(g, black, [[-1.41, 0.875, -0.83], [-1.35, 0.78, -0.72], [-1.12, 0.45, -0.6], [-0.98, 0.37, -0.46]], 0.028);
    rod(g, black, [-1.41, 0.875, -0.84], [-1.41, 0.875, -0.8], 0.038);
    g = part('cv_canister'); rbox(g, 0.16, 0.12, 0.24, plastic, -1.62, 0.42, -0.36, 0.03); tube(g, black, [[-1.62, 0.48, -0.36], [-1.3, 0.45, -0.3], [-1.02, 0.42, -0.2]], 0.008);

    /* ---------- front suspension, steering and brakes ---------- */
    sides.forEach(function (s) {
      var z = s[0], n = s[1];
      var st = part('cv_strut_' + n); rod(st, black, [AX - 0.02, 0.36, z * 0.62], [AX - 0.05, 0.64, z * 0.59], 0.032); rod(st, steel, [AX - 0.05, 0.64, z * 0.59], [AX - 0.08, 0.86, z * 0.565], 0.012);
      coil(st, iron, [AX - 0.045, 0.6, z * 0.594], [AX - 0.075, 0.82, z * 0.57], 0.062, 0.008, 5); rod(st, rubber, [AX - 0.078, 0.83, z * 0.567], [AX - 0.083, 0.87, z * 0.563], 0.07);
      var ar = part('cv_lca_' + n); tube(ar, iron, [[AX + 0.05, 0.25, z * 0.35], [AX + 0.02, 0.23, z * 0.55], [AX, 0.235, z * 0.66]], 0.024);
      tube(ar, iron, [[AX - 0.24, 0.26, z * 0.34], [AX - 0.12, 0.24, z * 0.53], [AX, 0.235, z * 0.66]], 0.022);
      disc(ar, rubber, AX - 0.24, 0.26, z * 0.34, 0.032, 0.05); disc(ar, rubber, AX + 0.05, 0.25, z * 0.35, 0.03, 0.05); k.mesh(ar, new T.SphereGeometry(0.027, 16, 12), black, AX, 0.235, z * 0.66);
      var br = part('cv_bearing_' + n); rbox(br, 0.09, 0.17, 0.05, iron, AX, WR, z * 0.63, 0.015); disc(br, steel, AX, WR, z * 0.665, 0.05, 0.035);
      var dc = part('cv_disc_' + n); disc(dc, steel, AX, WR, z * 0.69, 0.131, 0.022, 48); disc(dc, iron, AX, WR, z * 0.705, 0.065, 0.015);
      var ca = part('cv_caliper_' + n); rbox(ca, 0.07, 0.12, 0.085, iron, AX - 0.115, WR + 0.02, z * 0.69, 0.025);
      var tie = part('cv_tierod_' + n); rod(tie, steel, [AX - 0.19, 0.39, z * 0.42], [AX - 0.1, 0.34, z * 0.62], 0.012); k.mesh(tie, new T.SphereGeometry(0.022, 14, 10), black, AX - 0.1, 0.34, z * 0.62);
    });
    g = part('cv_subframe_f'); [-0.34, 0.34].forEach(function (z) { rbox(g, 0.5, 0.05, 0.07, black, 1.26, 0.245, z, 0.02); });
    rbox(g, 0.09, 0.055, 0.76, black, 1.04, 0.245, 0, 0.02);
    g = part('cv_swaybar'); tube(g, iron, [[AX - 0.02, 0.33, -0.58], [AX - 0.14, 0.29, -0.54], [AX - 0.29, 0.29, -0.4], [AX - 0.3, 0.29, 0.4], [AX - 0.14, 0.29, 0.54], [AX - 0.02, 0.33, 0.58]], 0.012);
    g = part('cv_rack'); rod(g, alu, [AX - 0.19, 0.39, -0.34], [AX - 0.19, 0.39, 0.34], 0.028); rod(g, black, [AX - 0.19, 0.39, -0.42], [AX - 0.19, 0.39, -0.34], 0.036);
    rod(g, black, [AX - 0.19, 0.39, 0.34], [AX - 0.19, 0.39, 0.42], 0.036); rod(g, iron, [AX - 0.2, 0.45, -0.24], [AX - 0.2, 0.41, -0.18], 0.055);
    g = part('cv_column'); rod(g, steel, [AX - 0.2, 0.43, -0.3], [0.86, 0.66, -0.37], 0.014); rod(g, black, [0.86, 0.66, -0.37], [0.6, 0.84, -0.38], 0.032);

    /* ---------- rear suspension and brakes ---------- */
    sides.forEach(function (s) {
      var z = s[0], n = s[1], X = -AX;
      var dr = part('cv_drum_' + n); disc(dr, iron, X, WR, z * 0.685, 0.128, 0.065, 48); disc(dr, steel, X, WR, z * 0.72, 0.062, 0.015);
      var sp = part('cv_rspring_' + n); coil(sp, iron, [X + 0.02, 0.31, z * 0.48], [X + 0.02, 0.57, z * 0.48], 0.055, 0.009, 5);
      rod(sp, black, [X - 0.13, 0.3, z * 0.6], [X - 0.17, 0.52, z * 0.57], 0.028); rod(sp, steel, [X - 0.17, 0.52, z * 0.57], [X - 0.2, 0.74, z * 0.55], 0.011);
      var up = part('cv_rupper_' + n); tube(up, iron, [[X - 0.01, 0.5, z * 0.62], [X, 0.53, z * 0.5], [X + 0.02, 0.5, z * 0.36]], 0.017); disc(up, rubber, X + 0.02, 0.5, z * 0.36, 0.026, 0.045).rotation.x = 0;
      var lo = part('cv_rarm_' + n); tube(lo, iron, [[X + 0.55, 0.33, z * 0.58], [X + 0.25, 0.27, z * 0.6], [X, WR, z * 0.62]], 0.028);
      disc(lo, rubber, X + 0.55, 0.33, z * 0.58, 0.045, 0.06); rod(lo, iron, [X - 0.02, 0.27, z * 0.62], [X + 0.02, 0.27, z * 0.3], 0.018); rod(lo, iron, [X + 0.14, 0.3, z * 0.6], [X + 0.18, 0.31, z * 0.32], 0.016);
      rbox(lo, 0.08, 0.3, 0.035, iron, X, WR + 0.05, z * 0.63, 0.012);
    });
    g = part('cv_booster'); rod(g, black, [1.09, 0.82, -0.46], [1.17, 0.83, -0.46], 0.11); rod(g, alu, [1.17, 0.83, -0.46], [1.28, 0.835, -0.46], 0.033);
    rbox(g, 0.085, 0.05, 0.07, white, 1.23, 0.89, -0.46, 0.018); disc(g, black, 1.23, 0.925, -0.46, 0.022, 0.018).rotation.x = 0;
    g = part('cv_abs'); rbox(g, 0.09, 0.11, 0.12, alu, 1.14, 0.72, 0.56, 0.012); rod(g, black, [1.14, 0.72, 0.62], [1.14, 0.72, 0.68], 0.045);
    g = part('cv_brake_lines');
    sides.forEach(function (s) {
      tube(g, steel, [[1.25, 0.82, -0.42], [1.05, 0.6, s[0] * 0.3 - 0.05], [0.9, 0.25, s[0] * 0.42], [-1.0, 0.25, s[0] * 0.45], [-AX + 0.05, 0.36, s[0] * 0.62]], 0.004);
      tube(g, steel, [[1.25, 0.82, -0.44], [1.1, 0.75, s[0] * 0.4], [1.2, 0.55, s[0] * 0.6], [AX - 0.1, 0.4, s[0] * 0.66]], 0.004);
    });

    /* ---------- electrics ---------- */
    g = part('cv_battery12'); rbox(g, 0.19, 0.17, 0.13, black, 1.69, 0.66, -0.52, 0.012); box(g, 0.12, 0.004, 0.08, white, 1.69, 0.748, -0.52);
    box(g, 0.035, 0.03, 0.04, red, 1.62, 0.762, -0.56); disc(g, steel, 1.76, 0.755, -0.56, 0.013, 0.025).rotation.x = 0;
    g = part('cv_fusebox'); rbox(g, 0.19, 0.08, 0.14, black, 1.3, 0.8, -0.65, 0.015); for (i = 0; i < 5; i++) box(g, 0.012, 0.006, 0.13, plastic, 1.23 + i * 0.035, 0.843, -0.65);
    g = part('cv_pcm'); rbox(g, 0.16, 0.045, 0.17, alu, 1.5, 0.71, -0.62, 0.008); box(g, 0.05, 0.04, 0.12, black, 1.405, 0.71, -0.62);
    g = part('cv_starter'); rod(g, iron, [1.25, 0.4, -0.04], [1.25, 0.4, -0.2], 0.045); rod(g, black, [1.25, 0.45, -0.07], [1.25, 0.45, -0.16], 0.024);
    g = part('cv_horn'); disc(g, black, 2.08, 0.44, -0.46, 0.05, 0.035).rotation.set(0, 0, Math.PI / 2);
    g = part('cv_wipers');
    [[-0.5, -0.02], [0.14, 0.62]].forEach(function (w) {
      rod(g, black, [1.03, 0.99, w[0]], [0.9, 1.067, w[0] + 0.05], 0.009); rod(g, rubber, [0.89, 1.072, w[0]], [0.95, 1.042, w[1]], 0.011);
      disc(g, black, 1.03, 0.98, w[0], 0.02, 0.03).rotation.x = 0;
    });
    tube(g, black, [[1.03, 0.94, -0.5], [1.02, 0.93, -0.18], [1.03, 0.94, 0.14]], 0.008);
    g = part('cv_washer'); rbox(g, 0.13, 0.26, 0.11, white, 1.66, 0.48, 0.65, 0.04); tube(g, black, [[1.66, 0.61, 0.65], [1.55, 0.74, 0.66], [1.45, 0.8, 0.66]], 0.018); disc(g, blue, 1.45, 0.815, 0.66, 0.028, 0.02).rotation.x = 0;

    /* ---------- cabin and trunk ---------- */
    g = part('cv_dash'); rbox(g, 0.26, 0.17, 1.42, plastic, 0.76, 0.82, 0, 0.06); rbox(g, 0.3, 0.035, 1.38, matte, 0.84, 0.915, 0, 0.012);
    rbox(g, 0.11, 0.07, 0.3, black, 0.7, 0.955, -0.38, 0.025); box(g, 0.004, 0.04, 0.16, M(0x3fa9ff, 0.3, 0.1), 0.642, 0.955, -0.38);
    g = part('cv_wheel'); var rim = mesh(g, new T.TorusGeometry(0.182, 0.018, 12, 56), black, 0.55, 0.86, -0.38); rim.rotation.y = Math.PI / 2; rim.rotation.x = 0;
    rim.rotation.order = 'ZYX'; rim.rotation.z = -0.42; rbox(g, 0.06, 0.1, 0.13, black, 0.57, 0.855, -0.38, 0.025);
    [[-1, -0.04], [1, -0.04], [0, -0.17]].forEach(function (p) { rod(g, black, [0.56, 0.855, -0.38], [0.55 + p[1] * 0.42, 0.86 + p[1] * 0.9, -0.38 + p[0] * 0.175], 0.013); });
    g = part('cv_console'); rbox(g, 0.75, 0.15, 0.2, plastic, 0.22, 0.47, 0, 0.04); rod(g, steel, [0.42, 0.54, 0], [0.4, 0.68, 0], 0.014); rbox(g, 0.05, 0.06, 0.055, black, 0.4, 0.7, 0, 0.02);
    rbox(g, 0.24, 0.07, 0.18, cloth, -0.05, 0.58, 0, 0.025);
    [[-0.39, 'fl'], [0.39, 'fr']].forEach(function (s) {
      var st = part('cv_seat_' + s[1]); rbox(st, 0.5, 0.13, 0.5, cloth, 0.02, 0.47, s[0], 0.05);
      var back = rbox(st, 0.13, 0.62, 0.48, cloth, -0.29, 0.8, s[0], 0.05); back.rotation.z = 0.27;
      rbox(st, 0.09, 0.16, 0.25, cloth, -0.42, 1.2, s[0], 0.035);
      [-0.13, 0.13].forEach(function (d) { rod(st, steel, [-0.39, 1.08, s[0] + d * 0.45], [-0.42, 1.15, s[0] + d * 0.45], 0.008); });
      [-0.18, 0.18].forEach(function (d) { box(st, 0.45, 0.05, 0.035, iron, 0.02, 0.38, s[0] + d); });
    });
    g = part('cv_seat_rear'); rbox(g, 0.48, 0.14, 1.34, cloth, -0.73, 0.49, 0, 0.05);
    var rb = rbox(g, 0.12, 0.56, 1.34, cloth, -1.05, 0.79, 0, 0.05); rb.rotation.z = 0.33;
    [-0.42, 0.42].forEach(function (z) { rbox(g, 0.08, 0.13, 0.25, cloth, -1.19, 1.12, z, 0.035); });
    g = part('cv_pedals');
    [[-0.3, 0.05], [-0.42, 0.09]].forEach(function (p) { rbox(g, 0.03, 0.1, p[1], rubber, 0.93, 0.43, p[0], 0.008); rod(g, steel, [0.93, 0.47, p[0]], [0.97, 0.68, p[0]], 0.009); });
    g = part('cv_hvac'); rbox(g, 0.2, 0.22, 0.34, black, 0.9, 0.62, 0.12, 0.05); disc(g, plastic, 0.9, 0.6, 0.42, 0.1, 0.13); box(g, 0.02, 0.05, 0.2, white, 0.79, 0.66, 0.42);
    g = part('cv_spare'); var tyre = mesh(g, new T.TorusGeometry(0.215, 0.062, 14, 48), rubber, -1.78, 0.53, -0.05); tyre.rotation.x = Math.PI / 2;
    mesh(g, new T.CylinderGeometry(0.16, 0.16, 0.05, 32), iron, -1.78, 0.53, -0.05); rbox(g, 0.1, 0.07, 0.24, red, -1.78, 0.6, -0.05, 0.02);
  });
})();
