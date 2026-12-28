/* E30 manuals and guides. Loads after every part file, so links are assigned by matching each part's
   id, name and group. Online links only: no factory PDFs are saved for this car, so there are no page references. */
(function () {
  'use strict';
  var WIKI = 'https://www.e30zone.net/e30wiki/index.php?title=';
  function L(title, url, note) { return { title: title, url: url, note: note || '' }; }
  function W(title, page, note) { return L(title, WIKI + page, note); }

  var belt = [
    W('M20 timing belt change (E30 Zone wiki)', 'M20_Timing_Belt_Change', 'The M20 is an interference engine: a broken belt can bend valves. Replace a belt of unknown age. Water pump is usually done at the same time.'),
    L('M20 timing belt change (CarTech Books excerpt)', 'https://cartechbooks.com/blogs/techtips/bmw-m20-timing-belt-change', 'Second account of the same job.'),
    W('Choosing the right M20 water pump', 'M20_Water_Pumps')
  ];
  var cooling = [W('E30 cooling system: components, bleeding, overheating', 'Cooling')];
  var drivetrain = function (anchor, title) { return W(title, 'Drivetrain#' + anchor); };

  /* Each rule whose pattern matches "id name" (lower case, underscores as spaces) adds its links, in this order. */
  var rules = [
    [/timing|cam ?belt|water ?pump|tensioner|cam ?(shaft )?(pulley|sprocket|gear)|crank ?pulley|damper pulley|harmonic/, belt],
    [/^e30 engine |\bvalves\b|valve (cover|train|clearance)|rocker|cylinder head|camshaft/, [W('Adjust the valve clearances, M20', 'How_to_adjust_the_valves_on_a_M20_engine')]],
    [/^e30 engine |head gasket|cylinder head/, [W('M20 head gasket change', 'M20_Head_Gasket_Change')]],
    [/^e30 engine /, [belt[0], W('M20 engine overview', 'M20')]],
    [/oil filter/, [W('M20 oil filter housing gasket (oil leak)', 'M20_Oil_Filter_Housing_Gasket_Replacement')]],
    [/^e30 engine |oil (filter|pan|sump|drain|cap)|dipstick|\bsump\b/, [L('Oil and filter change, six-cylinder E30 (iFixit)', 'https://www.ifixit.com/Guide/1984+1985+1986+1987+1988+1989+1990+1991+BMW+3+Series+Oil+Change+(Straight+6+Models)/6093')]],
    [/\boil\b|gauge|cluster|diagnostic/, [L('Reset the oil service and inspection lights', 'https://bimmertips.com/how-to-reset-bmw-e30-oil-service-inspection-light/', 'Reset only after the service is done. Pins differ between 1987-and-older and 1988-on cars.')]],
    [/radiator|thermostat|coolant|cooling|expansion|heater (valve|hose|core)|fan\b|fan clutch|hose.*(water|coolant)/, cooling],
    [/oxygen|o2 sensor|lambda/, [L('Oxygen sensor replacement (iFixit)', 'https://www.ifixit.com/Guide/1984+1985+1986+1987+1988+1989+1990+1991+BMW+3+Series+Oxygen+Sensor+Replacement/6442')]],
    [/afm|air ?flow|airbox|air filter|intake|throttle|\bidle\b|\bicv\b|intake boot/, [W('E30 intake: air filter, AFM, throttle body, idle valve, air leaks', 'Intake', 'Covers rough idle and stalling.')]],
    [/fuel(?! 60)|injector|pressure regulator/, [W('E30 fuel system: pump, filter, injectors, relay', 'Fuel')]],
    [/clutch|flywheel|slave cyl/, [W('Clutch replacement (gearbox out)', 'Replacing_Clutch')]],
    [/shift|selector|gear ?(lever|knob|linkage)|transmission|gearbox/, [W('Rebuild a sloppy gear linkage (shifter bushes)', 'Replacing_Gear_Linkage')]],
    [/transmission|gearbox|clutch/, [drivetrain('Gearbox', 'E30 gearbox and selector notes')]],
    [/flex ?disc|guibo|giubo|prop ?shaft|drive ?shaft|center (support )?bearing|centre bearing/, [
      drivetrain('Guibo', 'Flex disc (guibo) notes'), drivetrain('Propshaft', 'Propshaft and centre bearing notes')]],
    [/diff\b|differential/, [W('E30 differentials', 'Differential')]],
    [/half ?shaft|axle|cv (joint|boot)/, [drivetrain('Drive_Shafts', 'Rear drive shaft notes')]],
    [/hub r\b|rear.*(hub|bearing)|trailing|^e30 arm r /, [W('Rear wheel bearing replacement', 'Rear_wheel_bearing_replacement')]],
    [/subframe r\b|rear subframe/, [W('Rear subframe bushes', 'Replacing_Rear_Subframe_Bushes')]],
    [/strut|strut mount/, [W('Front strut replacement', 'Replacing_Struts')]],
    [/lower ?arm|control ?arm|wishbone|lollipop|bush/, [
      W('Front wishbones and lollipop bushes', 'Suspension#Lollipop'), W('E30 bush list, front and rear', 'Bushes')]],
    [/caliper/, [W('Caliper rebuild', 'Caliper_Rebuild')]],
    [/hand ?brake|parking ?brake/, [W('Handbrake overhaul and adjustment', 'Handbrake')]],
    [/brake(?! ?light)|caliper|rotor(?! arm)|\bpads?\b|brake master|booster|servo|^e30 wheel/, [W('E30 brakes: pads, discs, fluid, bleeding', 'Brakes')]],
    [/\bidle\b|\bicv\b/, [W('Idle control valve (intake page)', 'Intake#ICV')]],
    [/fuse|relay/, [W('Fuse box layout and relays', 'Fuse_Box')]],
    [/batter|alternator|starter|fuse|relay|wiring|loom|ecu|dme|ignition|distributor|\bcoil\b|spark/, [
      W('E30 electrical index', 'Electrical'),
      L('1988 325/325i/325is Electrical Troubleshooting Manual, used printed copy', 'https://www.faxonautoliterature.com/1988-BMW-325325i325is-Electrical-Troubleshooting-Manual', 'Factory wiring book sold by a literature dealer. Check the model year matches your car.')]]
  ];

  /* by group, for parts no rule above names */
  var groups = {
    'Cooling': cooling,
    'Suspension and steering': [W('E30 suspension overview', 'Suspension')],
    'Driveline': [W('E30 drivetrain overview', 'Drivetrain')]
  };

  var bentley = [
    L('Bentley service manual, BMW 3 Series (E30) 1984-1990 (publisher)', 'https://bentleypubs.com/product/b390/', 'Commercial book, the main workshop manual for this car. Includes the 325is.'),
    L('Bentley E30 manual at BimmerWorld', 'https://www.bimmerworld.com/Tools/Repair-Manuals-Books/Bentley-Service-Manual-E30-84-91-3-Series.html', 'Another seller of the same book.')
  ];

  var guides = window.SLK_GUIDES = window.SLK_GUIDES || {};
  (window.PARTS || []).forEach(function (p) {
    var key = (p.id + ' ' + p.name).toLowerCase().replace(/_/g, ' ');
    var links = [], seen = {};
    function add(list) { list.forEach(function (l) { if (!seen[l.url]) { seen[l.url] = true; links.push(l); } }); }
    /* dial faces and body shells only get the workshop manual */
    var plain = /^e30 (water water|fuel 60 |rpm 6000|speed 240|liter liter)/.test(key) || /^ext /.test(key);
    if (!plain) {
      rules.forEach(function (r) { if (r[0].test(key)) add(r[1]); });
      if (!links.length && groups[p.group]) add(groups[p.group]);
    }
    add(bentley);
    guides[p.id] = { links: links, guides: [], pages: [] };
  });
})();
