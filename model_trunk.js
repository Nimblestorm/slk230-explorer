/* SLK Explorer: trunk trim (carpet floor, side panels, front wall, rear sill, lid lining), shaped from photos of
   other R170 trunks. Dimensions are judged, not measured. Load after the other model_*.js and BEFORE model_fit.js.
   Metres, +x front, +y up, +z right. */
(function () {
  'use strict';
  var lid = null;
  window.SLK_MODELS = (window.SLK_MODELS || []).map(function (f) {
    return typeof f !== 'function' ? f : function (THREE) {
      var r = f(THREE);
      if (r && r.parts && r.parts.ext_trunk_lid) lid = r.parts.ext_trunk_lid.object;
      return r;
    };
  });
  window.SLK_MODELS.push(function (THREE) {
    var parts = {};
    var felt = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 1, side: THREE.DoubleSide });
    var hard = new THREE.MeshStandardMaterial({ color: 0x25272a, roughness: 0.75, side: THREE.DoubleSide });
    function part(id, ex, ey, ez) {
      var o = new THREE.Group(); o.name = 'trim_' + id;
      parts['trim_' + id] = { object: o, explode: new THREE.Vector3(ex, ey, ez) };
      return o;
    }
    function add(o, geo, mat) { var m = new THREE.Mesh(geo, mat || felt); o.add(m); return m; }
    // flat shape in (a, b), thickness t along the third axis
    function slab(pts, t, bevel) {
      var s = new THREE.Shape(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }));
      var b = bevel || 0.003;
      return new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, t - 2 * b), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2 });
    }

    var floor = part('trunk_floor', -0.6, 0.7, 0);
    // side profile: flat over the spare well, stepped up over the rear axle where the floor pan humps
    var top = [[-1.815, 0.475], [-1.45, 0.475], [-1.35, 0.566], [-1.22, 0.566], [-1.155, 0.49]];
    var under = top.map(function (p) { return [p[0], p[1] - 0.012]; }).reverse();
    add(floor, slab(top.concat(under), 1.11)).position.z = -0.552;
    add(floor, new THREE.BoxGeometry(0.035, 0.006, 0.12), hard).position.set(-1.77, 0.478, 0); // lift handle

    [-1, 1].forEach(function (s) {
      var o = part('trunk_side_' + (s < 0 ? 'left' : 'right'), -0.5, 0.35, s * 0.9);
      add(o, slab([[-1.815, 0.47], [-1.155, 0.47], [-1.155, 0.775], [-1.30, 0.79], [-1.45, 0.76], [-1.70, 0.775], [-1.815, 0.69]], 0.012))
        .position.z = s < 0 ? -0.567 : 0.555;
      // hump over the pump and control module (right) or the CD changer (left)
      var h = s > 0 ? { x0: -1.74, x1: -1.25, y: 0.735, z: 0.335 } : { x0: -1.68, x1: -1.40, y: 0.695, z: 0.375 };
      var m = add(o, slab([[h.x0, 0.47], [h.x1, 0.47], [h.x1, h.y - 0.05], [h.x1 - 0.05, h.y], [h.x0 + 0.05, h.y], [h.x0, h.y - 0.05]], 0.555 - h.z, 0.018));
      m.position.z = s > 0 ? h.z : -0.555;
    });

    var front = part('trunk_front_wall', 0.2, 0.9, 0);
    add(front, new THREE.BoxGeometry(0.01, 0.25, 1.11)).position.set(-1.145, 0.595, 0);

    var sill = part('trunk_sill', -0.9, 0.3, 0);
    add(sill, new THREE.BoxGeometry(0.014, 0.14, 1.0), hard).position.set(-1.825, 0.54, 0);

    // lid lining: follows the underside of the lid, found by looking up into it
    var lining = part('trunk_lid_lining', -0.7, 1.5, 0);
    if (lid) {
      lid.updateMatrixWorld(true);
      var ray = new THREE.Raycaster(), up = new THREE.Vector3(0, 1, 0), NX = 12, NZ = 16, pos = [], ok = [], idx = [], i, j;
      for (i = 0; i <= NX; i++) for (j = 0; j <= NZ; j++) {
        var x = -1.83 + 0.50 * i / NX, z = -0.50 + j / NZ;
        ray.set(new THREE.Vector3(x, 0.6, z), up);
        var hit = ray.intersectObject(lid, true).filter(function (q) { return q.point.y > 0.8; })[0];
        ok.push(!!hit);
        pos.push(x, hit ? hit.point.y - 0.012 : 0.9, z);
      }
      for (i = 0; i < NX; i++) for (j = 0; j < NZ; j++) {
        var a = i * (NZ + 1) + j, b = a + NZ + 1;
        if (ok[a] && ok[a + 1] && ok[b] && ok[b + 1]) idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx); g.computeVertexNormals();
      add(lining, g);
    }
    return { parts: parts };
  });
})();
