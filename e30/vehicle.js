/* Turns the E30 slot on. */
(function () {
  var car = window.SLK_VEHICLES.filter(function (v) { return v.id === 'e30'; })[0];
  car.soon = false; car.name = 'BMW 325is (E30)'; car.title = 'E30 Explorer'; car.short = '325is'; car.search = 'BMW E30 325is';
  car.about = 'BMW 325is coupe (E30). Adapted from a BeamNG.drive mod by Matissator; shapes are approximate.';
  // hinges measured from this car's parts. The E30 bonnet is hinged at the front; opening angles are estimates.
  function door(s, key, label, f, r) {
    return { key: key, label: label, pivot: [0.72, 0.6, s * 0.76], axis: 'y', angle: s * 62, parts: ['ext_door_' + f, 'ext_door_' + f + '_handle',
      'ext_mirror_' + r, 'e30_doorpanel_' + f + '_bis', 'ext_doorglass_' + f, 'e30_doorglass_' + f + '_int', 'ext_doortrim_' + f,
      s < 0 ? 'ext_upperdoor_trim_shadow_fl' : 'ext_upperdoor_trim_fr', 'ext_manivel_window_r' + r] };
  }
  car.panels = [
    { key: 'hood', label: 'Hood', pivot: [1.95, 0.66, 0], axis: 'z', angle: -46, parts: ['ext_hood', 'ext_hood_logo', 'ext_trim_roundel_hood'] },
    door(-1, 'doorL', 'Driver door', 'fl', 'l'),
    door(1, 'doorR', 'Passenger door', 'fr', 'r'),
    { key: 'trunk', label: 'Trunk', pivot: [-1.56, 0.87, 0], axis: 'z', angle: -55, parts: ['ext_trunk', 'ext_spoiler_small', 'ext_trunk_logo', 'ext_trim_roundel_boot', 'e30_add_toolkit'] },
    { key: 'fuel', label: 'Fuel flap', pivot: [-1.6, 0.635, 0.775], axis: 'y', angle: 105, parts: ['ext_fuel_trap'] }
  ];
  car.files = ['e30/e30_data.js', 'e30/model_e30.js', 'arch_liners.js', 'e30/area_engine.js', 'e30/area_bay.js', 'e30/area_chassis.js', 'e30/area_trim.js', 'e30/area_internals.js', 'e30/area_fuelelec.js', 'e30/area_controls.js', 'e30/area_comfort.js', 'e30/partnumbers_e30.js', 'e30/guides_e30.js', 'manual_links.js'];
})();
