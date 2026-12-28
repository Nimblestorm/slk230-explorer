// SLK Explorer: moving systems (air, fuel, coolant, belts, power path).
// Each entry of window.SLK_FLOWS is data plus a build(THREE) that draws an overlay.
// The viewer (index.html) ghosts the car, highlights parts and drives play / speed / steps.
// Metres. +x front, +y up, +z right. Routes follow the 3D model and, where stated, the workshop
// manual PDF (page numbers are PDF pages). Anything else is marked "Assumed" in its caption.
(function () {
  'use strict';

  var COLD = 0x2f8fff, BOOST = 0xff8a1f, COOLED = 0x10bfc4, EXH = 0xb8603a, FUEL = 0xf0b400,
      HOT = 0xe5392b, WARM = 0xf07b2a, BLUE = 0x2b6fe0, POWER = 0x22b35a, OFF = 0x8a8f99;

  /* ---------------------------------------------------------------- drawing kit */
  function kit(THREE) {
    var group = new THREE.Group();
    group.name = 'flow-overlay';
    var segs = {}, labels = [], spinners = [], extras = [];
    var V = function (p) { return new THREE.Vector3(p[0], p[1], p[2]); };
    var coneGeo = new THREE.ConeGeometry(1, 2.4, 10);
    var UP = new THREE.Vector3(0, 1, 0);

    function mat(color, opacity) {
      return new THREE.MeshStandardMaterial({ color: color, emissive: color, emissiveIntensity: 0.45, roughness: 0.6,
        transparent: opacity < 1, opacity: opacity, depthWrite: opacity >= 1 });
    }
    function mesh(parent, geo, m, p) {
      var o = new THREE.Mesh(geo, m);
      if (p) o.position.set(p[0], p[1], p[2]);
      parent.add(o);
      return o;
    }
    // A route: faint tube plus arrowheads that travel along it.
    function seg(key, pts, color, o) {
      o = o || {};
      var curve = new THREE.CatmullRomCurve3(pts.map(V), false, 'centripetal');
      var len = curve.getLength(), r = o.r || 0.022;
      var tubeM = mat(color, o.alpha === undefined ? 0.32 : o.alpha), arrowM = mat(color, 1);
      var g = new THREE.Group();
      group.add(g);
      mesh(g, new THREE.TubeGeometry(curve, Math.max(12, Math.round(len * 60)), r, 8, false), tubeM);
      var n = Math.max(1, Math.round(len / (o.gap || 0.11))), arrows = [];
      for (var i = 0; i < n; i++) {
        var a = mesh(g, coneGeo, arrowM);
        a.scale.setScalar(o.arrow || Math.max(r * 0.8, 0.014));
        arrows.push(a);
      }
      var s = { key: key, curve: curve, len: len, arrows: arrows, tubeM: tubeM, arrowM: arrowM,
        color: color, alpha: tubeM.opacity, v: o.v === undefined ? 0.22 : o.v, phase: 0, group: g };
      place(s);
      segs[key] = s;
      return s;
    }
    function place(s) {
      var n = s.arrows.length;
      for (var i = 0; i < n; i++) {
        var u = ((i + s.phase) / n) % 1;
        s.curve.getPointAt(u, s.arrows[i].position);
        s.arrows[i].quaternion.setFromUnitVectors(UP, s.curve.getTangentAt(u).normalize());
      }
    }
    // Screen-sized text tag; a selected step shows only the tags it lists.
    // A leading '-' marks a minor tag, left out of the overview on narrow screens.
    function label(text, at, tag) {
      var minor = text.charAt(0) === '-';
      if (minor) text = text.slice(1);
      var c = document.createElement('canvas'), x = c.getContext('2d');
      x.font = '600 34px system-ui, sans-serif';
      c.width = Math.ceil(x.measureText(text).width) + 24; c.height = 48;
      x = c.getContext('2d');
      x.fillStyle = 'rgba(17,19,23,.82)';
      x.fillRect(0, 0, c.width, c.height);
      x.font = '600 34px system-ui, sans-serif';
      x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'center';
      x.fillText(text, c.width / 2, 26);
      var tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false, sizeAttenuation: false }));
      s.position.set(at[0], at[1], at[2]);
      s.center.set(0.5, 0);
      s.renderOrder = 10;
      group.add(s);
      labels.push({ sprite: s, aspect: c.width / c.height, tag: tag, minor: minor });
      return s;
    }
    // A wheel-like marker that visibly turns. axis 'x' or 'z'.
    function wheel(p, R, axis, color, o) {
      o = o || {};
      var holder = new THREE.Group(), rot = new THREE.Group();
      holder.position.set(p[0], p[1], p[2]);
      if (axis === 'z') holder.rotation.y = -Math.PI / 2;   // local x -> world z
      holder.add(rot);
      group.add(holder);
      var m = mat(color, 1), rimG = new THREE.TorusGeometry(R, Math.min(0.008, R * 0.14), 8, 40);
      rimG.rotateY(Math.PI / 2);
      mesh(rot, rimG, m);
      var spokes = o.spokes || 3;
      for (var i = 0; i < spokes; i++) {
        var a = i / spokes * Math.PI * 2;
        var b = mesh(rot, new THREE.BoxGeometry(0.008, R, Math.max(0.008, R * 0.13)), i ? m : mat(0xffffff, 1),
          [0, Math.cos(a) * R / 2, Math.sin(a) * R / 2]);
        b.rotation.x = a;
      }
      mesh(rot, new THREE.SphereGeometry(Math.max(0.009, R * 0.18), 10, 8), m);
      // world axis 'z' maps to the holder's local x with the same sense
      var s = { rot: rot, mats: [m], w: 0, holder: holder };
      spinners.push(s);
      return s;
    }
    // A shaft along x or z with a white stripe so turning is visible.
    function shaft(a, b, r, color) {
      var A = V(a), B = V(b), d = B.clone().sub(A), len = d.length();
      var holder = new THREE.Group(), rot = new THREE.Group();
      holder.position.copy(A).add(B).multiplyScalar(0.5);
      var alongZ = Math.abs(d.z) > Math.abs(d.x);
      var base = new THREE.Vector3(alongZ ? 0 : 1, 0, alongZ ? 1 : 0);
      var dir = d.clone().normalize();
      if (dir.dot(base) < 0) dir.negate();
      var tilt = new THREE.Group();
      tilt.quaternion.setFromUnitVectors(base, dir);
      if (alongZ) holder.rotation.y = 0;
      holder.add(tilt); tilt.add(rot);
      group.add(holder);
      var m = mat(color, 0.9), body = new THREE.CylinderGeometry(r, r, len, 16);
      if (alongZ) body.rotateX(Math.PI / 2); else body.rotateZ(Math.PI / 2);
      mesh(rot, body, m);
      var white = mat(0xffffff, 1);
      for (var i = 0; i < 2; i++) {
        var side = i ? -1 : 1;
        mesh(rot, alongZ ? new THREE.BoxGeometry(r * 0.5, r * 0.35, len * 0.9) : new THREE.BoxGeometry(len * 0.9, r * 0.35, r * 0.5),
          white, [0, side * r, 0]);
      }
      var s = { rot: rot, mats: [m], w: 0, axis: alongZ ? 'z' : 'x' };
      spinners.push(s);
      return s;
    }

    function setColor(s, c) {
      s.tubeM.color.setHex(c); s.tubeM.emissive.setHex(c); s.arrowM.color.setHex(c); s.arrowM.emissive.setHex(c);
    }
    // state(key, variant) -> { on, color, k }.  Returns the frame updater.
    function finish(state, tick) {
      return {
        group: group,
        update: function (dt, o) {
          var step = o.step;
          Object.keys(segs).forEach(function (key) {
            var s = segs[key], st = (state && state(key, o.variant)) || {};
            var on = st.on !== false, lit = !step || !step.segs || step.segs.indexOf(key) >= 0;
            setColor(s, on ? (st.color === undefined ? s.color : st.color) : OFF);
            s.tubeM.opacity = lit ? (on ? s.alpha : 0.16) : 0.07;
            s.arrows.forEach(function (a) { a.visible = on && lit; });
            if (on && dt) {
              s.phase = (s.phase + dt * s.v * (st.k === undefined ? 1 : st.k) / s.len * s.arrows.length) % s.arrows.length;
              place(s);
            }
          });
          if (tick) tick(dt, o);
          spinners.forEach(function (s) {
            if (dt) s.rot.rotation[s.axis || 'x'] += s.w * dt;
          });
          labels.forEach(function (l) {
            l.sprite.visible = step ? !!(step.tags && step.tags.indexOf(l.tag) >= 0) : !(o.narrow && l.minor);
            var h = 17 * o.unit;
            l.sprite.scale.set(h * l.aspect, h, 1);
          });
        },
        // box to frame for a step (or everything)
        box: function (step) {
          var box = new THREE.Box3();
          group.updateMatrixWorld(true);
          if (step && step.at) step.at.forEach(function (p) { box.expandByPoint(V(p)); });
          else if (step && step.segs && step.segs.length) step.segs.forEach(function (k) { if (segs[k]) box.expandByObject(segs[k].group); });
          if (box.isEmpty()) group.children.forEach(function (c) { if (!c.isSprite) box.expandByObject(c); });
          return box;
        }
      };
    }
    return { THREE: THREE, group: group, seg: seg, label: label, wheel: wheel, shaft: shaft, mesh: mesh, mat: mat, finish: finish, segs: segs };
  }

  var flows = [];

  /* ================================================================ 1. air and exhaust */
  var CYL_X = [1.168, 1.069, 0.969, 0.869];          // intake ports, cylinders 1..4, front to back
  var CYL_Y = [0.652, 0.661, 0.670, 0.679];          // port heights (the engine drops toward the front)
  flows.push({
    id: 'air', name: 'Air and exhaust',
    view: { wide: [0.25, 0.85, 0.75], tall: [-0.2, 1, 0] },
    keep: ['mech_air_filter', 'mech_supercharger', 'mech_intake', 'exhaust', 'engine'],
    variants: [{ id: 'boost', label: 'Load: full boost' }, { id: 'light', label: 'Load: light' }],
    overview: 'Filter, supercharger, intercooler behind the front bumper, airflow sensor, throttle, intake manifold, engine, exhaust. Order from manual p. 948 (drawn for 111.944/975; assumed same here). Next walks through it.',
    steps: [
      { text: 'Fresh air is drawn through the duct into the air cleaner on the right side. Cleaner position verified (p. 948). Duct shape assumed.', segs: ['inlet'], parts: ['mech_air_filter'], tags: ['filter'] },
      { text: 'Suction pipe: filtered air goes to the supercharger intake (p. 948, items 75 and 50/1).', segs: ['suction'], parts: ['mech_air_filter', 'mech_supercharger'], tags: ['filter', 'sc'] },
      { text: 'The belt-driven supercharger squeezes the air; it heats up (orange). It has an electromagnetic clutch run by the engine computer (p. 5677).', segs: ['charge'], parts: ['mech_supercharger'], tags: ['sc'] },
      { text: 'Charge air cooler behind the front bumper cools it (teal) (p. 948 item 110/2, p. 5656).', segs: ['charge', 'cooler', 'cooled'], tags: ['ic'] },
      { text: 'Up the left side, past the hot film mass airflow sensor, which on the supercharged engine sits AFTER the cooler (p. 949). Then the throttle. Throttle position assumed.', segs: ['cooled'], parts: ['mech_intake'], tags: ['maf', 'throttle'] },
      { text: 'Intake manifold on the left of the cylinder head splits the air to four cylinders. Fuel is added here by the injectors.', segs: ['plenum', 'r1', 'r2', 'r3', 'r4'], parts: ['mech_intake'], tags: ['manifold'] },
      { text: 'Recirculated air flap (on top of the air cleaner) controls boost: closed = full boost, open = air loops back to the intake side (pp. 5648-5650). Switch "Load" to compare. Pipe route assumed.', segs: ['recirc'], parts: ['mech_air_filter', 'mech_supercharger'], tags: ['flap'] },
      { text: 'Exhaust: manifold on the right, pipe back beside the gearbox, split into two converters side by side, one pipe again, over the left half shaft to the muffler at rear left, tailpipe. Oxygen sensors sit before and after the converter (p. 1089). Pipe route follows underside photos, not measured.', segs: ['x1', 'x2', 'x3', 'x4', 'down', 'cat', 'cat2', 'rear', 'muffler', 'tail'], parts: ['exhaust'], tags: ['cat', 'muffler'] }
    ],
    build: function (THREE) {
      var k = kit(THREE);
      k.seg('inlet', [[1.662,.672,.385],[1.595,.688,.422],[1.565,.692,.45],[1.455,.72,.462]], COLD, { r: 0.03 });
      k.seg('suction', [[1.455,.74,.462],[1.33,.75,.392],[1.295,.745,.372],[1.245,.732,.312],[1.185,.722,.285],[1.138,.695,.275],[1.122,.648,.275],[1.11,.545,.275],[1.11,.45,.275]], COLD, { r: 0.032 });
      k.seg('charge', [[1.19, 0.43, 0.285], [1.21, 0.385, 0.34], [1.25, 0.375, 0.37], [1.42, 0.31, 0.40], [1.62, 0.26, 0.42], [1.73, 0.265, 0.42], [1.795, 0.27, 0.34]], BOOST, { r: 0.03 });
      k.seg('cooler', [[1.795, 0.27, 0.34], [1.795, 0.27, 0.12], [1.795, 0.27, -0.12], [1.795, 0.27, -0.34]], BOOST, { r: 0.04, v: 0.16 });
      k.seg('cooled', [[1.795,.27,-.34],[1.73,.265,-.42],[1.66,.30,-.42],[1.50,.42,-.40],[1.466,.50,-.385],[1.455,.55,-.375],[1.435,.635,-.345],[1.375,.718,-.322],[1.315,.734,-.308],[1.12,.747,-.302],[1.04,.747,-.298],[.985,.745,-.23],[.985,.745,-.155],[.985,.672,-.18]], COOLED, { r: 0.03 });
      k.seg('plenum', [[1.12,.655,-.2],[.985,.655,-.2],[.865,.655,-.2]], COOLED, { r: 0.028, v: 0.14 });
      CYL_X.forEach(function (x, i) {
        var y = CYL_Y[i], ex = x - 0.007, ey = y - 0.064;   // exhaust port, other side of the head
        k.seg('r' + (i + 1), [[x, .668, -.185], [x, .702, -.15], [x, .711, -.1], [x, y, -0.054]], COOLED, { r: 0.016, v: 0.16, gap: 0.08 });
        k.seg('x' + (i + 1), [[ex, ey, 0.175], [ex, ey - 0.014, 0.228], [(ex + 0.90) / 2, 0.50, 0.305], [0.90, 0.405, 0.305]], EXH, { r: 0.018 });
      });
      k.seg('recirc', [[1.25,.488,.328],[1.262,.51,.337],[1.305,.522,.338],[1.37,.557,.32],[1.395,.63,.285],[1.395,.695,.272],[1.375,.726,.28],[1.375,.726,.317]], BOOST, { r: 0.018 });
      k.seg('down', [[0.90, 0.41, 0.305], [0.90, 0.34, 0.305], [0.86, 0.27, 0.295], [0.77, 0.22, 0.265], [0.62, 0.19, 0.247], [0.36, 0.18, 0.255], [0.18, 0.168, 0.17], [0.04, 0.174, 0.072]], EXH, { r: 0.028, gap: 0.14 });
      k.seg('cat', [[0.04, 0.174, 0.072], [-0.045, 0.20, 0.066], [-0.345, 0.20, 0.066], [-0.40, 0.20, 0.058], [-0.52, 0.20, 0]], EXH, { r: 0.045 });
      k.seg('cat2', [[0.14, 0.167, 0.13], [0.06, 0.17, -0.02], [-0.045, 0.20, -0.066], [-0.345, 0.20, -0.066], [-0.40, 0.20, -0.058], [-0.52, 0.20, 0]], EXH, { r: 0.045 });
      k.seg('rear', [[-0.52, 0.20, 0], [-0.72, 0.205, -0.004], [-0.90, 0.245, -0.135], [-0.99, 0.31, -0.17], [-1.08, 0.395, -0.175], [-1.19, 0.42, -0.175], [-1.31, 0.40, -0.20], [-1.42, 0.335, -0.22], [-1.54, 0.30, -0.33]], EXH, { r: 0.026, gap: 0.14 });
      k.seg('muffler', [[-1.54, 0.30, -0.33], [-1.695, 0.336, -0.43], [-1.84, 0.31, -0.40]], EXH, { r: 0.07, v: 0.15 });
      k.seg('tail', [[-1.84, 0.31, -0.40], [-1.875, 0.253, -0.364], [-1.945, 0.249, -0.362]], EXH, { r: 0.028 });
      // charge air cooler body and supercharger rotors
      var rotA = k.shaft([1.11, 0.43, 0.248], [1.27, 0.43, 0.248], 0.024, 0x9aa0a6);
      var rotB = k.shaft([1.11, 0.43, 0.302], [1.27, 0.43, 0.302], 0.024, 0x9aa0a6);
      k.label('Air filter', [1.455, .84, .462], 'filter');
      k.label('Supercharger', [1.19, 0.52, 0.27], 'sc');
      k.label('Intercooler', [1.82, 0.34, 0], 'ic');
      k.label('Airflow sensor', [1.45, 0.66, -0.42], 'maf');
      k.label('-Throttle', [.985, .83, -.19], 'throttle');
      k.label('Intake', [.90, .74, -.21], 'manifold');
      k.label('Recirc flap', [1.375, .83, .317], 'flap');
      k.label('Catalytic conv.', [-0.20, 0.30, 0], 'cat');
      k.label('Muffler', [-1.69, 0.43, -0.43], 'muffler');
      return k.finish(function (key, v) {
        if (key === 'recirc') return { on: v === 'light' };
        if (v === 'light') return { k: 0.45, color: (key === 'charge' || key === 'cooler') ? COOLED : undefined };
        return {};
      }, function (dt, o) {
        var w = (o.variant === 'light' ? 3 : 7);
        rotA.w = w; rotB.w = -w;
      });
    }
  });

  /* ================================================================ 2. fuel */
  flows.push({
    id: 'fuel', name: 'Fuel',
    view: { wide: [0.1, 1, 0.7], tall: [-0.2, 1, 0] },
    keep: ['mech_fuel_tank', 'mech_fuel_pump', 'mech_fuel_lines', 'fuel_rail', 'fuel_injectors', 'fuel_pressure_regulator', 'engine'],
    overview: 'Fuel path: tank behind the seats, pump and filter under the floor just ahead of the rear axle, a supply line forward, fuel rail with four injectors and pressure regulator, and a return line. Injectors fire in order 1-3-4-2 (p. 1544), slowed down enormously.',
    steps: [
      { text: 'Tank, behind the seats above the rear axle. Tank shape and hose route assumed.', segs: ['draw'], parts: ['mech_fuel_tank'], tags: ['tank'] },
      { text: 'Electric fuel pump, in one assembly with the filter on the floor ahead of the rear suspension (pp. 1538, 5556). Side of the car assumed.', segs: ['draw', 'pump'], parts: ['mech_fuel_pump'], tags: ['pump'] },
      { text: 'Fuel filter next to the pump. Parts listings for 1998-2000 show a plain filter; a manual photo (p. 5556) shows one with a built-in regulator. Look at yours.', segs: ['pump'], parts: ['mech_fuel_pump'], tags: ['filter'] },
      { text: 'Supply line under the floor and up the firewall to the engine. Route assumed. There is a pressure pulsation damper in the line after the filter on some cars (p. 5476).', segs: ['supply'], parts: ['mech_fuel_lines'], tags: [] },
      { text: 'Fuel rail feeds four injectors in the intake ports. Each opens briefly in turn: 1 (front), 3, 4, 2.', segs: ['rail', 'i1', 'i2', 'i3', 'i4'], parts: ['fuel_rail', 'fuel_injectors'], tags: ['rail'] },
      { text: 'Pressure regulator on the rail (p. 5461) holds the pressure; spare fuel returns to the tank. Return route assumed.', segs: ['back'], parts: ['fuel_pressure_regulator', 'mech_fuel_lines'], tags: ['reg'] }
    ],
    build: function (THREE) {
      var k = kit(THREE);
      k.seg('draw', [[-1.00,0.55,0.21],[-0.995,0.46,0.22],[-0.95,0.32,0.29],[-0.85,0.223,0.31],[-0.83,0.22,0.33]], FUEL, { r: 0.016 });
      k.seg('pump', [[-0.83,0.22,0.33],[-0.83,0.22,0.53],[-0.79,0.25,0.538],[-0.73,0.235,0.525],[-0.73,0.235,0.345]], FUEL, { r: 0.02 });
      k.seg('supply', [[-0.73,.235,.345],[-0.62,.21,.35],[-0.45,.20,.35],[.35,.19,.35],[.60,.30,.31],[.705,.50,.27],[.70,.64,.22],[.701,.69,.14],[.69,.69,-.05],[.712,.705,-.13],[.765,.742,-.108],[.815,.762,-.072],[.848,.764,-.07]], FUEL, { r: 0.012, gap: 0.13 });
      k.seg('rail', [[.848,.764,-.07],[1.014,.764,-.082],[1.18,.764,-.094]], FUEL, { r: 0.018, v: 0.09, gap: 0.07 });
      k.seg('back', [[1.198,.764,-.132],[1.14,.782,-.126],[.95,.786,-.114],[.83,.787,-.116],[.765,.787,-.128],[.705,.735,-.14],[.675,.715,-.05],[.675,.715,.10],[.705,.66,.25],[.713,.50,.30],[.60,.30,.34],[.35,.19,.38],[-0.45,.20,.38],[-0.66,.215,.375],[-0.80,.275,.312],[-0.95,.46,.28],[-1.00,.55,.16]], FUEL, { r: 0.008, v: 0.14, gap: 0.15 });
      CYL_X.forEach(function (x, i) {
        var iz = [-.093, -.086, -.079, -.071][i];
        k.seg('i' + (i + 1), [[x, .755, iz], [x, .727, iz + .013], [x, .71, iz + .022], [x, .684, iz + .032]], FUEL, { r: 0.01, v: 0.3, gap: 0.04 });
      });
      var sprays = CYL_X.map(function (x) {
        var m = k.mesh(k.group, new THREE.ConeGeometry(0.022, 0.05, 12, 1, true), k.mat(FUEL, 0.75), [x, CYL_Y[CYL_X.indexOf(x)], [-.055, -.048, -.041, -.033][CYL_X.indexOf(x)]]);
        m.rotation.x = -0.75;
        return m;
      });
      k.label('Tank', [-1.01, 0.74, 0], 'tank');
      k.label('Pump', [-0.90, 0.22, 0.62], 'pump');
      k.label('Filter', [-0.66, 0.34, 0.45], 'filter');
      k.label('-Regulator', [0.85, 0.80, -0.16], 'reg');
      k.label('Rail + injectors', [1.03, 0.79, -0.15], 'rail');
      var clock = 0, ORDER = [0, 2, 3, 1];
      return k.finish(function (key) {
        if (key.charAt(0) === 'i') return { on: ORDER[Math.floor(clock) % 4] === +key.charAt(1) - 1 };
        return {};
      }, function (dt) {
        clock += dt * 2;
        var open = ORDER[Math.floor(clock) % 4];
        sprays.forEach(function (s, i) { s.visible = i === open; });
      });
    }
  });

  /* ================================================================ 3. coolant */
  flows.push({
    id: 'coolant', name: 'Coolant',
    view: { wide: [0.55, 0.85, 0.7], tall: [-0.3, 1, 0] },
    keep: ['mech_radiator', 'mech_water_pump', 'mech_thermostat', 'mech_coolant_tank', 'mech_fan', 'engine'],
    variants: [{ id: 'cold', label: 'Thermostat: closed (cold)' }, { id: 'hot', label: 'Thermostat: open (warm)' }],
    overview: 'Coolant loop. Closed: coolant circles inside the engine (and heater) so it warms quickly. Open: it also goes through the radiator. Parts are from the manual; flow directions and hose routes are assumed (the manual PDF has no coolant circuit diagram).',
    steps: [
      { text: 'Water pump at the front of the engine, belt driven (pp. 1582, 3380).', segs: ['block'], parts: ['mech_water_pump'], tags: ['pump'] },
      { text: 'Through the block, up into the cylinder head and forward to the thermostat. Internal passages are a simplification.', segs: ['block'], parts: ['engine'], tags: ['pump', 'stat'] },
      { text: 'Thermostat, in a housing at the front of the cylinder head; it comes as one piece with its cover (p. 3636). Closed: coolant takes the bypass back to the pump. Bypass route assumed.', segs: ['bypass'], parts: ['mech_thermostat'], tags: ['stat'] },
      { text: 'Open: upper hose to the radiator, across it, and back through the lower hose. An electric fan behind it pulls air through (parts catalogue). Whether your car also has a viscous fan (pp. 3478, 3642) is unconfirmed. Switch the thermostat to see the difference.', segs: ['upper', 'rad1', 'rad2', 'rad3', 'lower'], parts: ['mech_radiator', 'mech_fan'], tags: ['rad', 'fan'] },
      { text: 'Heater: from the back of the head through a small electric pump (p. 3390; keeps flow going, also with the engine off), the duo valve that meters the flow (p. 3534), the heater core behind the dashboard (p. 3544), and back to the water pump. Order and hose routes assumed.', segs: ['h1', 'h2', 'h3', 'h4'], parts: ['hvac_aux_pump', 'hvac_duovalve', 'hvac_heater_core'], tags: ['valve', 'core', 'aux'] },
      { text: 'Expansion tank takes up the coolant as it expands. Never open the cap above 90 degrees C (p. 1696). Side of the car and hose routes assumed.', segs: ['tank', 'vent'], parts: ['mech_coolant_tank'], tags: ['tank'] }
    ],
    build: function (THREE) {
      var k = kit(THREE);
      k.seg('block', [[1.30,0.50,0.07],[1.20,0.47,0.10],[1.00,0.48,0.10],[0.85,0.52,0.09],[0.82,0.63,0.03],[0.90,0.67,0.02],[1.10,0.64,0.02],[1.25,0.62,-0.04],[1.318,0.62,-0.095]], WARM, { r: 0.024 });
      k.seg('bypass', [[1.332,0.602,-0.061],[1.343,0.588,-0.04],[1.35,0.552,-0.008],[1.34,0.525,0.02],[1.318,0.515,0.032]], WARM, { r: 0.018, gap: 0.05, v: 0.16 });
      k.seg('upper', [[1.32,0.634,-0.163],[1.35,0.642,-0.208],[1.43,0.65,-0.232],[1.495,0.636,-0.264],[1.548,0.62,-0.284],[1.600,0.615,-0.285],[1.638,0.615,-0.285]], HOT, { r: 0.026 });
      [['rad1', 0.55], ['rad2', 0.45], ['rad3', 0.35]].forEach(function (r, i) {
        k.seg(r[0], [[1.66, 0.615, -0.285], [1.66, r[1], -0.24], [1.66, r[1], 0], [1.66, r[1], 0.24], [1.66, 0.29, 0.285]], [HOT, WARM, BLUE][i], { r: 0.014, v: 0.14 });
      });
      k.seg('lower', [[1.638,0.29,0.285],[1.596,0.29,0.285],[1.545,0.29,0.255],[1.50,0.38,0.19],[1.47,0.51,0.16],[1.42,0.572,0.148],[1.37,0.573,0.142],[1.345,0.548,0.132],[1.34,0.50,0.11],[1.322,0.48,0.092]], BLUE, { r: 0.026 });
      // heater: head rear flange, aux pump, duo valve, core, back to the water pump
      k.seg('h1', [[0.85, 0.65, -0.02], [0.71, 0.652, -0.05], [0.72, 0.788, -0.03], [0.76, 0.788, 0.18], [0.82, 0.74, 0.40], [0.87, 0.66, 0.49], [0.98, 0.62, 0.52]], HOT, { r: 0.016 });
      k.seg('h2', [[0.98, 0.62, 0.52], [0.93, 0.685, 0.52], [0.91, 0.735, 0.49], [0.80, 0.745, 0.42], [0.725, 0.69, 0.38], [0.70, 0.66, 0.29]], HOT, { r: 0.016 });
      k.seg('h3', [[0.70, 0.66, 0.29], [0.62, 0.70, 0.22], [0.615, 0.76, 0.09], [0.585, 0.795, 0.02], [0.52, 0.80, -0.02], [0.40, 0.80, -0.02], [0.398, 0.73, -0.02]], HOT, { r: 0.015 });
      k.seg('h4', [[0.398, 0.69, -0.02], [0.40, 0.80, -0.02], [0.47, 0.81, -0.03], [0.56, 0.825, -0.07], [0.66, 0.78, -0.12], [0.74, 0.815, -0.07], [0.90, 0.815, 0.09], [1.12, 0.73, 0.115], [1.245, 0.60, 0.11], [1.29, 0.535, 0.09]], WARM, { r: 0.015 });
      k.seg('tank', [[1.566,0.718,-0.13],[1.52,0.712,-0.126],[1.47,0.678,-0.118],[1.42,0.658,-0.116],[1.368,0.652,-0.115]], BLUE, { r: 0.012, v: 0.07 });
      k.seg('vent', [[1.600,0.65,-0.29],[1.572,0.672,-0.314],[1.548,0.695,-0.314],[1.55,0.712,-0.303],[1.566,0.718,-0.30]], WARM, { r: 0.008, v: 0.07, gap: 0.08 });
      var pump = k.wheel([1.40, 0.51, 0.055], 0.055, 'x', 0xc9ced6, { spokes: 5 });
      var fan = k.wheel([1.583, 0.45, 0], 0.175, 'x', 0x596070, { spokes: 7 });
      var flap = k.mesh(k.group, new THREE.CylinderGeometry(0.03, 0.03, 0.01, 20), k.mat(0xffffff, 1), [1.318, 0.668, -0.095]);
      k.label('Water pump', [1.40, 0.42, 0.06], 'pump');
      k.label('Thermostat', [1.32, 0.72, -0.095], 'stat');
      k.label('Radiator', [1.658, 0.67, 0.12], 'rad');
      k.label('-Electric fan', [1.578, 0.65, 0.04], 'fan');
      k.label('Heater core', [0.398, 0.83, -0.02], 'core');
      k.label('-Duo valve', [0.70, 0.71, 0.29], 'valve');
      k.label('-Heater pump', [0.98, 0.68, 0.52], 'aux');
      k.label('Expansion tank', [1.63, 0.83, -0.21], 'tank');
      return k.finish(function (key, v) {
        var open = v === 'hot';
        if (/^(upper|rad|lower)/.test(key)) return { on: open };
        if (key === 'bypass') return { on: !open, color: BLUE };
        if (key === 'block') return { color: open ? WARM : BLUE };
        if (/^(h|vent)/.test(key)) return { color: open ? undefined : BLUE };
        return {};
      }, function (dt, o) {
        var open = o.variant === 'hot';
        pump.w = -5;
        fan.w = open ? -9 : 0;
        flap.position.y = open ? 0.695 : 0.668;
        flap.material.color.setHex(open ? HOT : 0xffffff);
        flap.material.emissive.setHex(open ? HOT : 0x777777);
      });
    }
  });

  /* ================================================================ 4. belts */
  // Pulley centres as in model_engine.js (estimated there from the routing drawing, p. 1582). y/z in metres.
  var P = {
    crank: { y: 0.36, z: 0, r: 0.079, name: 'Crankshaft' },
    ac: { y: 0.36, z: -0.25, r: 0.062, name: 'A/C compressor' },
    ps: { y: 0.51, z: -0.25, r: 0.066, name: 'Power steering' },
    wp: { y: 0.51, z: 0.055, r: 0.066, name: 'Water pump' },
    i5: { y: 0.448, z: -0.13, r: 0.05, name: '-Idler 5' },
    alt: { y: 0.27, z: 0.22, r: 0.029, name: 'Alternator' },
    i7: { y: 0.49, z: 0.17, r: 0.034, name: '-Idler 7' },
    i8: { y: 0.37, z: 0.18, r: 0.046, name: '-Idler 8' },
    sc: { y: 0.43, z: 0.275, r: 0.048, name: 'Supercharger' }
  };
  // [pulley, wrap]: wrap +1 = belt's ribbed side (turns with the crank), -1 = back side (turns backwards)
  var BELT1 = [['crank', 1], ['i5', -1], ['wp', 1], ['ps', 1], ['ac', 1]];
  var BELT2 = [['crank', 1], ['i8', -1], ['alt', 1], ['sc', 1], ['i7', -1]];
  // Exact belt line in the front-view plane (u = screen right = -z, v = up).
  function beltPoints(list) {
    var c = list.map(function (e) { var p = P[e[0]]; return { u: -p.z, v: p.y, r: p.r, s: e[1] }; });
    var tan = c.map(function (a, i) {
      var b = c[(i + 1) % c.length];
      var du = b.u - a.u, dv = b.v - a.v, L = Math.hypot(du, dv);
      var th = Math.atan2(dv, du) + Math.asin((b.s * b.r - a.s * a.r) / L);
      var nu = -Math.sin(th), nv = Math.cos(th);
      return { from: [a.u + a.s * a.r * nu, a.v + a.s * a.r * nv], to: [b.u + b.s * b.r * nu, b.v + b.s * b.r * nv] };
    });
    var pts = [];
    c.forEach(function (a, i) {
      var inn = tan[(i + c.length - 1) % c.length].to, out = tan[i].from;
      var t0 = Math.atan2(inn[1] - a.v, inn[0] - a.u), t1 = Math.atan2(out[1] - a.v, out[0] - a.u);
      var sweep = a.s > 0 ? t0 - t1 : t1 - t0;            // clockwise when s = +1
      sweep = ((sweep % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      var n = Math.max(2, Math.ceil(sweep / 0.12));
      for (var j = 0; j <= n; j++) {
        var t = t0 - a.s * sweep * j / n;
        pts.push([a.u + a.r * Math.cos(t), a.v + a.r * Math.sin(t)]);
      }
      var nxt = tan[i].to;
      for (var m = 1; m < 6; m++) pts.push([out[0] + (nxt[0] - out[0]) * m / 6, out[1] + (nxt[1] - out[1]) * m / 6]);
    });
    return pts;
  }
  flows.push({
    id: 'belts', name: 'Drive belts',
    view: { wide: [1, 0.08, 0], tall: [1, 0.08, 0] },
    keep: ['mech_belt_drive', 'mech_water_pump', 'mech_supercharger', 'mech_alternator', 'mech_ps_pump', 'mech_ac_compressor', 'engine'],
    overview: 'Seen from the front of the car (car\'s right side is on your left). Two poly-V belts, routing and pulley order verified (p. 1582). Crankshaft turning clockwise is the usual direction for this engine, assumed. Idlers on the back of a belt turn the other way.',
    steps: [
      { text: 'Belt I: crankshaft, idler 5 (back side), water pump, power steering pump, A/C compressor, back to the crankshaft.', segs: ['belt1'], tags: ['crank', 'i5', 'wp', 'ps', 'ac'], parts: ['mech_water_pump', 'mech_ps_pump', 'mech_ac_compressor'] },
      { text: 'Belt II: crankshaft, idler 8 (back side), alternator, supercharger, idler 7 (back side), back to the crankshaft. Which belt sits further forward is assumed.', segs: ['belt2'], tags: ['crank', 'i8', 'alt', 'sc', 'i7'], parts: ['mech_supercharger', 'mech_alternator'] },
      { text: 'Smaller pulleys spin faster than larger ones for the same belt speed. Pulley sizes and positions are estimated from the drawing, not measured.', segs: ['belt1', 'belt2'], tags: ['crank', 'alt', 'sc', 'ps'] }
    ],
    build: function (THREE) {
      var k = kit(THREE), V_BELT = 0.11, spin = {};
      [['belt1', BELT1, 1.393, 0x22b35a], ['belt2', BELT2, 1.373, 0x2f8fff]].forEach(function (b) {
        var pts = beltPoints(b[1]).map(function (q) { return [b[2], q[1], -q[0]]; });
        pts.push(pts[0]);
        k.seg(b[0], pts, b[3], { r: 0.008, alpha: 0.95, v: V_BELT, gap: 0.075, arrow: 0.016 });
        // white arrows read better against the coloured belt
        k.segs[b[0]].arrowM.color.setHex(b[3]);
        b[1].forEach(function (e) {
          var id = e[0], p = P[id];
          if (spin[id]) return;
          var x = id === 'crank' ? 1.412 : b[2];
          spin[id] = k.wheel([x, p.y, p.z], p.r - 0.007, 'x', p.name.charAt(0) === '-' ? 0x9aa0a6 : 0xd6dae0);
          // positive = front-view clockwise = rotation about -x
          spin[id].w = -e[1] * V_BELT / p.r;
          k.label(p.name, [1.45, p.y + (id === 'alt' ? -p.r - 0.045 : p.r * 0.35), p.z], id);
        });
      });
      return k.finish(null, null);
    }
  });

  /* ================================================================ 5. power path */
  // Gear and final-drive ratios are not in the manual PDF: typical 722.6 values, assumed.
  var RATIO = { g1: 3.93, g2: 2.41, g3: 1.49, g4: 1.0, g5: 0.83, r: -3.1, n: 0 };
  var FINAL = 3.27;
  flows.push({
    id: 'power', name: 'Power to wheels',
    view: { wide: [0.15, 0.75, 1], tall: [-0.12, 1, 0] },
    keep: ['engine', 'flex_plate', 'torque_converter', 'transmission', 'flex_disc_front', 'propshaft_front', 'center_bearing', 'propshaft_rear', 'flex_disc_rear', 'differential', 'axle_shafts'],
    variants: [{ id: 'g1', label: 'Gear: D, 1st' }, { id: 'g2', label: 'Gear: 2nd' }, { id: 'g3', label: 'Gear: 3rd' }, { id: 'g4', label: 'Gear: 4th' }, { id: 'g5', label: 'Gear: 5th' }, { id: 'n', label: 'Gear: N / P' }, { id: 'r', label: 'Gear: Reverse' }],
    overview: 'Engine to wheels on the 722.6 automatic. Order of parts is verified by the car\'s layout; turning directions are the usual ones (engine clockwise from the front) and speeds use assumed typical ratios (1st 3.93, 2nd 2.41, 3rd 1.49, 4th 1.00, 5th 0.83, final drive 3.27). Change gear to see the wheels speed up.',
    steps: [
      { text: 'Crankshaft turns the flex plate, a thin steel disc bolted between the engine and the torque converter. It also carries the starter ring gear.', segs: ['p1'], parts: ['engine', 'flex_plate'], tags: ['crank', 'flex'] },
      { text: 'Torque converter: the engine side throws fluid at the gearbox side, so the car can stand still in gear. A lock-up clutch joins the two in 3rd, 4th and 5th (p. 6034).', segs: ['p1', 'p2'], parts: ['torque_converter'], tags: ['tc'] },
      { text: '722.6 five-speed gearbox reduces or raises the speed. Its inside is not modelled: only input and output turning.', segs: ['p2', 'p3'], parts: ['transmission'], tags: ['gbox'] },
      { text: 'Flex disc, front propshaft, centre bearing, rear propshaft, second flex disc.', segs: ['p4'], parts: ['flex_disc_front', 'propshaft_front', 'center_bearing', 'propshaft_rear', 'flex_disc_rear'], tags: ['flexf', 'cb', 'flexr'] },
      { text: 'Differential turns the drive a right angle, reduces it again, and lets the two rear wheels turn at different speeds in a corner (shown driving straight).', segs: ['p5', 'p6'], parts: ['differential'], tags: ['diff'] },
      { text: 'Half shafts drive the rear wheels. The front wheels are not driven; they just roll.', segs: ['p5', 'p6'], parts: ['axle_shafts'], tags: ['half', 'wheel'] }
    ],
    build: function (THREE) {
      var k = kit(THREE), Y = 0.42;
      var crank = [k.shaft([1.33, 0.365, 0], [0.74, 0.419, 0], 0.024, POWER), k.wheel([1.38, 0.36, 0], 0.075, 'x', POWER)];
      var flex = k.wheel([0.722, Y, 0], 0.155, 'x', POWER, { spokes: 6 });
      var imp = k.wheel([0.690, Y, 0], 0.128, 'x', 0x8fd6a8, { spokes: 12 });
      var turb = k.wheel([0.625, Y - 0.001, 0], 0.112, 'x', 0xf0b400, { spokes: 10 });
      var input = k.shaft([0.62, Y - 0.001, 0], [0.36, 0.406, 0], 0.022, 0xf0b400);
      var out = [k.shaft([0.34, 0.405, 0], [0.04, 0.389, 0], 0.022, POWER),
        k.wheel([0.0, 0.387, 0], 0.07, 'x', POWER),
        k.shaft([-0.02, 0.386, 0], [-0.50, 0.366, 0], 0.028, POWER),
        k.shaft([-0.57, 0.364, 0], [-0.96, 0.338, 0], 0.028, POWER),
        k.wheel([-0.975, 0.338, 0], 0.07, 'x', POWER),
        k.shaft([-0.99, 0.338, 0], [-1.15, 0.336, 0], 0.018, POWER)];
      k.wheel([-0.53, 0.365, 0], 0.052, 'x', 0x9aa0a6);
      var ring = k.wheel([-1.19, 0.335, 0.03], 0.085, 'z', POWER, { spokes: 8 });
      var halves = [k.shaft([-1.19, 0.335, 0.11], [-1.2, 0.31, 0.68], 0.022, POWER),
        k.shaft([-1.19, 0.335, -0.11], [-1.2, 0.31, -0.68], 0.022, POWER)];
      var rears = [k.wheel([-1.2, 0.31, 0.72], 0.27, 'z', POWER, { spokes: 5 }), k.wheel([-1.2, 0.31, -0.72], 0.27, 'z', POWER, { spokes: 5 })];
      k.seg('p1', [[1.30, 0.43, 0], [0.95, 0.47, 0], [0.73, 0.60, 0]], POWER, { r: 0.009 });
      k.seg('p2', [[0.73, 0.60, 0], [0.60, 0.56, 0], [0.45, 0.55, 0]], POWER, { r: 0.009 });
      k.seg('p3', [[0.45, 0.55, 0], [0.20, 0.50, 0], [0.04, 0.47, 0]], POWER, { r: 0.009 });
      k.seg('p4', [[0.04, 0.47, 0], [-0.53, 0.45, 0], [-1.0, 0.43, 0], [-1.19, 0.44, 0]], POWER, { r: 0.009 });
      k.seg('p5', [[-1.19, 0.44, 0], [-1.20, 0.40, 0.35], [-1.20, 0.40, 0.66]], POWER, { r: 0.009 });
      k.seg('p6', [[-1.19, 0.44, 0], [-1.20, 0.40, -0.35], [-1.20, 0.40, -0.66]], POWER, { r: 0.009 });
      k.label('Crankshaft', [1.15, 0.47, 0], 'crank');
      k.label('Flex plate', [0.74, 0.60, 0], 'flex');
      k.label('-Converter', [0.62, 0.22, 0], 'tc');
      k.label('722.6 gearbox', [0.28, 0.56, 0], 'gbox');
      k.label('-Flex disc', [0.0, 0.48, 0], 'flexf');
      k.label('-Centre bearing', [-0.53, 0.46, 0], 'cb');
      k.label('-Flex disc', [-0.975, 0.22, 0], 'flexr');
      k.label('Differential', [-1.25, 0.48, 0], 'diff');
      k.label('-Half shaft', [-1.20, 0.42, -0.42], 'half');
      k.label('Rear wheel', [-1.2, 0.62, 0.74], 'wheel');
      var E = 4;                                         // shown engine speed, rad/s at 1x
      return k.finish(function (key, v) {
        var moving = RATIO[v] !== 0;
        if (key === 'p1' || key === 'p2') return {};
        return { on: moving, k: moving ? Math.min(1.4, 1.3 / Math.abs(RATIO[v])) : 0 };
      }, function (dt, o) {
        var g = o.variant || 'g1', ratio = RATIO[g];
        var lock = g === 'g3' || g === 'g4' || g === 'g5';
        var t = ratio === 0 ? E * 0.85 : E * (lock ? 1 : 0.9);
        var prop = ratio === 0 ? 0 : t / ratio;
        var axle = prop / FINAL;
        // negative x = clockwise seen from the front; negative z = rolling forward
        crank.forEach(function (s) { s.w = -E; });
        flex.w = -E; imp.w = -E; turb.w = -t; input.w = -t;
        out.forEach(function (s) { s.w = -prop; });
        ring.w = -axle;
        halves.forEach(function (s) { s.w = -axle; });
        rears.forEach(function (s) { s.w = -axle; });
      });
    }
  });

  window.SLK_FLOWS = flows;
})();
