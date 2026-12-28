/* BMW E30, from a My Summer Car mod by Ogonek107, used with permission. See tools/e30_build.py. */
(function () {
  'use strict';
  var D = window.E30_DATA;
  window.PARTS = D.parts.map(function (p) { return { id: p.id, name: p.name, group: p.group, what: 'Shape from a game mod, not a measured part.' }; });
  function bytes(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }
  window.buildModel = function (THREE) {
    var parts = {}, mats = {};
    D.parts.forEach(function (p) {
      var raw = new Int16Array(bytes(p.v)), pos = new Float32Array(raw.length);
      for (var i = 0; i < raw.length; i++) pos[i] = raw[i] * D.q;
      var attr = new THREE.BufferAttribute(pos, 3), group = new THREE.Group();
      p.prims.forEach(function (q) {
        var g = new THREE.BufferGeometry();
        g.setAttribute('position', attr);
        g.setIndex(new THREE.BufferAttribute(p.wide ? new Uint32Array(bytes(q.i)) : new Uint16Array(bytes(q.i)), 1));
        g.computeVertexNormals();
        var mat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.2, side: THREE.DoubleSide, transparent: q.a < 1, opacity: q.a, depthWrite: q.a >= 1 });
        mat.color.setRGB(q.c[0], q.c[1], q.c[2], THREE.SRGBColorSpace);
        group.add(new THREE.Mesh(g, mat));
      });
      var box = new THREE.Box3().setFromObject(group), c = box.getCenter(new THREE.Vector3());
      var away = new THREE.Vector3(c.x * 0.45, p.group === 'Body' ? Math.max(c.y - 0.3, 0) * 0.9 : (c.y - 0.5) * 0.5, c.z * 0.9);
      if (p.group === 'Engine') away.y += 0.9;
      parts[p.id] = { object: group, explode: away };
    });
    return { parts: parts };
  };
})();
