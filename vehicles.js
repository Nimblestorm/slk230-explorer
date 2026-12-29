/* One entry per car. `files` are loaded in this order; `optional` ones may be missing.
   To add a car: put its files in their own folder, list them here and drop `soon`. */
window.SLK_VEHICLES = [
  {
    id: 'slk', name: 'Mercedes SLK 230 (R170)', title: 'SLK 230 Explorer', short: 'SLK 230',
    about: '2000 R170, M111.973. Shapes are approximate, not factory drawings. 722.6 automatic.',
    search: 'Mercedes SLK230 R170',
    files: [
      'guides.js', 'parts.js', 'parts_exterior.js', 'parts_cabin.js', 'parts_mechanical.js',
      'parts_engine.js', 'parts_air_fuel.js', 'parts_cooling.js', 'parts_driveline.js', 'parts_rear.js',
      'parts_front.js', 'parts_bodyhw.js', 'parts_roofmech.js', 'parts_interior.js', 'parts_electrical.js',
      'parts_trunk.js', 'arch_liners.js', 'model.js', 'model_exterior.js', 'model_cabin.js', 'model_mechanical.js',
      'model_engine.js', 'model_air_fuel.js', 'model_cooling.js', 'flows.js', 'model_driveline.js',
      'model_rear.js', 'model_front.js', 'model_bodyhw.js', 'model_roofmech.js', 'model_interior.js',
      'model_electrical.js', 'model_trunk.js', 'shell_data.js', 'grille.js', 'intake.js',
      'model_shell.js', 'model_nose.js', 'model_headlamps.js', 'model_fit.js', 'prices/powertrain.js',
      'prices/chassis.js', 'prices/other.js', 'prices/found.js', 'partnumbers_slk.js', 'manual_links.js'
    ],
    optional: ['guides.js', 'grille.js', 'intake.js', 'prices/powertrain.js', 'prices/chassis.js', 'prices/other.js', 'prices/found.js']
  },
  { id: 'e30', name: 'BMW E30', soon: true }
];
