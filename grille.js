// upper grille (owned by the grille agent): see model_shell.js place()
(function () {
  'use strict';
  // Front view (|z|, y). Both loops are the sharp creases of the downloaded body itself (vertices, in mm), so the
  // finishes change exactly where the surface folds. RIM = paint edge of the opening, FLOOR = foot of its wall.
  function mm(s) { return s.split(' ').map(function (p) { p = p.split(','); return [p[0] / 1000, p[1] / 1000]; }); }
  var RIM = mm('-10,676 30,676 129,676 160,674 190,673 221,671 255,669 295,666 331,661 358,654 374,644 378,629 ' +
    '380,596 372,581 366,571 361,565 355,560 345,553 326,544 298,534 261,529 221,526 181,524 147,522 122,521 103,520 84,519 33,518 -10,518');
  var FLOOR = mm('-10,671 130,671 163,670 194,668 226,666 260,664 300,661 335,656 357,651 369,645 373,634 373,621 ' +
    '370,610 364,595 357,582 350,568 342,564 333,558 316,550 290,543 258,538 221,536 185,534 153,532 130,531 96,530 62,529 -10,528');
  function inside(p, x, y) {
    var c = false;
    for (var i = 0, j = p.length - 1; i < p.length; j = i++)
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
    return c;
  }
  window.SLK_GRILLE = function (x, y, a) {
    if (x < 1.75 || !inside(RIM, a, y)) return false;
    return inside(FLOOR, a, y) ? 'mesh' : 'black';
  };

  // Mesh as in the car head-on photo: straight rows of small squarish holes (about 14 mm apart) with a plain
  // black bar between the rows, six rows high. Mapped flat from the front.
  var Z = 0.40, Y0 = 0.528, ROW = 0.024, ROWS = 6, COL = 0.014, PX = 2560;     // PX: pixels per metre
  function draw() {
    var c = document.createElement('canvas'); c.width = Math.round(2 * Z * PX); c.height = Math.round(ROWS * ROW * PX);
    var g = c.getContext('2d');
    g.fillStyle = '#020203'; g.fillRect(0, 0, c.width, c.height);
    var cw = COL * PX, hw = 0.0062 * PX, hh = 0.007 * PX;                       // half sizes of a cell's outer edge
    function cell(x, y, w, h) {                                                  // squarish, corners cut
      var k = 0.42;
      g.beginPath(); g.moveTo(x - w * k, y - h); g.lineTo(x + w * k, y - h); g.lineTo(x + w, y - h * k); g.lineTo(x + w, y + h * k);
      g.lineTo(x + w * k, y + h); g.lineTo(x - w * k, y + h); g.lineTo(x - w, y + h * k); g.lineTo(x - w, y - h * k); g.closePath();
    }
    for (var r = 0; r < ROWS; r++) {
      var y = c.height - (r + 0.5) * ROW * PX;
      var web = g.createLinearGradient(0, y - hh, 0, y + hh);                    // light catches the lower lip
      web.addColorStop(0, '#17191b'); web.addColorStop(1, '#41454a');
      for (var x = c.width / 2 - Math.ceil(c.width / 2 / cw) * cw; x <= c.width + cw; x += cw) {
        g.fillStyle = web; cell(x, y, hw + 1.5, hh); g.fill();
        g.fillStyle = '#000'; cell(x, y, hw * 0.68, hh * 0.68); g.fill();
      }
    }
    return c;
  }

  // A thin black bead all round the paint edge, laid on the finished surface: the frame of the grille insert.
  function bead(THREE, meshes) {
    var half = RIM.map(function (p) { return [Math.max(0, p[0]), p[1]]; });
    var loop = half.concat(half.slice(1, -1).reverse().map(function (p) { return [-p[0], p[1]]; }));
    var ray = new THREE.Raycaster(), back = new THREE.Vector3(-1, 0, 0), from = new THREE.Vector3(), pts = [], last = 1.85;
    loop.forEach(function (p, i) {
      var q = loop[(i + 1) % loop.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.012));
      for (var k = 0; k < n; k++) {
        var z = p[0] + (q[0] - p[0]) * k / n, y = p[1] + (q[1] - p[1]) * k / n;
        ray.set(from.set(3, y, z), back);
        var h = ray.intersectObjects(meshes, false)[0];
        if (h && h.point.x > 1.75) last = h.point.x;
        pts.push(new THREE.Vector3(last - 0.001, y, z));
      }
    });
    var geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, 'centripetal'), pts.length * 3, 0.0042, 8, true);
    return new THREE.Mesh(geo.toNonIndexed(), new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: 0.5, metalness: 0.1 }));
  }

  // Put that texture on the shell's grille surface. Added once all scripts have run, so it follows model_shell's builder.
  function skin(THREE) {
    var grille = null;
    (window.SLK_GRILLE_PARTS || []).forEach(function (p) { if (p.ext_grille) grille = p.ext_grille; });
    if (!grille) return { parts: {} };
    var map = new THREE.CanvasTexture(draw()); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    var v = new THREE.Vector3(), surface = [];
    (window.SLK_GRILLE_PARTS || []).forEach(function (p) {
      ['ext_grille', 'ext_bumper_front', 'ext_hood'].forEach(function (id) {
        if (!p[id]) return;
        p[id].object.updateWorldMatrix(true, true);
        p[id].object.traverse(function (o) { if (o.isMesh && o.material.color.getHexString() !== 'd9dde0') surface.push(o); });   // not the star
      });
    });
    var rim = bead(THREE, surface);
    grille.object.traverse(function (o) {
      if (!o.isMesh || !o.material.map) return;
      var pos = o.geometry.attributes.position, uv = [];
      for (var i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        uv.push((v.z + Z) / (2 * Z), (v.y - Y0) / (ROWS * ROW));
      }
      o.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      o.material = new THREE.MeshStandardMaterial({ color: 0xffffff, map: map, roughness: 0.6, metalness: 0.1, side: THREE.DoubleSide });
    });
    rim.geometry.applyMatrix4(grille.object.matrixWorld.clone().invert());
    grille.object.add(rim);
    return { parts: {} };
  }
  document.addEventListener('readystatechange', function add() {
    if (document.readyState !== 'interactive') return;
    document.removeEventListener('readystatechange', add);
    // note every builder's parts, so skin() can find ext_grille
    var seen = window.SLK_GRILLE_PARTS = [];
    window.SLK_MODELS = (window.SLK_MODELS || []).map(function (f) {
      return typeof f !== 'function' ? f : function (THREE) { var r = f(THREE); if (r && r.parts) seen.push(r.parts); return r; };
    });
    window.SLK_MODELS.push(skin);
  });
})();
