/* SLK Explorer: the car aftermarket black-housing projector headlamps, as two layers: a clear front lens and,
   behind it, the housing, two halo-ringed lamp units, reflectors and the amber indicator.
   Replaces the meshes of ext_headlights and the elec_head* / front turn parts (same ids).
   Load AFTER model_shell.js and BEFORE model_fit.js. Metres, +x front, +y up, +z right.
   Sources: rim outline traced on the car video (frame v1_0017, reference/model-stl/lamp_fit.js); layout inside traced on the car front photo
   (SLK/photos/my-slk-front.webp). Depths, and everything behind the back wall, are estimates. */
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

  // lens rim as seen from the front, (|z|, y). The hole in model_shell.js should be this same line.
  var RIM = [[0.506, 0.701], [0.54, 0.719], [0.587, 0.724], [0.639, 0.725], [0.683, 0.724], [0.712, 0.716], [0.734, 0.699], [0.748, 0.669], [0.753, 0.631],
    [0.752, 0.599], [0.742, 0.571], [0.729, 0.56], [0.702, 0.563], [0.657, 0.571], [0.599, 0.58], [0.527, 0.584], [0.485, 0.595], [0.463, 0.619], [0.475, 0.655], [0.486, 0.681]];

  // one smooth line through those points, used for the hole in the body (model_shell.js), the lens and the edge alike
  RIM = (function (p) {
    var out = [], n = p.length;
    for (var i = 0; i < n; i++) for (var j = 0; j < 8; j++) {
      var a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n], t = j / 8;
      out.push([0, 1].map(function (k) { return 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); }));
    }
    return out;
  })(RIM);
  window.SLK_LAMP_RIM = RIM;

  // x of the body surface at (|z|, y): quartic fitted to the reshaped body under the lamp (3 mm rms)
  var C = [1.85454, -0.12425, -0.07553, -0.11285, -0.10382, -0.0767, -0.04821, 0.00758, 0.07214, -0.08337, -0.01521, 0.04833, -0.09092, 0.06079, -0.08799];
  function skin(z, y) {
    var u = (z - 0.6) * 5, v = (y - 0.64) * 8, s = 0, k = 0, i, j;
    for (i = 0; i < 5; i++) for (j = 0; j < 5 - i; j++) s += C[k++] * Math.pow(u, i) * Math.pow(v, j);
    return s;
  }

  // Height at which a point of the body appears on the rim outline when seen from above and ahead (29 degrees down).
  // Cutting by plain height goes ragged where the surface runs nearly flat into the hood.
  var TILT = 0.554;
  window.SLK_LAMP_Y = function (x, y, a) {
    var v = y;
    for (var n = 0; n < 8; n++) {
      var f = v - y - TILT * (skin(a, v) - x), slope = 1 - TILT * (skin(a, v + 0.001) - skin(a, v)) * 1000;
      v -= Math.max(-0.03, Math.min(0.03, f / Math.max(0.5, slope)));
    }
    return v;
  };

  // Where a pixel of the front photo (driver lamp, crop 558,570 enlarged 8x) falls, `d` metres behind the skin.
  // Camera model fitted to the rim outline (3 mm rms): looking down 29 degrees, slightly from the car's middle.
  function photo(u, v, d) {
    var z = 0.59, y = 0.645, n;
    function err(z, y) {
      var x = skin(z, y) - d - 1.7;
      return [-1440.55 + 3657.5 * (0.9985 * z - 0.055 * x) - u, 2680.81 - 3657.5 * (0.8764 * y - 0.4816 * x) - v];
    }
    for (n = 0; n < 12; n++) {
      var e = err(z, y), a = err(z + 0.001, y), b = err(z, y + 0.001);
      var p = (a[0] - e[0]) * 1000, q = (b[0] - e[0]) * 1000, r = (a[1] - e[1]) * 1000, s = (b[1] - e[1]) * 1000, det = p * s - q * r;
      z -= (e[0] * s - q * e[1]) / det; y -= (p * e[1] - e[0] * r) / det;
    }
    return [z, y];
  }

  var BACK = 0.17; // back wall of the housing, metres behind the skin (along x)

  function inRim(x, y) {
    var c = false;
    for (var i = 0, j = RIM.length - 1; i < RIM.length; j = i++)
      if ((RIM[i][1] > y) !== (RIM[j][1] > y) && x < (RIM[j][0] - RIM[i][0]) * (y - RIM[i][1]) / (RIM[j][1] - RIM[i][1]) + RIM[i][0]) c = !c;
    return c;
  }

  // Engine bay and body parts that were placed where the lamp now is would show through the lens: push them back
  // behind the housing. (The painted skins and the lamp's own parts are left alone.)
  function clearCavity(THREE) {
    var v = new THREE.Vector3();
    var roots = new Set(Object.keys(every).map(function (id) { return every[id].object; }));
    Object.keys(every).forEach(function (id) {
      if (/^(ext_|whl|wheel)|head_?lamp|front_turn/.test(id)) return;
      var root = every[id].object;
      root.updateWorldMatrix(true, true);
      (function walk(o) {
        if (o !== root && roots.has(o)) return;
        o.children.forEach(walk);
        if (!o.isMesh || o.isInstancedMesh || (o.userData.dyn && o.geometry.type === 'BufferGeometry')) return;
        var g = o.geometry.clone(), pos = g.attributes.position, back = o.matrixWorld.clone().invert(), moved = false;
        for (var i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
          if (v.x < 1.3 || !inRim(Math.abs(v.z), v.y)) continue;
          var limit = skin(Math.abs(v.z), v.y) - BACK - 0.012;
          if (v.x <= limit) continue;
          v.x = limit; moved = true;
          v.applyMatrix4(back); pos.setXYZ(i, v.x, v.y, v.z);
        }
        if (moved) { g.computeBoundingBox(); g.computeBoundingSphere(); o.geometry = g; }
      })(root);
    });
  }

  window.SLK_MODELS.push(function (THREE) {
    var PI = Math.PI;
    clearCavity(THREE);
    var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
    var XAXIS = V(1, 0, 0);

    function mat(color, rough, metal, extra) {
      var o = { color: color, roughness: rough, metalness: metal, side: THREE.DoubleSide };
      for (var key in extra) o[key] = extra[key];
      return new THREE.MeshStandardMaterial(o);
    }
    // one set of materials per part, so highlighting one part never lights up another
    var LOOK = {
      housing: [0x121315, 0.55, 0.2], black: [0x08090a, 0.4, 0.3], satin: [0x26282c, 0.35, 0.5], rubber: [0x17181a, 0.9, 0],
      chrome: [0xdde2e8, 0.16, 0.85], silver: [0xaab1b9, 0.3, 0.6], bright: [0xf4f6f8, 0.25, 0.2, { emissive: 0x3a3d40 }],
      amber: [0xf0a01c, 0.25, 0.2, { emissive: 0x5a3300 }], zinc: [0xc4c2b4, 0.4, 0.7], steel: [0x9aa0a6, 0.35, 0.75], white: [0xdedcd2, 0.6, 0.1],
      halo: [0xeef5fa, 0.1, 0.2, { transparent: true, opacity: 0.55, depthWrite: false }],
      optic: [0x9fb8c8, 0.04, 0.6, { transparent: true, opacity: 0.42, depthWrite: false }],
      bulbGlass: [0xd5e4ee, 0.1, 0.1, { transparent: true, opacity: 0.5, depthWrite: false }],
      cover: [0xdcebf4, 0.03, 0.35, { transparent: true, opacity: 0.13, depthWrite: false }]
    };
    function kit(o) {
      var cache = {};
      var k = {
        mat: function (n) { var L = LOOK[n]; return cache[n] || (cache[n] = mat(L[0], L[1], L[2], L[3])); },
        add: function (geo, n) { var m = new THREE.Mesh(geo, k.mat(n)); o.add(m); return m; },
        tube: function (n, pts, r, closed) {
          var c = new THREE.CatmullRomCurve3(pts, !!closed, 'centripetal');
          return k.add(new THREE.TubeGeometry(c, Math.max(24, pts.length * 6), r, 8, !!closed), n);
        },
        // surface from fn(u, v) over a grid
        surf: function (n, fn, nu, nv) {
          var pos = [], idx = [], i, j;
          for (j = 0; j <= nv; j++) for (i = 0; i <= nu; i++) { var p = fn(i / nu, j / nv); pos.push(p.x, p.y, p.z); }
          for (j = 0; j < nv; j++) for (i = 0; i < nu; i++) {
            var a = j * (nu + 1) + i, b = a + nu + 1;
            idx.push(a, a + 1, b, a + 1, b + 1, b);
          }
          var g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          g.setIndex(idx); g.computeVertexNormals();
          return k.add(g, n);
        },
        // solid of revolution round the car's x axis: profile = [[radius, x offset], ...]
        turned: function (n, at, profile, seg) {
          var g = new THREE.LatheGeometry(profile.map(function (q) { return new THREE.Vector2(q[0], q[1]); }), seg || 36);
          g.rotateZ(-PI / 2);
          var m = k.add(g, n); m.position.copy(at); return m;
        },
        ring: function (n, at, R, r) {
          var g = new THREE.TorusGeometry(R, r, 10, 40); g.rotateY(PI / 2);
          var m = k.add(g, n); m.position.copy(at); return m;
        },
        box: function (n, sx, sy, sz, at) { var m = k.add(new THREE.BoxGeometry(sx, sy, sz), n); m.position.copy(at); return m; },
        bulb: function (at, r, glass) {
          k.turned('zinc', at.clone().addScaledVector(XAXIS, -r * 1.9), [[0.001, 0], [r * 0.8, 0], [r * 0.8, r * 1.5], [0.001, r * 1.5]], 14);
          var m = k.add(new THREE.SphereGeometry(r * 0.75, 14, 10), glass || 'bulbGlass');
          m.scale.x = 1.6; m.position.copy(at).addScaledVector(XAXIS, r * 0.5);
        }
      };
      return k;
    }
    // empty an existing part and return a kit that fills it again
    function redo(id) {
      var p = every[id];
      if (!p) return null;
      p.object.clear();
      p.object.position.set(0, 0, 0); p.object.quaternion.identity(); p.object.scale.set(1, 1, 1);
      p.object.updateMatrixWorld(true);
      return kit(p.object);
    }

    var rimCurve = new THREE.CatmullRomCurve3(RIM.map(function (q) { return V(q[0], q[1], 0); }), true, 'centripetal');
    var rim = [], mid = [0, 0], N = 136, i;
    for (i = 0; i < N; i++) { var q = rimCurve.getPoint(i / N); rim.push([q.x, q.y]); mid[0] += q.x / N; mid[1] += q.y / N; }

    [-1, 1].forEach(function (s) {
      var side = s < 0 ? 'l' : 'r';
      // point `d` behind the skin at (|z|, y)
      function at(z, y, d) { return V(skin(z, y) - d, y, s * z); }
      function px(u, v, d) { var q = photo(u, v, d); return at(q[0], q[1], d); }
      // point on the rim shrunk toward the middle: f = 1 on the rim; t runs round it
      function inset(f, t, d) {
        var q = rim[Math.round(t * N) % N];
        return at(mid[0] + (q[0] - mid[0]) * f, mid[1] + (q[1] - mid[1]) * f, d);
      }
      // the edge of the opening as the paint really runs: cast onto the body just outside the hole, then even out the depth
      function edgeLine() {
        var body = [];
        ['ext_hood', 'ext_front_wings', 'ext_bumper_front'].forEach(function (id) { if (every[id]) { every[id].object.updateWorldMatrix(true, true); every[id].object.traverse(function (o) { if (o.isMesh) body.push(o); }); } });
        var caster = new THREE.Raycaster(), look = V(1, TILT, 0).normalize(), M = 96, pts = [], j;
        for (j = 0; j < M; j++) {
          var near = inset(1.002, j / M, -0.004), out = inset(1.0, j / M, 0);
          caster.set(out.clone().addScaledVector(look, 0.4), look.clone().negate());
          var h = caster.intersectObjects(body, false)[0];
          if (h && h.point.distanceTo(out) < 0.05) near.copy(h.point).addScaledVector(look, 0.001);
          pts.push(near);
        }
        return pts.map(function (p, i) {
          var sum = 0, w = 0;
          var mean = V(0, 0, 0);
          for (var k = -3; k <= 3; k++) { var g = 4 - Math.abs(k); mean.addScaledVector(pts[(i + k + M) % M], g); w += g; }
          return mean.divideScalar(w);
        });
      }
      function rimLine(f, d) { var p = [], j; for (j = 0; j < 68; j++) p.push(inset(f, j / 68, d)); return p; }
      // a lamp unit: a round, upright face traced on the photo, set deep enough to clear the sloping lens
      function unit(u, v, R) {
        var d = 0.05, q, n, t;
        for (n = 0; n < 8; n++) {
          q = photo(u, v, d);
          var front = skin(q[0], q[1]), need = 0.03;
          for (t = 0; t < 24; t++) need = Math.max(need, front - skin(q[0] + R * Math.cos(t / 24 * 2 * PI), q[1] + R * Math.sin(t / 24 * 2 * PI)) + 0.009);
          d = (d + need) / 2;
        }
        q = photo(u, v, d);
        return { p: at(q[0], q[1], d), d: d, z: q[0], y: q[1] };
      }
      var R1 = 0.046, R2 = 0.047;
      var main = unit(838, 732, R1), inner = unit(418, 702, R2);
      var dx = function (p, x) { return p.clone().addScaledVector(XAXIS, x); };

      /* ---- front layer: the clear lens, its rubber edge, and the fixed black surround and window trim ---- */
      // both sides go into the one part: empty it once
      var k = s < 0 ? redo('ext_headlights') : every.ext_headlights && kit(every.ext_headlights.object);
      if (k) {
        var dome = function (u) { return 0.002 + 0.011 * Math.sqrt(Math.max(0, 1 - u * u)); };
        k.surf('cover', function (u, v) { return inset(u, v, -dome(u)); }, 18, N).renderOrder = 2;
        k.tube('rubber', edgeLine(), 0.0085, true);
        // black housing: back wall and sides
        k.surf('housing', function (u, v) { return inset(u * 0.97, v, BACK); }, 14, N);
        k.surf('housing', function (u, v) { return inset(0.985 - 0.015 * u, v, 0.006 + (BACK - 0.006) * u); }, 6, N);
        k.surf('satin', function (u, v) { return inset(1.0 - 0.07 * u, v, 0.004 + 0.012 * u); }, 2, N);
        // the outboard window: bright oval edge, mirrored wall behind it
        var OVAL = [[1042, 234], [1135, 295], [1195, 395], [1212, 530], [1180, 720], [1085, 895], [955, 1035], [825, 1085], [715, 1010], [655, 865], [655, 705], [700, 555], [775, 435], [865, 325], [950, 255]];
        var oval = OVAL.map(function (c) { return px(c[0], c[1], 0.02); });
        var deep = OVAL.map(function (c) { return px(925 + (c[0] - 925) * 0.93, 660 + (c[1] - 660) * 0.93, 0.06); });
        var oc = new THREE.CatmullRomCurve3(oval, true, 'centripetal'), dc = new THREE.CatmullRomCurve3(deep, true, 'centripetal');
        k.tube('chrome', oval, 0.0032, true);
        k.tube('halo', OVAL.map(function (c) { return px(930 + (c[0] - 930) * 0.95, 660 + (c[1] - 660) * 0.95, 0.018); }), 0.0022, true);
        k.surf('silver', function (u, v) { return oc.getPoint(v % 1).lerp(dc.getPoint(v % 1), u); }, 4, 90);
        // chrome bar across the window, above the projector
        k.tube('chrome', [[690, 578], [850, 545], [1000, 522], [1105, 495], [1205, 458]].map(function (c) { return px(c[0], c[1], 0.032); }), 0.0036);
        // ribbed reflector below the projector
        var lo = [[690, 900], [850, 878], [1000, 882], [1135, 862]], hi = [[730, 1000], [835, 1062], [950, 1020], [1070, 915]];
        var lc = new THREE.CatmullRomCurve3(lo.map(function (c) { return px(c[0], c[1], 0.062); }));
        var hc = new THREE.CatmullRomCurve3(hi.map(function (c) { return px(c[0], c[1], 0.05); }));
        k.surf('silver', function (u, v) { return lc.getPoint(u).lerp(hc.getPoint(u), v); }, 20, 6);
        for (i = 1; i < 14; i++) {
          var a = lc.getPoint(i / 14), b = hc.getPoint(i / 14);
          k.tube(i % 2 ? 'chrome' : 'bright', [dx(a, 0.004), dx(b, 0.004)], 0.0013);
        }
        // small round boss between the two lamp units
        var boss = px(632, 420, 0.022);
        k.turned('satin', boss, [[0.013, -0.02], [0.013, 0], [0.009, 0.004], [0.001, 0.006]], 24);
        k.ring('black', boss, 0.014, 0.002);
      }

      /* ---- behind the lens: the two lamp units ---- */
      var h = redo('elec_headlamp_' + side);
      if (h) {
        // outboard unit: halo ring, chrome collar, black shroud, glass projector lens, barrel
        var c = main.p;
        h.ring('halo', dx(c, 0.002), R1 - 0.006, 0.0062);
        h.ring('chrome', dx(c, -0.002), R1, 0.0024);
        h.ring('chrome', dx(c, 0.002), R1 - 0.0125, 0.0022);
        h.turned('satin', c, [[R1, -0.004], [R1 - 0.001, -0.014], [0.036, -0.03], [0.034, -0.03]]);
        h.turned('black', c, [[R1 - 0.0125, 0], [0.028, -0.012], [0.027, -0.03]]);
        h.turned('optic', dx(c, -0.022), [[0.028, 0], [0.025, 0.008], [0.018, 0.0145], [0.01, 0.018], [0.0005, 0.019]]).renderOrder = 1;
        h.ring('chrome', dx(c, -0.022), 0.028, 0.0016);
        h.turned('satin', c, [[0.03, -0.022], [0.036, -0.045], [0.031, -0.072], [0.014, -0.082], [0.001, -0.082]]);
        // inboard unit: halo ring round an open mirrored bowl with a shield over the bulb
        c = inner.p;
        h.ring('halo', dx(c, 0.002), R2 - 0.006, 0.0062);
        h.ring('chrome', dx(c, -0.002), R2, 0.0026);
        h.ring('black', dx(c, -0.001), R2 - 0.0135, 0.0025);
        h.turned('silver', c, [[R2 - 0.013, -0.002], [0.029, -0.02], [0.021, -0.036], [0.01, -0.046]]);
        h.turned('black', c, [[R2, -0.004], [R2 - 0.003, -0.03], [0.022, -0.052], [0.001, -0.054]]);
        for (i = 0; i < 7; i++) { // bright flutes, mostly in the lower half
          var t = PI * (0.95 + i * 0.185);
          h.tube(i % 2 ? 'chrome' : 'bright', [[0.01, -0.044], [0.022, -0.033], [0.031, -0.016]].map(function (q) { return V(c.x + q[1], c.y + q[0] * Math.sin(t), c.z + q[0] * Math.cos(t)); }), 0.0014);
        }
        h.turned('chrome', dx(c, -0.016), [[0.0005, 0.004], [0.007, 0.002], [0.01, -0.003]], 20); // bulb shield
        [[0, 0.012], [0.01, -0.006], [-0.01, -0.006]].forEach(function (q) { h.tube('chrome', [V(c.x - 0.018, c.y + q[1] * 0.6, c.z + q[0] * 0.6), V(c.x - 0.03, c.y + q[1] * 2, c.z + q[0] * 2)], 0.0009); });
        // brackets from the units back to the housing
        [main, inner].forEach(function (m) {
          var back = at(m.z, m.y, BACK - 0.004);
          h.tube('black', [dx(m.p, -0.07), back], 0.012);
        });
      }

      /* ---- amber indicator: ribbed reflector at the top of the window, amber showing outboard ---- */
      var t1 = redo('elec_front_turn_signal_' + side);
      var amber = px(985, 302, 0.052);
      if (t1) {
        var a0 = [[715, 545], [800, 405], [925, 305], [1045, 268]].map(function (c) { return px(c[0], c[1], 0.062); });
        var a1 = [[800, 548], [935, 515], [1045, 478], [1135, 420]].map(function (c) { return px(c[0], c[1], 0.05); });
        var c0 = new THREE.CatmullRomCurve3(a0), c1 = new THREE.CatmullRomCurve3(a1);
        t1.surf('silver', function (u, v) { return c0.getPoint(u).lerp(c1.getPoint(u), v); }, 16, 6);
        for (i = 0; i < 11; i++) { // slanted flutes
          var f = (i + 0.3) / 11;
          t1.tube(i % 2 ? 'bright' : 'satin', [dx(c0.getPoint(f), 0.004), dx(c0.getPoint(f).lerp(c1.getPoint(f), 0.6), 0.004)], 0.002);
        }
        var cup = dx(amber, -0.004);
        t1.turned('chrome', cup, [[0.001, -0.016], [0.009, -0.011], [0.014, 0]], 20);
        t1.add(new THREE.SphereGeometry(0.0105, 14, 10), 'amber').position.copy(amber);
      }

      /* ---- bulbs ---- */
      var bulbs = s < 0 ? redo('elec_headlamp_bulb') : every.elec_headlamp_bulb && kit(every.elec_headlamp_bulb.object);
      if (bulbs) {
        bulbs.bulb(dx(main.p, -0.06), 0.009);
        bulbs.bulb(dx(inner.p, -0.034), 0.009);
      }
      var tb = s < 0 ? redo('elec_front_turn_bulb') : every.elec_front_turn_bulb && kit(every.elec_front_turn_bulb.object);
      if (tb) tb.bulb(dx(amber, -0.018), 0.009, 'amber');

      /* ---- seals and the fittings behind the housing ---- */
      function pair(name, build) {
        var id = 'elec_headlamp_' + name;
        var k = s < 0 ? redo(id) : every[id] && kit(every[id].object); // one part for both sides
        if (k) build(k);
      }
      var behind = at(inner.z, inner.y, BACK + 0.012);
      pair('lens_seal', function (k) { k.tube('rubber', rimLine(0.965, 0.018), 0.0028, true); });
      pair('housing_seal', function (k) { k.tube('rubber', rimLine(0.985, 0.032), 0.004, true); });
      pair('cover_cap', function (k) {
        k.turned('black', behind, [[0.001, -0.008], [0.04, -0.008], [0.046, 0], [0.046, 0.01]]);
        k.box('black', 0.01, 0.018, 0.022, V(behind.x - 0.004, behind.y + 0.052, behind.z));
      });
      var foot = at(0.69, 0.585, BACK + 0.012);
      pair('mount_spring', function (k) {
        for (var j = 0; j < 5; j++) { var r = k.ring('steel', V(foot.x, foot.y - 0.055 + j * 0.008, foot.z), 0.009, 0.002); r.rotation.z = PI / 2; }
        k.box('black', 0.025, 0.008, 0.03, V(foot.x + 0.004, foot.y - 0.012, foot.z));
      });
      pair('lock_nut', function (k) { var m = k.add(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 6), 'zinc'); m.position.set(foot.x, foot.y - 0.066, foot.z); });
      pair('harness_adapter', function (k) {
        var p = at(0.60, 0.575, BACK + 0.02);
        k.box('white', 0.022, 0.03, 0.045, p);
        k.tube('black', [dx(p, -0.01), V(p.x - 0.055, p.y - 0.02, s * 0.55), V(p.x - 0.075, p.y + 0.02, s * 0.50)], 0.006);
      });
    });
    return { parts: {} };
  });
})();
