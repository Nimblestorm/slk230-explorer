/* Picks the car (?car=id, else the last one used), writes its scripts into the page in order, and fills the header. */
(function () {
  'use strict';
  var all = window.SLK_VEHICLES, ready = all.filter(function (v) { return !v.soon; });
  var want = new URLSearchParams(location.search).get('car');
  try { want = want || localStorage.getItem('explorer-car'); } catch (e) {}
  var car = ready.filter(function (v) { return v.id === want; })[0] || ready[0];
  window.SLK_VEHICLE = car;
  document.write(car.files.map(function (f) {
    var fail = (car.optional || []).indexOf(f) >= 0 ? 'this.remove()' : 'loadErrors.push(\'' + f + '\')';
    return '<script src="./' + f + '" onerror="' + fail + '"><\/script>';
  }).join(''));

  document.title = car.title;
  document.querySelector('header h1').textContent = car.title;
  document.querySelector('header p').textContent = car.about;
  var pick = document.getElementById('carPick');
  all.forEach(function (v) {
    var o = document.createElement('option');
    o.value = v.id; o.textContent = v.name + (v.soon ? ' (coming soon)' : ''); o.disabled = !!v.soon; o.selected = v === car;
    pick.appendChild(o);
  });
  pick.addEventListener('change', function () {
    try { localStorage.setItem('explorer-car', pick.value); } catch (e) {}
    var u = new URL(location.href); u.searchParams.set('car', pick.value); location.href = u.href;
  });
})();
