/* E30 fuel and electrical parts. Placed from the existing mesh bounds and the usual E30 layout; shapes are approximate.
   Frame: +x front, +y up, -z driver. Battery in the right side of the boot, fuel tank under the rear seat. */
(function () {
  'use strict';
  var info = [];
  function def(id, name, group, what) { info.push({ id: 'e30_add_' + id, name: name, group: group, what: what }); }
  var FUEL = 'Fuel and exhaust', ELEC = 'Electrical';

  def('fuel_tank', 'Fuel tank', FUEL, 'Saddle-shaped steel tank under the rear seat, straddling the propshaft. It can rust from outside or inside, and dirt or rust in it blocks the pumps and filter.');
  def('fuel_pump_tank', 'In-tank pump and level sender', FUEL, 'Small pump that feeds the main pump, mounted with the gauge sender under a cover below the rear seat. A dead pump or split hose inside causes noise and fuel starvation, and a worn sender makes the gauge jump.');
  def('fuel_pump_main', 'Main fuel pump', FUEL, 'Electric pump under the floor on the driver side that supplies pressure to the injectors. It whines when wearing out and stops the engine when it fails.');
  def('fuel_filter', 'Fuel filter', FUEL, 'Metal canister next to the main pump that traps dirt before the injectors. A clogged filter causes hesitation and loss of power under load.');
  def('fuel_lines', 'Fuel feed and return lines', FUEL, 'Pipes and hoses that take fuel to the engine and bring the excess back to the tank. Corroded pipes and perished hoses leak and are a fire risk.');
  def('fuel_filler', 'Filler neck and cap', FUEL, 'Carries fuel from the flap on the right rear quarter over the wheel arch to the tank. Rust or cracked hoses cause a fuel smell or leaks when filling.');
  def('fuel_canister', 'Charcoal canister and vent line', FUEL, 'Holds fuel vapour from the tank until the engine draws it in through the purge valve. A saturated canister or split hose causes a fuel smell or rough idle.');

  def('batt', 'Battery', ELEC, 'Sits in the right side of the boot on this car. A tired battery or corroded terminals give slow cranking or a no-start.');
  def('batt_cables', 'Main battery and starter cables', ELEC, 'Heavy positive cable from the boot to the starter and alternator, plus the earth lead at the battery. Corroded or loose ends cause voltage drop, slow cranking and poor charging.');
  def('starter', 'Starter motor', ELEC, 'Electric motor and solenoid that turn the flywheel to start the engine. A click with no cranking points to the solenoid, the motor, the cables or the battery.');
  def('dme', 'DME engine control unit', ELEC, 'Computer behind the glovebox that controls fuel injection and ignition. Water damage, bad plugs or failed solder joints cause no-start or erratic running.');
  def('relays', 'Fuel pump and DME main relays', ELEC, 'Two relays near the fuse box that switch power to the engine computer and fuel pumps. A failing relay causes sudden stalling or a no-start.');
  def('o2sensor', 'Oxygen sensor', ELEC, 'Screwed into the exhaust ahead of the catalyst to tell the DME whether the mixture is rich or lean. An old sensor raises fuel use and upsets emissions.');
  def('cranksensor', 'Crankshaft pulse sensor', ELEC, 'Reads a toothed wheel behind the front crank pulley to give engine speed and position. A failed sensor or damaged lead gives no spark and no injection.');
  def('coolantsensor', 'Coolant temperature sensors', ELEC, 'Sensors at the thermostat housing that report engine temperature to the DME and the gauge. A faulty DME sensor causes hard starting, rich running or poor idle.');

  function build(THREE, parts, kit) {
    var M = kit.material;
    var black = M(0x111113, 0.5, 0.2), rubber = M(0x1b1b1d, 0.9, 0), steel = M(0x8d9095, 0.4, 0.8), zinc = M(0xb4b6b2, 0.45, 0.6),
      tankM = M(0x2b2c2e, 0.6, 0.5), alu = M(0xb9bbb6, 0.5, 0.55), brass = M(0xa8843c, 0.4, 0.7), copper = M(0xb0703c, 0.4, 0.7),
      plastic = M(0x26262a, 0.5, 0.1), white = M(0xd8d8d0, 0.6, 0.05), red = M(0xb8261e, 0.5, 0.1), blue = M(0x2a62b8, 0.5, 0.1),
      orange = M(0xd07a1c, 0.5, 0.1), blueSensor = M(0x2f6db5, 0.45, 0.2);

    function V(a) { return new THREE.Vector3(a[0], a[1], a[2]); }
    function mesh(g, geo, m, p) { var o = new THREE.Mesh(geo, m); if (p) o.position.set(p[0], p[1], p[2]); g.add(o); return o; }
    function box(g, m, s, p) { return mesh(g, new THREE.BoxGeometry(s[0], s[1], s[2]), m, p); }
    function rod(g, m, a, b, r, seg) {
      var A = V(a), d = V(b).sub(A), len = d.length();
      var o = mesh(g, new THREE.CylinderGeometry(r, r, len, seg || 20), m);
      o.position.copy(A).addScaledVector(d, 0.5);
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      return o;
    }
    function tube(g, m, pts, r) {
      var c = new THREE.CatmullRomCurve3(pts.map(V), false, 'centripetal');
      mesh(g, new THREE.TubeGeometry(c, pts.length * 14, r, 10, false), m);
      mesh(g, new THREE.SphereGeometry(r, 10, 8), m, pts[0]);
      mesh(g, new THREE.SphereGeometry(r, 10, 8), m, pts[pts.length - 1]);
    }
    function part(id, explode, fill) {
      var g = new THREE.Group(); fill(g);
      kit.add('e30_add_' + id, g);
      parts['e30_add_' + id].explode = V(explode);
    }

    /* tank: two lobes ahead of the rear subframe, a bridge over the propshaft and a shallow shelf over the subframe.
       Floor underside here is about y 0.38 to 0.43; the exhaust and subframe crown stay below. */
    part('fuel_tank', [-0.15, -0.85, 0], function (g) {
      [-1, 1].forEach(function (s) {
        box(g, tankM, [0.2, 0.15, 0.45], [-0.71, 0.325, s * 0.32]);
        [-0.79, -0.63].forEach(function (x) { box(g, steel, [0.012, 0.154, 0.012], [x, 0.325, s * 0.545]); });
      });
      box(g, tankM, [0.2, 0.052, 0.192], [-0.71, 0.374, 0]);
      box(g, tankM, [0.16, 0.034, 0.96], [-0.89, 0.357, 0]);
      box(g, steel, [0.012, 0.006, 1.09], [-0.71, 0.403, 0]); // weld seam
    });

    part('fuel_pump_tank', [-0.1, 0.75, 0.55], function (g) {
      var x = -0.71, z = 0.34;
      rod(g, zinc, [x, 0.4, z], [x, 0.414, z], 0.062, 32);
      for (var i = 0; i < 6; i++) rod(g, brass, [x + 0.05 * Math.cos(i * 1.047), 0.414, z + 0.05 * Math.sin(i * 1.047)], [x + 0.05 * Math.cos(i * 1.047), 0.42, z + 0.05 * Math.sin(i * 1.047)], 0.006, 6);
      rod(g, plastic, [x, 0.414, z], [x, 0.424, z], 0.024);
      rod(g, steel, [x, 0.4, z], [x, 0.29, z], 0.022);
      rod(g, white, [x, 0.29, z], [x, 0.262, z], 0.032);
      rod(g, steel, [x + 0.04, 0.4, z + 0.02], [x + 0.04, 0.275, z + 0.02], 0.004, 8);
      box(g, brass, [0.035, 0.028, 0.035], [x + 0.04, 0.3, z + 0.02]); // float on the sender
    });

    part('fuel_pump_main', [-0.05, -0.65, -0.55], function (g) {
      rod(g, zinc, [-0.585, 0.212, -0.45], [-0.45, 0.212, -0.45], 0.033);
      rod(g, black, [-0.6, 0.212, -0.45], [-0.585, 0.212, -0.45], 0.026);
      rod(g, black, [-0.45, 0.212, -0.45], [-0.425, 0.212, -0.45], 0.022);
      rod(g, rubber, [-0.545, 0.212, -0.45], [-0.49, 0.212, -0.45], 0.038);
      box(g, black, [0.05, 0.012, 0.035], [-0.517, 0.248, -0.45]);
    });

    part('fuel_filter', [0.1, -0.65, -0.55], function (g) {
      rod(g, alu, [-0.385, 0.212, -0.45], [-0.245, 0.212, -0.45], 0.04);
      rod(g, steel, [-0.245, 0.212, -0.45], [-0.225, 0.212, -0.45], 0.012);
      rod(g, steel, [-0.405, 0.212, -0.45], [-0.385, 0.212, -0.45], 0.012);
      rod(g, black, [-0.34, 0.212, -0.45], [-0.29, 0.212, -0.45], 0.043);
      box(g, black, [0.04, 0.01, 0.03], [-0.315, 0.251, -0.45]);
    });

    part('fuel_lines', [0, -0.55, -0.8], function (g) {
      // feed: tank, main pump, filter, along the floor and up the firewall to the fuel rail hose
      tube(g, rubber, [[-0.71, 0.27, -0.4], [-0.65, 0.22, -0.43], [-0.6, 0.212, -0.45]], 0.008);
      tube(g, rubber, [[-0.425, 0.212, -0.45], [-0.405, 0.212, -0.45]], 0.008);
      tube(g, zinc, [[-0.225, 0.212, -0.45], [-0.18, 0.225, -0.42], [-0.08, 0.24, -0.33], [0.3, 0.238, -0.31], [0.7, 0.232, -0.31],
        [0.93, 0.27, -0.31], [1.0, 0.38, -0.3], [0.99, 0.5, -0.24], [0.9, 0.55, -0.16]], 0.0055);
      // return
      tube(g, zinc, [[-0.66, 0.33, -0.44], [-0.55, 0.245, -0.4], [-0.35, 0.248, -0.34], [-0.08, 0.242, -0.29], [0.3, 0.24, -0.27], [0.7, 0.234, -0.27],
        [0.94, 0.28, -0.27], [1.015, 0.39, -0.26], [1.005, 0.54, -0.2], [0.985, 0.62, -0.12], [1.04, 0.69, -0.085], [1.578, 0.673, -0.072]], 0.0045);
      [0.0, 0.45].forEach(function (x) { box(g, black, [0.022, 0.012, 0.07], [x, 0.248, -0.3]); });
    });

    part('fuel_filler', [-0.35, 0.35, 0.9], function (g) {
      tube(g, tankM, [[-1.68, 0.635, 0.745], [-1.67, 0.635, 0.69], [-1.55, 0.66, 0.66], [-1.38, 0.705, 0.62], [-1.2, 0.71, 0.565],
        [-1.08, 0.66, 0.5], [-0.98, 0.52, 0.45], [-0.93, 0.375, 0.42]], 0.026);
      rod(g, black, [-1.68, 0.635, 0.737], [-1.68, 0.635, 0.766], 0.036);
      box(g, black, [0.052, 0.012, 0.008], [-1.68, 0.635, 0.768]);
      rod(g, rubber, [-1.04, 0.6, 0.475], [-0.99, 0.53, 0.452], 0.032);
      tube(g, rubber, [[-1.66, 0.655, 0.69], [-1.55, 0.695, 0.66], [-1.38, 0.74, 0.62], [-1.2, 0.745, 0.565], [-1.05, 0.66, 0.48], [-0.91, 0.375, 0.38]], 0.007); // breather
    });

    part('fuel_canister', [0.55, -0.25, -0.8], function (g) {
      var x = 1.6, z = -0.47;
      rod(g, black, [x, 0.365, z], [x, 0.495, z], 0.055, 32);
      rod(g, plastic, [x, 0.495, z], [x, 0.51, z], 0.058, 32);
      rod(g, steel, [x, 0.425, z], [x, 0.445, z], 0.059, 32);
      [-0.022, 0.022].forEach(function (d) { rod(g, plastic, [x + d, 0.51, z], [x + d, 0.53, z], 0.008, 10); });
      // purge hose with its valve, up to the throttle body
      tube(g, rubber, [[x - 0.022, 0.528, z], [1.56, 0.56, -0.47], [1.45, 0.575, -0.4], [1.34, 0.63, -0.3], [1.28, 0.648, -0.268]], 0.008);
      rod(g, plastic, [1.492, 0.564, -0.433], [1.45, 0.575, -0.4], 0.018);
      // vapour pipe from the tank
      tube(g, white, [[-0.66, 0.39, -0.5], [-0.55, 0.245, -0.5], [-0.25, 0.246, -0.39], [0.1, 0.244, -0.34], [0.7, 0.238, -0.34], [0.95, 0.29, -0.345],
        [1.04, 0.39, -0.36], [1.22, 0.38, -0.41], [1.45, 0.38, -0.43], [1.54, 0.54, -0.47], [x + 0.022, 0.528, z]], 0.005);
    });

    /* battery on the boot trim (top about y 0.48) */
    part('batt', [-0.75, 0.75, 0.3], function (g) {
      var x = -1.73, z = 0.53;
      box(g, black, [0.29, 0.012, 0.19], [x, 0.49, z]);
      box(g, plastic, [0.27, 0.16, 0.172], [x, 0.576, z]);
      box(g, black, [0.274, 0.022, 0.176], [x, 0.667, z]);
      for (var i = 0; i < 6; i++) rod(g, plastic, [x - 0.1 + i * 0.04, 0.678, z + 0.02], [x - 0.1 + i * 0.04, 0.684, z + 0.02], 0.014, 12);
      rod(g, zinc, [x + 0.095, 0.678, z - 0.05], [x + 0.095, 0.698, z - 0.05], 0.011);
      rod(g, zinc, [x - 0.095, 0.678, z - 0.05], [x - 0.095, 0.698, z - 0.05], 0.01);
      box(g, red, [0.03, 0.002, 0.026], [x + 0.095, 0.679, z - 0.02]);
      box(g, white, [0.11, 0.06, 0.002], [x, 0.585, z - 0.087]);
    });

    part('batt_cables', [0, 0.65, 0.75], function (g) {
      // positive: boot, over the wheel arch, down under the rear seat side, along the right sill, through the firewall
      tube(g, red, [[-1.635, 0.695, 0.48], [-1.56, 0.7, 0.55], [-1.4, 0.73, 0.66], [-1.2, 0.725, 0.67], [-0.95, 0.56, 0.66], [-0.7, 0.45, 0.66],
        [-0.45, 0.285, 0.65], [0.0, 0.272, 0.65], [0.6, 0.272, 0.64], [0.84, 0.34, 0.61], [0.96, 0.52, 0.55], [1.03, 0.66, 0.46],
        [1.0, 0.772, 0.32], [0.995, 0.778, 0.0], [1.0, 0.76, -0.15], [1.02, 0.61, -0.225], [1.07, 0.46, -0.22], [1.105, 0.4, -0.2]], 0.01);
      // starter terminal to the alternator
      tube(g, black, [[1.105, 0.4, -0.2], [1.2, 0.38, -0.225], [1.35, 0.37, -0.24], [1.47, 0.37, -0.245], [1.54, 0.37, -0.21]], 0.008);
      // battery earth to the body
      tube(g, black, [[-1.825, 0.7, 0.48], [-1.88, 0.69, 0.46], [-1.9, 0.59, 0.43], [-1.9, 0.486, 0.42]], 0.009);
      [[-1.635, 0.695, 0.48], [-1.825, 0.695, 0.48]].forEach(function (p) { box(g, brass, [0.028, 0.016, 0.028], p); });
    });

    /* starter: driver side under the intake, nose into the bellhousing */
    part('starter', [0.1, -0.25, -1.0], function (g) {
      rod(g, steel, [0.93, 0.33, -0.172], [0.975, 0.33, -0.172], 0.045);
      rod(g, black, [0.975, 0.33, -0.172], [1.09, 0.33, -0.172], 0.048);
      rod(g, alu, [1.09, 0.33, -0.172], [1.11, 0.33, -0.172], 0.038);
      rod(g, zinc, [0.95, 0.397, -0.184], [1.075, 0.397, -0.184], 0.026);
      rod(g, plastic, [1.075, 0.397, -0.184], [1.095, 0.397, -0.184], 0.022);
      rod(g, copper, [1.095, 0.4, -0.198], [1.11, 0.4, -0.198], 0.006, 8);
    });

    part('dme', [0.05, 0.75, 0.75], function (g) {
      box(g, alu, [0.055, 0.14, 0.2], [0.86, 0.63, 0.43]);
      [-0.05, -0.02, 0.01, 0.04].forEach(function (d) { box(g, steel, [0.004, 0.12, 0.012], [0.831, 0.63, 0.43 + d]); });
      box(g, black, [0.04, 0.045, 0.11], [0.86, 0.5375, 0.43]);
      tube(g, black, [[0.86, 0.52, 0.47], [0.9, 0.5, 0.5], [0.96, 0.52, 0.51], [1.02, 0.66, 0.43]], 0.012);
    });

    part('relays', [0.1, 0.9, -0.55], function (g) {
      box(g, black, [0.085, 0.008, 0.05], [1.045, 0.643, -0.502]);
      [[1.025, orange], [1.067, white]].forEach(function (r) {
        box(g, plastic, [0.036, 0.022, 0.038], [r[0], 0.657, -0.502]);
        box(g, zinc, [0.032, 0.042, 0.034], [r[0], 0.689, -0.502]);
        box(g, r[1], [0.022, 0.003, 0.022], [r[0], 0.7115, -0.502]);
      });
      box(g, steel, [0.012, 0.07, 0.008], [1.045, 0.606, -0.525]);
    });

    /* oxygen sensor: the exhaust pipe runs through about (y 0.212, z 0.19) at x 0.62 */
    part('o2sensor', [0.1, -0.55, 0.6], function (g) {
      rod(g, brass, [0.62, 0.222, 0.211], [0.62, 0.23, 0.228], 0.014, 6);
      rod(g, steel, [0.62, 0.23, 0.228], [0.62, 0.243, 0.258], 0.01);
      rod(g, white, [0.62, 0.243, 0.258], [0.62, 0.249, 0.272], 0.008);
      tube(g, black, [[0.62, 0.249, 0.272], [0.66, 0.25, 0.3], [0.8, 0.245, 0.31], [0.93, 0.28, 0.31], [1.01, 0.38, 0.31], [1.02, 0.55, 0.32], [1.015, 0.62, 0.34]], 0.0045);
      box(g, plastic, [0.025, 0.03, 0.022], [1.015, 0.635, 0.34]);
    });

    /* crank sensor: at the rim of the front pulley (centre about y 0.247, z 0), upper driver side */
    part('cranksensor', [0.75, 0.55, -0.6], function (g) {
      var y = 0.247, a = [1.706, y + 0.066, -0.066], b = [1.706, y + 0.096, -0.096];
      rod(g, black, a, b, 0.012);
      rod(g, steel, [1.706, y + 0.064, -0.064], a, 0.008, 10);
      box(g, zinc, [0.008, 0.02, 0.05], [1.695, y + 0.084, -0.085]);
      tube(g, black, [b, [1.708, 0.39, -0.12], [1.69, 0.48, -0.13], [1.66, 0.56, -0.17], [1.62, 0.6, -0.2]], 0.005);
      box(g, plastic, [0.028, 0.02, 0.022], [1.62, 0.6, -0.2]);
    });

    part('coolantsensor', [0.45, 1.25, 0.3], function (g) {
      [[1.615, blueSensor], [1.645, brass]].forEach(function (s) {
        rod(g, brass, [s[0], 0.684, -0.012], [s[0], 0.697, -0.008], 0.01, 6);
        rod(g, s[1], [s[0], 0.697, -0.008], [s[0], 0.718, -0.002], 0.008, 12);
      });
      box(g, blue, [0.018, 0.014, 0.018], [1.615, 0.724, -0.001]);
      box(g, black, [0.014, 0.01, 0.014], [1.645, 0.722, -0.001]);
    });
  }

  window.E30_AREAS.push({ info: info, build: build });
})();
