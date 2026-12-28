/* E30 controls: brake hydraulics, parking brake, steering, pedals and clutch. Load after area_bay.js and area_chassis.js.
   Positions are taken from the mod's meshes (tie rod centre bar, gearbox bell, floor and firewall, rear discs,
   steering wheel, brake hoses). Shapes, pipe runs and the sides of the ABS unit, pump and slave cylinder are
   from general E30 layout, not measured from a car. */
(function () {
  'use strict';
  var info = [];
  function def(id, name, group, what) { info.push({ id: 'e30_add_' + id, name: name, group: group, what: what }); }

  def('brake_booster', 'Brake booster', 'Brakes', 'Vacuum drum that multiplies your foot pressure on the brake pedal. A split diaphragm or leaking vacuum hose gives a hard, heavy pedal and can upset the idle.');
  def('brake_master', 'Brake master cylinder', 'Brakes', 'Turns pedal movement into fluid pressure in two separate circuits. Worn seals let the pedal sink slowly or leak fluid down the face of the booster.');
  def('abs_unit', 'ABS hydraulic unit', 'Brakes', 'Pump and solenoid valves that release and reapply brake pressure to stop a wheel locking. A failed relay, pump or wheel sensor signal lights the ABS warning, leaving ordinary braking only.');
  def('brake_pipes_front', 'Brake pipes, front and ABS', 'Brakes', 'Rigid metal lines from the master cylinder through the ABS unit to the front hoses. Corrosion or a damaged flare leaks fluid and lengthens the pedal.');
  def('brake_pipes_rear', 'Brake pipes, rear (with pressure regulator)', 'Brakes', 'Metal line under the floor to the rear hoses, with a valve that limits rear pressure so the rear wheels do not lock first. The pipes rust where road dirt sits on them.');
  def('parkbrake_shoes', 'Parking brake shoes (inside the rear discs)', 'Brakes', 'Small drum brake inside the hat of each rear disc, used only by the handbrake. The linings glaze, wear or break away with age, and the lever then travels too far.');
  def('parkbrake_cables', 'Parking brake cables', 'Brakes', 'Two Bowden cables from the handbrake lever to the rear shoes. They rust and seize inside the sleeve, leaving the brake dragging or not holding.');

  def('steering_rack', 'Power steering rack', 'Suspension and steering', 'Turns the steering wheel movement into side to side movement of the tie rods, with hydraulic assistance. It leaks into the boots from worn seals and can develop play.');
  def('ps_pump', 'Power steering pump and pulley', 'Suspension and steering', 'Belt-driven vane pump that supplies fluid pressure to the steering rack. It whines when low on fluid or worn, and a loose belt squeals on full lock.');
  def('ps_hoses', 'Power steering hoses', 'Suspension and steering', 'Carry fluid between the reservoir, pump and rack. Old hoses sweat and drip at the crimped ends and banjo washers.');
  def('steering_column', 'Steering column', 'Suspension and steering', 'Supports the upper steering shaft from the wheel to the firewall and is built to collapse in a crash. Worn bearings give play or clicking at the wheel.');
  def('steering_joint', 'Steering lower joint', 'Suspension and steering', 'Short jointed shaft from the column down to the rack. A stiff or worn joint gives notchy steering or a free spot around centre.');

  def('pedals', 'Brake and clutch pedals with pedal box', 'Cabin', 'Bracket that carries the brake and clutch pedals and their pushrods. The pivot bushes wear, giving sloppy, squeaking pedals and lost clutch travel.');
  def('throttle_pedal', 'Accelerator pedal and linkage', 'Cabin', 'Floor-hinged pedal that pulls the throttle cable through a lever. Broken bushes or a worn hinge give lost travel, so the throttle may not open fully.');

  def('clutch_disc', 'Clutch disc', 'Driveline', 'Friction disc splined to the gearbox input shaft, clamped against the flywheel. Wear or oil contamination causes slip; tired damper springs rattle or judder.');
  def('pressure_plate', 'Clutch pressure plate', 'Driveline', 'Spring-loaded cover bolted to the flywheel that clamps the clutch disc. Weak or broken diaphragm fingers cause slip, drag or a heavy pedal.');
  def('release_bearing', 'Clutch release bearing and lever', 'Driveline', 'Pushes on the diaphragm fingers when the pedal is pressed. A worn bearing squeals or growls with the pedal down.');
  def('clutch_master', 'Clutch master cylinder', 'Driveline', 'Fed from the brake fluid reservoir, it sends pedal movement to the slave cylinder. A leaking seal wets the driver footwell and the pedal stays down or the gears baulk.');
  def('clutch_slave', 'Clutch slave cylinder and line', 'Driveline', 'Hydraulic cylinder on the gearbox bell housing that works the release lever. A leak or a perished hose gives difficult gear changes and a falling fluid level.');

  function build(T, parts, kit) {
    var V = function (p) { return new T.Vector3(p[0], p[1], p[2]); };
    var M = function (c, r, m) { return kit.material(c, r, m); };
    var black = M(0x0e0f11, 0.4, 0.3), rubber = M(0x1b1b1d, 0.9, 0), alu = M(0xaeb1b4, 0.45, 0.7), cast = M(0x7b7a75, 0.65, 0.45),
      steel = M(0x9da1a6, 0.35, 0.8), dark = M(0x45474a, 0.55, 0.5), pipe = M(0xc0b49a, 0.35, 0.75), brass = M(0xa8843c, 0.4, 0.7),
      lining = M(0x3b302a, 0.95, 0), red = M(0xb02a22, 0.5, 0.2), disc = M(0x5a4a3c, 0.9, 0.1);

    function mesh(g, geo, m, p) { var o = new T.Mesh(geo, m); if (p) o.position.set(p[0], p[1], p[2]); g.add(o); return o; }
    function box(g, m, s, p) { return mesh(g, new T.BoxGeometry(s[0], s[1], s[2]), m, p); }
    function rod(g, m, a, b, r, seg) {
      var A = V(a), d = V(b).sub(A), len = d.length();
      var o = mesh(g, new T.CylinderGeometry(r, r, len, seg || 20), m);
      o.position.copy(A).addScaledVector(d, 0.5);
      o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
      return o;
    }
    function tube(g, m, pts, r) {
      var c = new T.CatmullRomCurve3(pts.map(V), false, 'centripetal');
      mesh(g, new T.TubeGeometry(c, pts.length * 14, r, 8, false), m);
      [pts[0], pts[pts.length - 1]].forEach(function (p) { rod(g, brass, [p[0] - r, p[1], p[2]], [p[0] + r, p[1], p[2]], r * 1.6, 6); });
      return c;
    }
    function torus(g, m, p, R, r, axis, arc, start) {
      var o = mesh(g, new T.TorusGeometry(R, r, 8, 40, arc || Math.PI * 2), m, p);
      if (axis === 'x') o.rotation.y = Math.PI / 2;
      if (start) o.rotateZ(start);
      return o;
    }
    function add(id, obj, explode) { var k = 'e30_add_' + id; kit.add(k, obj); parts[k].explode = V(explode); }
    function G() { return new T.Group(); }

    /* ---- booster and master cylinder: taken out of the bay area's reservoir group, then detailed ---- */
    var booster = G(), master = G(), res = parts.e30_bay_brake_reservoir, BY = 0.55, BZ = -0.36;
    if (res) res.object.children.slice().forEach(function (o) {
      if (Math.abs(o.position.y - BY) > 0.001) return;
      (o.position.x < 1.07 ? booster : master).add(o);
    });
    (window.PARTS || []).forEach(function (p) {
      if (p.id === 'e30_bay_brake_reservoir') p.what = 'Small tank on the brake master cylinder that also feeds the clutch. A low level means worn pads or a leak; old fluid absorbs water and should be changed regularly.';
    });
    torus(booster, dark, [1.03, BY, BZ], 0.092, 0.006, 'x');
    rod(booster, cast, [0.984, BY, BZ], [0.998, BY, BZ], 0.062, 24);
    [[0.055, 0.04], [-0.055, -0.04], [0.055, -0.04], [-0.055, 0.04]].forEach(function (d) {
      rod(booster, steel, [1.06, BY + d[0], BZ + d[1]], [1.072, BY + d[0], BZ + d[1]], 0.008, 6);
    });
    rod(booster, brass, [1.06, BY + 0.045, BZ - 0.04], [1.085, BY + 0.045, BZ - 0.04], 0.012);
    rod(booster, black, [1.085, BY + 0.045, BZ - 0.04], [1.085, BY + 0.08, BZ - 0.04], 0.009);
    add('brake_booster', booster, [0.05, 0.75, -0.55]);

    box(master, alu, [0.012, 0.085, 0.055], [1.068, BY, BZ]);
    [1.092, 1.125].forEach(function (x) { rod(master, brass, [x, BY, BZ - 0.025], [x, BY, BZ - 0.044], 0.009, 6); });
    rod(master, steel, [1.16, BY, BZ], [1.172, BY, BZ], 0.018, 6);
    add('brake_master', master, [0.5, 0.8, -0.5]);

    /* ---- ABS hydraulic unit, ahead of the driver strut tower ---- */
    var abs = G(), ax = 1.39, ay = 0.70, az = -0.525;
    box(abs, alu, [0.085, 0.07, 0.085], [ax, ay - 0.008, az]);
    box(abs, black, [0.09, 0.022, 0.09], [ax, ay + 0.038, az]);
    rod(abs, dark, [ax + 0.042, ay - 0.008, az], [ax + 0.085, ay - 0.008, az], 0.032);
    [-0.028, 0, 0.028].forEach(function (d) { rod(abs, brass, [ax - 0.043, ay + 0.005, az + d], [ax - 0.056, ay + 0.005, az + d], 0.008, 6); });
    [-0.032, 0.032].forEach(function (d) { box(abs, rubber, [0.018, 0.018, 0.018], [ax, ay - 0.05, az + d]); });
    add('abs_unit', abs, [0.45, 0.75, -1.0]);

    /* ---- rigid brake pipes; they end where the flexible hoses of area_chassis start ---- */
    var fp = G();
    tube(fp, pipe, [[1.092, 0.55, -0.404], [1.13, 0.60, -0.45], [1.24, 0.69, -0.47], [1.334, 0.705, -0.497]], 0.0045);
    tube(fp, pipe, [[1.125, 0.55, -0.404], [1.16, 0.575, -0.45], [1.26, 0.67, -0.50], [1.334, 0.705, -0.525]], 0.0045);
    tube(fp, pipe, [[1.334, 0.705, -0.553], [1.30, 0.68, -0.57], [1.285, 0.58, -0.55], [1.27, 0.50, -0.52]], 0.0045);
    tube(fp, pipe, [[1.40, 0.66, -0.47], [1.29, 0.66, -0.43], [1.13, 0.665, -0.46], [1.0, 0.69, -0.44], [0.998, 0.695, -0.1], [0.998, 0.695, 0.3],
      [1.03, 0.68, 0.52], [1.12, 0.63, 0.57], [1.22, 0.56, 0.56], [1.27, 0.50, 0.52]], 0.0045);
    add('brake_pipes_front', fp, [0.3, 1.1, 0]);

    var rp = G();
    tube(rp, pipe, [[1.334, 0.69, -0.57], [1.2, 0.655, -0.60], [1.04, 0.61, -0.59], [0.99, 0.46, -0.56], [0.96, 0.29, -0.53], [0.88, 0.235, -0.50],
      [0.8, 0.198, -0.50], [0.55, 0.200, -0.50], [0.3, 0.202, -0.50], [0.0, 0.238, -0.50], [-0.3, 0.245, -0.50], [-0.55, 0.255, -0.49],
      [-0.75, 0.30, -0.47], [-0.9, 0.355, -0.44], [-0.98, 0.375, -0.37]], 0.0045);
    rod(rp, cast, [-0.98, 0.375, -0.37], [-0.98, 0.375, -0.29], 0.016);
    tube(rp, pipe, [[-0.98, 0.38, -0.37], [-1.04, 0.385, -0.42], [-1.14, 0.37, -0.50]], 0.0045);
    tube(rp, pipe, [[-0.98, 0.38, -0.29], [-1.0, 0.385, -0.1], [-1.0, 0.385, 0.2], [-1.04, 0.385, 0.42], [-1.14, 0.37, 0.50]], 0.0045);
    add('brake_pipes_rear', rp, [-0.2, -0.6, -0.5]);

    /* ---- parking brake shoes inside the rear disc hats (discs: x -1.24, y 0.2805, |z| 0.650 to 0.698) ---- */
    var sh = G(), RX = -1.24, RY = 0.2805;
    [-1, 1].forEach(function (s) {
      var z = s * 0.676;
      [0, Math.PI].forEach(function (mid) {
        var a0 = mid - 1.25;
        var o = mesh(sh, new T.TorusGeometry(0.064, 0.005, 8, 32, 2.5), steel, [RX, RY, z]); o.rotation.z = a0;
        [-0.009, 0, 0.009].forEach(function (d) {
          var l = mesh(sh, new T.TorusGeometry(0.0715, 0.0045, 6, 32, 2.1), lining, [RX, RY, z + d]); l.rotation.z = a0 + 0.2;
        });
      });
      box(sh, dark, [0.026, 0.022, 0.018], [RX, RY + 0.062, z]);
      box(sh, brass, [0.03, 0.012, 0.012], [RX, RY - 0.062, z]);
      [0.047, -0.047].forEach(function (d) { rod(sh, red, [RX - 0.03, RY + d, z], [RX + 0.03, RY + d, z], 0.003, 8); });
    });
    add('parkbrake_shoes', sh, [-0.65, -0.35, 0]);

    /* ---- parking brake cables: from the lever, through the tunnel, to each shoe expander ---- */
    var pc = G();
    box(pc, steel, [0.02, 0.012, 0.055], [-0.17, 0.42, -0.045]);
    [-1, 1].forEach(function (s) {
      tube(pc, black, [[-0.17, 0.42, -0.045 + s * 0.02], [-0.45, 0.40, s * 0.065], [-0.75, 0.395, s * 0.09], [-0.95, 0.385, s * 0.28],
        [-1.06, 0.37, s * 0.45], [-1.17, 0.36, s * 0.57], [-1.235, 0.345, s * 0.655]], 0.006);
    });
    add('parkbrake_cables', pc, [-0.1, -0.85, 0]);

    /* ---- steering rack round the centre bar of the mod's tie rod mesh (x 1.185, y 0.18, |z| up to 0.364) ---- */
    var rk = G(), X = 1.185, Y = 0.18;
    rod(rk, alu, [X, Y, -0.285], [X, Y, 0.285], 0.027);
    [-1, 1].forEach(function (s) {
      for (var i = 0; i < 5; i++) rod(rk, rubber, [X, Y, s * (0.285 + i * 0.013)], [X, Y, s * (0.296 + i * 0.013)], 0.033 - i * 0.0035);
      box(rk, cast, [0.06, 0.05, 0.035], [1.228, Y, s * 0.19]);
      rod(rk, steel, [1.24, Y, s * 0.19], [1.262, Y, s * 0.19], 0.014, 6);
    });
    rod(rk, cast, [1.19, 0.17, -0.235], [1.17, 0.232, -0.235], 0.036);
    rod(rk, steel, [1.17, 0.232, -0.235], [1.155, 0.252, -0.243], 0.011);
    add('steering_rack', rk, [0.4, -0.65, -0.15]);

    /* ---- power steering pump, low on the driver side of the engine ---- */
    var pp = G(), py = 0.30, pz = -0.33;
    rod(pp, alu, [1.41, py, pz], [1.50, py, pz], 0.046);
    rod(pp, cast, [1.50, py, pz], [1.52, py, pz], 0.034);
    rod(pp, steel, [1.52, py, pz], [1.695, py, pz], 0.011);
    rod(pp, black, [1.684, py, pz], [1.708, py, pz], 0.058, 36);
    [1.684, 1.696, 1.708].forEach(function (x) { torus(pp, dark, [x, py, pz], 0.058, 0.004, 'x'); });
    rod(pp, steel, [1.708, py, pz], [1.714, py, pz], 0.014, 6);
    box(pp, cast, [0.05, 0.022, 0.13], [1.455, py - 0.03, -0.27]);
    add('ps_pump', pp, [0.6, -0.15, -0.95]);

    var ph = G();
    tube(ph, rubber, [[1.34, 0.26, -0.30], [1.37, 0.275, -0.32], [1.41, 0.29, -0.33]], 0.011); // end of the reservoir hose in area_bay
    tube(ph, black, [[1.41, 0.325, -0.34], [1.36, 0.32, -0.35], [1.30, 0.29, -0.31], [1.24, 0.255, -0.27], [1.198, 0.215, -0.262]], 0.0085);
    tube(ph, black, [[1.182, 0.222, -0.205], [1.15, 0.27, -0.24], [1.135, 0.36, -0.30], [1.14, 0.48, -0.32], [1.165, 0.575, -0.335]], 0.0085);
    add('ps_hoses', ph, [0.25, 0.15, -1.2]);

    /* ---- column: steering wheel hub (area_trim: 0.385, 0.718, -0.333, raked) to inside the firewall ---- */
    var col = G(), hub = function (t) { return [0.385 + 0.94 * t, 0.718 - 0.34 * t, -0.333]; };
    rod(col, steel, hub(0.07), hub(0.50), 0.011);
    rod(col, black, hub(0.085), hub(0.42), 0.027);
    rod(col, dark, hub(0.09), hub(0.14), 0.036);
    rod(col, dark, hub(0.37), hub(0.42), 0.032);
    box(col, cast, [0.035, 0.018, 0.10], [hub(0.20)[0], hub(0.20)[1] + 0.03, -0.333]);
    add('steering_column', col, [-0.1, 0.95, -0.55]);

    var sj = G(), J1 = hub(0.50), J2 = [1.055, 0.375, -0.295], P = [1.155, 0.252, -0.243];
    rod(sj, steel, J1, J2, 0.011);
    rod(sj, steel, J2, P, 0.011);
    [J1, J2].forEach(function (p) {
      box(sj, cast, [0.03, 0.03, 0.03], p);
      rod(sj, dark, [p[0], p[1], p[2] - 0.022], [p[0], p[1], p[2] + 0.022], 0.007, 10);
    });
    rod(sj, rubber, [0.965, 0.448, -0.314], [0.995, 0.424, -0.308], 0.028); // firewall seal
    add('steering_joint', sj, [0.1, 0.55, -0.9]);

    /* ---- pedals: floor about y 0.272, firewall about x 0.98 ---- */
    var pd = G();
    box(pd, dark, [0.012, 0.13, 0.19], [0.968, 0.535, -0.40]);
    [-0.497, -0.303].forEach(function (z) { box(pd, dark, [0.13, 0.05, 0.006], [0.905, 0.545, z]); });
    rod(pd, steel, [0.88, 0.545, -0.50], [0.88, 0.545, -0.30], 0.008);
    [-0.365, -0.44].forEach(function (z, i) {
      rod(pd, black, [0.88, 0.545, z], [0.835, 0.45, z], 0.010, 10);
      rod(pd, black, [0.835, 0.45, z], [0.80, 0.375, z], 0.010, 10);
      var pad = box(pd, rubber, [0.018, 0.058, i ? 0.052 : 0.062], [0.792, 0.368, z]); pad.rotation.z = -0.45;
    });
    rod(pd, steel, [0.866, 0.515, -0.365], [0.985, BY, -0.36], 0.006, 10); // brake pushrod to the booster
    rod(pd, steel, [0.864, 0.51, -0.44], [0.89, 0.50, -0.44], 0.005, 10);  // clutch pushrod to the master cylinder
    add('pedals', pd, [0.0, 0.25, -1.3]);

    var tp = G();
    var plate = box(tp, black, [0.15, 0.014, 0.055], [0.835, 0.34, -0.215]); plate.rotation.z = 0.83;
    for (var i = -2; i <= 2; i++) { var rib = box(tp, rubber, [0.008, 0.008, 0.05], [0.835 + i * 0.018 - 0.006, 0.347 + i * 0.020, -0.215]); rib.rotation.z = 0.83; }
    rod(tp, steel, [0.783, 0.284, -0.245], [0.783, 0.284, -0.185], 0.007, 10);
    rod(tp, steel, [0.875, 0.382, -0.215], [0.915, 0.49, -0.235], 0.005, 10);
    rod(tp, dark, [0.915, 0.49, -0.235], [0.93, 0.58, -0.262], 0.008, 10);
    rod(tp, dark, [0.93, 0.58, -0.262], [0.875, 0.70, -0.29], 0.007, 10); // lever up to the cable end in area_engine
    rod(tp, steel, [0.93, 0.58, -0.235], [0.93, 0.58, -0.29], 0.007, 10);
    box(tp, dark, [0.045, 0.02, 0.02], [0.955, 0.58, -0.238]);
    add('throttle_pedal', tp, [-0.25, 0.5, -1.1]);

    /* ---- clutch, on the crank axis inside the bell housing (x 0.77 to 0.94); flywheel face expected near x 0.90 ---- */
    var CY = 0.303;
    function around(g, n, r, fn) { for (var k = 0; k < n; k++) { var a = k / n * Math.PI * 2; fn(CY + r * Math.cos(a), r * Math.sin(a), a); } }
    var cd = G();
    torus(cd, disc, [0.894, CY, 0], 0.096, 0.004, 'x');
    var ringG = mesh(cd, new T.CylinderGeometry(0.113, 0.113, 0.008, 48, 1, true), disc, [0.894, CY, 0]); ringG.rotation.z = Math.PI / 2;
    [0.890, 0.898].forEach(function (x) { var f = mesh(cd, new T.RingGeometry(0.076, 0.113, 48), disc, [x, CY, 0]); f.rotation.y = Math.PI / 2; });
    rod(cd, steel, [0.892, CY, 0], [0.896, CY, 0], 0.077, 36);
    rod(cd, dark, [0.878, CY, 0], [0.899, CY, 0], 0.023);
    around(cd, 4, 0.048, function (y, z, a) { var dy = 0.016 * Math.sin(a), dz = 0.016 * Math.cos(a); rod(cd, red, [0.889, y + dy, z - dz], [0.889, y - dy, z + dz], 0.008, 10); });
    add('clutch_disc', cd, [-0.1, 0.95, 0]);

    var pl = G();
    var face = mesh(pl, new T.RingGeometry(0.078, 0.114, 48), steel, [0.886, CY, 0]); face.rotation.y = Math.PI / 2;
    torus(pl, dark, [0.881, CY, 0], 0.114, 0.006, 'x');
    var cone = mesh(pl, new T.CylinderGeometry(0.119, 0.092, 0.020, 48, 1, true), dark, [0.874, CY, 0]); cone.rotation.z = -Math.PI / 2;
    torus(pl, dark, [0.864, CY, 0], 0.092, 0.005, 'x');
    around(pl, 18, 0.060, function (y, z, a) { var f = box(pl, steel, [0.004, 0.064, 0.012], [0.864, y, z]); f.rotation.x = a; });
    around(pl, 6, 0.118, function (y, z) { rod(pl, steel, [0.874, y, z], [0.888, y, z], 0.006, 6); });
    add('pressure_plate', pl, [-0.3, 1.2, 0]);

    var rb = G();
    rod(rb, steel, [0.842, CY, 0], [0.859, CY, 0], 0.036, 32);
    torus(rb, dark, [0.856, CY, 0], 0.029, 0.005, 'x');
    rod(rb, alu, [0.822, CY, 0], [0.842, CY, 0], 0.024);
    [-0.03, 0.03].forEach(function (d) { rod(rb, cast, [0.834, CY + d, 0], [0.832, CY + d, -0.045], 0.007, 10); });
    rod(rb, cast, [0.834, CY - 0.03, 0], [0.834, CY + 0.03, 0], 0.007, 10);
    rod(rb, cast, [0.832, CY - 0.012, -0.045], [0.842, 0.262, -0.147], 0.010, 10);
    rod(rb, cast, [0.832, CY + 0.012, -0.045], [0.842, 0.262, -0.147], 0.007, 10);
    add('release_bearing', rb, [-0.5, 1.45, 0]);

    var cm = G(), cz = -0.44;
    rod(cm, alu, [0.89, 0.50, cz], [0.962, 0.50, cz], 0.019);
    rod(cm, cast, [0.952, 0.50, cz], [0.962, 0.50, cz], 0.032);
    rod(cm, black, [0.878, 0.50, cz], [0.89, 0.50, cz], 0.012);
    rod(cm, brass, [0.925, 0.515, cz], [0.925, 0.535, cz], 0.008, 10);
    tube(cm, rubber, [[0.925, 0.535, cz], [0.95, 0.585, cz], [0.992, 0.655, -0.445], [1.03, 0.662, -0.41], [1.06, 0.635, -0.352]], 0.0065); // feed from the reservoir
    add('clutch_master', cm, [0.1, 0.5, -1.4]);

    var cs = G(), sy = 0.262, sz = -0.147;
    rod(cs, cast, [0.858, sy, sz], [0.92, sy, sz], 0.020);
    box(cs, cast, [0.012, 0.075, 0.03], [0.90, sy, sz + 0.006]);
    rod(cs, steel, [0.842, sy, sz], [0.858, sy, sz], 0.006, 10);
    rod(cs, brass, [0.90, sy - 0.018, sz], [0.90, sy - 0.032, sz], 0.005, 8);
    tube(cs, pipe, [[0.962, 0.50, cz], [0.998, 0.47, -0.45], [1.005, 0.38, -0.40], [0.995, 0.31, -0.30], [0.975, 0.27, -0.21]], 0.0045);
    tube(cs, black, [[0.975, 0.27, -0.21], [0.955, 0.262, -0.175], [0.92, sy, sz]], 0.007);
    add('clutch_slave', cs, [0.0, -0.4, -0.75]);
  }

  window.E30_AREAS.push({ info: info, build: build });
})();
