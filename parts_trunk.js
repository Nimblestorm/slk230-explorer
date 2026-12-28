// SLK Explorer: trunk trim cards. Load after the other parts_*.js.
(function () {
  function card(id, name, what, steps) {
    return { id: id, name: name, group: 'Cabin', priority: false, what: what, symptoms: ['Torn or stained carpet', 'Panel rattles or sits loose'],
      before: [], steps: steps || [], tools: ['Trim tools'], torques: [], pages: [], links: [],
      unconfirmed: ['Part number not looked up.', 'Shape, size and position in the 3D model are judged from photos of other R170s.'] };
  }
  window.PARTS = (window.PARTS || []).concat([
    card('trim_trunk_floor', 'Trunk floor panel', 'Carpeted lid over the collapsible spare wheel.', ['Lift by the handle at the rear edge.']),
    card('trim_trunk_side_left', 'Left trunk side lining', 'Carpeted side panel; hides the roof cylinder, cables and the CD changer.'),
    card('trim_trunk_side_right', 'Right trunk side lining', 'Carpeted side panel; the hump hides the roof hydraulic unit. Remove it to check the roof fluid level.'),
    card('trim_trunk_front_wall', 'Trunk front lining', 'Carpeted wall in front of the trunk, behind the fuel tank.'),
    card('trim_trunk_sill', 'Trunk loading sill trim', 'Hard trim on the rear edge of the trunk.'),
    card('trim_trunk_lid_lining', 'Trunk lid lining', 'Carpet on the underside of the trunk lid.')
  ]);
})();
