/* SLK Explorer: pulls the seals, trim and reinforcements around the windshield pillars and front roof rails
   in to the positions measured from the car video (model_exterior.js holds the painted shapes).
   Load AFTER every other model_*.js. Metres, +x front, +y up, +z right. */
(function () {
  'use strict';
  var IDS = /^(body_windshield_support_dam|roof_c_pillar_cable_|roof_cyl_(pin_roof|bushing)|roof_seal_(front|windshield_frame|surround|side|corner|a_pillar)|roof_header_filler_|int_mirror_triangle_cover_|int_a_pillar_trim_)/;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  // how far inboard a point at this place has to move
  function shift(p) {
    if (p.x > 0.5 || p.x < -1.15) return 0;
    var d = 0.045 + 0.019 * clamp((p.x + 0.3) / 0.16, 0, 1);
    return d * clamp((p.y - 0.88) / 0.1, 0, 1) * clamp((Math.abs(p.z) - 0.2) / 0.3, 0, 1);
  }
  // dash corners that would otherwise stand proud of the windshield glass beside the pillar feet
  var LOW = /^int_(mirror_triangle_cover_|dash_end_cap_|instrument_panel)/;
  function sink(p) {
    if (p.x < 0.25 || p.x > 0.6 || Math.abs(p.z) < 0.55) return;
    p.y = Math.min(p.y, 0.9 + (0.447 - p.x) * 0.65);
  }
  // the mirror adjuster rides inside the housing: same move and turn as the housing itself
  function reseat(THREE, v) {
    var s = Math.sign(v.z), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -s * 0.352, -0.29, 'YZX'));
    v.sub(new THREE.Vector3(0.192, 0.938, s * 0.89)).applyQuaternion(q).add(new THREE.Vector3(0.169, 0.916, s * 0.862));
  }
  function fit(THREE, result) {
    if (!result || !result.parts) return result;
    var v = new THREE.Vector3();
    Object.keys(result.parts).forEach(function (id) {
      var move = IDS.test(id), low = LOW.test(id);
      var mirror = /^body_mirror_motor_/.test(id);
      // bumper absorbers and roof side frames would show through the re-measured skin
      var absorber = /^body_rear_impact_absorber_/.test(id), frame = /^roof_side_frame_/.test(id);
      // rear roof latches and cable brackets ride inside the sail panels, not through them
      var latch = /^roof_(c_pillar_latch|release_cable_bracket)/.test(id);
      var header = id === 'int_header_cover'; // its ends stay inside the pillars
      if (!move && !low && !mirror && !absorber && !frame && !latch && !header) return;
      var root = result.parts[id].object;
      root.updateWorldMatrix(true, true);
      root.traverse(function (o) {
        // flexible cables rewrite their own geometry as the roof moves: a copy here would freeze them in place
        if (!o.isMesh || (o.userData.dyn && o.geometry.type === 'BufferGeometry')) return;
        var g = o.geometry.clone(), a = g.attributes.position, back = o.matrixWorld.clone().invert(), i;
        for (i = 0; i < a.count; i++) {
          v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld);
          if (move) v.z -= Math.sign(v.z) * shift(v);
          if (low) sink(v);
          if (mirror) reseat(THREE, v);
          if (header) v.z = clamp(v.z, -0.51, 0.51);
          if (absorber && v.x < -1.6) v.x += 0.03;
          if (frame && v.y > 1.1) v.z -= Math.sign(v.z) * 0.014;
          if (latch) { v.z -= Math.sign(v.z) * 0.04; v.y -= 0.02; }
          v.applyMatrix4(back);
          a.setXYZ(i, v.x, v.y, v.z);
        }
        a.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere();
        o.geometry = g;
      });
    });
    return result;
  }
  window.SLK_MODELS = (window.SLK_MODELS || []).map(function (f) {
    return typeof f === 'function' ? function (THREE) { return fit(THREE, f(THREE)); } : f;
  });
})();
