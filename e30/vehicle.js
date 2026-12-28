/* Turns the E30 slot on. */
(function () {
  var car = window.SLK_VEHICLES.filter(function (v) { return v.id === 'e30'; })[0];
  car.soon = false; car.name = 'BMW 325is (E30)'; car.title = 'E30 Explorer'; car.short = '325is'; car.search = 'BMW E30 325is';
  car.about = 'BMW 325is coupe (E30). Adapted from a BeamNG.drive mod by Matissator; shapes are approximate.';
  car.files = ['e30/e30_data.js', 'e30/model_e30.js', 'e30/area_engine.js', 'e30/area_bay.js', 'e30/area_chassis.js', 'e30/area_trim.js', 'e30/guides_e30.js'];
})();
