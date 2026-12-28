/* E30 bay area: what sits around the engine. Placed by eye from two photos of the car against the mod's
   body shape (strut towers at x 1.20, z +-0.505, top y 0.772; hood underside about 0.80 there). Not measured. */
(function () {
  'use strict';
  var info = [];
  function def(id, name, group, what) { info.push({ id: id, name: name, group: group, what: what }); }

  def('ext_bay_tower_l', 'Strut tower top (driver)', 'Body', 'The painted dome the front strut bolts to, with its nuts and the BMW-schwarz paint label.');
  def('ext_bay_tower_r', 'Strut tower top (passenger)', 'Body', 'The painted dome the front strut bolts to, with its nuts and the orange genuine parts label.');
  def('e30_bay_koni', 'Koni damper adjusters', 'Running gear', 'White knobs on top of the front struts for changing damper stiffness.');
  def('e30_bay_strutbrace', 'Strut brace', 'Running gear', 'Black tube joining the two strut towers. It loops back behind the engine to stiffen the front of the body.');
  def('e30_bay_expansion', 'Coolant expansion tank', 'Cooling', 'White plastic tank with a black cap, where the coolant level is checked and topped up.');
  def('e30_bay_rad_tanks', 'Radiator end tanks', 'Cooling', 'Aluminium tanks on each side of the radiator core.');
  def('e30_bay_hose_upper', 'Upper radiator hose', 'Cooling', 'Carries hot coolant from the front of the engine to the radiator.');
  def('e30_bay_hose_lower', 'Lower radiator hose', 'Cooling', 'Returns cooled coolant from the radiator to the water pump.');
  def('e30_bay_washer', 'Washer bottle', 'Body', 'Holds the windscreen washer fluid. Filled through the round cap.');
  def('e30_bay_fusebox', 'Fuse and relay box', 'Body', 'Fuses and relays under a clear lid, behind the driver strut tower.');
  def('e30_bay_ps_reservoir', 'Power steering reservoir', 'Running gear', 'Round black can with a star shaped cap that holds the power steering fluid.');
  def('e30_bay_brake_reservoir', 'Brake fluid reservoir', 'Brakes', 'Small tank on the brake master cylinder, with the booster drum behind it.');
  def('e30_bay_horn', 'Horn', 'Body', 'Horn mounted near the front driver corner of the engine bay.');
  def('e30_bay_looms', 'Wiring and small hoses', 'Body', 'Wire bundles along the firewall and inner fenders, and the washer and coolant hoses.');
  def('e30_bay_seal', 'Engine bay rubber seal', 'Body', 'Black rubber strip around the bay that the hood closes against.');
  def('e30_bay_cowl', 'Cowl panel and vent grilles', 'Body', 'Black panel between the firewall and windscreen with the slotted air intakes.');
  def('e30_bay_hoodprop', 'Hood prop', 'Body', 'Rod that holds the front hinged hood open, shown folded down along the passenger side.');

  function build(T, parts, kit) {
    var V = function (x, y, z) { return new T.Vector3(x, y, z); };
    var M = function (c, r, m, a) { return kit.material(c, r, m, a); };
    var black = M(0x0c0d0f, 0.35, 0.35), matte = M(0x151517, 0.8, 0.05), rubber = M(0x1b1b1c, 0.92, 0),
      alu = M(0xb9bcc0, 0.4, 0.75), steel = M(0x9a9da1, 0.35, 0.85), brass = M(0xa8843c, 0.4, 0.7), white = M(0xe8e6df, 0.5, 0.05);

    function mesh(g, geo, mat, x, y, z) { var m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); g.add(m); return m; }
    function box(g, sx, sy, sz, mat, x, y, z) { return mesh(g, new T.BoxGeometry(sx, sy, sz), mat, x, y, z); }
    function cyl(g, r, h, mat, x, y, z, seg, r2) { return mesh(g, new T.CylinderGeometry(r, r2 == null ? r : r2, h, seg || 24), mat, x, y, z); }
    function tube(g, pts, r, mat) {
      var c = new T.CatmullRomCurve3(pts.map(function (p) { return V(p[0], p[1], p[2]); }), false, 'centripetal');
      mesh(g, new T.TubeGeometry(c, pts.length * 14, r, 12, false), mat);
      [pts[0], pts[pts.length - 1]].forEach(function (p) { mesh(g, new T.SphereGeometry(r, 10, 8), mat, p[0], p[1], p[2]); });
    }
    function clamp(g, a, b, r) { var m = cyl(g, r, 0.014, steel, a[0], a[1], a[2], 20); m.quaternion.setFromUnitVectors(V(0, 1, 0), V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()); }
    function group(id) { var g = new T.Group(); g.userData.id = id; return g; }
    function add(g) { kit.add(g.userData.id, g); }

    /* height of the existing body and hood, so strips follow them and stay under the closed hood */
    var rc = new T.Raycaster();
    ['ext_body', 'ext_hood'].forEach(function (i) { if (parts[i]) parts[i].object.updateMatrixWorld(true); });
    function hit(id, o, d) { if (!parts[id]) return null; rc.set(o, d); var h = rc.intersectObject(parts[id].object, true); return h.length ? h[0].point : null; }
    function bodyY(x, z, from) { var p = hit('ext_body', V(x, from || 1.0, z), V(0, -1, 0)); return p ? p.y : null; }
    function hoodY(x, z) { var p = hit('ext_hood', V(x, 0.5, z), V(0, 1, 0)); return p ? p.y : null; }
    function under(x, y, z, gap) { var h = hoodY(x, z); return h == null ? y : Math.min(y, h - gap); }

    function label(g, w, h, draw, cx, cz, ux, uz, width, depth) {
      /* a printed label draped over the body surface; (ux,uz) is the direction the text reads */
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
      var tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
      var geo = new T.PlaneGeometry(1, 1, 10, 8), p = geo.attributes.position;
      for (var i = 0; i < p.count; i++) {
        var u = p.getX(i) * width, v = p.getY(i) * depth, x = cx + ux * u + uz * v, z = cz + uz * u - ux * v;
        var y = bodyY(x, z); p.setXYZ(i, x, (y == null ? 0.7 : y) + 0.004, z);
      }
      geo.computeVertexNormals();
      var mat = M(0xffffff, 0.6, 0); mat.map = tex; mat.polygonOffset = true; mat.polygonOffsetFactor = -2;
      mesh(g, geo, mat);
    }

    /* strut towers and adjusters */
    var koni = group('e30_bay_koni');
    [-1, 1].forEach(function (s) {
      var g = group(s < 0 ? 'ext_bay_tower_l' : 'ext_bay_tower_r'), cx = 1.2, cz = s * 0.505;
      cyl(g, 0.08, 0.05, black, cx, 0.748, cz, 40, 0.092);
      cyl(g, 0.048, 0.004, steel, cx, 0.774, cz, 32);
      cyl(g, 0.034, 0.005, brass, cx, 0.776, cz, 32);
      [0.5, 2.6, 4.6].forEach(function (a) {
        var x = cx + 0.065 * Math.cos(a), z = cz + 0.065 * Math.sin(a);
        cyl(g, 0.012, 0.007, steel, x, 0.776, z, 6); cyl(g, 0.0045, 0.012, steel, x, 0.783, z, 8);
      });
      cyl(koni, 0.008, 0.014, steel, cx, 0.782, cz, 10);
      cyl(koni, 0.022, 0.009, white, cx, 0.789, cz, 14);
      for (var k = 0; k < 10; k++) { var a = k * Math.PI / 5; cyl(koni, 0.0045, 0.009, white, cx + 0.022 * Math.cos(a), 0.789, cz + 0.022 * Math.sin(a), 8); }
      box(koni, 0.03, 0.001, 0.007, M(0xb5231d, 0.5, 0), cx, 0.794, cz);
      if (s > 0) label(g, 512, 320, function (c, w, h) {
        c.fillStyle = '#e8781c'; c.fillRect(0, 0, w, h); c.fillStyle = '#141414'; c.textAlign = 'center'; c.font = 'bold 42px sans-serif';
        ['To protect your investment,', 'use', 'genuine BMW parts', 'which are factory tested', 'and approved.'].forEach(function (t, i) { c.fillText(t, w / 2, 62 + i * 56); });
      }, 1.352, 0.525, 1, 0, 0.11, 0.07);
      else label(g, 512, 150, function (c, w, h) {
        c.fillStyle = '#101010'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8d8d8'; c.lineWidth = 6; c.strokeRect(10, 10, w - 20, h - 20);
        c.fillStyle = '#eeeeee'; c.textAlign = 'center'; c.font = 'bold 62px sans-serif'; c.fillText('BMW-schwarz', w / 2, 98);
      }, 1.35, -0.55, -1, 0, 0.11, 0.032);
      add(g);
    });
    add(koni);

    /* strut brace: from each tower back to just ahead of the firewall and across behind the intake */
    var br = group('e30_bay_strutbrace');
    tube(br, [[1.165, 0.779, -0.447], [1.09, 0.788, -0.405], [1.035, 0.803, -0.32], [1.022, 0.81, -0.15], [1.022, 0.81, 0.15],
      [1.035, 0.803, 0.32], [1.09, 0.788, 0.405], [1.165, 0.779, 0.447]], 0.019, black);
    [-1, 1].forEach(function (s) {
      var plate = box(br, 0.07, 0.008, 0.075, black, 1.162, 0.777, s * 0.443); plate.rotation.y = s * 0.7;
      cyl(br, 0.008, 0.008, steel, 1.172, 0.784, s * 0.418, 6); cyl(br, 0.008, 0.008, steel, 1.145, 0.784, s * 0.466, 6);
    });
    add(br);

    /* coolant expansion tank, front driver corner */
    var ex = group('e30_bay_expansion'), milky = M(0xe6e8e2, 0.35, 0.02, 0.88);
    box(ex, 0.2, 0.13, 0.12, milky, 1.675, 0.565, -0.6);
    [-0.055, 0, 0.055].forEach(function (d) { cyl(ex, 0.03, 0.135, milky, 1.675 + d, 0.565, -0.6, 16).scale.z = 2.05; });
    cyl(ex, 0.026, 0.03, milky, 1.635, 0.645, -0.6);
    cyl(ex, 0.042, 0.024, matte, 1.635, 0.668, -0.6, 28);
    box(ex, 0.07, 0.008, 0.013, matte, 1.635, 0.683, -0.6);
    box(ex, 0.026, 0.002, 0.018, M(0xe8c21a, 0.6, 0), 1.635, 0.681, -0.578);
    add(ex);

    /* radiator end tanks and hoses */
    var rt = group('e30_bay_rad_tanks');
    [-1, 1].forEach(function (s) {
      box(rt, 0.078, 0.41, 0.045, alu, 1.77, 0.49, s * 0.344);
      cyl(rt, 0.024, 0.05, alu, 1.755, s < 0 ? 0.66 : 0.33, s * 0.344).rotation.z = Math.PI / 2;
    });
    cyl(rt, 0.014, 0.012, matte, 1.77, 0.701, 0.344);
    add(rt);
    var hu = group('e30_bay_hose_upper'), up = [[1.665, 0.69, -0.045], [1.705, 0.705, -0.11], [1.695, 0.69, -0.21], [1.69, 0.665, -0.29], [1.705, 0.66, -0.338], [1.75, 0.66, -0.344]];
    tube(hu, up, 0.022, rubber); clamp(hu, up[0], up[1], 0.026); clamp(hu, up[4], up[5], 0.026); add(hu);
    var hl = group('e30_bay_hose_lower'), lo = [[1.75, 0.33, 0.344], [1.7, 0.33, 0.33], [1.695, 0.3, 0.23], [1.71, 0.33, 0.13], [1.705, 0.4, 0.07], [1.68, 0.42, 0.04]];
    tube(hl, lo, 0.025, rubber); clamp(hl, lo[0], lo[1], 0.029); clamp(hl, lo[5], lo[4], 0.029); add(hl);

    /* washer bottle, front passenger corner */
    var wb = group('e30_bay_washer'), cream = M(0xd9d7a4, 0.4, 0.02, 0.9);
    var sh = new T.Shape(); /* plan view: (x, z) */
    [[1.53, 0.385], [1.74, 0.385], [1.765, 0.43], [1.765, 0.6], [1.73, 0.63], [1.63, 0.63], [1.585, 0.52], [1.45, 0.47], [1.45, 0.43], [1.53, 0.43]].forEach(function (p, i) { if (i) sh.lineTo(p[0], p[1]); else sh.moveTo(p[0], p[1]); });
    var wg = new T.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.012, bevelSegments: 2 });
    wg.rotateX(Math.PI / 2); mesh(wb, wg, cream, 0, 0.648, 0);
    cyl(wb, 0.027, 0.018, cream, 1.665, 0.669, 0.51);
    cyl(wb, 0.036, 0.012, M(0xcfcb9a, 0.55, 0), 1.665, 0.682, 0.51, 28);
    box(wb, 0.018, 0.006, 0.098, M(0xcfcb9a, 0.55, 0), 1.665, 0.682, 0.51);
    cyl(wb, 0.02, 0.014, matte, 1.465, 0.668, 0.45);
    add(wb);

    /* fuse and relay box, behind the driver tower */
    var fb = group('e30_bay_fusebox'), fx = 1.065, fz = -0.625;
    box(fb, 0.13, 0.12, 0.17, matte, fx, 0.66, fz);
    box(fb, 0.08, 0.07, 0.1, matte, fx - 0.01, 0.575, fz);
    var cols = [0x2a8f3c, 0x2a62b8, 0xd8b820, 0xb8302a, 0x2a62b8, 0x2a8f3c, 0xd07a1c, 0xd8d8d8, 0x2a62b8, 0xb8302a, 0x2a8f3c, 0x8a5a30];
    cols.forEach(function (c, i) {
      var m = M(c, 0.5, 0); box(fb, 0.028, 0.012, 0.008, m, fx + 0.038, 0.726, fz - 0.066 + i * 0.012);
      box(fb, 0.022, 0.01, 0.008, M(cols[(i + 5) % 12], 0.5, 0), fx - 0.044, 0.725, fz - 0.066 + i * 0.012);
    });
    for (var r = 0; r < 4; r++) for (var q = 0; q < 2; q++) box(fb, 0.028, 0.018, 0.028, M(q ? 0x9fb4c4 : 0xc9cbc4, 0.5, 0.1), fx - 0.015 + q * 0.031, 0.729, fz - 0.051 + r * 0.034);
    var lid = M(0xbfe0da, 0.08, 0.1, 0.28);
    box(fb, 0.128, 0.026, 0.168, lid, fx, 0.734, fz);
    [-1, 1].forEach(function (s) { box(fb, 0.132, 0.006, 0.006, matte, fx, 0.722, fz + s * 0.085); box(fb, 0.006, 0.006, 0.172, matte, fx + s * 0.065, 0.722, fz); });
    add(fb);

    /* power steering reservoir */
    var ps = group('e30_bay_ps_reservoir'), px = 1.17, pz = -0.335;
    cyl(ps, 0.052, 0.1, black, px, 0.625, pz, 32);
    cyl(ps, 0.056, 0.012, black, px, 0.678, pz, 32);
    cyl(ps, 0.026, 0.02, matte, px, 0.693, pz);
    for (var k = 0; k < 4; k++) box(ps, 0.068, 0.012, 0.012, matte, px, 0.7, pz).rotation.y = k * Math.PI / 4;
    tube(ps, [[px, 0.575, pz], [1.19, 0.5, -0.34], [1.3, 0.38, -0.36], [1.34, 0.26, -0.3]], 0.011, rubber);
    add(ps);

    /* brake fluid reservoir, master cylinder and booster */
    var bk = group('e30_bay_brake_reservoir'), bz = -0.36;
    cyl(bk, 0.092, 0.065, black, 1.03, 0.55, bz, 32).rotation.z = Math.PI / 2;
    cyl(bk, 0.028, 0.11, alu, 1.105, 0.55, bz).rotation.z = Math.PI / 2;
    var fluid = M(0xd8cfa8, 0.3, 0, 0.85);
    box(bk, 0.09, 0.048, 0.07, fluid, 1.075, 0.628, bz + 0.04);
    cyl(bk, 0.008, 0.04, matte, 1.09, 0.59, bz + 0.015);
    cyl(bk, 0.026, 0.018, matte, 1.07, 0.66, bz + 0.04);
    cyl(bk, 0.012, 0.01, matte, 1.07, 0.673, bz + 0.04);
    add(bk);

    /* horn */
    var hn = group('e30_bay_horn'), hx = 1.49, hz = -0.6;
    cyl(hn, 0.038, 0.035, matte, hx, 0.66, hz, 28);
    mesh(hn, new T.TorusGeometry(0.031, 0.007, 8, 28), black, hx, 0.679, hz).rotation.x = Math.PI / 2;
    cyl(hn, 0.012, 0.01, black, hx, 0.681, hz);
    box(hn, 0.02, 0.07, 0.03, steel, hx, 0.615, hz);
    add(hn);

    /* wiring looms and small hoses */
    var lm = group('e30_bay_looms');
    [-1, 1].forEach(function (s) {
      var pts = [];
      [1.02, 1.1, 1.2, 1.32, 1.44, 1.56, 1.68, 1.78].forEach(function (x, i) {
        var z = s * (0.665 + (i % 2) * 0.006), y = bodyY(x, z, 0.82);
        if (y != null) pts.push([x, under(x, y + 0.012, z, 0.022), z]);
      });
      if (pts.length > 1) { tube(lm, pts, 0.009, rubber); tube(lm, pts.map(function (p, i) { return [p[0], p[1] - 0.004, p[2] - s * (0.016 + (i % 3) * 0.004)]; }), 0.005, matte); }
    });
    tube(lm, [[1.02, 0.73, -0.66], [1.012, 0.745, -0.45], [1.008, 0.72, -0.2], [1.01, 0.75, 0.1], [1.008, 0.72, 0.35], [1.02, 0.745, 0.66]], 0.011, rubber);
    tube(lm, [[1.012, 0.69, -0.55], [1.008, 0.66, -0.2], [1.012, 0.69, 0.2], [1.01, 0.66, 0.55]], 0.007, matte);
    tube(lm, [[1.09, 0.6, -0.63], [1.14, 0.55, -0.6], [1.2, 0.62, -0.63], [1.32, 0.66, -0.655]], 0.008, matte);
    tube(lm, [[1.465, 0.675, 0.45], [1.43, 0.7, 0.55], [1.36, 0.745, 0.62], [1.2, 0.75, 0.64], [1.04, 0.745, 0.62]], 0.0045, matte);
    tube(lm, [[1.6, 0.655, -0.6], [1.6, 0.69, -0.52], [1.68, 0.7, -0.4], [1.765, 0.704, -0.3], [1.77, 0.702, 0.34]], 0.008, rubber);
    tube(lm, [[1.49, 0.64, -0.6], [1.46, 0.6, -0.63], [1.36, 0.69, -0.655]], 0.004, M(0xa02820, 0.6, 0));
    add(lm);

    /* rubber seal: along the sides, the top of the firewall and the radiator support */
    var seal = group('e30_bay_seal'), side = {}, wall = [];
    [-1, 1].forEach(function (s) {
      var pts = [];
      [0.93, 1.02, 1.12, 1.22, 1.32, 1.42, 1.52, 1.62, 1.72, 1.8, 1.86].forEach(function (x) {
        var z = s * 0.69, y = bodyY(x, z, 0.83);
        if (y == null || y < 0.66) y = 0.815 - (x - 0.93) * 0.14;
        pts.push([x, under(x, y, z, 0.016), z]);
      });
      side[s] = pts; tube(seal, pts, 0.011, rubber);
    });
    [-0.66, -0.55, -0.4, -0.2, 0, 0.2, 0.4, 0.55, 0.66].forEach(function (z) {
      var p = hit('ext_body', V(1.1, 0.8, z), V(-1, 0, 0)), x = p ? p.x + 0.006 : 0.98;
      wall.push([x, under(x, 0.815, z, 0.018), z]);
    });
    tube(seal, [side[-1][0]].concat(wall, [side[1][0]]), 0.011, rubber);
    var front = [-0.66, -0.45, -0.2, 0, 0.2, 0.45, 0.66].map(function (z) { return [1.86, under(1.86, 0.678, z, 0.022), z]; });
    tube(seal, [side[-1][10]].concat(front, [side[1][10]]), 0.01, rubber);
    add(seal);

    /* cowl: a strip from the windscreen lip down to the firewall top, with slotted grilles */
    var cw = group('e30_bay_cowl'), zs = [], i, lip = [], low = [];
    for (i = 0; i <= 26; i++) zs.push(-0.65 + i * 0.05);
    zs.forEach(function (z) {
      var x, y, lx = 0.86, ly = 0.855;
      for (x = 0.93; x >= 0.74; x -= 0.005) { y = bodyY(x, z, 0.92); if (y != null && y > 0.8) { lx = x; ly = y; break; } }
      var p = hit('ext_body', V(1.1, 0.79, z), V(-1, 0, 0)), wx = p ? p.x : 0.975;
      lip.push([lx, under(lx, ly, z, 0.006), z]); low.push([wx, under(wx, 0.805, z, 0.02), z]);
    });
    var pos = [], idx = [];
    zs.forEach(function (z, i) { pos.push(lip[i][0], lip[i][1], z, low[i][0], low[i][1], z); if (i) { var a = 2 * i - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    var cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); cg.setIndex(idx); cg.computeVertexNormals();
    mesh(cw, cg, matte);
    var slot = M(0x020202, 1, 0), rim = M(0x26272a, 0.6, 0.15);
    function onCowl(f, z, lift) {
      var k = Math.max(0, Math.min(25.999, (z + 0.65) / 0.05)), a = Math.floor(k), t = k - a;
      function mix(r, j) { return r[a][j] + (r[a + 1][j] - r[a][j]) * t; }
      return [mix(lip, 0) + (mix(low, 0) - mix(lip, 0)) * f, mix(lip, 1) + (mix(low, 1) - mix(lip, 1)) * f + lift, z];
    }
    [-0.5, 0.5].forEach(function (zc) {
      var j;
      for (j = 0; j <= 12; j++) { var z = zc - 0.108 + j * 0.018; tube(cw, [onCowl(0.14, z, 0.002), onCowl(0.5, z, 0.002), onCowl(0.86, z, 0.002)], 0.0042, rim); }
      for (j = 0; j < 12; j++) { var z2 = zc - 0.099 + j * 0.018; tube(cw, [onCowl(0.14, z2, 0.0005), onCowl(0.5, z2, 0.0005), onCowl(0.86, z2, 0.0005)], 0.0028, slot); }
      [0.14, 0.5, 0.86].forEach(function (f) { tube(cw, [onCowl(f, zc - 0.11, 0.003), onCowl(f, zc, 0.003), onCowl(f, zc + 0.11, 0.003)], 0.0045, rim); });
    });
    add(cw);

    /* hood prop, stowed */
    var hp = group('e30_bay_hoodprop'), rod = [];
    [1.82, 1.66, 1.5, 1.36].forEach(function (x) { var z = 0.628, y = 0.7 + (1.82 - x) * 0.1; rod.push([x, under(x, y, z, 0.02), z]); });
    tube(hp, rod, 0.007, black);
    cyl(hp, 0.012, 0.028, matte, rod[0][0], rod[0][1] - 0.008, rod[0][2]);
    cyl(hp, 0.011, 0.02, steel, rod[3][0], rod[3][1], rod[3][2]).rotation.x = Math.PI / 2;
    add(hp);
  }

  info.push({ id: 'e30_bay_coil', name: 'Ignition coil', group: 'Electrical',
    what: 'Steps battery voltage up to fire the spark plugs; its thick lead runs to the distributor. A cracked or failing coil gives no spark or a misfire when hot.' });
  function coil(THREE, parts, kit) {
    var g = new THREE.Group(), black = kit.material(0x141416, 0.5, 0.2), steel = kit.material(0x8d9095, 0.4, 0.8);
    function cyl(r, h, mat, y) { var m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 20), mat); m.position.set(1.41, y, 0.37); g.add(m); }
    cyl(0.03, 0.12, black, 0.62); cyl(0.033, 0.022, steel, 0.615); cyl(0.014, 0.04, black, 0.695);
    var lead = new THREE.CatmullRomCurve3([[1.41, 0.712, 0.37], [1.45, 0.75, 0.33], [1.56, 0.745, 0.22], [1.664, 0.64, 0.11]].map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(lead, 40, 0.008, 8), black));
    kit.add('e30_bay_coil', g);
  }
  window.E30_AREAS.push({ info: info, build: function (THREE, parts, kit) { build(THREE, parts, kit); coil(THREE, parts, kit); } });
})();
