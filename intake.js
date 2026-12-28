// lower intake (owned by the intake agent): see model_shell.js place()
/* One dark slot, as on the car: the three openings pressed into the downloaded bumper, taken together
   with the two dividers between them. The outline was read off the sharp edges of the shell mesh (front view,
   |z| and y in metres). The lip under the slot stays painted; the recess ends beyond |z| 0.485 belong to the
   fog lamps. The horizontal bar is after stock pre-facelift R170 bumpers, black here: none shows in the
   owner's photo. */
(function () {
  'use strict';
  // passenger-side half, top centre round to bottom centre
  var HALF = [[0, 0.368], [0.376, 0.368], [0.449, 0.365], [0.465, 0.363], [0.478, 0.358], [0.485, 0.354], [0.475, 0.345],
    [0.465, 0.330], [0.452, 0.320], [0.435, 0.311], [0.414, 0.303], [0.390, 0.298], [0.377, 0.297], [0.341, 0.296],
    [0.286, 0.290], [0, 0.290]];
  // the whole outline, (z, y)
  var LOOP = HALF.concat(HALF.slice(1, -1).reverse().map(function (p) { return [-p[0], p[1]]; }));
  var BAR = { y: 0.329, high: 0.011, end: 0.462, proud: 0.012 };

  function inSlot(a, y) {
    var c = false;
    for (var i = 0, j = LOOP.length - 1; i < LOOP.length; j = i++) {
      var p = LOOP[i], q = LOOP[j];
      if ((p[1] > y) !== (q[1] > y) && a < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]) c = !c;
    }
    return c;
  }
  window.SLK_INTAKE = function (x, y, a) { return x > 1.7 && inSlot(a, y) ? 'black' : false; };

  // keep a hold of the parts, to reach ext_bumper_front once model_shell.js has filled it
  var parts = {};
  window.SLK_MODELS = (window.SLK_MODELS || []).map(function (f) {
    return typeof f !== 'function' ? f : function (THREE) {
      var r = f(THREE);
      if (r && r.parts) Object.assign(parts, r.parts);
      return r;
    };
  });
  // this builder has to run after model_shell.js's, so it joins the list once all the scripts are in
  document.addEventListener('DOMContentLoaded', function () {
    window.SLK_MODELS.push(function (THREE) { finish(THREE); return { parts: {} }; });
  });

  /* model_shell.js sorts whole small triangles, which leaves a sawtooth a few mm deep. Here the triangles that
     cross the outline are cut along it, then each piece is given to black or paint. A vertex is [x,y,z,nx,ny,nz]. */
  function side(tri, p, q) {
    var dz = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dz, dy);
    return tri.map(function (v) { var d = (dz * (v[1] - p[1]) - dy * (v[2] - p[0])) / len; return Math.abs(d) < 1e-5 ? 0 : d; });
  }
  function split(tri, p, q) {
    var z = tri.map(function (v) { return v[2]; }), y = tri.map(function (v) { return v[1]; });
    if (Math.max.apply(null, z) < Math.min(p[0], q[0]) || Math.min.apply(null, z) > Math.max(p[0], q[0]) ||
        Math.max.apply(null, y) < Math.min(p[1], q[1]) || Math.min.apply(null, y) > Math.max(p[1], q[1])) return [tri];
    var d = side(tri, p, q);
    if (!(Math.max.apply(null, d) > 0 && Math.min.apply(null, d) < 0)) return [tri];
    var one = [], two = [];
    for (var i = 0; i < 3; i++) {
      var j = (i + 1) % 3, v = tri[i];
      if (d[i] >= 0) one.push(v);
      if (d[i] <= 0) two.push(v);
      if (d[i] * d[j] < 0) {
        var t = d[i] / (d[i] - d[j]), m = v.map(function (n, k) { return n + (tri[j][k] - n) * t; });
        one.push(m); two.push(m);
      }
    }
    var out = [];
    [one, two].forEach(function (f) { for (var k = 1; k + 1 < f.length; k++) out.push([f[0], f[k], f[k + 1]]); });
    return out;
  }

  function finish(THREE) {
    var part = parts.ext_bumper_front;
    if (!part || !window.SLK_SHELL) return;
    var root = part.object, mats = {}, old = [], sorted = { paint: [], black: [] };
    root.updateWorldMatrix(true, true);
    root.children.forEach(function (m) {
      if (!m.isMesh || !m.geometry.attributes.normal || m.geometry.index) return;
      var hex = m.material.color.getHexString(), name = hex === 'cc0c18' ? 'paint' : hex === '0b0c0d' ? 'black' : null;
      if (!name) return;
      mats[name] = m.material; old.push(m);
    });
    if (!mats.paint || !mats.black) return;
    var v = new THREE.Vector3(), n = new THREE.Vector3(), turn = new THREE.Matrix3();
    old.forEach(function (m) {
      var pos = m.geometry.attributes.position, nor = m.geometry.attributes.normal;
      var was = m.material === mats.black ? 'black' : 'paint';
      turn.getNormalMatrix(m.matrixWorld);
      for (var i = 0; i < pos.count; i += 3) {
        var tri = [0, 1, 2].map(function (k) {
          v.fromBufferAttribute(pos, i + k).applyMatrix4(m.matrixWorld);
          n.fromBufferAttribute(nor, i + k).applyMatrix3(turn).normalize();
          return [v.x, v.y, v.z, n.x, n.y, n.z];
        });
        if (Math.max(tri[0][0], tri[1][0], tri[2][0]) < 1.75 || Math.min(tri[0][1], tri[1][1], tri[2][1]) > 0.40) { sorted[was].push(tri); continue; }
        var bits = [tri];
        for (var e = 0; e < LOOP.length; e++) {
          var next = [];
          for (var b = 0; b < bits.length; b++) next.push.apply(next, split(bits[b], LOOP[e], LOOP[(e + 1) % LOOP.length]));
          bits = next;
        }
        bits.forEach(function (t) {
          var x = (t[0][0] + t[1][0] + t[2][0]) / 3, y = (t[0][1] + t[1][1] + t[2][1]) / 3, z = (t[0][2] + t[1][2] + t[2][2]) / 3;
          sorted[x > 1.7 && inSlot(Math.abs(z), y) ? 'black' : 'paint'].push(t);
        });
      }
    });

    var inv = root.matrixWorld.clone().invert(), made = {};
    old.forEach(function (m) { root.remove(m); });
    Object.keys(sorted).forEach(function (name) {
      var p = [], q = [];
      sorted[name].forEach(function (t) { t.forEach(function (a) { p.push(a[0], a[1], a[2]); q.push(a[3], a[4], a[5]); }); });
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(q, 3));
      made[name] = new THREE.Mesh(geo, mats[name]);
    });
    addBar(THREE, made.black, function (m) { m.geometry.applyMatrix4(inv); root.add(m); });
    Object.keys(made).forEach(function (name) { made[name].geometry.applyMatrix4(inv); root.add(made[name]); });
  }

  // a bar across the slot that follows the surface behind it (both meshes here are still in world coordinates)
  function addBar(THREE, slot, add) {
    var caster = new THREE.Raycaster(), from = new THREE.Vector3(), back = new THREE.Vector3(-1, 0, 0);
    var N = 48, rows = [], pts = [];
    for (var i = 0; i <= N; i++) {
      var z = -BAR.end + 2 * BAR.end * i / N;
      caster.set(from.set(3, BAR.y, z), back);
      var hit = caster.intersectObject(slot, false)[0];
      if (!hit) return;
      var x0 = hit.point.x - 0.004, x1 = hit.point.x + BAR.proud, lo = BAR.y - BAR.high / 2, hi = BAR.y + BAR.high / 2;
      rows.push([[x0, lo, z], [x1 - 0.003, lo, z], [x1, lo + 0.003, z], [x1, hi - 0.003, z], [x1 - 0.003, hi, z], [x0, hi, z]]);
    }
    function quad(a, b, c, d) { [a, b, c, a, c, d].forEach(function (v) { pts.push(v[0], v[1], v[2]); }); }
    for (i = 0; i < N; i++) for (var k = 0; k < 5; k++) quad(rows[i][k], rows[i][k + 1], rows[i + 1][k + 1], rows[i + 1][k]);
    [rows[0], rows[N]].forEach(function (r) { quad(r[0], r[1], r[2], r[3]); quad(r[0], r[3], r[4], r[5]); });
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    geo.computeVertexNormals();
    add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x1b1d1f, roughness: 0.55, metalness: 0.15, side: THREE.DoubleSide })));
  }
})();
