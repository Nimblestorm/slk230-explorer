/* SLK Explorer: the downloaded body's front corners are rounded off well inside the car (4-9 cm at the
   headlamps; reference/measure-kit/results/nose.md, and the washer cover triangulated from two video frames).
   Push the nose forward by how far off each distance from the centreline is. Widths and heights are unchanged.
   Load after model_shell.js and before model_headlamps.js,
   which builds the lamps at the measured depth already. Metres, +x front. */
(function () {
  'use strict';
  var every = {};
  window.SLK_MODELS = (window.SLK_MODELS || []).map(function (fn) {
    return typeof fn !== 'function' ? fn : function (THREE) {
      var r = fn(THREE);
      if (r && r.parts) Object.keys(r.parts).forEach(function (id) { if (!every[id]) every[id] = r.parts[id]; });
      return r;
    };
  });
  var WHICH = /^(ext_(hood|front_wings|bumper_front|grille|headlights)|elec_(head|front_turn|fog|side_marker)|body_front_(bumper_cap|air_deflector))/;
  // (|z|, metres forward)
  var PUSH = [[0, 0], [0.2, 0.012], [0.3, 0.032], [0.4, 0.058], [0.5, 0.078], [0.6, 0.082], [0.7, 0.07], [0.76, 0.048], [0.84, 0]];
  // (height, metres forward on the centreline)
  var MIDDLE = [[0.3, 0.02], [0.45, 0.03], [0.55, 0.05], [0.66, 0.052], [0.75, 0.045]];
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function push(x, y, z) {
    var a = Math.abs(z), i = 1;
    while (i < PUSH.length - 1 && a > PUSH[i][0]) i++;
    var p = PUSH[i - 1], q = PUSH[i], d = p[1] + (q[1] - p[1]) * Math.max(0, Math.min(1, (a - p[0]) / (q[0] - p[0])));
    // the middle of the nose is short too, at grille height most (badge-to-bumper centreline points in nose.md)
    var j = 1;
    while (j < MIDDLE.length - 1 && y > MIDDLE[j][0]) j++;
    var m = MIDDLE[j - 1], n = MIDDLE[j];
    d += (m[1] + (n[1] - m[1]) * Math.max(0, Math.min(1, (y - m[0]) / (n[0] - m[0])))) * (1 - ease((a - 0.1) / 0.45));
    return d * ease((x - 1.4) / 0.35) * (1 - ease((y - 0.66) / 0.2));
  }
  window.SLK_PUSH = push;   // model_shell.js cuts the headlamp hole where the surface will end up
  window.SLK_MODELS.push(function (THREE) {
    var v = new THREE.Vector3(), m = new THREE.Matrix4(), inv = new THREE.Matrix4();
    var roots = new Set(Object.keys(every).map(function (id) { return every[id].object; }));
    Object.keys(every).forEach(function (id) {
      if (!WHICH.test(id)) return;
      var root = every[id].object;
      root.updateWorldMatrix(true, true);
      (function walk(o) {
        if (o !== root && roots.has(o)) return;
        o.children.forEach(walk);
        if (!o.isMesh) return;
        if (o.isInstancedMesh) {
          inv.copy(o.matrixWorld).invert();
          for (var k = 0; k < o.count; k++) {
            o.getMatrixAt(k, m); m.premultiply(o.matrixWorld); v.setFromMatrixPosition(m);
            v.x += push(v.x, v.y, v.z); m.setPosition(v); o.setMatrixAt(k, m.premultiply(inv));
          }
          o.instanceMatrix.needsUpdate = true;
          return;
        }
        var g = o.geometry.clone(), pos = g.attributes.position;
        inv.copy(o.matrixWorld).invert();
        for (var i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
          v.x += push(v.x, v.y, v.z);
          v.applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z);
        }
        g.computeBoundingBox(); g.computeBoundingSphere(); o.geometry = g;
      })(root);
    });
    // grille star: centre x 1.949 and 7 cm radius, measured (nose.md); grille.js leaves it as one chrome mesh
    if (every.ext_grille) every.ext_grille.object.traverse(function (o) {
      if (!o.isMesh || o.material.color.getHexString() !== 'd9dde0') return;
      o.updateWorldMatrix(true, false);
      var g = o.geometry.clone().applyMatrix4(o.matrixWorld);
      g.computeBoundingBox();
      var c = g.boundingBox.getCenter(new THREE.Vector3()), k = 0.07 / g.boundingBox.max.z;
      g.translate(-c.x, -c.y, -c.z).scale(1, k, k).translate(1.949, c.y, c.z).applyMatrix4(inv.copy(o.matrixWorld).invert());
      o.geometry = g;
    });
    return { parts: {} };
  });
})();
