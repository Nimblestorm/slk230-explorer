/* Plastic wheel-arch liners for the SLK and the E30: a curved top over each tyre and a wall on the inner side,
   sized by casting rays at that car's own fender and arch lip. The shapes are approximate, not measured liners. */
(function () {
  'use strict';
  var NOTE = 'Plastic liner that keeps water, stones and road dirt off the body and engine bay above the tyre. Broken clips or a torn edge let it sag and rub. The shape here is approximate.';
  var CORNERS = [['fr', 'front right (passenger)', true, 1], ['fl', 'front left (driver)', true, -1],
    ['rr', 'rear right (passenger)', false, 1], ['rl', 'rear left (driver)', false, -1]];
  function card(c) { return { id: 'ext_arch_liner_' + c[0], name: 'Wheel-arch liner, ' + c[1], group: 'Body', what: NOTE }; }

  // meshes: the panels that form the arch. o: {cx, cy, side, from: radius to start looking for the lip, inner: |z| of the wall}
  function liner(THREE, meshes, o) {
    var caster = new THREE.Raycaster(), dir = new THREE.Vector3(0, 0, -o.side), N = 40, rim = [];
    function edge(x, y) {
      caster.set(new THREE.Vector3(x, y, o.side * 2), dir);
      var h = caster.intersectObjects(meshes, false)[0];
      return h && Math.abs(h.point.z) > 0.6 ? Math.abs(h.point.z) : null;
    }
    for (var i = 0; i <= N; i++) {
      var a = i * Math.PI / N, r = o.from, z = null;
      while (r < 0.47 && (z = edge(o.cx + Math.cos(a) * r, o.cy + Math.sin(a) * r)) === null) r += 0.004;
      rim.push(z === null ? null : { a: a, R: Math.min(r + 0.006, 0.42), z: z - 0.012 });
    }
    // the liner ends where the panels do; a gap part way round takes the nearest measured size
    while (rim.length && !rim[0]) rim.shift();
    while (rim.length && !rim[rim.length - 1]) rim.pop();
    if (rim.length < 2) return null;
    var first = rim[0].a;
    rim = rim.map(function (p, i) {
      if (p) return p;
      for (var d = 1; d <= N; d++) {
        var q = rim[i - d] || rim[i + d];
        if (q) return { a: first + i * Math.PI / N, R: q.R, z: q.z };
      }
    });
    function strip(near, far) {
      var pts = [], tri = [];
      rim.forEach(function (p) { pts.push(near(p), far(p)); });
      for (var i = 0; i < rim.length - 1; i++) { var k = i * 2; tri.push(k, k + 1, k + 3, k, k + 3, k + 2); }
      var g = new THREE.BufferGeometry().setFromPoints(pts);
      g.setIndex(tri); g = g.toNonIndexed(); g.computeVertexNormals();
      return g;
    }
    function at(p, r, z) { return new THREE.Vector3(o.cx + Math.cos(p.a) * r, o.cy + Math.sin(p.a) * r, o.side * z); }
    var mat = new THREE.MeshStandardMaterial({ color: 0x0c0d0e, roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
    var group = new THREE.Group();
    group.add(new THREE.Mesh(strip(function (p) { return at(p, p.R, p.z); }, function (p) { return at(p, p.R, o.inner); }), mat));
    // the wall stops short of the hub so the suspension and axle pass through
    group.add(new THREE.Mesh(strip(function (p) { return at(p, p.R, o.inner); }, function (p) { return at(p, 0.2, o.inner); }), mat));
    return group;
  }

  // returns {id: object}; wheel: {front, rear, y, from, inner}; panels(isFront, side) lists the meshes of that arch
  function build(THREE, wheel, panels) {
    var out = {};
    CORNERS.forEach(function (c) {
      var meshes = [];
      panels(c[2], c[3]).forEach(function (root) {
        if (!root) return;
        root.updateWorldMatrix(true, true);
        root.traverse(function (m) { if (m.isMesh) meshes.push(m); });
      });
      var g = liner(THREE, meshes, { cx: c[2] ? wheel.front : wheel.rear, cy: wheel.y, side: c[3], from: wheel.from, inner: wheel.inner });
      if (g) out['ext_arch_liner_' + c[0]] = { object: g, explode: new THREE.Vector3(0, 0.08, c[3] * 0.55) };
      else console.warn('No arch found for liner ' + c[0]);
    });
    return out;
  }
  window.ARCH_LINERS = build;

  if (window.E30_AREAS) {
    window.E30_AREAS.push({ info: CORNERS.map(card), build: function (THREE, parts, kit) {
      function obj(id) { return parts[id] && parts[id].object; }
      var made = build(THREE, { front: 1.315, rear: -1.24, y: 0.2805, from: 0.32, inner: 0.53 }, function (front, side) {
        var lr = side > 0 ? 'r' : 'l';
        return (front ? [obj('ext_fender_' + lr), obj('ext_bumper_f_facelift')] : [obj('ext_body_rear_fenders'), obj('ext_body'), obj('ext_bumper_r_facelift')])
          .concat(obj('ext_fendertrim_' + lr));
      });
      Object.keys(made).forEach(function (id) { kit.add(id, made[id].object); parts[id].explode = made[id].explode; });
    } });
  } else {
    CORNERS.forEach(function (c) {
      var p = card(c);
      p.priority = false;
      ['symptoms', 'before', 'steps', 'tools', 'torques', 'pages', 'links'].forEach(function (k) { p[k] = []; });
      p.unconfirmed = ['The 3D shape is approximate, not factory data.'];
      (window.PARTS = window.PARTS || []).push(p);
    });
  }
})();
