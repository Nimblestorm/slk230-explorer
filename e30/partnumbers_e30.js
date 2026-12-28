/* E30 part numbers, checked against RealOEM's catalogue for a 1989 US 325i manual (December 1989). That is the
   sedan, and it is not checked against this car's VIN; every card says so. */
(function () {
  'use strict';
  function L(title, diag) { return { title: 'Diagram: ' + title, url: 'https://www.realoem.com/bmw/enUS/showparts?id=1413-USA-12-1989-E30-BMW-325i&diagId=' + diag }; }
  var prices = window.SLK_PRICES = window.SLK_PRICES || {};
  function add(id, numbers, note, links) {
    (window.PARTS || []).forEach(function (p) {
      if (p.id !== id) return;
      p.part_numbers = numbers;
      p.links = (p.links || []).concat(links);
      prices[id] = { note: note + ' Catalogue numbers for a 1989 325i, not checked against your VIN.' };
    });
  }

  add('e30_engine_timingcover', ['11311711081', '11311711154', '11519070758'],
    'Behind this cover: 11311711081 timing belt, 11311711154 belt tensioner pulley, 11519070758 water pump.',
    [L('timing belt', '11_4365'), L('water pump', '11_0577')]);
  add('e30_engine_oilfilter', ['11421707779'], 'Oil filter.', [{ title: 'RealOEM catalogue', url: 'https://www.realoem.com/bmw/enUS/partgrp?id=1413-USA-12-1989-E30-BMW-325i&mg=11' }]);
  add('e30_airbox', ['13721720861'], 'Air filter element inside this box.', [L('intake silencer and filter', '13_1334')]);
  add('e30_intake_fuelrail', ['13321270038', '13321268231'],
    'These are fuel filters (under the car, not modelled), not the rail or injectors. The catalogue marks 13321270038 as ended and also lists 13321268231; ask which fits.',
    [{ title: 'RealOEM catalogue', url: 'https://www.realoem.com/bmw/enUS/partgrp?id=1413-USA-12-1989-E30-BMW-325i&mg=13' }]);
  ['fl', 'fr'].forEach(function (k) {
    add('e30_run_caliper_' + k, ['34116761244', '34111162481'],
      'Front brake pads, not the caliper. The catalogue lists 34111162481 and marks it ended; 34116761244 is the set a retailer lists for 1987-1992 325i.',
      [L('front brake pads', '34_0046')]);
  });
  ['e30_lowerarm_f_a', 'e30_lowerarm_f_b'].forEach(function (id) {
    add(id, ['31121127725', '31121127726', '31129058931'],
      'Control arms: 31121127725 left, 31121127726 right. Rubber mounting set for the arms: 31129058931. The 325ix uses different ones.',
      [L('front axle and wishbones', '31_0261')]);
  });
  add('e30_run_centre_bearing', ['26121226723'], 'Propshaft centre mount.', [L('propshaft joint and centre mount', '26_0122')]);
  add('e30_run_guibo', ['26111225624'], 'Flex disc, listed as universal joint, 78 mm bolt circle, 110 mm diameter.', [L('propshaft joint and centre mount', '26_0122')]);
})();
