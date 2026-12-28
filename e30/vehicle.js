/* Turns the E30 slot on. */
(function () {
  var car = window.SLK_VEHICLES.filter(function (v) { return v.id === 'e30'; })[0];
  car.soon = false; car.title = 'E30 Explorer'; car.short = 'E30'; car.search = 'BMW E30';
  car.about = 'BMW E30. From a My Summer Car mod by Ogonek107; shapes are approximate. No repair info yet.';
  car.files = ['e30/e30_data.js', 'e30/model_e30.js'];
})();
