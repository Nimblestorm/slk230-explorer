/* E30 trim area: exterior trim, lights and interior, matched by eye to photos of the car (black US 325is).
   Shapes and positions are approximate. Frame as in model_e30.js: +x front, +y up, +z passenger. */
(function () {
  'use strict';

  var INFO = [
    { id: 'ext_trim_roundel_hood', name: 'Bonnet roundel', group: 'Body', what: 'Blue and white BMW badge at the front of the bonnet.' },
    { id: 'ext_trim_roundel_boot', name: 'Boot roundel', group: 'Body', what: 'Blue and white BMW badge in the middle of the boot lid. The photos show no model lettering beside it.' },
    { id: 'ext_trim_plate_front', name: 'Front number plate', group: 'Body', what: 'Long plate on the front bumper, left blank here.' },
    { id: 'ext_trim_plate_rear', name: 'Rear number plate', group: 'Body', what: 'US size plate between the tail lights, left blank here.' },
    { id: 'ext_trim_marker_front', name: 'Front side markers', group: 'Body', what: 'Orange reflector lamps on the sides of the front bumper.' },
    { id: 'ext_trim_marker_rear', name: 'Rear side markers', group: 'Body', what: 'Red reflector lamps on the sides of the rear bumper.' },
    { id: 'ext_trim_valance', name: 'Front lower valance', group: 'Body', what: 'Black apron under the front bumper with the lower air opening. Its shape is estimated from the photos.' },
    { id: 'ext_trim_foglamps', name: 'Fog lamps', group: 'Body', what: 'Clear rectangular lamps set into the lower valance.' },
    { id: 'ext_trim_sunroof', name: 'Sunroof panel seam', group: 'Body', what: 'Outline of the sliding sunroof panel in the roof. Its size is estimated from the photos.' },
    { id: 'e30_cab_cluster', name: 'Instrument cluster', group: 'Cabin', what: 'Speedometer to 140 MPH, rev counter with red zone and fuel economy gauge, fuel and coolant temperature gauges. Drawn from a photo of the car; the mileage is set to zero.' },
    { id: 'e30_cab_warning_strip', name: 'Warning light strip', group: 'Cabin', what: 'Row of oil, brake, anti-lock and charging warnings under the gauges.' },
    { id: 'e30_cab_steering_wheel', name: 'Steering wheel', group: 'Cabin', what: 'Three spoke sport wheel with a centre horn pad. The spoke layout is assumed, as no photo shows the whole wheel.' }
  ];

  /* mod parts that the photos do not have, or that the parts above replace */
  var DROP = ['ext_lettering_325is', 'ext_hood_logo', 'ext_trunk_logo', 'ext_signal_fl_bis', 'ext_signal_fr_bis',
    'e30_speed_240', 'e30_rpm_6000', 'e30_fuel_60', 'e30_water', 'e30_liter', 'e30_speedodo_analog', 'e30_decals_gauges'];

  /* drop the cards of the mod pieces this file replaces (new cards register themselves with E30_AREAS) */
  window.PARTS = window.PARTS.filter(function (p) { return DROP.indexOf(p.id) < 0; });

  var INTERIOR = /^(e30_(intmirror|sunvisor|roof_int|int|doorpanel_|gauges|dash|centerdash|clim|obc|obdscreen|radio|lowerdash|parkingbrake|shifter|seat)|ext_(wiperstalk|rearpannels|grid|2window|manivel))/;

  function build(THREE, parts, kit) {
    DROP.forEach(function (id) { delete parts[id]; });

    function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    function texture(c) { var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

    /* a soft outdoor scene for the paint, glass and lamps to reflect: without it black paint is a flat silhouette */
    var sky = canvas(512, 256), s = sky.getContext('2d');
    var g = s.createLinearGradient(0, 0, 0, 256);
    [[0, '#3d4a60'], [0.3, '#66758c'], [0.44, '#8d9bb0'], [0.48, '#ffffff'], [0.5, '#4d5348'], [0.54, '#6f716f'], [0.75, '#46474a'], [1, '#2c2d30']].forEach(function (k) { g.addColorStop(k[0], k[1]); });
    s.fillStyle = g; s.fillRect(0, 0, 512, 256);
    s.fillStyle = '#ffffff';
    [[40, 40, 70, 30], [200, 20, 100, 22], [360, 55, 60, 45]].forEach(function (r) { s.fillRect(r[0], r[1], r[2], r[3]); });
    var env = texture(sky); env.mapping = THREE.EquirectangularReflectionMapping;

    /* envMapIntensity values differ per look on purpose: the page merges meshes that have the same look */
    function reflect(m, strength) { m.envMap = env; m.envMapIntensity = strength; m.needsUpdate = true; }
    function look(m, colour, roughness, metalness) {
      m.color.set(colour); if (roughness != null) m.roughness = roughness; if (metalness != null) m.metalness = metalness;
    }
    function mat(colour, roughness, metalness, opacity, strength) {
      var m = kit.material(colour, roughness, metalness, opacity);
      if (strength) reflect(m, strength);
      return m;
    }

    /* smooth the panels but keep edges sharper than the crease angle, so the body lines catch the light */
    function smooth(geometry, degrees) {
      var P = geometry.attributes.position, N = geometry.attributes.normal, n = P.count, limit = Math.cos(degrees * Math.PI / 180);
      var faces = [], at = {}, keys = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), i;
      for (i = 0; i < n; i += 3) {
        a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2);
        var f = c.sub(b).cross(a.sub(b)).clone();
        faces.push({ area: f, unit: f.clone().normalize() });
      }
      for (i = 0; i < n; i++) {
        var key = Math.round(P.getX(i) * 2000) + ',' + Math.round(P.getY(i) * 2000) + ',' + Math.round(P.getZ(i) * 2000);
        keys.push(key); (at[key] = at[key] || []).push(faces[i / 3 | 0]);
      }
      var sum = new THREE.Vector3();
      for (i = 0; i < n; i++) {
        var own = faces[i / 3 | 0];
        sum.set(0, 0, 0);
        at[keys[i]].forEach(function (f) {
          var d = f.unit.dot(own.unit);
          if (Math.abs(d) > limit) sum.addScaledVector(f.area, d < 0 ? -1 : 1);
        });
        if (sum.lengthSq() > 0) { sum.normalize(); N.setXYZ(i, sum.x, sum.y, sum.z); }
      }
      N.needsUpdate = true;
    }

    /* ---------- recolour the mod meshes by their material names ---------- */
    Object.keys(parts).forEach(function (id) {
      var inside = INTERIOR.test(id);
      parts[id].object.traverse(function (o) {
        if (!o.isMesh) return;
        var m = o.material, name = o.name;
        if (inside) {
          var colour = { mate30_int: '#242427', mate30_dash: '#1e1e21', mate30_seats: '#38383c', mate30_carpet: '#1c1c1f',
            mate30_plastic: '#19191c', mate30_interior_m3: '#2b2b2f', mate30_lead: '#161618', mate30_lead2: '#161618', mate30_roof: '#4b4c51' }[name];
          if (colour) look(m, colour, name === 'mate30_seats' || name === 'mate30_carpet' ? 0.92 : 0.7, 0.05);
          return;
        }
        if (name === 'mate30_paint' || (name === 'mate30_roof' && id === 'ext_roof')) {
          look(m, '#060709', 0.13, 0.15); reflect(m, 1.35); smooth(o.geometry, 32);
        } else if (name === 'mate30_plastic') {
          if (id === 'ext_grille_l' || id === 'ext_grille_r') { look(m, '#1d1e21', 0.38, 0.2); reflect(m, 1.1); }
          else if (id === 'ext_grille') { look(m, '#111215', 0.22, 0.3); reflect(m, 1.4); }
          else if (/^ext_(doortrim|bodytrim|fendertrim)/.test(id)) { look(m, '#222327', 0.32, 0.1); reflect(m, 0.95); }
          else { look(m, '#101113', 0.5, 0.05); reflect(m, 0.7); }
        } else if (name === 'mate30_chrom' && /^ext_(grille_harico|bumper|body_tail|headlightframe)/.test(id)) {
          look(m, '#121316', 0.2, 0.4); reflect(m, 1.5);
        } else if (name === 'mate30_glassbis' && id.indexOf('ext_') === 0) {
          look(m, '#4a5a60', 0.05, 0.1); m.opacity = 0.34; reflect(m, 1.25);
        } else if (name === 'mate30_lightglass') {
          look(m, '#e8f0f6', 0.04, 0.1); m.opacity = 0.2; reflect(m, 1.8);
        } else if (name === 'mate30_headlight' || name === 'mate30_hightheadlight') {
          look(m, '#dfe3e8', 0.16, 0.9); reflect(m, 1.7);
        } else if (name === 'mirror_CE' || name === 'mirror_CX') {
          look(m, '#c4ccd6', 0.04, 1); reflect(m, 1.6);
        }
      });
    });

    /* US tail lights: amber outer section, red, and a clear reversing light band in the inner section */
    function lamp(m, colour, glow) { look(m, colour, 0.25, 0.05); m.emissive.set(colour).multiplyScalar(glow); }
    ['l', 'r'].forEach(function (side) {
      var lens = parts['ext_taillight_r_bis'.replace('_r_', '_' + side + '_')], glass = parts['ext_taillight_glass_r_bis'.replace('_r_', '_' + side + '_')];
      if (lens) lens.object.traverse(function (o) {
        if (!o.isMesh) return;
        if (/signal/.test(o.name)) { lamp(o.material, '#f08a12', 0.3); o.material.opacity = 1; o.material.transparent = false; o.material.depthWrite = true; }
        else if (o.name === 'mate30_reverselight') lamp(o.material, '#eef0ee', 0.3);
        else if (o.name === 'mate30_chrom') lamp(o.material, '#6e0a0c', 0.15);
        else lamp(o.material, '#c20d10', 0.2);
      });
      if (glass) glass.object.traverse(function (o) {
        if (!o.isMesh) return;
        var box = new THREE.Box3().setFromObject(o), outer = Math.min(Math.abs(box.min.z), Math.abs(box.max.z)) > 0.6;
        var clear = box.max.y - box.min.y < 0.09;
        look(o.material, outer ? '#ff9a14' : clear ? '#f4f6f6' : '#d0080c', 0.06, 0.05);
        o.material.opacity = clear ? 0.25 : 0.42; reflect(o.material, clear ? 0.9 : 0.55);
      });
    });

    /* ---------- added parts ---------- */
    function group(id) { var x = new THREE.Group(); kit.add(id, x); return x; }
    function put(parent, geometry, material, x, y, z, name) {
      var mesh = new THREE.Mesh(geometry, material); mesh.position.set(x || 0, y || 0, z || 0); mesh.name = name || 'trim';
      parent.add(mesh); return mesh;
    }
    function rounded(w, h, r) {
      var sh = new THREE.Shape(), x = w / 2, y = h / 2;
      sh.moveTo(-x + r, -y); sh.lineTo(x - r, -y); sh.quadraticCurveTo(x, -y, x, -y + r); sh.lineTo(x, y - r); sh.quadraticCurveTo(x, y, x - r, y);
      sh.lineTo(-x + r, y); sh.quadraticCurveTo(-x, y, -x, y - r); sh.lineTo(-x, -y + r); sh.quadraticCurveTo(-x, -y, -x + r, -y);
      return sh;
    }
    function slab(w, h, depth, r) {
      var geo = new THREE.ExtrudeGeometry(rounded(w, h, r), { depth: depth, bevelEnabled: false, curveSegments: 6 });
      geo.translate(0, 0, -depth / 2); return geo;
    }

    /* BMW roundel */
    var rc = canvas(256, 256), r = rc.getContext('2d');
    function disc(radius, fill) { r.fillStyle = fill; r.beginPath(); r.arc(128, 128, radius, 0, Math.PI * 2); r.fill(); }
    disc(128, '#d9dde2'); disc(119, '#08090b'); disc(78, '#d9dde2');
    for (var q = 0; q < 4; q++) {
      r.fillStyle = q % 2 ? '#1673c4' : '#f6f8fa'; r.beginPath(); r.moveTo(128, 128);
      r.arc(128, 128, 73, -Math.PI + q * Math.PI / 2, -Math.PI / 2 + q * Math.PI / 2); r.fill();
    }
    r.fillStyle = '#f2f4f6'; r.font = 'bold 36px Arial, sans-serif'; r.textAlign = 'center'; r.textBaseline = 'middle';
    [['B', -0.78], ['M', 0], ['W', 0.78]].forEach(function (l) { r.save(); r.translate(128, 128); r.rotate(l[1]); r.fillText(l[0], 0, -99); r.restore(); });
    var roundelMap = texture(rc);
    function roundelMaterial() {
      var m = mat('#ffffff', 0.18, 0.1); m.map = roundelMap; m.emissiveMap = roundelMap; m.emissive.set('#333333'); return m;
    }

    var ray = new THREE.Raycaster();
    function surface(id, from, direction) {
      var object = parts[id] && parts[id].object; if (!object) return null;
      object.updateMatrixWorld(true);
      ray.set(new THREE.Vector3().fromArray(from), new THREE.Vector3().fromArray(direction));
      var hit = ray.intersectObject(object, true)[0]; if (!hit) return null;
      var normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
      if (normal.dot(ray.ray.direction) > 0) normal.negate();
      return { point: hit.point, normal: normal };
    }
    [['ext_trim_roundel_hood', 'ext_hood', [1.945, 2, 0], [0, -1, 0], [-1, 0, 0], [1.945, 0.74, 0], [0.5, 0.87, 0]],
     ['ext_trim_roundel_boot', 'ext_trunk', [-3, 0.795, 0], [1, 0, 0], [0, 1, 0], [-2.165, 0.795, 0], [-1, 0.2, 0]]].forEach(function (d) {
      var hit = surface(d[1], d[2], d[3]) || { point: new THREE.Vector3().fromArray(d[5]), normal: new THREE.Vector3().fromArray(d[6]).normalize() };
      var mesh = put(group(d[0]), new THREE.CircleGeometry(0.041, 40), roundelMaterial(), 0, 0, 0, 'roundel');
      mesh.position.copy(hit.point).addScaledVector(hit.normal, 0.006);
      mesh.up.fromArray(d[4]); mesh.lookAt(mesh.position.clone().add(hit.normal));
    });

    /* blank number plates: no numbers or text on purpose */
    var white = mat('#e9ebee', 0.45, 0.05), blue = mat('#1c4fa8', 0.4, 0.05), edge = mat('#9a9ea5', 0.35, 0.6);
    var rear = group('ext_trim_plate_rear');
    put(rear, slab(0.31, 0.158, 0.004, 0.01), edge, -2.18, 0.638, 0).rotation.y = -Math.PI / 2;
    put(rear, slab(0.3, 0.148, 0.004, 0.008), white, -2.1825, 0.638, 0).rotation.y = -Math.PI / 2;
    var front = group('ext_trim_plate_front');
    put(front, slab(0.51, 0.116, 0.006, 0.008), white, 2.08, 0.42, 0).rotation.y = Math.PI / 2;
    put(front, slab(0.045, 0.106, 0.002, 0.004), blue, 2.0845, 0.42, 0.228).rotation.y = Math.PI / 2;

    /* side markers on the bumper ends */
    [['ext_trim_marker_front', 1.745, 0.432, 0.782, '#e2470d'], ['ext_trim_marker_rear', -1.71, 0.432, 0.814, '#b80d10']].forEach(function (d) {
      var x = group(d[0]), m = mat(d[4], 0.18, 0.1, 1, 0.65), rim = mat('#0b0c0e', 0.5, 0.05);
      m.emissive.set(d[4]).multiplyScalar(0.25);
      [-1, 1].forEach(function (side) {
        put(x, slab(0.135, 0.036, 0.006, 0.008), rim, d[1], d[2], side * (d[3] + 0.001));
        put(x, slab(0.122, 0.025, 0.006, 0.006), m, d[1], d[2], side * (d[3] + 0.004));
      });
    });

    /* front valance: a band that follows the bumper outline, set back a little */
    var outline = [[1.76, 0.765], [1.875, 0.745], [1.955, 0.65], [1.99, 0.5], [2.03, 0.3], [2.035, 0]];
    outline = outline.concat(outline.slice(0, -1).reverse().map(function (p) { return [p[0], -p[1]]; }));
    var positions = [];
    for (var i = 0; i + 1 < outline.length; i++) {
      var a = outline[i], b = outline[i + 1];
      var a0 = [a[0] - 0.035, 0.235, a[1] * 0.97], b0 = [b[0] - 0.035, 0.235, b[1] * 0.97], a1 = [a[0], 0.368, a[1]], b1 = [b[0], 0.368, b[1]];
      positions = positions.concat(a0, b0, b1, a0, b1, a1);
    }
    var apron = new THREE.BufferGeometry();
    apron.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); apron.computeVertexNormals();
    var valance = group('ext_trim_valance');
    put(valance, apron, mat('#0e0f11', 0.45, 0.05, 1, 0.75));
    var hole = mat('#010101', 0.95, 0);
    put(valance, slab(0.56, 0.062, 0.008, 0.02), hole, 2.017, 0.295, 0).rotation.y = Math.PI / 2;

    var fog = group('ext_trim_foglamps'), fogLens = mat('#8f9ca9', 0.05, 0.6, 1, 1.45), housing = mat('#08090a', 0.5, 0.1);
    [-1, 1].forEach(function (side) {
      var turn = Math.PI / 2 + side * 0.17;
      put(fog, slab(0.19, 0.08, 0.014, 0.012), housing, 1.983, 0.303, side * 0.49).rotation.y = turn;
      put(fog, slab(0.165, 0.058, 0.014, 0.008), fogLens, 1.987, 0.303, side * 0.49).rotation.y = turn;
    });

    /* sunroof seam, laid on the roof skin */
    var seam = rounded(0.46, 0.8, 0.07).getSpacedPoints(96), path = [];
    seam.forEach(function (p) {
      var x = -0.14 + p.x, z = p.y, hit = surface('ext_roof', [x, 2, z], [0, -1, 0]);
      if (hit) path.push(hit.point.clone().add(new THREE.Vector3(0, 0.0015, 0)));
    });
    if (path.length > 20) put(group('ext_trim_sunroof'), new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path, true), 200, 0.0038, 6, true),
      mat('#2a2c31', 0.35, 0.3, 1, 0.85));

    /* ---------- instrument cluster, drawn from the photo of the car ---------- */
    var faceNormal = new THREE.Vector3(-0.936, 0.352, 0).normalize(), faceUp = new THREE.Vector3(0.352, 0.936, 0).normalize();
    var basis = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), faceUp, faceNormal);
    function face(id, c, w, h, dy, lift) {
      var t = texture(c), m = mat('#ffffff', 0.85, 0);
      m.map = t; m.emissiveMap = t; m.emissive.set('#8a8a8a'); m.alphaTest = 0.5;
      var mesh = put(group(id), new THREE.PlaneGeometry(w, h), m, 0, 0, 0, 'cluster');
      mesh.quaternion.setFromRotationMatrix(basis);
      mesh.position.set(0.615, 0.825, -0.333).addScaledVector(faceUp, dy).addScaledVector(faceNormal, lift);
    }

    var cc = canvas(1600, 480), d = cc.getContext('2d');
    function X(dz) { return (dz + 0.16) * 5000; }
    function Y(dy) { return (0.06 - dy) * 5000; }
    d.beginPath();
    [[-0.158, -0.036], [-0.158, 0.018], [-0.11, 0.046], [-0.07, 0.06], [0.07, 0.06], [0.11, 0.046], [0.158, 0.018], [0.158, -0.036]].forEach(function (p, i) { d[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1])); });
    d.closePath(); d.fillStyle = '#45474c'; d.fill();
    d.textAlign = 'center'; d.textBaseline = 'middle';
    /* angles are in degrees, clockwise from 12 o'clock */
    function point(cx, cy, angle, radius) { var a = angle * Math.PI / 180; return [cx + Math.sin(a) * radius, cy - Math.cos(a) * radius]; }
    function line(cx, cy, angle, r0, r1, width, colour) {
      var p = point(cx, cy, angle, r0), q = point(cx, cy, angle, r1);
      d.strokeStyle = colour || '#eceef0'; d.lineWidth = width; d.beginPath(); d.moveTo(p[0], p[1]); d.lineTo(q[0], q[1]); d.stroke();
    }
    function text(t, x, y, size, colour) { d.fillStyle = colour || '#eceef0'; d.font = 'bold ' + size + 'px Arial, sans-serif'; d.fillText(t, x, y); }
    function on(cx, cy, angle, radius, t, size) { var p = point(cx, cy, angle, radius); text(t, p[0], p[1], size); }
    function dial(cx, cy, radius) {
      d.fillStyle = '#0c0d10'; d.beginPath(); d.arc(cx, cy, radius, 0, Math.PI * 2); d.fill();
      d.strokeStyle = '#1d1f23'; d.lineWidth = 6; d.stroke();
    }
    function hub(x, y, radius) { d.fillStyle = '#17181b'; d.beginPath(); d.arc(x, y, radius, 0, Math.PI * 2); d.fill(); }
    function odometer(x, y, digits) {
      for (var i = 0; i < digits; i++) {
        var left = x - digits * 13 + i * 26;
        d.fillStyle = '#26272b'; d.fillRect(left, y - 17, 24, 34); text('0', left + 12, y + 1, 28);
      }
    }
    /* speedometer */
    var sx = X(-0.049), sy = Y(0.01), R = 205, v;
    function mph(value) { return -143.5 + value * 1.85; }
    dial(sx, sy, R);
    for (v = 0; v <= 150; v += 5) line(sx, sy, mph(v), R * (v % 20 === 0 && v ? 0.81 : 0.87), R * 0.97, v % 10 ? 4 : 8);
    for (v = 20; v <= 140; v += 20) on(sx, sy, mph(v), R * 0.66, String(v), 36);
    for (v = 20; v <= 240; v += 20) { on(sx, sy, mph(v / 1.609), R * 0.46, String(v), 18); line(sx, sy, mph(v / 1.609), R * 0.54, R * 0.57, 3); }
    text('miles', sx, sy - 71, 17); odometer(sx, sy - 46, 6); odometer(sx, sy + 58, 4);
    text('km/h', sx, sy + 98, 17); text('MPH', sx, sy + 127, 27); text('ELECTRONIC', sx, sy + 150, 18);
    line(sx, sy, mph(0), -35, R * 0.86, 9, '#e3262b'); hub(sx, sy, 23);
    /* rev counter with the fuel economy gauge under it */
    var tx = X(0.0495), ty = Y(0.01);
    function rpm(value) { return -112 + value * 31.7; }
    dial(tx, ty, R);
    for (v = 0; v <= 7; v += 0.5) line(tx, ty, rpm(v), R * (v % 1 ? 0.88 : 0.81), R * 0.97, v % 1 ? 4 : 8);
    d.strokeStyle = '#d32227'; d.lineWidth = R * 0.13; d.beginPath();
    d.arc(tx, ty, R * 0.9, (rpm(6.25) - 90) * Math.PI / 180, (rpm(7) - 90) * Math.PI / 180); d.stroke();
    for (v = 0; v <= 7; v++) on(tx, ty, rpm(v), R * 0.66, String(v), 36);
    text('1/min', tx, ty - 78, 24); text('x1000', tx, ty - 52, 24);
    d.strokeStyle = '#2b2d31'; d.lineWidth = 4; d.beginPath(); d.moveTo(tx - 150, ty + 100); d.quadraticCurveTo(tx, ty + 46, tx + 150, ty + 100); d.stroke();
    [[-145, '40', 7], [-155, '25', 7], [-163, '20', 7], [-172, '15', 7], [167, '10', 7], [150, '5', 7], [138, '0', 7]].forEach(function (m) {
      line(tx, ty, m[0], R * 0.8, R * 0.97, m[2]); on(tx, ty, m[0], R * 0.68, m[1], 23);
    });
    line(tx, ty, -148, R * 0.8, R * 0.97, 22); line(tx, ty, 134, R * 0.78, R * 0.97, 5);
    text('MPG', tx, ty + 112, 16);
    line(tx, ty, rpm(0.75), -20, R * 0.85, 9, '#e3262b'); hub(tx, ty, 23);
    /* fuel and coolant temperature */
    var fx = X(-0.124), wx = X(0.124), gy = Y(-0.009), S = 118;
    dial(fx, gy, S); dial(wx, gy, S);
    [-48, -24, 0, 24, 48].forEach(function (a) { line(fx, gy + 55, a, 135, 158, a % 48 ? 4 : 7); line(wx, gy + 55, a, 135, 158, 4); });
    line(fx, gy + 55, -48, 132, 160, 12, '#d32227'); line(wx, gy + 55, -40, 130, 158, 20, '#2a7fd0'); line(wx, gy + 55, 40, 130, 158, 20, '#d32227');
    text('R', fx - 96, gy - 50, 22); text('1/2', fx, gy - 82, 22); text('F', fx + 74, gy - 58, 22);
    d.fillStyle = '#eceef0'; d.fillRect(fx - 14, gy - 26, 22, 32); d.fillRect(fx + 11, gy - 14, 5, 18);
    text('UNLEADED GASOLINE', fx, gy + 30, 18); text('ONLY', fx, gy + 92, 19);
    d.fillRect(wx - 4, gy - 30, 8, 38); [-24, -12].forEach(function (o) { d.fillRect(wx, gy + o, 17, 5); }); text('\u2248', wx, gy + 18, 40);
    line(fx, gy + 55, 26, -5, 145, 8, '#e3262b'); line(wx, gy + 55, -5, -5, 140, 8, '#e3262b'); hub(fx, gy + 55, 15); hub(wx, gy + 55, 15);
    /* indicator lamps between the dials, maker mark and trip reset knob */
    var mid = X(0);
    d.fillStyle = '#121316'; d.fillRect(mid - 44, 14, 88, 40); d.fillRect(mid - 24, 72, 48, 34); d.fillRect(mid - 32, 358, 64, 34);
    text('\u21e6 \u21e8', mid, 35, 34, '#cfd3d8'); text('\u2261D', mid, 90, 24, '#cfd3d8'); text('VDO', mid, 322, 17, '#a8abb0');
    d.fillStyle = '#0a0a0c'; d.beginPath(); d.arc(X(-0.096), Y(-0.03), 20, 0, Math.PI * 2); d.fill();
    face('e30_cab_cluster', cc, 0.32, 0.096, 0.012, 0.0048);

    var wc = canvas(1600, 110), w = wc.getContext('2d');
    w.fillStyle = '#0b0c0e'; w.fillRect(0, 0, 1600, 110);
    w.textAlign = 'center'; w.textBaseline = 'middle';
    function label(t, f, size, colour, dy) { w.fillStyle = colour || '#e8eaec'; w.font = 'bold ' + size + 'px Arial, sans-serif'; w.fillText(t, f * 1600, 55 + (dy || 0)); }
    function oilCan(f) {
      var x = f * 1600; w.strokeStyle = '#e8eaec'; w.lineWidth = 5; w.beginPath();
      w.moveTo(x - 38, 40); w.lineTo(x - 18, 50); w.lineTo(x - 14, 72); w.lineTo(x + 14, 72); w.lineTo(x + 38, 42); w.lineTo(x + 8, 52); w.lineTo(x - 18, 50); w.stroke();
    }
    oilCan(0.17); label('PSI', 0.19, 22, null, -23); oilCan(0.3); label('\u00b0F', 0.322, 22, null, -23);
    label('- -', 0.245, 58, '#c3262c'); label('- - -', 0.39, 58, '#c3262c');
    w.fillStyle = '#1b2a1e'; w.fillRect(700, 18, 270, 74); w.fillStyle = '#62c13c'; w.fillRect(875, 44, 30, 22);
    [['PARK', 'BRAKE', 0.615], ['BRAKE', 'LINING', 0.675], ['BRAKE', 'FLUID', 0.738]].forEach(function (l) { label(l[0], l[2], 22, null, -15); label(l[1], l[2], 22, null, 11); });
    w.fillStyle = '#d5391f'; w.fillRect(1230, 14, 92, 82); label('ANTI-', 0.797, 26, '#ffffff', -17); label('LOCK', 0.797, 26, '#ffffff', 17);
    w.strokeStyle = '#e8eaec'; w.lineWidth = 5; w.strokeRect(0.86 * 1600 - 30, 42, 60, 34); w.fillStyle = '#e8eaec';
    w.fillRect(0.86 * 1600 - 22, 32, 12, 10); w.fillRect(0.86 * 1600 + 10, 32, 12, 10);
    oilCan(0.93);
    face('e30_cab_warning_strip', wc, 0.308, 0.02, -0.0525, 0.022);

    /* ---------- three spoke sport steering wheel ---------- */
    var wheel = group('e30_cab_steering_wheel'), tilted = new THREE.Group();
    var toDriver = new THREE.Vector3(-0.94, 0.34, 0).normalize(), upWheel = new THREE.Vector3(0.34, 0.94, 0).normalize();
    tilted.position.set(0.385, 0.718, -0.333);
    tilted.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), upWheel, toDriver));
    wheel.add(tilted);
    var leather = mat('#202023', 0.55, 0.05), pad = mat('#29292d', 0.65, 0.05), spoke = mat('#1a1a1d', 0.45, 0.2);
    put(tilted, new THREE.TorusGeometry(0.182, 0.017, 14, 56), leather);
    [-0.14, Math.PI + 0.14, -Math.PI / 2].forEach(function (angle) {
      var arm = put(tilted, slab(0.16, angle === -Math.PI / 2 ? 0.06 : 0.042, 0.016, 0.012), spoke, Math.cos(angle) * 0.095, Math.sin(angle) * 0.095, -0.004);
      arm.rotation.z = angle;
    });
    put(tilted, slab(0.155, 0.105, 0.034, 0.038), pad, 0, -0.004, 0.006);
    put(tilted, new THREE.CircleGeometry(0.022, 32), roundelMaterial(), 0, -0.004, 0.0245, 'roundel');
    var column = put(tilted, new THREE.CylinderGeometry(0.033, 0.045, 0.07, 20), spoke, 0, 0, -0.045);
    column.rotation.x = Math.PI / 2;
  }

  window.E30_AREAS.push({ info: INFO, build: build });
})();
