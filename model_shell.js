/* SLK Explorer: outer body from a downloaded R170 SLK 230 Kompressor RC body (shell_data.js, made by
   reference/model-stl/convert.py), checked against the factory 4-view drawing. The one-piece mesh is cut into the
   explorer's panels by the outlines below (traced on orthographic views) and replaces the hand-built skins, so
   panels still open and click. Load after the other model_*.js. Metres, +x front, +y up, +z right. */
(function () {
  'use strict';
  if (!window.SLK_SHELL) return;
  var got = null, every = {};
  window.SLK_MODELS = (window.SLK_MODELS || []).map(function (f) {
    return typeof f !== 'function' ? f : function (THREE) {
      var r = f(THREE);
      if (r && r.parts) { Object.assign(every, r.parts); if (r.parts.ext_hood) got = r.parts; }
      return r;
    };
  });

  function inside(p, x, y) {
    var c = false;
    for (var i = 0, j = p.length - 1; i < p.length; j = i++)
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
    return c;
  }
  function curve(p, t) {
    if (t <= p[0][0]) return p[0][1];
    for (var i = 1; i < p.length; i++) if (t <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0]);
    return p[p.length - 1][1];
  }
  // side view (x, y)
  var DOOR = [[-0.80, 0.93], [-0.843, 0.725], [-0.75, 0.529], [-0.625, 0.30], [0.368, 0.286], [0.429, 0.404], [0.468, 0.60], [0.436, 0.779], [0.354, 0.93]];
  var WINDOW = [[-0.80, 0.915], [-0.765, 1.142], [-0.679, 1.19], [-0.59, 1.207], [-0.21, 1.20], [-0.054, 1.13], [0.107, 1.038], [0.245, 0.948], [0.31, 0.905]];
  var QUARTER = [[-1.05, 0.952], [-0.792, 1.132], [-0.798, 0.928]];
  // top view (x, |z|)
  var SCREEN = [[0.0, -0.1], [-0.01, 0.30], [-0.095, 0.535], [0.415, 0.685], [0.50, 0.485], [0.567, 0.27], [0.60, -0.1]];
  var REARGLASS = [[-1.342, -0.1], [-1.244, 0.592], [-0.822, 0.497], [-0.857, -0.1]];
  var HOOD_BACK = [[0, 0.65], [0.30, 0.625], [0.50, 0.56], [0.62, 0.50], [0.72, 0.42]];   // x of the windshield-side edge at |z|
  var HOOD_NOSE = [[0, 1.875], [0.20, 1.866], [0.38, 1.84], [0.55, 1.75], [0.69, 1.585], [0.73, 0.4]];
  // front and rear views (|z|, y)
  var HEADLAMP = [[0.453,0.674],[0.494,0.708],[0.550,0.735],[0.610,0.738],[0.667,0.736],[0.710,0.723],[0.732,0.691],[0.737,0.645],[0.729,0.600],[0.711,0.565],[0.676,0.550],[0.619,0.548],[0.549,0.551],[0.483,0.550],[0.436,0.559],[0.420,0.589],[0.431,0.631]];
  // traced on the car tail lamp (video frame v1_0004, cast onto the body)
  var TAILLAMP = [[0.787, 0.646], [0.766, 0.732], [0.746, 0.80], [0.723, 0.86], [0.697, 0.896], [0.669, 0.921], [0.642, 0.896], [0.612, 0.87], [0.569, 0.819],
    [0.522, 0.764], [0.466, 0.693], [0.514, 0.663], [0.581, 0.649], [0.656, 0.653], [0.72, 0.655], [0.75, 0.652], [0.77, 0.644]];

  // drawn textures, mapped flat from the front or back: [|z| or z from, to, y from, to]
  var MAPS = { lamp: [0.46, 0.80, 0.63, 0.93], mesh: [-0.75, 0.75, 0.25, 0.70] };
  function canvas(w, h, draw) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
  function drawLamp(g, w, h) {
    var R = MAPS.lamp;
    function X(a) { return (a - R[0]) / (R[1] - R[0]) * w; }
    function Y(y) { return (R[3] - y) / (R[3] - R[2]) * h; }
    function outline() { g.beginPath(); TAILLAMP.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1])); }); g.closePath(); }
    var red = g.createLinearGradient(0, Y(0.92), 0, Y(0.65));
    red.addColorStop(0, '#c0121a'); red.addColorStop(0.55, '#8e0c14'); red.addColorStop(1, '#a50f17');
    g.fillStyle = red; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,90,90,0.22)'; g.lineWidth = 1;                 // fine ribs in the upper lens
    for (var y = Y(0.91); y < Y(0.825); y += 5) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = 'rgba(30,8,12,0.72)';                                      // smoked dome behind the upper lens
    g.beginPath(); g.ellipse(X(0.645), Y(0.822), X(0.69) - X(0.645), Y(0.822) - Y(0.884), 0, Math.PI, 0); g.fill();
    [[0.820, 0.787], [0.752, 0.721]].forEach(function (b) {                  // two smoked bands, a bright ridge under each
      g.fillStyle = '#251b1f'; g.fillRect(0, Y(b[0]), w, Y(b[1]) - Y(b[0]));
      var shine = g.createLinearGradient(X(0.78), 0, X(0.56), 0);
      shine.addColorStop(0, 'rgba(255,235,238,0.95)'); shine.addColorStop(1, 'rgba(255,200,205,0)');
      g.strokeStyle = shine; g.lineWidth = 4; g.beginPath(); g.moveTo(X(0.775), Y(b[1] - 0.006)); g.quadraticCurveTo(X(0.70), Y(b[1] - 0.001), X(0.55), Y(b[1] - 0.001)); g.stroke();
    });
    var spot = g.createRadialGradient(X(0.57), Y(0.68), 2, X(0.57), Y(0.68), X(0.62) - X(0.57));
    spot.addColorStop(0, 'rgba(230,40,45,0.8)'); spot.addColorStop(1, 'rgba(230,40,45,0)');
    g.fillStyle = spot; g.fillRect(0, Y(0.72), w, h);
    outline(); g.strokeStyle = 'rgba(70,38,44,0.85)'; g.lineWidth = 20; g.stroke();   // clear outer margin, reads dark
    outline(); g.strokeStyle = '#180a0c'; g.lineWidth = 5; g.stroke();               // gap to the paint
  }
  function drawMesh(g, w, h) {                                               // black honeycomb grille
    g.fillStyle = '#030303'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3a3d40'; g.lineWidth = 2.2;
    var r = 9, dx = r * Math.sqrt(3);
    for (var row = 0; row * r * 1.5 < h + r; row++) for (var col = 0; col * dx < w + dx; col++) {
      var cx = col * dx + (row % 2) * dx / 2, cy = row * r * 1.5;
      g.beginPath();
      for (var i = 0; i < 6; i++) { var a = Math.PI / 6 + i * Math.PI / 3; g[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), cy + r * Math.sin(a)); }
      g.closePath(); g.stroke();
    }
  }

  // rear bumper rubber pads, traced from the car video: rounded inner end, round the corner and a short way along the side
  var PAD_BACK = [[0.375, 0.543], [0.39, 0.568], [0.42, 0.586], [0.47, 0.594], [0.55, 0.589], [0.65, 0.58], [0.80, 0.578],
    [0.80, 0.482], [0.65, 0.485], [0.55, 0.495], [0.47, 0.502], [0.42, 0.505], [0.39, 0.518]];
  var PAD_SIDE = [[-2.1, 0.582], [-1.845, 0.582], [-1.80, 0.59], [-1.73, 0.603], [-1.70, 0.59], [-1.695, 0.565], [-1.73, 0.537], [-1.80, 0.505], [-1.845, 0.49], [-2.1, 0.49]];
  function rearPad(x, y, a) { return a > 0.72 ? inside(PAD_SIDE, x, y) : x < -1.7 && inside(PAD_BACK, a, y); }

  // which panel a triangle of the main skin belongs to: [part id, finish] or null to leave it out
  function place(x, y, z, ny) {
    var a = Math.abs(z), side = z < 0 ? 'left' : 'right';
    if (!window.SLK_NOCUT && x > 1.35 && y > 0.5 && inside(window.SLK_LAMP_RIM || HEADLAMP, a, window.SLK_LAMP_Y ? window.SLK_LAMP_Y(x + (window.SLK_PUSH ? window.SLK_PUSH(x, y, a) : 0), y, a) : y)) return null;                       // the car's own lamps sit here
    var fr = x > 1.55 && window.SLK_GRILLE && window.SLK_GRILLE(x, y, a, z);   // grille.js: finish name, or false
    if (fr) return ['ext_grille', fr];
    if (!window.SLK_GRILLE && x > 1.78 && a < 0.375 && y > 0.535 && y < 0.672) return ['ext_grille', 'mesh'];
    if (x < -1.60 && inside(TAILLAMP, a, y)) return ['ext_taillights', 'lamp'];
    if (a > 0.45 && y > 0.9 && inside(WINDOW, x, y)) return ['ext_window_' + side, 'glass'];
    if (a > 0.45 && inside(QUARTER, x, y)) return ['ext_quarter_glass', 'glass'];
    if (y > 0.98 && inside(REARGLASS, x, a)) return ['ext_roof_rear', 'glass'];
    if (y > 0.9 && x > -0.1 && inside(SCREEN, x, a)) return ['ext_windscreen', 'glass'];
    if (x > -0.84 && x < -0.02 && y > 1.17) return ['ext_roof_front', a < 0.52 ? 'roofBlack' : 'paint'];
    if (y > 0.9 && x >= -0.1 && x < curve(HOOD_BACK, a) && a < 0.76)
      return ['ext_windscreen', x > curve([[0, 0.55], [0.4, 0.49], [0.69, 0.37]], a) && ny > 0.2 ? 'black' : 'paint'];
    if (y > 0.6 && x >= curve(HOOD_BACK, a) && x < curve(HOOD_NOSE, a) && ny > 0.2) return ['ext_hood', 'paint'];
    if (x > 1.45 && (y < 0.578 || (x > 1.70 && y < 0.70))) {
      if (window.SLK_INTAKE) return ['ext_bumper_front', window.SLK_INTAKE(x, y, a, z) || 'paint'];   // intake.js: finish name, or false
      return ['ext_bumper_front', y < 0.40 && y > 0.268 && a < 0.655 - (0.40 - y) * 0.5 && x > 1.7 && x < 1.955 ? 'mesh' : 'paint'];
    }
    if (x < -1.43 && y < 0.648) return ['ext_bumper_rear', y < 0.33 ? 'dark' : rearPad(x, y, a) ? 'pad' : 'paint'];
    if (y < 0.295 && x > -0.79 && x < 0.80 && a > 0.4) return ['ext_sills', 'dark'];
    if (a > 0.6 && y < 0.93 && inside(DOOR, x, y)) return ['ext_door_' + side, 'paint'];
    if (y > 0.86 && a < 0.69 && x < -(1.34 - 0.10 * Math.min(1, a * a / 0.36))) return ['ext_trunk_lid', 'paint'];
    if (x < -1.75 && y > 0.62 && y <= 0.93 && a < 0.418 + (y - 0.655) * 0.95) return ['ext_trunk_lid', 'paint'];
    if (y > 0.93 && x <= -0.78 && x > -1.45 && a < 0.72) return ['ext_roof_rear', 'paint'];
    if (x > 0.36) return ['ext_front_wings', 'paint'];
    if (x < -0.6) return ['ext_rear_quarters', 'paint'];
    if (y > 0.9) return ['ext_windscreen', 'paint'];
    return ['ext_sills', 'dark'];
  }
  // the separate small pieces of the download: mirrors, handles, badges. Its support struts are left out.
  function piece(n, z) {
    var side = z < 0 ? 'left' : 'right';
    if (n >= 4 && n <= 7) return ['ext_mirrors', 'paint'];
    if (n === 31 || n === 32) return ['ext_mirrors', 'black'];
    if (n === 29 || n === 30) return ['ext_door_' + side, 'paint'];
    if (n === 1) return ['ext_grille', 'silver'];
    if ([11, 12, 14, 15, 20, 21, 28, 36, 37, 39].indexOf(n) >= 0) return null;   // KOMPRESSOR lettering: the owner wants it off the tail
    if (n === 3) return null;                  // a full-width rubber bar; the car has only the corner pads
    if ((n >= 8 && n <= 22) || n === 24 || n === 27 || n === 28 || n === 33 || (n >= 36 && n <= 39) || n === 43 || n === 44) return ['ext_trunk_lid', 'silver'];
    return null;
  }

  function bytes(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }

  window.SLK_MODELS.push(function (THREE) {
    if (!got) return { parts: {} };
    var P = new Int16Array(bytes(SLK_SHELL.p).buffer), I = new Uint32Array(bytes(SLK_SHELL.i).buffer), S = bytes(SLK_SHELL.s);
    var nt = I.length / 3, nv = P.length / 3, t, k, i;
    var FN = new Float32Array(nt * 3), round = [], pick = new Array(nt), cut = new Uint8Array(nt);   // cut: main-skin triangles to sort
    for (i = 0; i < nv; i++) round.push([]);
    var A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3();
    function vert(v, out) { return out.set(P[v * 3] / 1000, P[v * 3 + 1] / 1000, P[v * 3 + 2] / 1000); }
    for (t = 0; t < nt; t++) {
      vert(I[t * 3], A); vert(I[t * 3 + 1], B); vert(I[t * 3 + 2], C);
      N.subVectors(C, B).cross(A.clone().sub(B));                     // area-weighted
      FN[t * 3] = N.x; FN[t * 3 + 1] = N.y; FN[t * 3 + 2] = N.z;
      for (k = 0; k < 3; k++) round[I[t * 3 + k]].push(t);
      var x = (A.x + B.x + C.x) / 3, y = (A.y + B.y + C.y) / 3, z = (A.z + B.z + C.z) / 3;
      N.normalize();
      if (S[t]) { pick[t] = piece(S[t], z); continue; }
      // the download is a thick shell: drop the inner wall, whose faces point back toward the middle of the car
      var ox = x - Math.max(-1.5, Math.min(1.5, x)), oy = y - 0.6, len = Math.hypot(ox, oy, z) || 1;
      var recess = (x > 1.55 && y < 0.545) || (x < -1.70 && y < 0.66);   // intake and bumper recesses face inward too: keep them
      if (!recess && (N.x * ox + N.y * oy + N.z * z) / len < -0.28) continue;
      cut[t] = 1;
    }
    function corner(t, v, out) {
      var nx = FN[t * 3], ny = FN[t * 3 + 1], nz = FN[t * 3 + 2], l = Math.hypot(nx, ny, nz) || 1, list = round[v];
      out.set(0, 0, 0);
      for (var j = 0; j < list.length; j++) {
        var u = list[j], ux = FN[u * 3], uy = FN[u * 3 + 1], uz = FN[u * 3 + 2], m = Math.hypot(ux, uy, uz) || 1;
        if ((nx * ux + ny * uy + nz * uz) / (l * m) > 0.72) { out.x += ux; out.y += uy; out.z += uz; }
      }
      return out.normalize();
    }
    var groups = {};
    function put(to, P3, N3) {
      var key = to[0] + '|' + to[1], g = groups[key] || (groups[key] = { p: [], n: [] });
      for (var j = 0; j < 3; j++) { g.p.push(P3[j].x, P3[j].y, P3[j].z); g.n.push(N3[j].x, N3[j].y, N3[j].z); }
    }
    function at(a, b, c, wa, wb, wc, ny) { return place(a.x * wa + b.x * wb + c.x * wc, a.y * wa + b.y * wb + c.y * wc, a.z * wa + b.z * wb + c.z * wc, ny); }
    function name(q) { return q ? q[0] + q[1] : ''; }
    // triangles that straddle an outline are split in four, so the cut follows it closely
    function emit(P3, N3, ny, depth) {
      var a = P3[0], b = P3[1], c = P3[2], mid = at(a, b, c, 1 / 3, 1 / 3, 1 / 3, ny);
      if (depth < 3 && Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) > 0.008) {
        var m = name(mid);
        if (name(at(a, b, c, 0.9, 0.05, 0.05, ny)) !== m || name(at(a, b, c, 0.05, 0.9, 0.05, ny)) !== m || name(at(a, b, c, 0.05, 0.05, 0.9, ny)) !== m) {
          var P6 = [a, b, c, a.clone().lerp(b, 0.5), b.clone().lerp(c, 0.5), c.clone().lerp(a, 0.5)];
          var N6 = [N3[0], N3[1], N3[2], N3[0].clone().add(N3[1]).normalize(), N3[1].clone().add(N3[2]).normalize(), N3[2].clone().add(N3[0]).normalize()];
          [[0, 3, 5], [3, 1, 4], [5, 4, 2], [3, 4, 5]].forEach(function (f) { emit([P6[f[0]], P6[f[1]], P6[f[2]]], [N6[f[0]], N6[f[1]], N6[f[2]]], ny, depth + 1); });
          return;
        }
      }
      if (mid) put(mid, P3, N3);
    }
    for (t = 0; t < nt; t++) {
      if (!pick[t] && !(cut[t])) continue;
      var P3 = [], N3 = [];
      for (k = 0; k < 3; k++) {
        var v = I[t * 3 + k];
        P3.push(vert(v, new THREE.Vector3())); N3.push(corner(t, v, new THREE.Vector3()));
      }
      if (S[t]) put(pick[t], P3, N3);
      else emit(P3, N3, FN[t * 3 + 1] / (Math.hypot(FN[t * 3], FN[t * 3 + 1], FN[t * 3 + 2]) || 1), 0);
    }

    function std(color, rough, metal, extra) {
      var o = { color: color, roughness: rough, metalness: metal, side: THREE.DoubleSide };
      for (var key in extra) o[key] = extra[key];
      return new THREE.MeshStandardMaterial(o);
    }
    var paint = null;
    got.ext_hood.object.traverse(function (o) { if (!paint && o.isMesh && o.material.color.getHexString() === 'cc0c18') paint = o.material; });
    var made = new Map();
    function texture(draw, w, h) {
      if (!made.has(draw)) { var t = new THREE.CanvasTexture(canvas(w, h, draw)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; made.set(draw, t); }
      return made.get(draw);
    }
    var FINISH = {
      paint: function () { var m = paint ? paint.clone() : std(0xcc0c18, 0.35, 0.3); m.side = THREE.DoubleSide; return m; },
      black: function () { return std(0x0b0c0d, 0.6, 0.1); },
      dark: function () { return std(0x25272a, 0.8, 0.05); },
      roofBlack: function () { return std(0x07080a, 0.25, 0.2); },
      glass: function () { return std(0x7fa4b4, 0.08, 0.1, { transparent: true, opacity: 0.32, depthWrite: false }); },
      silver: function () { return std(0xd9dde0, 0.3, 0.8); },
      lamp: function () { return std(0xffffff, 0.14, 0.1, { map: texture(drawLamp, 512, 452) }); },
      mesh: function () { return std(0xffffff, 0.55, 0.2, { map: texture(drawMesh, 1024, 308) }); },
      pad: function () { return std(0x1b1c1e, 0.82, 0.05); },
      fog: function () { return std(0x39434a, 0.08, 0.6); },
      seam: function () { return std(0x2a0305, 0.6, 0.1); }
    };

    // old skins go; a few fittings that the download does not have stay, moved onto the new surface
    var REPLACED = ['ext_hood', 'ext_front_wings', 'ext_door_left', 'ext_door_right', 'ext_sills', 'ext_rear_quarters', 'ext_trunk_lid', 'ext_bumper_front', 'ext_bumper_rear', 'ext_grille', 'ext_taillights', 'ext_mirrors', 'ext_windscreen', 'ext_roof_front', 'ext_roof_rear', 'ext_window_left', 'ext_window_right', 'ext_quarter_glass'];
    var owned = new Map();
    Object.keys(got).forEach(function (id) { owned.set(got[id].object, id); });
    var old = [], keep = [], box = new THREE.Box3(), size = new THREE.Vector3(), mid = new THREE.Vector3();
    REPLACED.forEach(function (id) {
      if (!got[id]) return;
      var root = got[id].object;
      root.updateWorldMatrix(true, true);
      (function walk(o) {
        if (o !== root && owned.has(o)) return;
        if (o.isMesh) {
          box.setFromObject(o); box.getSize(size); box.getCenter(mid);
          var small = Math.max(size.x, size.y, size.z) < 0.3;
          var badge = id === 'ext_front_wings' && small && o.material.color.getHexString() === 'e4e7ea';
          if (o.userData.fuelFlap || badge) keep.push(o); else old.push(o);
        }
        o.children.slice().forEach(walk);
      })(root);
    });
    old.forEach(function (o) { if (o.parent) o.parent.remove(o); });

    var skin = [];
    Object.keys(groups).forEach(function (key) {
      var id = key.split('|')[0], finish = key.split('|')[1];
      if (!got[id]) return;
      var root = got[id].object, geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(groups[key].p, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(groups[key].n, 3));
      var R = MAPS[finish];
      if (R) {
        var pos = groups[key].p, uv = [];
        for (var j = 0; j < pos.length; j += 3) uv.push(((finish === 'lamp' ? Math.abs(pos[j + 2]) : pos[j + 2]) - R[0]) / (R[1] - R[0]), (pos[j + 1] - R[2]) / (R[3] - R[2]));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      }
      root.updateWorldMatrix(true, false);
      geo.applyMatrix4(root.matrixWorld.clone().invert());
      var mesh = new THREE.Mesh(geo, FINISH[finish]());
      root.add(mesh);
      mesh.updateWorldMatrix(false, false);
      if (finish === 'paint') skin.push(mesh);
    });

    // fittings: slide each along z until it sits just proud of the new side
    var ray = new THREE.Raycaster(), dir = new THREE.Vector3();
    var doorMove = null, doorSize = 0;
    function slide(o) {
      o.updateWorldMatrix(true, false);
      box.setFromObject(o); box.getCenter(mid);
      var s = mid.z < 0 ? -1 : 1;
      ray.set(new THREE.Vector3(mid.x, mid.y, s * 2), dir.set(0, 0, -s));
      var hit = ray.intersectObjects(skin, false)[0];
      return hit ? hit.point.z + s * 0.003 - mid.z : null;
    }
    keep.forEach(function (o) {
      if (!o.userData.fuelFlap) return;
      o.updateWorldMatrix(true, false); box.setFromObject(o); box.getSize(size);
      var m = slide(o);
      if (m !== null && size.x * size.y > doorSize) { doorSize = size.x * size.y; doorMove = m; }
    });
    keep.forEach(function (o) {
      var dz = o.userData.fuelFlap ? doorMove : slide(o);
      if (dz === null) return;
      o.updateWorldMatrix(true, false);
      var at = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld).add(new THREE.Vector3(0, 0, dz));
      o.position.copy(o.parent.worldToLocal(at));
    });
    tuck();
    bumperFittings();
    nudge();
    hideInside();
    trunkStar();
    brakeLamp();
    return { parts: archLiners() };

    // the download has no rear star: a ring and three tapered spokes on the tail panel above the plate (8.5 cm across, centre height measured on the video)
    function trunkStar() {
      if (!got.ext_trunk_lid) return;
      var root = got.ext_trunk_lid.object, R = 0.038, Y = 0.91, meshes = [];
      root.updateWorldMatrix(true, true);
      root.traverse(function (o) { if (o.isMesh) meshes.push(o); });
      flattenRelief(meshes);
      // lean the badge with the panel: fit a line through the surface under the ring, then lift it clear of every point
      var caster = new THREE.Raycaster(), hits = [];
      var rr = function (k) { return [0.008, 0.018, 0.029, R + 0.006][Math.floor(k / 24)]; };   // the whole disc: the panel bulges under the spokes
      for (var k = 0; k < 96; k++) {
        var y = Y + rr(k) * Math.sin(k * Math.PI / 12), z = rr(k) * Math.cos(k * Math.PI / 12);
        caster.set(new THREE.Vector3(-3, y, z), new THREE.Vector3(1, 0, 0));
        var h = caster.intersectObjects(meshes, false)[0];
        if (h) hits.push([y - Y, h.point.x]);
      }
      if (!hits.length) return;
      var sy = 0, sx = 0, syy = 0, sxy = 0, n = hits.length;
      hits.forEach(function (q) { sy += q[0]; sx += q[1]; syy += q[0] * q[0]; sxy += q[0] * q[1]; });
      var slope = (n * sxy - sy * sx) / (n * syy - sy * sy || 1), back = Infinity;
      hits.forEach(function (q) { back = Math.min(back, q[1] - slope * q[0]); });
      var chrome = new THREE.MeshStandardMaterial({ color: 0xf1f4f6, roughness: 0.22, metalness: 0.85, emissive: 0x2a2d30 });
      var star = new THREE.Group();
      star.add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.0047, 10, 48), chrome));
      for (var i = 0; i < 3; i++) {
        var spoke = new THREE.Shape();
        spoke.moveTo(-0.0063, 0); spoke.lineTo(0, R - 0.002); spoke.lineTo(0.0063, 0); spoke.closePath();
        var m = new THREE.Mesh(new THREE.ExtrudeGeometry(spoke, { depth: 0.006, bevelEnabled: false }), chrome);
        m.geometry.translate(0, 0, -0.003); m.rotation.z = i * Math.PI * 2 / 3; star.add(m);
      }
      star.rotation.order = 'ZYX';
      star.rotation.set(0, -Math.PI / 2, -Math.atan(slope));
      star.position.set(back - 0.006, Y, 0);
      star.updateMatrixWorld(true);
      var inv = root.matrixWorld.clone().invert();
      star.children.slice().forEach(function (m) { m.applyMatrix4(inv.clone().multiply(star.matrixWorld)); root.add(m); });
    }

    // the download has its own star moulded into the lid, which showed as a ghost inside the badge: press it
    // back to the panel's run on either side of it
    function flattenRelief(meshes) {
      var caster = new THREE.Raycaster(), fwd = new THREE.Vector3(1, 0, 0), seen = {}, v = new THREE.Vector3();
      function panel(y) {
        var k = Math.round(y * 1000);
        if (k in seen) return seen[k];
        var sum = 0, n = 0;
        [-0.066, 0.066].forEach(function (z) { caster.set(new THREE.Vector3(-3, k / 1000, z), fwd); var h = caster.intersectObjects(meshes, false)[0]; if (h) { sum += h.point.x; n++; } });
        return (seen[k] = n ? sum / n : null);
      }
      var done = meshes.map(function (o) {
        var g = o.geometry.clone(), pos = g.attributes.position, inv = o.matrixWorld.clone().invert();
        for (var i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
          if (Math.abs(v.z) > 0.062 || v.y < 0.835 || v.y > 0.95 || v.x > -1.86) continue;
          var x = panel(v.y);
          if (x === null || Math.abs(v.x - x) > 0.03) continue;
          v.x = x; v.applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z);
        }
        g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
        return g;
      });
      meshes.forEach(function (o, i) { o.geometry = done[i]; });
    }

    // third brake light: a smoked lens bar lying on top of the lid under the spoiler blade (measure-kit/results/trunk.md)
    function brakeLamp() {
      if (!got.ext_trunk_lid) return;
      var lid = [], caster = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), X = -1.852;
      got.ext_trunk_lid.object.updateWorldMatrix(true, true);
      got.ext_trunk_lid.object.traverse(function (o) { if (o.isMesh) lid.push(o); });
      function bar(lift) {
        var pts = [];
        for (var i = 0; i <= 16; i++) {
          var z = -0.39 + i * 0.04875;
          caster.set(new THREE.Vector3(X, 0.995, z), down);     // from under the blade
          var h = caster.intersectObjects(lid, false)[0];
          if (!h) return null;
          pts.push(new THREE.Vector3(X, h.point.y + lift, z));
        }
        return pts;
      }
      function fill(id, pts, r, mat) {
        var part = every[id];
        if (!part || !pts) return;
        var root = part.object, old = [];
        root.traverse(function (o) { if (o.isMesh) old.push(o); });
        old.forEach(function (o) { o.parent.remove(o); });
        root.updateWorldMatrix(true, false);
        var inv = root.matrixWorld.clone().invert();
        var geos = [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, r, 12, false)];
        [pts[0], pts[pts.length - 1]].forEach(function (p) { geos.push(new THREE.SphereGeometry(r, 12, 10).translate(p.x, p.y, p.z)); });
        geos.forEach(function (g) { g.applyMatrix4(inv); root.add(new THREE.Mesh(g, mat)); });
      }
      fill('elec_third_brake_lamp', bar(0.012), 0.0125, std(0x4a070b, 0.12, 0.35));
      fill('elec_third_brake_lamp_support', bar(0.001), 0.009, std(0x0c0d0e, 0.5, 0.1));
    }

    // wheel arch liners (arch_liners.js), so the roof and engine bay hardware is not on show above the tyres
    function archLiners() {
      if (!window.ARCH_LINERS) return {};
      return window.ARCH_LINERS(THREE, { front: 1.2, rear: -1.2, y: 0.31, from: 0.34, inner: 0.54 }, function (front) {
        var q = got[front ? 'ext_front_wings' : 'ext_rear_quarters'], b = got[front ? 'ext_bumper_front' : 'ext_bumper_rear'];
        return [q && q.object, b && b.object];
      });
    }

    // the cowl dam and the mirror motors showed through the panels over them
    function hideInside() {
      var v = new THREE.Vector3(), box = new THREE.Box3();
      function meshes(id) {
        var out = [];
        if (every[id]) { every[id].object.updateWorldMatrix(true, true); every[id].object.traverse(function (o) { if (o.isMesh) out.push(o); }); }
        return out;
      }
      function reshape(o, move) {
        var g = o.geometry.clone(), pos = g.attributes.position, back = o.matrixWorld.clone().invert();
        for (var i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
          move(v); v.applyMatrix4(back); pos.setXYZ(i, v.x, v.y, v.z);
        }
        g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere(); o.geometry = g;
      }
      // cowl dam: any point outside the glass and paint is drawn back toward the middle of the car until just under them
      var cover = [].concat(meshes('ext_windscreen'), meshes('ext_hood'), meshes('ext_front_wings'), meshes('ext_roof_front'));
      var ray = new THREE.Raycaster(), from = new THREE.Vector3(), mid = new THREE.Vector3(), dir = new THREE.Vector3();
      meshes('body_windshield_support_dam').forEach(function (o) {
        reshape(o, function (p) {
          mid.set(p.x, 0.5, 0); dir.copy(p).sub(mid);
          var far = dir.length(); dir.normalize();
          ray.set(from.copy(mid).addScaledVector(dir, 3), dir.clone().negate());
          var hit = ray.intersectObjects(cover, false)[0], most = hit ? 3 - hit.distance - 0.012 : Infinity;
          if (far > most && far - most < 0.12) p.copy(mid).addScaledVector(dir, most);
        });
      });
      // mirror motors: smaller, and centred in their own mirror housing
      [['body_mirror_motor_left', -1], ['body_mirror_motor_right', 1]].forEach(function (q) {
        var motor = meshes(q[0]), shell = new THREE.Box3(), own = new THREE.Box3();
        meshes('ext_mirrors').forEach(function (o) {
          var pos = o.geometry.attributes.position;
          for (var i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); if (v.z * q[1] > 0.7) shell.expandByPoint(v); }
        });
        motor.forEach(function (o) { own.union(box.setFromObject(o)); });
        if (shell.isEmpty() || own.isEmpty()) return;
        var to = shell.getCenter(new THREE.Vector3()), at = own.getCenter(new THREE.Vector3());
        motor.forEach(function (o) { reshape(o, function (p) { p.sub(at).multiplyScalar(0.55).add(to); }); });
      });
    }

    // parts that still cut through the new skin after tuck() (found with reference/measure-kit/scan.js): shift each clear, metres
    function nudge() {
      var SHIFT = {
        air_cleaner_lid: [0, -0.045, 0], air_cleaner_housing: [0, -0.045, 0], air_filter_element: [0, -0.06, 0],
        body_front_impact_absorber_center: [-0.024, 0, 0], body_front_impact_absorber_left: [-0.022, 0, 0], body_front_impact_absorber_right: [-0.022, 0, 0],
        air_intercooler: [-0.022, 0, 0], air_intercooler_scoop: [-0.018, 0, 0], body_rear_impact_absorber_center: [0.013, 0, 0], exh_rear_muffler: [0.016, 0, 0],
        elec_wiper_frame: [0, -0.032, 0], fr_front_shock: [0, -0.032, 0],
        roof_pump_console: [0, 0, -0.026], roof_pump_reservoir: [0, 0, -0.014],
        roof_side_frame_l: [0, -0.008, 0.016], roof_side_frame_r: [0, -0.008, -0.016],
        body_grille_mount_bracket_left: [-0.012, 0, 0], body_grille_mount_bracket_right: [-0.012, 0, 0],
        elec_fog_lamp_bracket_l: [-0.06, 0, 0], elec_fog_lamp_bracket_r: [-0.06, 0, 0], elec_fog_lamp_bulb: [-0.05, 0, 0], roof_hydraulic_line_31: [0, -0.012, -0.012], roof_reinforcement_l: [0, 0, 0.1], roof_reinforcement_r: [0, 0, -0.1]
      };
      Object.keys(SHIFT).forEach(function (id) {
        if (!every[id]) return;
        var root = every[id].object, d = SHIFT[id];
        root.updateWorldMatrix(true, true);
        (function walk(o) {
          if (o !== root && owned.has(o)) return;
          if (o.isMesh) {
            var at = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld).add(new THREE.Vector3(d[0], d[1], d[2]));
            o.position.copy(o.parent.worldToLocal(at));
          } else o.children.slice().forEach(walk);
        })(root);
      });
    }

    // front bumper as on the car: square painted washer covers and a flat rectangular fog lamp at each end of the intake
    function bumperFittings() {
      var front = [];
      Object.keys(got).forEach(function (id) { if (id === 'ext_bumper_front') got[id].object.traverse(function (o) { if (o.isMesh) front.push(o); }); });
      var from = new THREE.Vector3(), back = new THREE.Vector3(-1, 0, 0), caster = new THREE.Raycaster();
      function surface(y, z) { caster.set(from.set(3, y, z), back); var h = caster.intersectObjects(front, false)[0]; return h ? h.point.x : null; }
      function sideSurface(x, y, s) { caster.set(from.set(x, y, 2 * s), new THREE.Vector3(0, 0, -s)); var h = caster.intersectObjects(front, false)[0]; return h ? h.point.z : null; }
      // a closed outline [[u, v], ...]: corners rounded (cut twice), then evenly filled in
      function round(p) {
        for (var k = 0; k < 2; k++) {
          var q = [];
          p.forEach(function (a, i) { var b = p[(i + 1) % p.length]; q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); });
          p = q;
        }
        var out = [];
        p.forEach(function (a, i) { var b = p[(i + 1) % p.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.008)); for (var j = 0; j < n; j++) out.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); });
        return out;
      }
      function middle(p) { var c = [0, 0]; p.forEach(function (a) { c[0] += a[0] / p.length; c[1] += a[1] / p.length; }); return c; }
      function grow(p, d) { var c = middle(p); return p.map(function (a) { var u = a[0] - c[0], v = a[1] - c[1], l = Math.hypot(u, v); return [a[0] + u / l * d, a[1] + v / l * d]; }); }
      // rings of points joined up, turned to face along `out`; at(u, v) gives the point in space
      function sheet(rings, at, out, finish) {
        var n = rings[0].length, pts = [], tri = [];
        rings.forEach(function (r) { r.forEach(function (a) { pts.push(at(a[0], a[1])); }); });
        if (pts.indexOf(null) >= 0) return null;
        return solid(pts, rings.length, n, out, finish);
      }
      function solid(pts, nr, n, out, finish) {
        var tri = [], e = new THREE.Vector3(), f = new THREE.Vector3(), sum = new THREE.Vector3();
        for (var j = 0; j < nr - 1; j++) for (var i = 0; i < n; i++) { var a = j * n + i, b = j * n + (i + 1) % n; tri.push(a, b, b + n, a, b + n, a + n); }
        for (i = 0; i < tri.length; i += 3) sum.add(e.subVectors(pts[tri[i + 1]], pts[tri[i]]).cross(f.subVectors(pts[tri[i + 2]], pts[tri[i]])));
        if (sum.dot(out) < 0) for (i = 0; i < tri.length; i += 3) { var t = tri[i + 1]; tri[i + 1] = tri[i + 2]; tri[i + 2] = t; }
        var geo = new THREE.BufferGeometry().setFromPoints(pts); geo.setIndex(tri); geo.computeVertexNormals();
        return new THREE.Mesh(geo.toNonIndexed(), FINISH[finish]());
      }
      function filled(p) { var c = middle(p); return [0, 0.2, 0.4, 0.6, 0.8, 1].map(function (k) { return p.map(function (a) { return [c[0] + (a[0] - c[0]) * k, c[1] + (a[1] - c[1]) * k]; }); }); }
      function refit(id, meshes) {
        var part = every[id];
        if (!part || meshes.indexOf(null) >= 0) return;
        var root = part.object, old = [];
        root.traverse(function (o) { if (o.isMesh) old.push(o); });
        old.forEach(function (o) { o.parent.remove(o); });
        root.updateWorldMatrix(true, false);
        var inv = root.matrixWorld.clone().invert();
        meshes.forEach(function (m) { m.geometry.applyMatrix4(inv); root.add(m); });
      }
      function recolour(id, hex) {
        if (every[id]) every[id].object.traverse(function (o) { if (o.isMesh) { o.material = o.material.clone(); o.material.color.set(hex); } });
      }
      recolour('elec_fog_lamp_bracket_l', 0x141516); recolour('elec_fog_lamp_bracket_r', 0x141516);
      var front1 = new THREE.Vector3(1, 0, 0);
      [['l', -1], ['r', 1]].forEach(function (p) {
        var s = p[1];
        function onFront(lift) { return function (a, y) { var x = surface(y, s * a); return x === null ? null : new THREE.Vector3(x + lift, y, s * a); }; }
        function onSide(lift) { return function (x, y) { var z = sideSurface(x, y, s); return z === null ? null : new THREE.Vector3(x, y, z + s * lift); }; }

        // headlamp washer cover, (|z|, y): flush painted square with a thin seam, on the panel between lamp and bumper crease
        var cap = round([[0.538, 0.489], [0.574, 0.489], [0.582, 0.489], [0.582, 0.497], [0.582, 0.515], [0.582, 0.523], [0.574, 0.523], [0.538, 0.523], [0.53, 0.523], [0.53, 0.515], [0.53, 0.497], [0.53, 0.489]]);
        refit('elec_headlamp_washer_nozzle_' + p[0], [sheet(filled(grow(cap, 0.002)), onFront(0.0025), front1, 'seam'), sheet(filled(cap), onFront(0.004), front1, 'paint')]);

        // fog lamp, (|z|, y): wide lens over the outer end of the lower intake, rounded with the pocket, inner end slanted
        var lens = round([[0.485, 0.312], [0.625, 0.311], [0.655, 0.326], [0.664, 0.350], [0.650, 0.373], [0.622, 0.385], [0.527, 0.385]]);
        var rings = filled(lens), m = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], r = [0, 0, 0], samples = [];
        rings.forEach(function (ring) { ring.forEach(function (a) { var x = surface(a[1], s * a[0]); if (x !== null) samples.push([[1, a[0], a[1]], x]); }); });
        samples.forEach(function (q) { for (var i = 0; i < 3; i++) { r[i] += q[0][i] * q[1]; for (var j = 0; j < 3; j++) m[i][j] += q[0][i] * q[0][j]; } });
        var fit = new THREE.Vector3(r[0], r[1], r[2]).applyMatrix3(new THREE.Matrix3().set(m[0][0], m[0][1], m[0][2], m[1][0], m[1][1], m[1][2], m[2][0], m[2][1], m[2][2]).invert());
        var proud = 0.003 + Math.max.apply(null, samples.map(function (q) { return q[1] - fit.x - fit.y * q[0][1] - fit.z * q[0][2]; }));
        var flat = function (a, y) { return new THREE.Vector3(fit.x + fit.y * a + fit.z * y + proud, y, s * a); };   // the lens is flat
        var edge = grow(lens, 0.006), rim = lens.map(function (a) { return flat(a[0], a[1]); });
        var foot = edge.map(function (a) { return onFront(0.002)(a[0], a[1]); });
        refit('elec_fog_lamp_' + p[0], [sheet(rings, flat, front1, 'fog'),
          foot.indexOf(null) >= 0 ? null : solid(foot.concat(rim), 2, lens.length, front1, 'black')]);

        // side marker, (x, y): smoked strip with rounded ends on the side of the bumper, traced on the car video
        var strip = round([[1.646, 0.455], [1.666, 0.449], [1.798, 0.438], [1.798, 0.470], [1.666, 0.483], [1.646, 0.477]]);
        refit('elec_side_marker_' + p[0], [sheet(filled(grow(strip, 0.005)), onSide(0.003), new THREE.Vector3(0, 0, s), 'black'),
          sheet(filled(strip), onSide(0.006), new THREE.Vector3(0, 0, s), 'fog')]);
      });
    }

    // Fittings were placed against the old body. Where one would show through the new skin, pull it just inside
    // (lamps: flush with it). Height maps of the skin, on a 2 cm grid, stand in for thousands of rays.
    function tuck() {
      var CELL = 0.02, maps = { top: new Map(), front: new Map(), rear: new Map(), left: new Map(), right: new Map() };
      function key(a, b) { return Math.round(a / CELL) * 4096 + Math.round(b / CELL); }
      function mark(map, a, b, v) { var k = key(a, b), o = map.get(k); if (o === undefined || v > o) map.set(k, v); }
      var a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), q = new THREE.Vector3();
      Object.keys(groups).forEach(function (name) {
        if (/glass|silver/.test(name)) return;
        var p = groups[name].p;
        for (var i = 0; i < p.length; i += 9) {
          a.fromArray(p, i); b.fromArray(p, i + 3); c.fromArray(p, i + 6);
          var n = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), a.distanceTo(c), b.distanceTo(c)) / CELL));
          for (var u = 0; u <= n; u++) for (var w = 0; w <= n - u; w++) {
            q.set(0, 0, 0).addScaledVector(a, u / n).addScaledVector(b, w / n).addScaledVector(c, 1 - (u + w) / n);
            mark(maps.top, q.x, q.z, q.y);
            if (q.x > 1.3) mark(maps.front, q.y, q.z, q.x);
            if (q.x < -1.4) mark(maps.rear, q.y, q.z, -q.x);
            if (q.z > 0.45) mark(maps.right, q.x, q.y, q.z);
            if (q.z < -0.45) mark(maps.left, q.x, q.y, -q.z);
          }
        }
      });
      var LAMP = /^elec_(fog|turn|side_marker|side_repeater|front_)/;
      var SKIP = /^(ext_|elec_(head|tail|third|licence|wiper|antenna|washer_nozzle)|whl|wheel|fr_tire|rr_tire|fr_wheel|rr_wheel|exh_tail)|tire|tyre|wheel_(assembly|rim|hub)/;
      var v = new THREE.Vector3();
      Object.keys(every).forEach(function (id) { owned.set(every[id].object, id); });
      Object.keys(every).forEach(function (id) {
        if (SKIP.test(id)) return;
        var root = every[id].object, gap = LAMP.test(id) ? -0.004 : /headlamp_washer/.test(id) ? 0.022 : 0.01;
        root.updateWorldMatrix(true, true);
        (function walk(o) {
          if (o !== root && owned.has(o)) return;
          o.children.forEach(walk);
          if (!o.isMesh || o.isInstancedMesh || (o.userData.dyn && o.geometry.type === 'BufferGeometry')) return;
          var g = o.geometry.clone(), pos = g.attributes.position, back = o.matrixWorld.clone().invert(), moved = false, h;
          for (var i = 0; i < pos.count; i++) {
            v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
            var was = v.x + v.y * 7 + v.z * 13;
            // hood and trunk lid from above
            if (((v.x > 0.6 && v.y > 0.55) || (v.x < -1.4 && v.y > 0.86)) && (h = maps.top.get(key(v.x, v.z))) !== undefined && v.y > h - gap) v.y = h - gap;
            if (v.x > 1.45 && (h = maps.front.get(key(v.y, v.z))) !== undefined && v.x > h - gap) v.x = h - gap;
            if (v.x < -1.6 && (h = maps.rear.get(key(v.y, v.z))) !== undefined && -v.x > h - gap) v.x = -(h - gap);
            var pillar = v.y >= 1.0 && v.y < 1.25 && Math.abs(v.z) > 0.45 && /^roof_/.test(id);   // roof hardware behind the pillars
            if ((v.y > 0.34 && v.y < 1.0 && Math.abs(v.z) > 0.55) || pillar) {
              h = (v.z > 0 ? maps.right : maps.left).get(key(v.x, v.y));
              var g2 = pillar ? 0.016 : gap;
              if (h !== undefined && Math.abs(v.z) > h - g2) v.z = Math.sign(v.z) * (h - g2);
            }
            if (Math.abs(v.x + v.y * 7 + v.z * 13 - was) > 1e-6) moved = true;
            v.applyMatrix4(back);
            pos.setXYZ(i, v.x, v.y, v.z);
          }
          if (moved) { g.computeBoundingBox(); g.computeBoundingSphere(); o.geometry = g; }
        })(root);
      });
    }
  });
})();
