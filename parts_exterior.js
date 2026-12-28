// SLK Explorer: exterior part cards (2000 SLK 230, 170.447). No procedures or torques beyond what a source states.
// "Workshop" page numbers are PDF page numbers of the local workshop manual.
(function () {
  var SHAPE = "The 3D shape is a likeness drawn from public drawings and photos, not factory data.";
  var YEAR = "Modelled with the 1996-2000 (pre-facelift) styling. Facelift cars have different bumpers, sills and mirrors: compare with yours.";
  var COLOUR = "Body paint code 586 / 3586 (Magma Red). The on-screen shade is matched by eye to photos of the car.";
  function W(p) { return { manual: "Workshop", page: p }; }
  function card(id, name, what, o) {
    o = o || {};
    (window.PARTS = window.PARTS || []).push({
      id: id, name: name, group: "Body", priority: false, what: what,
      symptoms: o.symptoms || [], before: o.before || [], steps: o.steps || [], tools: o.tools || [],
      torques: o.torques || [], pages: (o.pages || []).map(W), links: o.links || [],
      unconfirmed: (o.unconfirmed || []).concat([SHAPE])
    });
  }

  card("ext_hood", "Hood", "The engine cover, with its two long raised power bulges.", {
    symptoms: ["Hood does not latch or sits uneven", "Wind noise or rattle at the front"],
    pages: [9932, 9936],
    unconfirmed: ["Hinge position (the model pivots it at the windscreen end)", COLOUR] });
  card("ext_front_wings", "Front wings (fenders)", "The painted panels around the front wheels, left and right, with their arch liners.", {
    symptoms: ["Rust or bubbling around the wheel arch", "Dents or uneven panel gaps"], unconfirmed: [YEAR] });
  ["right", "left"].forEach(function (side) {
    card("ext_door_" + side, "Door (" + side + ")", "One of the two long coupe-style doors. The window glass is a separate part here so it can be lowered in the model.", {
      symptoms: ["Door drops or catches when closing", "Water or wind leaking past the seals"],
      unconfirmed: ["Exact hinge position"] });
    card("ext_window_" + side, "Door window (" + side + ")", "The frameless door glass. It seals against the windscreen frame and the roof.", {
      symptoms: ["Wind noise or water at the top of the glass", "Window slow, stuck or noisy"] });
  });
  card("ext_quarter_glass", "Rear side windows", "The small triangular windows behind the door glass. They have their own electric window lifts.", {
    symptoms: ["Window does not move", "Leaks or wind noise at the rear corner"], pages: [11475, 11482, 11490] });
  card("ext_sills", "Side sills and lower cladding", "The dark trim along the bottom of the car between the wheels.", {
    symptoms: ["Cracked or loose trim", "Rust hiding behind the cladding"], unconfirmed: [YEAR] });
  card("ext_rear_quarters", "Rear quarter panels", "The painted rear sides, including the fuel filler flap on the right side.", {
    symptoms: ["Rust around the rear wheel arch", "Fuel flap does not open or lock"] });
  card("ext_trunk_lid", "Trunk lid", "The rear lid. It does two jobs: opens for luggage, and lifts so the folding roof can be stored underneath.", {
    symptoms: ["Roof stops part way (lid switches are part of the roof circuit)", "Lid does not close or lock flush"],
    before: ["The retractable luggage cover in the trunk has its own limit switch, read by the roof control module. Check the cover is properly closed before blaming the roof"],
    pages: [582, 584, 586],
    unconfirmed: ["Pivot line used for the model animation"] });
  card("ext_roof_front", "Vario roof: front shell", "The front half of the folding steel hardtop, gloss black on this car. When closed it locks to the windscreen frame with a catch each side. The combination control module watches limit switches and runs a hydraulic unit in the trunk (right side).", {
    symptoms: ["Roof will not start moving or stops part way", "Warning gong: the roof is not completely locked and the car is moving", "Water leaks at the windscreen frame"],
    before: ["Check the luggage cover is closed", "Keep hands clear of the roof and trunk lid while they move"],
    pages: [46, 122, 572, 576, 10378],
    unconfirmed: ["Exact folding path and hinge points", "Where the split between front shell and rear section falls"] });
  card("ext_roof_rear", "Vario roof: rear window section", "The back half of the hardtop (red on this car, unlike the black front shell) with the rear window and roof pillars. It folds with the front shell into the trunk.", {
    symptoms: ["Roof stops part way", "Leaks around the rear window or pillars", "Rear window heater not working"],
    pages: [120, 586],
    unconfirmed: ["Exact pivot points and folding path"] });
  card("ext_windscreen", "Windscreen and frame", "The front glass and its frame. The roof latches into the cross member above the glass.", {
    symptoms: ["Chips or cracks", "Water inside at the top corners", "Roof closed-switch faults"], pages: [580] });
  card("ext_bumper_front", "Front bumper", "The front cover with the lower air intake, fog lamps and corner side reflectors. This car carries no front number plate.", {
    symptoms: ["Cracked or sagging cover", "Loose lower lip"], unconfirmed: [YEAR, "Corner side reflectors: no amber shows in the front photo, so check what is fitted"] });
  card("ext_bumper_rear", "Rear bumper", "The rear cover with reflectors and dark lower section.", {
    symptoms: ["Cracked or sagging cover"], unconfirmed: [YEAR] });
  card("ext_grille", "Grille and star", "The front air opening with the three-pointed star.", {
    symptoms: ["Broken bars or loose star"], unconfirmed: ["Exact hole pattern"] });
  card("ext_headlights", "Headlights", "The two front lamp units.", {
    symptoms: ["Cloudy lenses", "A bulb out", "Beam pointing wrong"],
    unconfirmed: ["Inside layout of the lamp is simplified"] });
  card("ext_taillights", "Tail lights", "The wedge-shaped rear lamp units.", {
    symptoms: ["A bulb out", "Cracked lens or water inside"],
    before: ["Recall 2006080005 (model 170, model years 1998-2004) replaces the tail lamps because of heat damage. Ask a Mercedes-Benz dealer, with your VIN, whether your car is included and whether it was done"],
    pages: [11364, 11365, 11370],
    unconfirmed: ["Whether your car's VIN is covered by the recall, or has already had it"] });
  card("ext_mirrors", "Door mirrors", "The two outside mirrors.", {
    symptoms: ["Loose or cracked housing", "Mirror adjustment or heating not working"], unconfirmed: [YEAR] });

  card("ext_spoiler", "Trunk spoiler", "The black wing across the back of the trunk lid, raised on a foot at each end. It moves with the lid when the roof folds.", {
    symptoms: ["Loose or rattling at a foot", "Paint peeling or water getting in at the fixing points"],
    unconfirmed: ["How it is fixed to the lid, and whether it is a factory or aftermarket part", "Position and section are estimated from one side photo"] });
  card("ext_antenna", "Mast antenna", "The radio mast on the left rear quarter.", {
    symptoms: ["Weak or noisy radio reception", "Bent or loose mast"],
    unconfirmed: ["Whether the mast is fixed or retracts", "Length"] });

  (window.PARTS = window.PARTS || []).push({
    id: "ext_wheels", name: "Wheels and tires", group: "Body", priority: false,
    what: "This car has black 7-spoke wheels with a star centre cap. Standard fitment is 7J x 16 rims with 205/55 R16 tires at the front and 8J x 16 rims with 225/50 R16 tires at the rear, so front and rear are not the same size. Check the tire placard on your car.",
    symptoms: ["Vibration at speed", "Uneven tire wear", "Slow pressure loss"],
    before: ["Chock the wheels and use a proper jack and stands"],
    steps: ["Tighten wheel bolts evenly in a cross pattern to the listed torque, with bolts and threads dry and free of grease."],
    tools: ["Torque wrench", "Jack and stands"],
    torques: [{ item: "Wheel bolts", value: "110 Nm" }],
    pages: [W(2288), W(2300), W(2390)], links: [],
    unconfirmed: ["Rim and tire sizes actually fitted: read the tire sidewalls and compare with the placard"]
  });
})();
