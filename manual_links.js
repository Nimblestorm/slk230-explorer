/* Manual page numbers and online manual links, added to the guides of whichever car is loaded.
   E30 pages are PDF pages of the two manuals in BMW/manual-downloads, checked against their headings.
   Civic pages are section starts in the 2006-2009 Civic manual in Civic/manual, which is mostly the non-hybrid car. */
(function () {
  'use strict';
  var parts = window.PARTS || [];
  var guides = window.SLK_GUIDES = window.SLK_GUIDES || {};
  window.SLK_MANUALS = {
    e30repair: { label: 'BMW repair manual', file: '../BMW/manual-downloads/BMW-E30-Repair-Manual-v.7.pdf' },
    e30wiring: { label: '1989 wiring manual', file: '../BMW/manual-downloads/BMW-E30-325i-325is-Electrical-Troubleshooting-Manual-1989.pdf' },
    civic: { label: 'Civic 2006-2009 manual (mostly non-hybrid)', file: '../Civic/manual/civic-2006-2009-service-manual.pdf' }
  };
  function entry(id) { return (guides[id] = guides[id] || {}); }
  function page(id, manual, n, title) { var g = entry(id); g.pages = (g.pages || []).concat([{ manual: manual, n: n, title: title }]); }
  function link(id, title, url, note) { var g = entry(id); g.links = (g.links || []).concat([{ title: title, url: url, note: note }]); }
  function has(prefix) { return parts.some(function (p) { return p.id.indexOf(prefix) === 0; }); }

  /* one line per page: manual page title | part ids (* matches any ending) */
  function apply(manual, table) {
    table.trim().split('\n').forEach(function (line) {
      var m = /^(\d+) ([^|]+)\|(.+)$/.exec(line.trim());
      m[3].trim().split(/\s+/).forEach(function (pattern) {
        var re = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
        parts.forEach(function (p) { if (re.test(p.id)) page(p.id, manual, +m[1], m[2].trim()); });
      });
    });
  }

  if (has('e30_')) {
    apply('e30repair', `
      91 Engine: remove and install | e30_engine
      90 Compression test | e30_engine e30_add_pistons
      100 Cylinder head cover | e30_engine_valvecover
      101 Cylinder head: remove and install | e30_add_camshaft e30_add_rockers e30_add_valves e30_engine
      111 Oil pan: remove and install | e30_add_sump e30_add_oilpump
      112 Toothed drive belt: replace | e30_add_timing_belt e30_add_tensioner e30_add_cam_sprocket e30_add_crank_sprocket e30_add_int_shaft e30_engine_timingcover
      24 Engine oil service | e30_engine_oilfilter e30_engine_oilcap e30_engine_dipstick
      120 Oxygen sensor: replace | e30_add_o2sensor
      169 TDC position sender: replace | e30_add_cranksensor
      170 Distributor cap: replace | e30_engine_distributor e30_engine_plugleads
      172 Alternator: remove and install | e30_engine_alternator
      173 Alternator drive belt: check and tighten | e30_add_drive_belt
      175 Starting motor: remove and install | e30_add_starter
      185 Location of engine electrics, M20 | e30_bay_coil e30_engine_plugrail e30_bay_looms
      189 Relay locations | e30_add_relays
      289 Idle speed and CO: adjust | e30_intake_throttle e30_intake
      291 Fuel pump: remove and install | e30_add_fuel_pump_main
      293 Fuel filter: remove and install | e30_add_fuel_filter
      296 Idle speed control valve | e30_intake_idlevalve
      301 DME control unit: remove and install | e30_add_dme
      303 Air flow sensor: remove and install | e30_intake_afm e30_intake_boot
      304 Coolant temperature sensor | e30_add_coolantsensor
      315 Fuel tank: remove and install | e30_add_fuel_tank e30_add_fuel_filler
      318 Tank venting system: check | e30_add_fuel_canister
      323 Fuel level sender and in-tank pump | e30_add_fuel_pump_tank
      314 Fuel supply survey, 1988 on | e30_add_fuel_lines
      330 Coolant circuit, M20 | e30_engine_hoses e30_engine_thermostat e30_add_waterpump
      335 Cooling system: bleed | e30_bay_expansion e30_bay_hose_* e30_engine_thermostat
      336 Radiator: remove and install | e30_radiator e30_bay_rad_tanks e30_add_fanshroud
      339 Expansion tank: replace | e30_bay_expansion
      341 Additional fan: remove and install | e30_add_auxfan
      352 Exhaust assembly, six cylinder | e30_exhaust_dual e30_header e30_engine_heatshield
      353 Mufflers: replace | e30_exhaust_dual_tip_facelift e30_exhaust_dual
      362 Clutch disc: remove and install | e30_add_clutch_disc e30_add_pressure_plate e30_add_flywheel
      364 Clutch release: remove and install | e30_add_release_bearing
      365 Clutch slave cylinder | e30_add_clutch_slave
      366 Clutch master cylinder: overhaul | e30_add_clutch_master
      369 Transmission: remove and install | e30_transmission
      437 Shift lever: disassemble and assemble | e30_shifter_*
      457 Propeller shaft: remove and install | e30_run_propshaft e30_run_guibo
      462 Propeller shaft joint disc: replace | e30_run_guibo
      469 Propeller shaft centre mount: replace | e30_run_centre_bearing
      504 Front axle assembly | e30_subframe_f
      510 Control arm: remove and install | e30_lowerarm_f_a
      513 Control arm rubber mounts | e30_lowerarm_f_b
      517 Front wheel bearings | e30_hub_f
      519 Front spring strut: remove and install | e30_strut_f
      523 Front shock absorber: replace | e30_strut_f e30_bay_koni
      525 Spring strut mount: replace | e30_strut_f ext_bay_tower_*
      533 Front stabiliser | e30_swaybar_f
      574 Steering gear: remove and install | e30_add_steering_rack
      575 Power steering: fill and bleed | e30_bay_ps_reservoir e30_add_ps_hoses
      586 Tie rod: replace | e30_tierod_f
      588 Steering spindle | e30_add_steering_column e30_add_steering_joint
      594 Steering wheel: remove and install | e30_cab_steering_wheel
      596 Power steering pump: remove and install | e30_add_ps_pump
      624 Final drive: remove and install | e30_diff
      628 Output shaft: remove and install | e30_halfshaft_r
      630 Rear axle carrier: remove and install | e30_subframe_r
      631 Trailing arm: remove and install | e30_arm_r
      636 Rear axle carrier rubber mounts | e30_subframe_r
      637 Rear wheel bearings and seal | e30_hub_r
      639 Rear shock absorbers | e30_coilover_r
      640 Rear spring: remove and install | e30_coilover_r
      645 Bleeding brakes | e30_bay_brake_reservoir e30_run_caliper_*
      646 Parking brake: adjust | e30_parkingbrake e30_add_parkbrake_shoes
      647 Front brake pads | e30_run_caliper_f*
      648 Front brake discs | e30_run_disc_f*
      651 Rear brake pads and caliper | e30_run_caliper_r*
      649 Rear brake shoes | e30_add_parkbrake_shoes
      655 Brake master cylinder: remove and install | e30_add_brake_master
      658 Brake lines and hoses: replace | e30_add_brake_pipes_* e30_run_hose_*
      659 Brake booster: remove and install | e30_add_brake_booster
      662 Brake force regulator | e30_add_brake_pipes_rear
      663 Parking brake lever | e30_parkingbrake
      664 Parking brake cables | e30_add_parkbrake_cables
      700 Brake pedal | e30_add_pedals
      702 Clutch pedal | e30_add_pedals
      705 Accelerator pedal | e30_add_throttle_pedal e30_intake_cable
      857 Front door: adjust | ext_door_f?
      859 Front door: remove and install | ext_door_f?
      865 Hood: align | ext_hood
      866 Trunk lid: align | ext_trunk
      1063 Sunroof: adjust | ext_trim_sunroof
      1147 Battery: remove and install | e30_add_batt e30_add_batt_cables
      1158 Horns: remove and install | e30_bay_horn
      1159 Windshield wiper console | ext_wipers
      1165 Temperature gauge | e30_cab_cluster e30_gauges
      1167 Speedometer: remove and install | e30_cab_cluster e30_gauges
      1189 Headlight assembly: remove and install | ext_headlight*
      1209 Heater: remove and install | e30_add_heatercore
      1211 Heater motor: remove and install | e30_add_blower
      1220 Cabin microfilter: replace | e30_add_cabinfilter
      1228 A/C compressor: remove and install | e30_add_compressor
      1233 Evaporator: replace | e30_add_evaporator
      1235 Receiver drier: remove and install | e30_add_drier
      1236 Condenser: remove and install | e30_add_condenser`);
    apply('e30wiring', `
      12 Power distribution | e30_bay_fusebox e30_add_relays e30_add_batt
      29 Charging circuit | e30_engine_alternator
      30 Starting circuit | e30_add_starter e30_add_batt_cables
      32 Injection electronics | e30_add_dme e30_add_o2sensor e30_add_cranksensor e30_add_coolantsensor e30_intake_afm e30_intake_fuelrail e30_intake_idlevalve e30_add_fuel_pump_* e30_bay_coil
      42 ABS | e30_add_abs_unit
      64 Wiper and washer | ext_wipers e30_bay_washer
      65 Instrument cluster | e30_cab_cluster e30_cab_warning_strip
      74 Headlights and fog lights | ext_headlight* ext_trim_foglamps
      78 Park, tail and marker lights | ext_taillight* ext_trim_marker_*
      83 Heating and air conditioning | e30_add_blower e30_clim
      97 Auxiliary fan | e30_add_auxfan
      98 Radio and antenna | e30_radio_cii`);
    parts.forEach(function (p) { link(p.id, 'Operation CHARM, free repair manuals', 'https://charm.li/', 'Pick the make, then the year and engine. Not checked that this car is listed.'); });
  }

  if (has('cv_')) {
    apply('civic', `
      1301 Brake system | cv_disc_* cv_caliper_* cv_drum_* cv_booster cv_brake_lines cv_add_chassis_shoes_* cv_add_chassis_wheelcyl_* cv_add_chassis_backing_* cv_add_chassis_brake_* cv_add_chassis_pbrake cv_add_chassis_pcables
      1404 Cabin air filter | cv_add_systems_cabin_filter
      1488 Consoles | cv_console
      1619 Dashboard | cv_dash cv_add_cabin_dash_beam cv_add_cabin_glovebox cv_add_cabin_vents cv_add_cabin_meter_visor
      78 Airbags | cv_add_cabin_airbag_pass cv_add_cabin_curtain_* cv_add_systems_srs_unit cv_add_systems_crash_sensors
      1660 Doors | cv_door_* cv_handle_* cv_add_cabin_regulator_* cv_add_cabin_latch_* cv_add_cabin_run_* cv_add_cabin_seal_* cv_add_cabin_molding_* cv_add_cabin_lining_*
      2487 Exterior lights | cv_headlight_* cv_taillight_* cv_add_systems_license_lights
      2525 Exterior trim | cv_grille cv_cowl cv_sill_* cv_badge_hybrid
      2564 Fender liners | cv_fender_*
      2868 Glass replacement | cv_windshield cv_rearglass cv_qglass_*
      2988 Hood | cv_hood cv_add_cabin_hood_*
      2993 Horns | cv_horn
      3174 Interior lights | cv_add_systems_interior_lights
      3192 Interior trim | cv_add_cabin_carpet cv_add_cabin_headliner cv_add_cabin_garnish_* cv_add_cabin_trunk_* cv_add_cabin_lid_trim cv_add_cabin_rear_shelf
      3548 Mirrors | cv_mirror_* cv_add_cabin_rearview
      4016 Seats | cv_seat_*
      4407 Wiper and washer | cv_wipers cv_washer
      4437 Wiring diagrams, includes Hybrid | cv_add_systems_harness_* cv_fusebox cv_add_systems_fusebox_cabin cv_abs cv_add_systems_ac_* cv_add_engine_harness`);
    parts.forEach(function (p) { link(p.id, '2007 Civic Hybrid factory service information (Operation CHARM)', 'https://charm.li/Honda/2007/Civic%20L4-1.3L%20Hybrid/', 'Procedures, torques, trouble codes and wiring for the Hybrid.'); });
  }

  if (!has('e30_') && !has('cv_')) {
    parts.forEach(function (p) { link(p.id, 'Operation CHARM, free repair manuals', 'https://charm.li/', 'Pick the make, then the year and engine. Not checked that this car is listed.'); });
  }

  /* links into the LEMON manuals on this PC (tools/lemon_links.py). Only when opened as a file or from
     serve_lan.py on the home network: they are not part of any copy online. */
  var car = window.SLK_VEHICLE;
  if (car && (location.protocol === 'file:' || /^192\.168\./.test(location.hostname))) document.write('<script src="../lemon_links/' + car.id + '.js"><\/script>');
})();
