/* Swaps the hand-traced shell and trim for the shapes in civic_data.js, part card by part card. Runs after the area files. */
(function () {
  'use strict';
  window.CIVIC_AREAS.push(function (kit) {
    var T = kit.T, D = window.CIVIC_DATA, made = {};
    if (!D) return;
    function bytes(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }
    function material(q) {
      var key = q.c.join() + q.r + q.m + q.a;
      if (made[key]) return made[key];
      var m = new T.MeshStandardMaterial({ roughness: q.r, metalness: q.m, side: T.DoubleSide, transparent: q.a < 1, opacity: q.a, depthWrite: !(q.a < 1) });
      m.color.setRGB(q.c[0], q.c[1], q.c[2], T.SRGBColorSpace);
      return (made[key] = m);
    }
    D.parts.forEach(function (p) {
      var group = kit.part(p.id);
      group.clear();
      p.prims.forEach(function (q) {
        var raw = new Int16Array(bytes(q.v)), pos = new Float32Array(raw.length);
        for (var i = 0; i < raw.length; i++) pos[i] = raw[i] * D.q;
        var g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(pos, 3));
        g.setIndex(new T.BufferAttribute(q.wide ? new Uint32Array(bytes(q.i)) : new Uint16Array(bytes(q.i)), 1));
        g = g.toNonIndexed();
        g.computeVertexNormals();
        var mesh = new T.Mesh(g, material(q));
        mesh.name = q.mat;
        group.add(mesh);
      });
    });
    tuck();
    draw_in(['cv_add_cabin_garnish_l', 'cv_add_cabin_garnish_r', 'cv_add_cabin_hood_hinges'], 0.012);

    /* Trim that runs down the sides of the roof: pressing straight down is not enough there, so draw each point that lies
       outside the body panels back toward the middle of the cabin until it is just under them. */
    function draw_in(ids, gap) {
      var cover = [];
      D.parts.forEach(function (p) {
        if (!/^cv_(roof|windshield|rearglass|hood|trunk|cowl|door_|glass_|qglass_|quarter_|fender_)/.test(p.id)) return;
        var root = kit.part(p.id);
        root.updateMatrixWorld(true);
        root.traverse(function (m) { if (m.isMesh) cover.push(m); });
      });
      var ray = new T.Raycaster(), v = new T.Vector3(), c = new T.Vector3(), d = new T.Vector3(), from = new T.Vector3(), back = new T.Matrix4(), seen = {};
      ids.forEach(function (id) {
        var group = kit.part(id);
        group.updateMatrixWorld(true);
        group.traverse(function (mesh) {
          if (!mesh.isMesh) return;
          var g = mesh.geometry.clone(), P = g.attributes.position, moved = false;
          back.copy(mesh.matrixWorld).invert();
          for (var k = 0; k < P.count; k++) {
            v.fromBufferAttribute(P, k).applyMatrix4(mesh.matrixWorld);
            var key = v.x.toFixed(3) + ',' + v.y.toFixed(3) + ',' + v.z.toFixed(3);
            if (!(key in seen)) {
              c.set(v.x, 0.75, 0); d.copy(v).sub(c);
              var far = d.length();
              d.normalize();
              ray.set(from.copy(c).addScaledVector(d, 3), d.clone().negate());
              var hit = ray.intersectObjects(cover, false)[0];
              var most = hit ? 3 - hit.distance - gap : Infinity;
              // a hit far inside the point is some other panel seen through a gap, not the skin over it
              seen[key] = far > most && far - most < 0.12 ? c.clone().addScaledVector(d, most) : null;
            }
            var to = seen[key];
            if (!to) continue;
            v.copy(to).applyMatrix4(back); P.setXYZ(k, v.x, v.y, v.z); moved = true;
          }
          if (moved) { g.computeVertexNormals(); mesh.geometry = g; }
        });
      });
    }

    /* The hand built inner parts were shaped to the old, taller nose: press anything above the new surface back under it. */
    function tuck() {
      var R = D.roofline, inner = ['cv_add_cabin_strut_towers', 'cv_add_cabin_pillars', 'cv_washer', 'cv_add_systems_harness_engine', 'cv_strut_l', 'cv_strut_r',
        'cv_add_cabin_hood_cable', 'cv_add_cabin_hood_insulator', 'cv_add_cabin_hood_latch', 'cv_add_cabin_rad_support', 'cv_add_cabin_seal_fl', 'cv_add_cabin_seal_fr'];
      var DEEPER = { cv_add_cabin_hood_insulator: 0.035 };
      var v = new T.Vector3(), back = new T.Matrix4();
      inner.forEach(function (id) {
        var group = kit.part(id);
        group.updateMatrixWorld(true);
        group.traverse(function (mesh) {
          if (!mesh.isMesh) return;
          var g = mesh.geometry.clone(), P = g.attributes.position, moved = false;
          back.copy(mesh.matrixWorld).invert();
          for (var k = 0; k < P.count; k++) {
            v.fromBufferAttribute(P, k).applyMatrix4(mesh.matrixWorld);
            var i = Math.round((v.x - R.x0) / R.step), j = Math.round((v.z - R.z0) / R.step);
            if (i < 0 || j < 0 || i >= R.nx || j >= R.nz) continue;
            var top = R.y[i * R.nz + j] - (DEEPER[id] || 0.014);
            if (top <= 0 || v.y <= top) continue;
            v.y = top; v.applyMatrix4(back); P.setXYZ(k, v.x, v.y, v.z); moved = true;
          }
          if (moved) { g.computeVertexNormals(); mesh.geometry = g; }
        });
      });
    }
  });
})();
