/* Adds the 2007 Honda Civic Hybrid to the vehicle menu. */
(function () {
  var car = { id: 'civic', name: '2007 Honda Civic Hybrid', title: 'Civic Hybrid Explorer', short: 'Civic Hybrid', search: '2007 Honda Civic Hybrid', sellers: ['RockAuto', 'eBay'],
    about: '2007 sedan, 1.3 L with IMA hybrid and CVT. Body and trim shapes from the BeamNG Civic VIII mod by ArbuzCM; the hybrid mechanicals are approximate.' };
  function door(s, key, label, pos, x) {
    var side = s < 0 ? 'l' : 'r', ids = ['cv_door_' + pos + side, 'cv_glass_' + pos + side, 'cv_handle_' + pos + side];
    if (pos === 'f') ids.push('cv_mirror_' + side);
    if (pos === 'r') ids.push('cv_qglass_' + side);
    ['lining', 'winswitch', 'regulator', 'run', 'latch', 'cables', 'ihandle', 'doorframe', 'seal', 'molding'].forEach(function (n) {
      ids.push('cv_add_cabin_' + n + '_' + pos + side);
    });
    return { key: key, label: label, pivot: [x, 0.6, s * 0.85], axis: 'y', angle: s * 62, parts: ids };
  }
  car.panels = [
    { key: 'hood', label: 'Hood', pivot: [1.18, 0.92, 0], axis: 'z', angle: 42, parts: ['cv_hood', 'cv_add_cabin_hood_insulator'] },
    door(-1, 'doorL', 'Driver door', 'f', 0.92),
    door(1, 'doorR', 'Passenger door', 'f', 0.92),
    door(-1, 'doorRL', 'Rear driver door', 'r', -0.25),
    door(1, 'doorRR', 'Rear passenger door', 'r', -0.25),
    { key: 'trunk', label: 'Trunk', pivot: [-1.65, 1.08, 0], axis: 'z', angle: -62, parts: ['cv_trunk', 'cv_badge_hybrid'] },
    { key: 'fuel', label: 'Fuel door', pivot: [-1.335, 0.875, -0.872], axis: 'y', angle: -105, parts: ['cv_fuel_door'] }
  ];
  car.files = ['civic/body.js', 'civic/mech.js', 'civic/area_engine.js', 'civic/area_hybrid.js', 'civic/area_chassis.js', 'civic/area_cabin.js', 'civic/area_systems.js', 'civic/civic_data.js', 'civic/model_mod.js', 'civic/partnumbers_civic.js', 'civic/guides_civic.js', 'manual_links.js'];
  window.SLK_VEHICLES.push(car);
})();
