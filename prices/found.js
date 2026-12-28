// Numbers for SLK parts that had none, taken from retailer listings found by web search. None is checked against the VIN.
(function () {
  'use strict';
  var prices = window.SLK_PRICES = window.SLK_PRICES || {};
  function add(id, numbers, note, title, url, cross) {
    (window.PARTS || []).forEach(function (p) {
      if (p.id !== id) return;
      p.part_numbers = numbers;
      p.links = (p.links || []).concat([{ title: 'Part number source: ' + title, url: url }]);
      var entry = prices[id] || {};
      entry.note = note + ' From a retailer listing, not checked against your VIN.';
      if (cross) entry.cross = (entry.cross || []).concat(cross);
      prices[id] = entry;
    });
  }
  add('drv_shift_bushings', ['202-992-00-10'], 'Shift rod bushing; the listing covers 1998-2004 SLK230. Listings disagree on which end of the linkage takes which bushing, and none gives the clips.',
    'Vaico shift bushing', 'https://www.vividracing.com/vaico-gear-shift-bushing-2029920010-p-151688557.html');
  add('drv_diff_mount_rear', ['202-351-11-42'], 'Differential mount; the listing covers 2000-2004 SLK230. Two are used per car.',
    'MB Parts Giant', 'https://www.mbpartsgiant.com/genuine/mercedes-benz~suspension-crossmember-rubber-mount~2023511142');
  ['drv_cv_boot_outer_left', 'drv_cv_boot_outer_right'].forEach(function (id) {
    add(id, ['210-350-05-37'], 'Rear CV boot kit. The listings do not make clear whether it is the inner or the outer boot.',
      'FCP Euro CV boot kits', 'https://www.fcpeuro.com/Mercedes~Benz-parts/CV-Joint-Boot-Kit/');
  });
  add('fr_upper_arm_bushing', ['170-330-00-75'], 'Front bushing kit, from a parts list for a 2004 SLK230; confirm which arm it fits. The ball joint comes only with the arm.',
    'MB Parts Giant, 2004 SLK230 front suspension', 'https://mbpartsgiant.com/parts-list/2004-mercedes_benz-slk230/suspension/front-suspension-control-arm');
  add('fr_front_shock_mount', ['202-321-02-95'], 'Front shock mount, from a parts list for a 2004 SLK230.',
    'MB Parts Giant, 2004 SLK230 front suspension', 'https://mbpartsgiant.com/parts-list/2004-mercedes_benz-slk230/suspension/front-suspension-control-arm');
  add('elec_alternator', ['009-154-76-02'], '90 A alternator listed for 1997-2004 R170. Compare the label on yours.',
    'FCP Euro, rebuilt Bosch alternator', 'https://www.fcpeuro.com/products/mercedes-benz-alternator-slk230-al0761x', [{ brand: 'Bosch rebuilt', number: 'AL0761X' }]);
  add('elec_positive_battery_cable', ['170-540-02-31'], 'Listed as a genuine battery cable for SLK230; the listing does not say which cable.',
    'FCP Euro battery cables', 'https://www.fcpeuro.com/Mercedes~Benz-parts/SLK32-AMG/Battery-Cable/');
  add('drv_at_speed_sensors', ['140-270-08-61'], 'Conductor plate: the speed sensors are part of it. The listing does not name the SLK230, and several revisions exist, so have a dealer confirm.',
    'AutohausAZ conductor plate', 'https://www.autohausaz.com/pn/1402700861');
})();
