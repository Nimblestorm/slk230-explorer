/* BMW E30 325is coupe, from the BeamNG.drive E30 mod by Matissator, used with permission. See tools/e30_beamng.py.
   Frame: metres, +x front, +y up, +z passenger side (driver is -z); the tyres reach about y=0.
   Area files add to it: window.E30_AREAS.push({ info: [{id,name,group,what}], build: function (THREE, parts, kit) {} })
   - parts: {id: {object, explode}}; add new ones with kit.add(id, object3D), recolour or move existing ones, delete to drop. */
(function () {
  'use strict';
  var D = window.E30_DATA;
  window.E30_AREAS = [];
  window.PARTS = D.parts.map(function (p) { return { id: p.id, name: p.name, group: p.group, what: 'Shape from a game mod, not a measured part.' }; });
  // the page reads the part cards before the model is built, so register them as each area file loads
  window.E30_AREAS.push = function (area) {
    (area.info || []).forEach(function (i) { window.PARTS.push(i); });
    return Array.prototype.push.call(this, area);
  };
  function bytes(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }
  function explodeFor(THREE, object, group) {
    var c = new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3());
    var away = new THREE.Vector3(c.x * 0.45, group === 'Body' ? Math.max(c.y - 0.3, 0) * 0.9 : (c.y - 0.5) * 0.5, c.z * 0.9);
    if (group === 'Engine') away.y += 0.9;
    return away;
  }
  window.buildModel = function (THREE) {
    var parts = {};
    function material(o) {
      var mat = new THREE.MeshStandardMaterial({ roughness: o.r == null ? 0.6 : o.r, metalness: o.m == null ? 0.2 : o.m, side: THREE.DoubleSide,
        transparent: o.a < 1, opacity: o.a == null ? 1 : o.a, depthWrite: !(o.a < 1) });
      if (Array.isArray(o.c)) mat.color.setRGB(o.c[0], o.c[1], o.c[2], THREE.SRGBColorSpace); else mat.color.set(o.c);
      return mat;
    }
    D.parts.forEach(function (p) {
      var raw = new Int16Array(bytes(p.v)), pos = new Float32Array(raw.length);
      for (var i = 0; i < raw.length; i++) pos[i] = raw[i] * D.q;
      var attr = new THREE.BufferAttribute(pos, 3), group = new THREE.Group();
      p.prims.forEach(function (q) {
        var g = new THREE.BufferGeometry();
        g.setAttribute('position', attr);
        g.setIndex(new THREE.BufferAttribute(p.wide ? new Uint32Array(bytes(q.i)) : new Uint16Array(bytes(q.i)), 1));
        g = g.toNonIndexed(); g.computeVertexNormals();
        var mesh = new THREE.Mesh(g, material(q)); mesh.name = q.mat;
        group.add(mesh);
      });
      parts[p.id] = { object: group, explode: explodeFor(THREE, group, p.group) };
    });
    window.E30_AREAS.forEach(function (area) {
      var info = area.info || [];
      var kit = { material: function (c, r, m, a) { return material({ c: c, r: r, m: m, a: a }); }, add: function (id, object) {
        var i = info.filter(function (x) { return x.id === id; })[0];
        parts[id] = { object: object, explode: explodeFor(THREE, object, i ? i.group : 'Body') };
      } };
      try { area.build(THREE, parts, kit); } catch (e) { console.error(e); window.loadErrors.push('e30 area: ' + e.message); }
    });
    return { parts: parts };
  };
})();
