/* E30 wheels, tyres, brakes and running gear. Frame: +x front, +y up, -z driver.
   The mod's wheels are resized to 15 inch and moved out to about the factory track; tyres, brakes, hoses and propshaft are added.
   Tyre bottoms sit at y = -0.013. */
(function () {
  'use strict';
  var XF = 1.315, XR = -1.24, YC = 0.2805;   // wheel centres from the mod
  var ZW = 0.705, ZMOD = 0.5465;             // wheel centre plane: new, and as found in the mod
  var SIZE = 0.872, WIDE = 0.82;             // shrink the mod wheel to a 15 inch rim, about 7 inch wide
  var TR = 0.293;                            // 205/50 R15 outside radius

  var CORNERS = [
    { k: 'fr', name: 'front right (passenger)', x: XF, s: 1, wheel: 'e30_wheel_front', front: true },
    { k: 'fl', name: 'front left (driver)', x: XF, s: -1, wheel: 'e30_wheel_front_2', front: true },
    { k: 'rr', name: 'rear right (passenger)', x: XR, s: 1, wheel: 'e30_wheel_rear', front: false },
    { k: 'rl', name: 'rear left (driver)', x: XR, s: -1, wheel: 'e30_wheel_rear_2', front: false }
  ];

  var info = [];
  CORNERS.forEach(function (c) {
    info.push({ id: 'e30_run_tyre_' + c.k, name: 'Tyre, ' + c.name + ' (205/50 R15)', group: 'Running gear',
      what: 'The only contact with the road. Check tread depth, pressure and the date code; uneven inner-edge wear usually points to tired bushings or wrong alignment.' });
    info.push({ id: 'e30_run_disc_' + c.k, name: 'Brake disc, ' + c.name + (c.front ? ' (vented)' : ' (solid)'), group: 'Brakes',
      what: c.front ? 'Vented disc, about 260 x 22 mm on a 325is (check before ordering). Warping or wear below minimum thickness causes pedal pulsing and steering shake under braking.'
        : 'Solid disc, about 258 x 10 mm (check before ordering); the parking brake shoes work inside its centre drum. Discs rust and seize to the hub, and the parking brake loses bite when the shoes are worn or out of adjustment.' });
    info.push({ id: 'e30_run_caliper_' + c.k, name: 'Brake caliper and pads, ' + c.name, group: 'Brakes',
      what: 'Squeezes the pads on to the disc. Sticking guide pins or a seized piston make the car pull to one side and overheat that wheel.' });
    info.push({ id: 'e30_run_hose_' + c.k, name: 'Brake hose, ' + c.name, group: 'Brakes',
      what: 'Flexible line carrying brake fluid to the moving wheel. Old rubber cracks, or swells inside and holds the brake on; replace in pairs and bleed the system.' });
  });
  info.push({ id: 'e30_run_guibo', name: 'Flex disc (guibo)', group: 'Running gear',
    what: 'Rubber coupling between the gearbox and the propshaft. It cracks with age and causes thumps or vibration when taking up drive.' });
  info.push({ id: 'e30_run_propshaft', name: 'Propshaft', group: 'Running gear',
    what: 'Two-piece shaft taking drive from the gearbox to the differential. Worn joints or re-assembly out of balance cause vibration that rises with road speed.' });
  info.push({ id: 'e30_run_centre_bearing', name: 'Propshaft centre bearing', group: 'Running gear',
    what: 'Supports the middle of the propshaft in a rubber mount. The rubber splits or the bearing wears, giving a drone or rumble under the car.' });

  // Better names and notes for the mod's own running gear parts.
  var RENAME = {
    e30_wheel_front: ['Wheel, front right (BBS RS style, 15 in)', 'Silver mesh wheel with polished lip and roundel centre cap. Check for bent rims and use the correct hub-centred fit; four bolts, 4 x 100.'],
    e30_wheel_front_2: ['Wheel, front left (BBS RS style, 15 in)', 'Silver mesh wheel with polished lip and roundel centre cap. Check for bent rims and use the correct hub-centred fit; four bolts, 4 x 100.'],
    e30_wheel_rear: ['Wheel, rear right (BBS RS style, 15 in)', 'Silver mesh wheel with polished lip and roundel centre cap. Check for bent rims and use the correct hub-centred fit; four bolts, 4 x 100.'],
    e30_wheel_rear_2: ['Wheel, rear left (BBS RS style, 15 in)', 'Silver mesh wheel with polished lip and roundel centre cap. Check for bent rims and use the correct hub-centred fit; four bolts, 4 x 100.'],
    e30_strut_f: ['Front struts and springs', 'MacPherson struts that carry the front of the car and damp the springs. Leaking or weak inserts and worn top mounts cause bouncing and knocks.'],
    e30_hub_f: ['Front hubs and steering knuckles', 'Carry the wheel bearings and brake discs. A worn bearing hums and changes note when cornering.'],
    e30_lowerarm_f_a: ['Front lower control arms', 'Locate the bottom of each front wheel. The ball joints wear and cause clunks and wandering.'],
    e30_lowerarm_f_b: ['Front control arm links and bushings', 'The rearward or angled part of the front arm location. The rubber control arm bushings are a very common E30 failure, giving steering shimmy and vague braking.'],
    e30_tierod_f: ['Tie rods', 'Link the steering rack to the front wheels. Worn ends give play in the steering and uneven tyre wear.'],
    e30_swaybar_f: ['Front anti-roll bar', 'Reduces body roll. Worn bushings and end links knock over bumps.'],
    e30_subframe_f: ['Front subframe', 'Carries the front arms, steering rack and engine mounts. Check for cracks around the mounting points on hard-driven cars.'],
    e30_subframe_r: ['Rear subframe', 'Carries the differential and trailing arms. Its large rubber mounts soften with age, giving clunks and a loose rear end.'],
    e30_arm_r: ['Rear trailing arms', 'Semi-trailing arms that locate the rear wheels. Worn arm bushings make the rear steer by itself under power and braking.'],
    e30_hub_r: ['Rear hubs', 'Carry the rear wheel bearings and are driven by the half shafts. A failing bearing hums or growls with speed.'],
    e30_halfshaft_r: ['Rear half shafts (CV axles)', 'Take drive from the differential to the rear wheels. Split boots lose grease and the joint then clicks or vibrates.'],
    e30_diff: ['Differential', 'Splits drive between the rear wheels; many 325is cars have a limited-slip unit (check the tag). Seals leak and worn gears or bearings whine.'],
    e30_coilover_r: ['Rear shock absorbers', 'Damp the rear springs. Worn shocks or broken upper mounts cause knocking and a bouncy rear.'],
    e30_swaybar_r: ['Rear anti-roll bar', 'Reduces body roll at the back. Its links and bushings wear and rattle.'],
    e30_exhaust_dual: ['Exhaust system', 'Takes gases from the manifolds to the twin tips at the rear left. Rusted joints and tired rubber hangers cause blows and rattles.'],
    e30_exhaust_dual_tip_facelift: ['Exhaust rear section and twin tips', 'Rear silencer outlet with two tips on the driver side. Corrosion at the silencer seams is the usual failure.']
  };

  function build(THREE, parts, kit) {
    var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
    var M = kit.material.bind(kit);
    var rubber = M(0x151517, 0.92, 0), tread = M(0x1b1b1d, 0.95, 0), iron = M(0x6e6a66, 0.55, 0.45), dark = M(0x3a3836, 0.8, 0.3),
      cast = M(0x77746c, 0.6, 0.4), pad = M(0x2a2725, 0.9, 0.1), hoseM = M(0x0e0e10, 0.6, 0.1), brass = M(0x9a8a5a, 0.4, 0.6),
      polished = M(0xe6e8ec, 0.18, 0.45), silver = M(0xb2b6bc, 0.38, 0.35), steel = M(0x55585c, 0.45, 0.6),
      blue = M(0x1273c4, 0.35, 0.1), white = M(0xf2f3f4, 0.35, 0.1), black = M(0x101012, 0.4, 0.2);

    (window.PARTS || []).forEach(function (p) {
      var r = RENAME[p.id];
      if (r) { p.name = r[0]; p.what = r[1]; p.group = p.id.indexOf('exhaust') >= 0 ? p.group : 'Running gear'; }
    });

    function mesh(g, m) { return new THREE.Mesh(g, m); }
    // Surface of revolution round the z axis. prof: [[radius, axial]]; radiusAt may cut slots.
    function revolve(prof, n, radiusAt) {
      var pos = [], idx = [], P = prof.length, i, j;
      for (i = 0; i <= n; i++) {
        var a = i / n * Math.PI * 2;
        for (j = 0; j < P; j++) {
          var r = radiusAt ? radiusAt(i % n, j, prof[j][0]) : prof[j][0];
          pos.push(r * Math.cos(a), r * Math.sin(a), prof[j][1]);
        }
      }
      for (i = 0; i < n; i++) for (j = 0; j < P - 1; j++) {
        var q = i * P + j;
        idx.push(q, q + P, q + 1, q + P, q + P + 1, q + 1);
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx); g.computeVertexNormals();
      return g;
    }
    // Closed ring of rectangular section between z0 and z1.
    function ring(r0, r1, z0, z1, m, n) {
      var g = new THREE.Group();
      [[[r0, z0], [r1, z0]], [[r1, z0], [r1, z1]], [[r1, z1], [r0, z1]], [[r0, z1], [r0, z0]]].forEach(function (p) { g.add(mesh(revolve(p, n || 64), m)); });
      return g;
    }
    // Annular sector (angles in radians) from z0 to z1.
    function sector(r0, r1, a0, a1, z0, z1, m) {
      var s = new THREE.Shape();
      s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true);
      var g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 20 });
      g.translate(0, 0, z0);
      return mesh(g, m);
    }
    function disc(r, z, m, sx, sy, a0, len) {
      var c = mesh(new THREE.CircleGeometry(r, 32, a0 || 0, len || Math.PI * 2), m);
      c.position.set(sx || 0, sy || 0, z); return c;
    }
    function rod(a, b, r, m, seg) {
      var d = b.clone().sub(a), c = mesh(new THREE.CylinderGeometry(r, r, d.length(), seg || 14), m);
      c.position.copy(a).addScaledVector(d, 0.5);
      c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
      return c;
    }
    // A corner group: built with +z pointing outboard, then mirrored for the driver side.
    function place(c, z, obj) {
      var g = new THREE.Group();
      obj.position.set(c.x, YC, c.s * z);
      if (c.s < 0) obj.rotation.y = Math.PI, obj.userData.mirror = true;
      g.add(obj); return g;
    }
    function add(id, obj, explode) { kit.add(id, obj); if (explode) parts[id].explode = explode; }

    var TREAD_HALF = 0.086;
    var sideProf = [[0.192, 0.090], [0.206, 0.101], [0.215, 0.107], [0.232, 0.1075], [0.236, 0.110], [0.243, 0.1105], [0.247, 0.108], [0.264, 0.106], [0.278, 0.100], [0.286, 0.094]];
    var treadProf = [[0.286, -0.094], [0.2915, -TREAD_HALF]];
    [-0.052, -0.019, 0.019, 0.052].forEach(function (z) {
      treadProf.push([TR, z - 0.0055], [TR - 0.008, z - 0.0035], [TR - 0.008, z + 0.0035], [TR, z + 0.0055]);
    });
    treadProf.push([0.2915, TREAD_HALF], [0.286, 0.094]);

    CORNERS.forEach(function (c) {
      var out = c.s * ZW;

      // wheel: resize, move out, recolour, new centre cap
      var w = parts[c.wheel];
      if (w) {
        var drop = [];
        w.object.traverse(function (o) {
          if (!o.isMesh) return;
          if (/logo/i.test(o.name)) { drop.push(o); return; }
          o.geometry.translate(-c.x, -YC, -c.s * ZMOD);
          o.geometry.scale(SIZE, SIZE, WIDE);
          o.geometry.translate(c.x, YC, out);
          o.material = /chrom/i.test(o.name) ? polished : silver;
        });
        drop.forEach(function (o) { o.parent.remove(o); });
        var cap = new THREE.Group(), face = 0.088;
        var body = mesh(new THREE.CylinderGeometry(0.034, 0.037, 0.016, 32), silver);
        body.rotation.x = Math.PI / 2; body.position.z = face; cap.add(body);
        cap.add(disc(0.031, face + 0.0085, polished));
        cap.add(disc(0.028, face + 0.0090, black));
        for (var q = 0; q < 4; q++) cap.add(disc(0.020, face + 0.0096, q % 2 ? blue : white, 0, 0, q * Math.PI / 2, Math.PI / 2));
        w.object.add(place(c, ZW, cap));
        w.explode = V(c.x * 0.45, -0.11, c.s * 0.75);
      }

      // tyre
      var t = new THREE.Group();
      t.add(mesh(revolve(sideProf, 120), rubber));
      t.add(mesh(revolve(sideProf.map(function (p) { return [p[0], -p[1]]; }), 120), rubber));
      var tg = revolve(treadProf, 192, function (i, j, r) {
        // short slanted slots in both shoulders
        var left = j < 4 && (i % 6 === 0), right = j > treadProf.length - 5 && (i % 6 === 3);
        return (left || right) ? r - 0.007 : r;
      }).toNonIndexed();
      tg.computeVertexNormals();
      t.add(mesh(tg, tread));
      add('e30_run_tyre_' + c.k, place(c, ZW, t), V(c.x * 0.45, -0.11, c.s * 1.1));

      // brake disc: hat reaches out to the wheel mounting face
      var R = c.front ? 0.130 : 0.129, zd = 0.650, d = new THREE.Group();
      if (c.front) {
        d.add(ring(0.072, R, -0.011, -0.005, iron), ring(0.072, R, 0.005, 0.011, iron));
        for (var v = 0; v < 30; v++) {
          var a = v / 30 * Math.PI * 2, vane = mesh(new THREE.BoxGeometry(0.048, 0.006, 0.010), dark);
          vane.position.set(0.102 * Math.cos(a), 0.102 * Math.sin(a), 0); vane.rotation.z = a; d.add(vane);
        }
      } else d.add(ring(0.084, R, -0.005, 0.005, iron));
      var hr = c.front ? 0.070 : 0.084;
      d.add(ring(hr - 0.006, hr, 0.004, 0.048, dark), ring(0.030, hr, 0.042, 0.048, dark));
      for (var b = 0; b < 4; b++) {
        var ang = Math.PI / 4 + b * Math.PI / 2;
        d.add(disc(0.008, 0.0485, black, 0.050 * Math.cos(ang), 0.050 * Math.sin(ang)));
      }
      add('e30_run_disc_' + c.k, place(c, zd, d), V(c.x * 0.45, -0.11, c.s * 0.42));

      // caliper: front one ahead of the axle, rear one behind it
      var forward = c.front ? 1 : -1;
      var mid = (forward * c.s > 0) ? 0 : Math.PI, span = 0.62;   // local x flips on the mirrored side
      var half = c.front ? 0.011 : 0.005, cal = new THREE.Group();
      cal.add(sector(0.090, 0.136, mid - span, mid + span, -half - 0.032, -half - 0.009, cast));
      cal.add(sector(0.092, 0.136, mid - span * 0.8, mid + span * 0.8, half + 0.009, half + 0.027, cast));
      cal.add(sector(0.133, 0.152, mid - span * 0.75, mid + span * 0.75, -half - 0.030, half + 0.026, cast));
      cal.add(sector(0.093, 0.128, mid - span * 0.82, mid + span * 0.82, -half - 0.009, -half - 0.0005, pad));
      cal.add(sector(0.093, 0.128, mid - span * 0.82, mid + span * 0.82, half + 0.0005, half + 0.009, pad));
      var piston = mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.022, 24), cast);
      piston.rotation.x = Math.PI / 2; piston.position.set(0.112 * Math.cos(mid), 0, -half - 0.040); cal.add(piston);
      add('e30_run_caliper_' + c.k, place(c, zd, cal), V(c.x * 0.45 + forward * 0.25, -0.11, c.s * 0.55));

      // hose from the body to the back of the caliper
      var end = V(c.x + forward * 0.112, YC + 0.012, c.s * (zd - half - 0.052));
      var start = c.front ? V(1.27, 0.50, c.s * 0.52) : V(-1.14, 0.37, c.s * 0.50);
      var path = new THREE.CatmullRomCurve3([start, V((start.x + end.x) / 2, Math.min(start.y, end.y) - 0.02 + (c.front ? 0.08 : 0), c.s * 0.54), V(end.x, end.y + 0.05, c.s * 0.575), end]);
      var hose = new THREE.Group();
      hose.add(mesh(new THREE.TubeGeometry(path, 40, 0.0065, 8), hoseM));
      [[0, 0.02], [0.98, 1]].forEach(function (u) { hose.add(rod(path.getPoint(u[0]), path.getPoint(u[1]), 0.010, brass, 6)); });
      add('e30_run_hose_' + c.k, hose, V(c.x * 0.45, 0.1, c.s * 0.3));
    });

    // propshaft between the gearbox (x 0.32) and the differential (x -1.07)
    var A = V(0.325, 0.305, 0), B = V(-0.24, 0.292, 0), C = V(-1.075, 0.262, 0);
    var g = new THREE.Group();
    var fd = V(0.285, 0.304, 0);
    g.add(rod(A, fd, 0.052, black, 24));
    for (var k = 0; k < 6; k++) {
      var an = k * Math.PI / 3, off = V(0, 0.037 * Math.cos(an), 0.037 * Math.sin(an));
      g.add(rod(V(0.332, 0.305, 0).add(off), V(0.278, 0.304, 0).add(off), 0.008, brass, 6));
    }
    add('e30_run_guibo', g, V(0.15, -0.55, 0));
    var p = new THREE.Group();
    p.add(rod(fd, B, 0.030, steel), rod(B, C, 0.030, steel), rod(V(-0.29, 0.290, 0), V(-0.34, 0.288, 0), 0.042, dark),
      rod(V(-1.04, 0.263, 0), C, 0.046, dark, 8));
    add('e30_run_propshaft', p, V(-0.2, -0.7, 0));
    var cb = new THREE.Group();
    cb.add(rod(V(-0.215, 0.293, 0), V(-0.265, 0.292, 0), 0.050, black, 28), rod(V(-0.212, 0.293, 0), V(-0.268, 0.292, 0), 0.036, steel, 28));
    [-1, 1].forEach(function (s) {
      var ear = mesh(new THREE.BoxGeometry(0.032, 0.012, 0.075), steel);
      ear.position.set(-0.24, 0.325, s * 0.070); cb.add(ear);
    });
    add('e30_run_centre_bearing', cb, V(-0.1, -0.45, 0));
  }

  window.E30_AREAS.push({ info: info, build: build });
})();
