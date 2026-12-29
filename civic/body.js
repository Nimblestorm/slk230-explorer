/* 2007 Honda Civic Hybrid sedan: shared helpers, body shell, glass, lights, wheels.
   Outline traced from a three-view drawing of the eighth generation sedan (getoutlines.com 4976) and checked against
   published US dimensions (wheelbase 2.70 m, width 1.75 m, height 1.43 m). Shapes are approximate, not measured parts.
   Frame: metres, +x front, +y up, +z passenger side (driver is -z); origin midway between the axles, ground at y=0.
   Other files add to it with window.CIVIC_AREAS.push(function (kit) {}). */
(function () {
  'use strict';
  window.PARTS = [];
  window.CIVIC_AREAS = [];
  var builders = [];

  window.CIVIC_DEF = function (id, name, group, what, extra) {
    var p = { id: id, name: name, group: group, what: what };
    for (var k in extra || {}) p[k] = extra[k];
    window.PARTS.push(p);
  };
  var def = window.CIVIC_DEF;

  /* ---------- body cards ---------- */
  def('cv_bumper_f', 'Front bumper cover', 'Body', 'Painted plastic cover over the impact bar. Clips and the lower edge take damage from kerbs.');
  def('cv_bumper_r', 'Rear bumper cover', 'Body', 'Painted plastic cover over the rear impact bar.');
  def('cv_hood', 'Hood', 'Body', 'Hinged at the back by the windshield and held up with a prop rod.');
  def('cv_trunk', 'Trunk lid with lip spoiler', 'Body', 'The hybrid has its own lip spoiler. A sagging lid points to weak torsion bars.');
  def('cv_roof', 'Roof and pillars', 'Body', 'Welded body shell. The A pillars are unusually thin and raked on this generation.');
  def('cv_cowl', 'Cowl cover', 'Body', 'Plastic grille below the windshield. Leaves block the drains under it and let water into the cabin air intake.');
  def('cv_windshield', 'Windshield', 'Glass', 'Laminated glass, steeply raked. Chips spread quickly on a long shallow screen.');
  def('cv_rearglass', 'Rear window', 'Glass', 'Heated glass. A dead defroster line can be repaired with conductive paint.');
  def('cv_grille', 'Front grille and badge', 'Body', 'Slim upper grille with the H badge.');
  def('cv_intake_lower', 'Lower air intake grille', 'Body', 'Feeds air to the condenser and radiator. Check for leaves and road debris behind it.');
  def('cv_sill_l', 'Sill (rocker), driver side', 'Body', 'Structural box under the doors and a jacking point. Check for rust and crushed seams.');
  def('cv_sill_r', 'Sill (rocker), passenger side', 'Body', 'Structural box under the doors and a jacking point. Check for rust and crushed seams.');
  [['l', 'driver', 'Driver'], ['r', 'passenger', 'Passenger']].forEach(function (s) {
    var k = s[0], side = s[1] + ' side';
    def('cv_fender_' + k, 'Front fender, ' + side, 'Body', 'Bolted-on panel, replaceable without welding.');
    def('cv_quarter_' + k, 'Rear quarter panel, ' + side, 'Body', 'Welded to the shell. The wheel arch lip is where rust usually starts.');
    def('cv_door_f' + k, s[2] + ' front door', 'Body', 'Shell with window regulator, lock and speaker inside.');
    def('cv_door_r' + k, s[2] + ' rear door', 'Body', 'Shell with window regulator, lock and speaker inside.');
    def('cv_glass_f' + k, 'Front door glass, ' + side, 'Glass', 'Tempered side window raised by the regulator in the door.');
    def('cv_glass_r' + k, 'Rear door glass, ' + side, 'Glass', 'Tempered side window raised by the regulator in the door.');
    def('cv_qglass_' + k, 'Rear quarter window, ' + side, 'Glass', 'Small fixed window behind the rear door.');
    def('cv_headlight_' + k, 'Headlight, ' + side, 'Electrical', 'Halogen headlamp with turn signal. Lenses haze with age and can usually be polished.');
    def('cv_taillight_' + k, 'Tail light, ' + side, 'Electrical', 'Brake, tail, turn and reverse lamps. A cracked lens or bad gasket lets water into the trunk.');
    def('cv_mirror_' + k, 'Door mirror, ' + side, 'Body', 'Power mirror with its own glass and motor.');
    def('cv_handle_f' + k, 'Front door handle, ' + side, 'Body', 'Outside handle linked to the latch by a rod or cable.');
    def('cv_handle_r' + k, 'Rear door handle, ' + side, 'Body', 'Outside handle linked to the latch by a rod or cable.');
  });
  def('cv_fuel_door', 'Fuel filler door', 'Fuel', 'On the driver side. Opened by the lever on the floor beside the driver seat.');
  def('cv_badge_hybrid', 'Hybrid badge', 'Body', 'Rear badge that marks the IMA hybrid model.');
  ['fl', 'fr', 'rl', 'rr'].forEach(function (k) {
    var n = { fl: 'front driver', fr: 'front passenger', rl: 'rear driver', rr: 'rear passenger' }[k];
    def('cv_wheel_' + k, 'Wheel and tire, ' + n, 'Wheels', '15 inch hybrid aero wheel with a 195/65R15 tire. Low rolling resistance tires matter for fuel economy; check pressures monthly.');
  });

  window.buildModel = function (T) {
    var parts = {};
    var V = function (x, y, z) { return new T.Vector3(x, y, z); };
    function M(c, r, m, a) {
      var mat = new T.MeshStandardMaterial({ roughness: r == null ? 0.6 : r, metalness: m == null ? 0.2 : m, side: T.DoubleSide,
        transparent: a < 1, opacity: a == null ? 1 : a, depthWrite: !(a < 1) });
      mat.color.set(c); return mat;
    }
    function part(id, explode) {
      if (!parts[id]) parts[id] = { object: new T.Group(), explode: V(0, 0.5, 0) };
      if (explode) parts[id].explode = V(explode[0], explode[1], explode[2]);
      return parts[id].object;
    }
    function mesh(g, geo, mat, x, y, z) { var m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); g.add(m); return m; }
    function box(g, sx, sy, sz, mat, x, y, z) { return mesh(g, new T.BoxGeometry(sx, sy, sz), mat, x, y, z); }
    /* box with rounded edges, for anything that should not look like a brick */
    function rbox(g, sx, sy, sz, mat, x, y, z, r) {
      r = Math.min(r == null ? 0.02 : r, sx / 2.2, sy / 2.2, sz / 2.2);
      var s = new T.Shape(), w = sx / 2 - r, h = sy / 2 - r;
      s.moveTo(-w, -sy / 2); s.lineTo(w, -sy / 2); s.quadraticCurveTo(sx / 2, -sy / 2, sx / 2, -h); s.lineTo(sx / 2, h);
      s.quadraticCurveTo(sx / 2, sy / 2, w, sy / 2); s.lineTo(-w, sy / 2); s.quadraticCurveTo(-sx / 2, sy / 2, -sx / 2, h);
      s.lineTo(-sx / 2, -h); s.quadraticCurveTo(-sx / 2, -sy / 2, -w, -sy / 2);
      var geo = new T.ExtrudeGeometry(s, { depth: sz - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.6, bevelOffset: -r * 0.6, bevelSegments: 2, curveSegments: 4 });
      geo.translate(0, 0, -(sz - 2 * r) / 2);
      return mesh(g, geo, mat, x, y, z);
    }
    function rod(g, mat, a, b, r, seg) {
      var d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      var m = mesh(g, new T.CylinderGeometry(r, r, d.length(), seg || 20), mat, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m;
    }
    function tube(g, mat, pts, r) {
      var c = new T.CatmullRomCurve3(pts.map(function (p) { return V(p[0], p[1], p[2]); }), false, 'centripetal');
      return mesh(g, new T.TubeGeometry(c, pts.length * 14, r, 10, false), mat);
    }

    /* ---------- body surface ---------- */
    function curve(pts) { // pts ordered by rising x
      return function (x) {
        if (x <= pts[0][0]) return pts[0][1];
        for (var i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
          var a = pts[i - 1], b = pts[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
        }
        return pts[pts.length - 1][1];
      };
    }
    var NOSE = 2.225, TAIL = -2.245;
    var yTop = curve([[-2.245, 0.93], [-2.19, 1.035], [-2.0, 1.055], [-1.72, 1.09], [-1.47, 1.19], [-1.23, 1.285], [-1.0, 1.36], [-0.74, 1.415], [-0.43, 1.432],
      [-0.05, 1.42], [0.12, 1.395], [0.3, 1.34], [0.67, 1.175], [1.05, 0.985], [1.17, 0.962], [1.44, 0.925], [1.74, 0.86], [2.0, 0.775], [2.15, 0.69], [2.225, 0.6]]);
    var ySh = curve([[-2.245, 0.9], [-2.1, 1.0], [-1.7, 1.02], [-1.24, 1.0], [-0.07, 0.955], [0.9, 0.915], [1.05, 0.925], [1.5, 0.87], [2.0, 0.745], [2.15, 0.665], [2.225, 0.575]]);
    var wMax = curve([[-2.245, 0.6], [-2.2, 0.72], [-2.05, 0.805], [-1.75, 0.855], [-1.3, 0.876], [1.3, 0.876], [1.7, 0.855], [1.95, 0.8], [2.1, 0.7], [2.18, 0.6], [2.225, 0.48]]);
    var yLow = curve([[-2.245, 0.44], [-2.07, 0.33], [-1.75, 0.27], [-1.0, 0.23], [1.0, 0.23], [1.85, 0.23], [2.1, 0.25], [2.225, 0.31]]);
    var AXLE = 1.35, TIRE_R = 0.317, ARCH_R = 0.375;
    function yBot(x) {
      var y = yLow(x);
      [AXLE, -AXLE].forEach(function (cx) { var d = x - cx; if (Math.abs(d) < ARCH_R) y = Math.max(y, TIRE_R + Math.sqrt(ARCH_R * ARCH_R - d * d)); });
      return y;
    }
    /* half section at x: from the rocker (v=0) out to the shoulder (v=3), up the glass (v=4), over to the centreline (v=6) */
    function section(x) {
      var w = wMax(x), top = yTop(x), sh = Math.min(ySh(x), top - 0.012), bot = Math.min(yBot(x), sh - 0.06);
      var mid = Math.min(Math.max(bot + 0.07, 0.62), sh - 0.03), wSh = w - 0.075 * Math.min(1, w / 0.8);
      var edge = Math.max(sh, top - 0.06), t = Math.max(0, Math.min(1, (edge - sh) / (1.372 - sh)));
      var wEdge = edge > sh + 0.002 ? wSh - t * (wSh - 0.585) - 0.01 : wSh - 0.055;
      if (edge <= sh + 0.002) edge = sh + (top - sh) * 0.3;
      return [[w - 0.09, bot], [w - 0.012, Math.min(bot + 0.08, mid)], [w, mid], [wSh, sh], [wEdge, edge], [wEdge * 0.55, top - (top - edge) * 0.22], [0, top]];
    }
    function at(x, v) {
      var s = section(x), i = Math.min(Math.floor(v), s.length - 2), f = v - i;
      return [x, s[i][1] + (s[i + 1][1] - s[i][1]) * f, s[i][0] + (s[i + 1][0] - s[i][0]) * f];
    }

    var paint = M(0x4a6185, 0.28, 0.6), trimBlack = M(0x141517, 0.55, 0.2), glass = M(0x1c2b36, 0.06, 0.4, 0.42),
      lamp = M(0xdfe8ee, 0.08, 0.5, 0.82), red = M(0xa30f14, 0.18, 0.35), amber = M(0xe08a1e, 0.2, 0.3), chrome = M(0xd8dbdf, 0.16, 0.95),
      rubber = M(0x17181a, 0.93, 0), alloy = M(0xb9bdc2, 0.3, 0.8), dark = M(0x2a2c30, 0.6, 0.4);

    /* lamp outlines in (x, v): the grid rows follow them, so their edges come out smooth */
    var lampLo = curve([[-2.245, 2.25], [-2.1, 2.45], [-1.94, 3.3], [-1.6, 2.0], [1.6, 2.0], [1.84, 3.75], [1.98, 2.55], [2.16, 2.05]]);
    var lampHi = curve([[1.84, 4.0], [1.98, 4.25], [2.16, 4.55]]);
    /* row 0..36 to v at this x: rows 12, 18 and 24 are the lamp's lower edge, the shoulder and its upper edge */
    function vAt(x, row) {
      var a = [0, lampLo(x), 3, lampHi(x), 6], r = [0, 12, 18, 24, 36];
      for (var i = 1; i < r.length; i++) if (row <= r[i]) return a[i - 1] + (a[i] - a[i - 1]) * (row - r[i - 1]) / (r[i] - r[i - 1]);
      return 6;
    }

    /* which part owns the surface at this point; z is the distance from the centreline */
    function owner(x, y, z, v, row) {
      var top = row >= 24, glassBand = row >= 18 && row < 24;
      if (row >= 12 && row < 24 && x > 1.84 && x < 2.16) return 'headlight';
      if (x > 2.12 && z < 0.4 && y > 0.555 && y < 0.665) return 'cv_grille';
      if (x > 2.08 && z < 0.47 && y > 0.3 && y < 0.45) return 'cv_intake_lower';
      if (row >= 12 && row < 24 && x < -1.94) return 'taillight';
      if (top) {
        if (x > 2.12) return 'cv_bumper_f';
        if (x > 1.09) return 'cv_hood';
        if (x > 0.99) return 'cv_cowl';
        if (x > 0.11) return 'cv_windshield';
        if (x > -1.03) return 'cv_roof';
        if (x > -1.68) return z < 0.62 ? 'cv_rearglass' : 'quarter';
        return 'cv_trunk';
      }
      if (glassBand) {
        var s = section(x), tall = s[4][1] - s[3][1];
        if (tall > 0.075 && x < 0.93 && x > -1.27) {
          var f = v - 3;
          if (x > -0.19) return f < 0.86 && f > 0.03 ? 'glass_f' : 'door_f';
          if (x > -0.25) return 'door_f';
          if (x > -0.31) return 'door_r';
          if (x > -0.97) return f < 0.86 && f > 0.03 ? 'glass_r' : 'door_r';
          if (x > -1.02) return 'door_r';
          return f < 0.8 && x > -1.22 ? 'qglass' : 'quarter';
        }
        if (x > 1.09) return x > 2.12 ? 'cv_bumper_f' : 'fender';
        if (x > 0.11) return 'cv_roof';
        if (x > -1.03) return 'cv_roof';
        if (x > -2.12) return 'quarter';
        return 'cv_trunk';
      }
      if (x > 1.84 && row < 12) return 'cv_bumper_f';
      if (x > 2.12) return 'cv_bumper_f';
      if (x > 0.93) return 'fender';
      if (x < -1.86 && row < 6) return 'cv_bumper_r';
      if (x < -2.12) return row < 12 ? 'cv_bumper_r' : 'cv_trunk';
      if (row < 6 && x > -0.98) return 'sill';
      if (x > -0.24) return 'door_f';
      if (x > -1.14) return 'door_r';
      return 'quarter';
    }
    var sided = { headlight: 1, taillight: 1, fender: 1, quarter: 1, sill: 1, door_f: 1, door_r: 1, glass_f: 1, glass_r: 1, qglass: 1 };
    function partId(k, s) {
      if (!sided[k]) return k;
      var c = s < 0 ? 'l' : 'r';
      if (k === 'door_f' || k === 'door_r') return 'cv_door_' + k.slice(-1) + c;
      if (k === 'glass_f' || k === 'glass_r') return 'cv_glass_' + k.slice(-1) + c;
      return 'cv_' + k + '_' + c;
    }
    var look = { headlight: lamp, taillight: red, cv_grille: trimBlack, cv_intake_lower: trimBlack, cv_cowl: trimBlack, cv_windshield: glass, cv_rearglass: glass,
      glass_f: glass, glass_r: glass, qglass: glass };

    var tris = {};
    function emit(k, s, a, b, c) {
      var id = partId(k, s), mat = look[k] || paint, key = id + '|' + mat.uuid;
      var t = tris[key] || (tris[key] = { id: id, mat: mat, pos: [] });
      [a, b, c].forEach(function (p) { t.pos.push(p[0], p[1], s * p[2]); });
    }
    var seams = {};
    function seam(id, a, b, s) { (seams[id] || (seams[id] = [])).push(a[0], a[1], s * a[2], b[0], b[1], s * b[2]); }

    /* grid along the body; extra x stations on the panel edges keep shut lines straight */
    var xs = [NOSE, TAIL, 2.16, 2.12, 2.08, 1.84, -1.94, 1.09, 0.99, 0.93, 0.11, -0.19, -0.24, -0.25, -0.31, -0.97, -1.02, -1.03, -1.14, -1.22, -1.27, -1.68, -1.86, -2.12];
    for (var x = TAIL; x < NOSE; x += 0.022) if (xs.every(function (e) { return Math.abs(e - x) > 0.007; })) xs.push(x);
    xs.sort(function (a, b) { return a - b; });
    var ROWS = 36;
    [-1, 1].forEach(function (s) {
      var prevCol = [];
      for (var i = 0; i < xs.length - 1; i++) {
        var col = [], below = null;
        for (var j = 0; j < ROWS; j++) {
          var cx = (xs[i] + xs[i + 1]) / 2, cv = vAt(cx, j + 0.5), c = at(cx, cv), k = owner(cx, c[1], c[2], cv, j);
          var p00 = at(xs[i], vAt(xs[i], j)), p10 = at(xs[i + 1], vAt(xs[i + 1], j)), p11 = at(xs[i + 1], vAt(xs[i + 1], j + 1)), p01 = at(xs[i], vAt(xs[i], j + 1));
          emit(k, s, p00, p10, p11); emit(k, s, p00, p11, p01);
          if (below && below !== k) seam(partId(k, s), p00, p10, s);
          if (prevCol[j] && prevCol[j] !== k) seam(partId(k, s), p00, p01, s);
          below = k; col.push(k);
        }
        prevCol = col;
      }
      /* rounded nose and tail faces: rings shrinking from the end section toward its middle */
      [[NOSE, 1, 0.028], [TAIL, -1, 0.022]].forEach(function (end) {
        var ring = [];
        for (var q = 0; q <= ROWS; q++) ring.push(at(end[0], vAt(end[0], q)));
        ring.push([end[0], (ring[0][1]), 0]);
        var cy = (ring[0][1] + ring[ring.length - 2][1]) / 2, N = 12;
        var pt = function (p, q) { var f = 1 - q; return [end[0] + end[1] * end[2] * (1 - f * f), cy + (p[1] - cy) * f, p[2] * f]; };
        for (var r = 0; r < N; r++) for (var j = 0; j < ring.length; j++) {
          var n = (j + 1) % ring.length, a = pt(ring[j], r / N), b = pt(ring[n], r / N), c = pt(ring[n], (r + 1) / N), d = pt(ring[j], (r + 1) / N);
          var my = (a[1] + b[1] + c[1] + d[1]) / 4, mz = (a[2] + b[2] + c[2] + d[2]) / 4, k;
          if (end[1] > 0) k = my > 0.56 && my < 0.66 && mz < 0.4 ? 'cv_grille' : my > 0.3 && my < 0.44 && mz < 0.42 ? 'cv_intake_lower' : 'cv_bumper_f';
          else k = my > 0.7 ? (mz > 0.43 && my < 0.9 ? 'taillight' : 'cv_trunk') : 'cv_bumper_r';
          emit(k, s, a, b, c); emit(k, s, a, c, d);
        }
      });
    });
    var groupOfSeam = new T.LineBasicMaterial({ color: 0x10141b });
    Object.keys(tris).forEach(function (key) {
      var t = tris[key], geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(t.pos, 3));
      geo.computeVertexNormals();
      part(t.id).add(new T.Mesh(geo, t.mat));
    });
    Object.keys(seams).forEach(function (id) {
      var geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(seams[id], 3));
      part(id).add(new T.LineSegments(geo, groupOfSeam));
    });

    /* ---------- trim on top of the shell ---------- */
    var side = [[-1, 'l'], [1, 'r']];
    side.forEach(function (sd) {
      var s = sd[0], k = sd[1];
      var mir = part('cv_mirror_' + k);
      rbox(mir, 0.11, 0.035, 0.07, trimBlack, 0.82, 0.945, s * 0.84, 0.012);
      rbox(mir, 0.13, 0.13, 0.2, paint, 0.8, 1.01, s * 0.945, 0.05);
      box(mir, 0.005, 0.095, 0.16, chrome, 0.732, 1.01, s * 0.945);
      box(mir, 0.015, 0.012, 0.11, amber, 0.866, 1.015, s * 0.96);
      rbox(part('cv_handle_f' + k), 0.14, 0.032, 0.022, chrome, -0.09, 0.84, s * 0.853, 0.01);
      rbox(part('cv_handle_r' + k), 0.14, 0.032, 0.022, chrome, -0.96, 0.86, s * 0.853, 0.01);
      /* projector and reflector inside the headlamp, reverse lamp in the tail lamp */
      var hl = part('cv_headlight_' + k);
      mesh(hl, new T.SphereGeometry(0.052, 24, 16), chrome, 2.035, 0.675, s * 0.53);
      mesh(hl, new T.SphereGeometry(0.038, 24, 16), chrome, 1.985, 0.7, s * 0.65);
      box(part('cv_taillight_' + k), 0.014, 0.05, 0.13, lamp, -2.254, 0.8, s * 0.55);
    });
    var badge = function (g, x, y, z, face) {
      [-0.028, 0.028].forEach(function (dz) { box(g, 0.012, 0.075, 0.014, chrome, x, y, z + dz); });
      box(g, 0.012, 0.014, 0.056, chrome, x, y - 0.004, z);
      var ring = mesh(g, new T.TorusGeometry(0.052, 0.005, 8, 4), chrome, x + face * 0.002, y, z); ring.rotation.y = Math.PI / 2; ring.rotation.z = 0;
      ring.rotation.x = Math.PI / 4; ring.scale.set(1.1, 0.95, 1);
    };
    var gr = part('cv_grille');
    badge(gr, 2.262, 0.615, 0, 1);
    [0.59, 0.64].forEach(function (y) { tube(gr, chrome, [[2.225, y, -0.34], [2.256, y, -0.16], [2.262, y, -0.075]], 0.008); tube(gr, chrome, [[2.262, y, 0.075], [2.256, y, 0.16], [2.225, y, 0.34]], 0.008); });
    var low = part('cv_intake_lower');
    [0.33, 0.37, 0.41].forEach(function (y) { tube(low, dark, [[2.228, y, -0.33], [2.262, y, 0], [2.228, y, 0.33]], 0.005); });
    var tr = part('cv_trunk');
    badge(tr, -2.272, 0.93, 0, -1);
    tube(tr, paint, [[-2.17, 1.045, -0.66], [-2.21, 1.072, -0.35], [-2.22, 1.08, 0], [-2.21, 1.072, 0.35], [-2.17, 1.045, 0.66]], 0.022);
    box(tr, 0.02, 0.014, 0.22, red, -2.243, 1.082, 0);
    var hb = part('cv_badge_hybrid');
    rbox(hb, 0.008, 0.028, 0.14, chrome, -2.268, 0.81, 0.24, 0.003);
    var fd = part('cv_fuel_door');
    var cap = mesh(fd, new T.CylinderGeometry(0.075, 0.075, 0.014, 32), paint, -1.41, 0.875, -0.866); cap.rotation.x = Math.PI / 2;
    var line = mesh(fd, new T.TorusGeometry(0.076, 0.004, 6, 48), trimBlack, -1.41, 0.875, -0.874);

    /* ---------- wheels ---------- */
    [['fl', AXLE, -1], ['fr', AXLE, 1], ['rl', -AXLE, -1], ['rr', -AXLE, 1]].forEach(function (w) {
      var g = part('cv_wheel_' + w[0], [w[1] * 0.25, 0.05, w[2] * 0.95]), x = w[1], s = w[2], z = s * (w[1] > 0 ? 0.75 : 0.766);
      var prof = [[0.2, -0.085], [0.27, -0.0975], [0.305, -0.08], [TIRE_R, -0.05], [TIRE_R, 0.05], [0.305, 0.08], [0.27, 0.0975], [0.2, 0.085]].map(function (p) { return new T.Vector2(p[0], p[1]); });
      mesh(g, new T.LatheGeometry(prof, 56), rubber, x, TIRE_R, z).rotation.x = Math.PI / 2;
      mesh(g, new T.CylinderGeometry(0.2, 0.2, 0.15, 48, 1, true), dark, x, TIRE_R, z).rotation.x = Math.PI / 2;
      mesh(g, new T.CylinderGeometry(0.2, 0.2, 0.012, 48), alloy, x, TIRE_R, z + s * 0.074).rotation.x = Math.PI / 2;
      mesh(g, new T.TorusGeometry(0.198, 0.008, 8, 56), alloy, x, TIRE_R, z + s * 0.084);
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4, slot = box(g, 0.034, 0.095, 0.006, dark, x + Math.cos(a) * 0.132, TIRE_R + Math.sin(a) * 0.132, z + s * 0.0815);
        slot.rotation.z = a - Math.PI / 2 + 0.25;
      }
      mesh(g, new T.CylinderGeometry(0.047, 0.055, 0.02, 32), chrome, x, TIRE_R, z + s * 0.09).rotation.x = s * Math.PI / 2;
    });

    var kit = { T: T, V: V, M: M, part: part, mesh: mesh, box: box, rbox: rbox, rod: rod, tube: tube, AXLE: AXLE, TIRE_R: TIRE_R, yTop: yTop };
    window.CIVIC_AREAS.forEach(function (area) {
      try { area(kit); } catch (e) { console.error(e); window.loadErrors.push('civic area: ' + e.message); }
    });

    /* take-apart directions: body panels lift away from the centre, everything else by where it sits */
    Object.keys(parts).forEach(function (id) {
      var p = parts[id];
      if (p.set || /^cv_wheel_/.test(id)) return;
      var c = new T.Box3().setFromObject(p.object).getCenter(new T.Vector3()), info = window.PARTS.filter(function (i) { return i.id === id; })[0];
      var g = info ? info.group : 'Body', body = g === 'Body' || g === 'Glass' || /light_/.test(id);
      p.explode = body ? V(c.x * 0.4, Math.max(c.y - 0.45, 0) * 1.5 + 0.35, c.z * 0.9) : V(c.x * 0.45, (c.y - 0.45) * 0.6 + (g === 'Engine' ? 0.7 : 0), c.z * 0.8);
    });
    return { parts: parts };
  };
})();
