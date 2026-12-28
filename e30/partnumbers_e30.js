/* E30 part numbers, taken from retailer listings found by web search. Only numbers an E30 listing backed are here,
   none is checked against this car's VIN, and every card says so. */
(function () {
  'use strict';
  var TURNER = 'https://www.turnermotorsport.com/', ECS = 'https://www.ecstuning.com/';
  function L(title, url) { return { title: 'Part number source: ' + title, url: url }; }
  var prices = window.SLK_PRICES = window.SLK_PRICES || {};
  function add(id, numbers, note, links) {
    (window.PARTS || []).forEach(function (p) {
      if (p.id !== id) return;
      p.part_numbers = numbers;
      p.links = (p.links || []).concat(links);
      prices[id] = { note: note + ' From a retailer listing, not checked against your VIN.' };
    });
  }

  add('e30_engine_timingcover', ['11311713361', '11311711154', '11519071562'],
    'Behind this cover: 11311713361 timing belt, 11311711154 belt tensioner, 11519071562 water pump with gasket (the pump listing was for a 2.7 E30).',
    [L('Turner, M20 timing belt', TURNER + 'BMW-E30-Parts/c-857-bmw-timing-belt'), L('ECS Tuning, E30 maintenance', ECS + 'BMW-E30-325-M20_2.7L/Maintenance/Engine/6')]);
  add('e30_engine_oilfilter', ['11421707779'], 'Oil filter.',
    [L('Turner, genuine oil filter', TURNER + 'p-183181-11421707779-genuine-bmw-part/')]);
  add('e30_airbox', ['13721707050'], 'Air filter element inside this box.',
    [L('Classic Garage, E30 air filter', 'https://classicgarage.com/bmw313132323.html')]);
  add('e30_intake_fuelrail', ['13321270038'], 'This number is the fuel filter, which is under the car and not modelled, not the rail or injectors.',
    [L('BimmerWorld, fuel filter', 'https://www.bimmerworld.com/Intake-Fuel/Fuel-Filters/BMW-3-5-6-7-series-1984-94-Fuel-Filter-13321270038.html')]);
  ['fl', 'fr'].forEach(function (k) {
    add('e30_run_caliper_' + k, ['34116761244'], 'Front brake pad set. The number is for the pads, not the caliper; the listing covers 1987-1992 325i.',
      [L('BMW Parts Deal, 325i brake pads', 'https://www.bmwpartsdeal.com/oem-bmw-325i-brake_pads.html')]);
  });
  ['e30_lowerarm_f_a', 'e30_lowerarm_f_b'].forEach(function (id) {
    add(id, ['31121127725', '31121127726', '31121136531', '31121136532'],
      'Control arms: 31121127725 left, 31121127726 right. Bushing brackets with bushings: 31121136531 left, 31121136532 right. The 325ix uses different ones.',
      [L('ECS Tuning, E30 control arms', ECS + 'BMW-E30/Suspension/Control_Arm/')]);
  });
  add('e30_run_centre_bearing', ['26121226723'], 'Propshaft centre bearing. Some listings are for automatics, so match the gearbox.',
    [L('BimmerWorld, centre bearing', 'https://www.bimmerworld.com/Driveline-Shifter/Driveshafts-Accessories/Driveshaft-Center-Support-Bearing-E30-88-91-E30-M3-E32-E34-BMW-26121226723.html')]);
})();
