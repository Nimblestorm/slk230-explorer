// SLK Explorer: plain-English facts for engine bay, cooling, steering, brakes, suspension and fuel parts
// (2000 SLK 230, 170.447, engine 111.973). "Workshop" page numbers are PDF page numbers of the local workshop manual.
(function () {
  var list = (window.PARTS = window.PARTS || []);

  var SAFE = "Safety: park on flat, hard ground, chock the wheels and support the car on rated jack stands or a proper lift. Never work under a car held only by a jack.";
  var HOTC = "Safety: never open the cooling system hot. It is pressurised and will scald. Let it cool fully first.";
  var BELT = "Safety: engine off, key out. Keep fingers clear of the belts and the spring-loaded tensioner. The electric or viscous fan and pulleys can trap hands.";
  var BFLUID = "Safety: brake fluid is poisonous, hurts skin and eyes and strips paint. Wear gloves and eye protection, use only new fluid from a sealed container, and catch old fluid in a marked container.";
  var BRAKE = "Safety: a brake job done wrong can kill. Pump the pedal until firm and check for leaks before driving. Do not blow brake dust into the air.";
  var SPRING = "DANGER: a compressed coil spring stores enough energy to kill. Use only the correct approved internal spring compressor, inspect it first, shield the area and wear gloves. No impact wrench on the compressor. If you do not have the right tool, leave this job to a workshop.";
  var FUEL = "DANGER: fuel and vapour can ignite. Work outdoors or well ventilated, no flames, sparks or hot lamps, have a fire extinguisher ready, relieve fuel pressure before opening any line, and disconnect the battery negative cable.";
  var NEWNUTS = "Use new self-locking nuts, self-locking bolts and micro-encapsulated (thread-locked) bolts when refitting.";

  function w() { return Array.prototype.slice.call(arguments).map(function (p) { return { manual: "Workshop", page: p }; }); }
  function t(item, value) { return { item: item, value: value }; }
  function l(label, url) { return { label: label, url: url }; }
  function add(o) {
    var d = { symptoms: [], before: [], steps: [], tools: [], torques: [], pages: [], links: [], unconfirmed: [], priority: false };
    for (var k in o) d[k] = o[k];
    list.push(d);
  }

  var L_PSPRING = l("Pelican Parts: SLK230 rear spring and shock replacement", "https://www.pelicanparts.com/techarticles/Mercedes-SLK230/46-SUSPEN-Rear_Coil_Spring_Shock_Replacement/46-SUSPEN-Rear_Coil_Spring_Shock_Replacement.htm");
  var L_PFILTER = l("Pelican Parts: SLK230 fuel filter replacement", "https://www.pelicanparts.com/techarticles/Mercedes-SLK230/09-FUEL-Fuel_Filter_Replacement/09-FUEL-Fuel_Filter_Replacement.htm");

  // ---------- Engine bay ----------
  add({ id: "mech_belt_drive", name: "Drive belts, idlers and tensioner", group: "Engine bay",
    what: "Two ribbed belts at the front of the engine. Belt I drives the A/C compressor, power steering pump and water pump/fan. Belt II drives the alternator and supercharger.",
    symptoms: ["Squeal or chirp on start-up", "Rattle from the tensioner", "Cracked, frayed or glazed belt", "Battery light, heavy steering or overheating together if a belt breaks"],
    before: [BELT, "Sketch or photograph both belt routes before removing anything.", "Stop driving if a belt is off or broken: the engine can overheat."],
    steps: ["Remove the fan and/or fan shroud as fitted (see Radiator fan).", "Release tension by swivelling the tensioner arm at its E10 external Torx stud, anti-clockwise. Do not lever on the nut that holds the tensioner pulley.", "Lock the arm with the positioning pin and take the belt off.", "Check all pulley grooves, idlers and the tensioner for damage, play and dirt.", "Fit the new belt pulley by pulley following the routing diagram. Do not use belt dressing or wax.", "Release the tensioner, check the position marking is in the working range (seen from underneath), then refit the shroud and fan."],
    tools: ["E10 external Torx", "Positioning pin for the tensioner", "Wrench for the fan clutch nut"],
    torques: [t("Tensioner device to support", "25 Nm"), t("Tensioner pulley collar nut", "25 Nm")],
    pages: w(1580, 1582, 1596, 1597, 2752, 2754, 2756),
    unconfirmed: ["The manual gives 1330 mm for the compressor-drive belt (printed once with a wrong unit). Compare with your old belt and the parts catalog by VIN.", "Length of the second belt."] });

  add({ id: "mech_supercharger", name: "Supercharger (Kompressor)", group: "Engine bay",
    what: "Belt-driven blower on the right front of the engine that pushes extra air into the intake. A magnetic clutch on its pulley switches it in and out under engine computer control.",
    symptoms: ["Loss of boost or flat acceleration", "Rattle or whine from the right front of the engine", "Clutch does not engage or slips"],
    before: [BELT, "Have fault codes read first. Check belt, connector and fuses before condemning the clutch or blower."],
    steps: ["The manual says not to repair the magnetic clutch itself.", "Removal of the clutch or blower needs special tools: follow the full manual section or use a specialist."],
    tools: ["Diagnostic scanner", "Special tools for the clutch"],
    pages: w(1582, 1629, 5680, 5692),
    unconfirmed: ["Supercharger oil: the factory fluid list names MB Supercharger Oil, part 000 989 6201. Level check and quantity not confirmed.", "Torques for removing the supercharger."] });

  add({ id: "mech_alternator", name: "Alternator", group: "Electrical",
    what: "Generator low on the right front of the engine that charges the battery and powers the car while running.",
    symptoms: ["Battery warning light", "Dim lights, flat battery", "Grinding or whirring from the pulley"],
    before: ["Safety: disconnect the battery negative cable before touching the alternator wiring. A short at the output stud can burn you badly. Note radio code first.", "Test the charging system first. A factory bulletin says many alternators are replaced when only the voltage regulator is faulty."],
    steps: ["Disconnect the battery.", "Take the belt off the alternator pulley.", "Remove the alternator (follow the manual for access).", "For a new pulley: hold the shaft, undo the collar nut and swap the pulley.", "Refit in reverse order."],
    tools: ["Alternator pulley holding tool", "Belt tensioner pin", "Multimeter"],
    torques: [t("Pulley collar nut", "80 Nm")],
    pages: w(7164, 7170),
    unconfirmed: ["Mounting bolt torques for the 111.973 alternator.", "Whether your alternator's regulator is the replaceable type."] });

  add({ id: "mech_ps_pump", name: "Power steering pump", group: "Steering",
    what: "Belt-driven hydraulic pump on the left front of the engine, with its fluid reservoir, that powers the steering.",
    symptoms: ["Heavy steering", "Whine when turning", "Low or foamy fluid, wet hoses"],
    before: [BELT, "Use only approved Mercedes power steering fluid (sheets 236.3 / 345.0 per the factory bulletin). The wrong fluid damages seals.", "Keep dirt out of the reservoir."],
    steps: ["Check the fluid level and hoses first.", "For replacement: remove the belt, drain or draw off fluid, disconnect the hoses, unbolt the pump.", "Fit the pump, fill, and bleed by turning the wheel lock to lock with the front wheels off the ground, topping up until no bubbles remain."],
    tools: ["Fluid syringe", "Line wrenches", "Drain pan"],
    torques: [t("High-pressure hose to pump (M16x1.5)", "45 Nm"), t("Pump/A/C compressor carrier bolt", "25 Nm"), t("Self-tapping pump screw, thread not pre-tapped", "35 Nm")],
    pages: w(1794, 7854, 7894, 7896, 7898),
    unconfirmed: ["System capacity listed as 1.0 L; pump pressure 92 to 100 bar.", "Exact removal order for this pump."] });

  add({ id: "mech_ac_compressor", name: "A/C compressor", group: "Engine bay",
    what: "Belt-driven compressor low on the left front of the engine that circulates refrigerant for the air conditioning.",
    symptoms: ["No cold air", "Clutch clicking or not engaging", "Noise with A/C on", "Oily residue at hose joints"],
    before: ["Safety: the A/C system holds pressurised refrigerant. Do not open any A/C line yourself; have it recovered with proper equipment (frostbite and eye injury risk, and venting is illegal).", BELT],
    steps: ["Check the belt, fuses and clutch connector.", "Leave leak testing, refrigerant recovery and compressor replacement to an A/C shop."],
    tools: ["A/C service equipment (shop)"],
    pages: w(1582),
    unconfirmed: ["Refrigerant charge and oil quantity: read the label in the engine bay."] });

  add({ id: "mech_ignition_coils", name: "Ignition coils", group: "Electrical",
    what: "Two twin-spark coils under the top engine cover. Each sits on one spark plug and feeds a second plug through a short cable (cylinders 1+4 and 2+3).",
    symptoms: ["Misfire, rough idle", "Check engine light with misfire codes", "Hesitation under load"],
    before: ["Safety: ignition voltage can be lethal. Switch off and remove the key; never pull coils or leads with the engine running.", "Let the engine cool."],
    steps: ["Read fault codes to find the affected cylinders.", "Remove the top cover.", "Unplug the coil connector, release the cable to the partner cylinder, unbolt and lift the coil straight off the plug.", "Refit in reverse order, keeping each cable on its own cylinder."],
    tools: ["Scanner", "Torx or socket set"],
    pages: w(5784, 5788, 5790),
    unconfirmed: ["Coil bolt torque."] });

  add({ id: "mech_intake", name: "Intake manifold, charge pipes and throttle", group: "Engine bay",
    what: "Pipes that carry boosted air from the supercharger round to the left side of the engine, through the throttle unit and manifold into the cylinders.",
    symptoms: ["Hissing under boost", "Loss of power", "Rough idle or lean fault codes"],
    before: ["Let the engine cool; parts near the supercharger get very hot.", "Cover open ports so nothing can fall in."],
    steps: ["Inspect every hose joint and clamp for splits and oil mist.", "Replace damaged hoses or seals and tighten clamps evenly.", "Clear codes and road test."],
    tools: ["Screwdrivers and hose clamp socket", "Scanner"],
    pages: w(3056, 5656),
    unconfirmed: ["Manifold bolt torque and tightening order.", "Exact pipe routing in the model is simplified."] });

  add({ id: "mech_air_filter", name: "Air filter housing and intake duct", group: "Engine bay",
    what: "Black box on the right side of the engine bay holding the air filter, with a ribbed duct to the supercharger and a fresh air duct from the front.",
    symptoms: ["Reduced power", "Whistle or hiss from a split duct", "Very dirty element at service"],
    before: ["Engine off and cool.", "Do not run the engine without the filter: anything sucked in can wreck the supercharger."],
    steps: ["Release the housing cover fasteners.", "Lift the cover and remove the element.", "Wipe the housing out without pushing dirt into the duct.", "Fit the new element the same way round, close the cover and check the duct clamps."],
    tools: ["Screwdriver or Torx"],
    pages: w(1608),
    unconfirmed: ["Exact cover fasteners and filter part number: confirm by VIN."] });

  add({ id: "mech_battery", name: "Battery", group: "Electrical",
    what: "12 V battery at the right rear corner of the engine bay (seen in SLK engine bay photos).",
    symptoms: ["Slow cranking or no start", "Warning lights and electrical resets", "Corrosion on the terminals"],
    before: ["Safety: batteries give off explosive gas and contain acid. No flames or sparks, wear eye protection, remove rings and watches.", "Disconnect negative first and reconnect it last. Have the radio code ready.", "Turn everything off and wait a few minutes after closing up the car before disconnecting."],
    steps: ["Disconnect negative, then positive.", "Release the hold-down and lift the battery out upright.", "Clean terminals and tray, fit the new battery, reconnect positive then negative.", "Afterwards reset the windows, clock and radio, and turn the steering lock to lock if a steering angle or ESP light stays on."],
    tools: ["10 mm wrench", "Terminal brush"],
    pages: w(7156, 7158),
    unconfirmed: ["The manual battery-cable steps shown are for other models, so no torque is quoted here.", "Battery size: match the old one."] });

  // ---------- Cooling ----------
  add({ id: "mech_radiator", name: "Radiator, A/C condenser and hoses", group: "Cooling",
    what: "Heat exchanger behind the grille that cools the coolant. The automatic transmission fluid cooler lines connect to it, and the A/C condenser sits in front.",
    symptoms: ["Overheating", "Coolant puddle at the front", "Crusty residue on tanks or fins", "Pink or milky transmission fluid"],
    before: [HOTC, SAFE, "Coolant is poisonous to people and pets; collect it."],
    steps: ["Drain coolant at the radiator.", "Remove the fan clutch and shroud.", "Disconnect the transmission oil lines and join or plug them.", "Remove the upper front cross member and air guides as needed.", "Unclip the A/C condenser and leave its lines connected.", "Remove the coolant hoses and lift the radiator out.", "Refit in reverse, seating the lower lugs in their rubber grommets. Refill, bleed, check for leaks and check transmission fluid level."],
    tools: ["Drain pan", "Hose clamp socket (7 mm)", "Line wrenches"],
    torques: [t("Transmission oil line union nut at radiator", "20 Nm")],
    pages: w(3556, 3560),
    unconfirmed: ["The manual illustrations for this job show model 210, with a note covering model 170 for the condenser.", "Coolant type and fill quantity."] });

  add({ id: "mech_fan", name: "Radiator fan and fan clutch", group: "Cooling",
    what: "Fan on a viscous coupling in front of the water pump that pulls air through the radiator.",
    symptoms: ["Overheating in traffic", "Loud roar at all speeds", "Fan wobble or oily clutch"],
    before: [HOTC, "Never reach near the fan with the engine running."],
    steps: ["Unscrew the union nut holding the viscous clutch to the pump hub. It has a LEFT-HAND thread.", "Hold the pulley with a counter-holder.", "Lift out the fan and clutch together with the shroud.", "The fan fits the clutch one way only (locating rib).", "Refit in reverse order."],
    tools: ["Fan clutch wrench", "Pulley counter-holder"],
    torques: [t("Fan to viscous clutch bolts", "10 Nm"), t("Viscous clutch to bearing body (with special tool)", "40 Nm")],
    pages: w(3478, 3480),
    unconfirmed: ["Whether your car uses the viscous fan, an electric fan, or both: check before ordering."] });

  add({ id: "mech_water_pump", name: "Water pump", group: "Cooling",
    what: "Belt-driven pump on the front of the engine that circulates coolant.",
    symptoms: ["Drip from the front of the engine", "Bearing noise or pulley play", "Overheating"],
    before: [HOTC, SAFE, "Supercharged engines use a longer pump than other M111 engines: compare before fitting."],
    steps: ["Remove the fan and clutch (left-hand thread).", "Drain coolant at radiator and crankcase.", "Disconnect the hoses.", "Loosen the pulley bolts while the belt still holds it, then remove the belt and pulley.", "Unbolt the pump and clean the sealing face.", "Fit with a new gasket or sealant, refit in reverse, refill and check for leaks."],
    tools: ["Fan clutch tools", "Torque wrench", "Scraper", "Drain pan"],
    torques: [t("Pump to crankcase, M6", "10 Nm"), t("Pump to crankcase, M8", "25 Nm"), t("Pulley to pump", "10 Nm")],
    pages: w(3646, 3648, 3650) });

  add({ id: "mech_thermostat", name: "Thermostat", group: "Cooling",
    what: "Temperature valve in a housing at the front of the cylinder head. It comes as one piece with its cover.",
    symptoms: ["Engine slow to warm up, weak heater", "Overheating", "Leak at the housing"],
    before: [HOTC],
    steps: ["Drain coolant at the radiator.", "Remove the upper front cover.", "Disconnect the hoses.", "Unbolt the thermostat cover with the thermostat. Do not try to separate them.", "Fit a new O-ring, refit, refill and check for leaks."],
    tools: ["Socket set", "Hose clamp socket", "Drain pan"],
    torques: [t("Housing bolts M6", "10 Nm"), t("Housing bolts M8", "25 Nm")],
    pages: w(3636, 3640, 3642) });

  add({ id: "mech_coolant_tank", name: "Coolant expansion tank and cap", group: "Cooling",
    what: "Pressure tank at the front of the engine bay with the level sensor and pressure cap.",
    symptoms: ["Low coolant warning", "Cracked or stained tank", "Boiling over with a weak cap"],
    before: [HOTC, "Turn the cap slowly to the first stop to release pressure before removing it."],
    steps: ["Check the level cold.", "To replace: drain below the tank, unplug the level sensor, remove hoses and tank.", "Fit, refill with the correct coolant mix, warm up and recheck."],
    tools: ["Hose clamp socket", "Drain pan"],
    torques: [],
    pages: w(3448, 3566, 3578),
    unconfirmed: ["Cap opening pressure: the general test page lists 1.2 to 1.4 bar; read the marking on your cap."] });

  // ---------- Steering ----------
  add({ id: "mech_steering_box", name: "Steering box, column and wheel", group: "Steering",
    what: "Recirculating-ball steering box (not a rack) on the left, turned by the column through a coupler.",
    symptoms: ["Free play at the wheel", "Fluid leak under the box", "Clunk or stiffness"],
    before: [SAFE, "DANGER: the steering wheel holds an airbag. Disconnect the battery, wait, and follow the airbag procedure before removing the wheel. A wrong move can set it off.", "Steering faults are safety critical. Get an alignment after any work here."],
    steps: ["Check fluid level and look for leaks.", "Check play with a helper rocking the wheel while you watch the box, arm and linkage.", "Leave box removal or adjustment to a workshop unless you have the full manual procedure."],
    tools: ["Torque wrench", "Pitman arm puller"],
    torques: [t("Pitman arm clamp bolt", "55 Nm"), t("Steering wheel bolt", "80 Nm")],
    pages: w(8004, 8006, 8008, 8016),
    unconfirmed: ["Box mounting torques and adjustment values.", "Box and column positions in the model are approximate."] });

  add({ id: "mech_steering_linkage", name: "Steering linkage: drag link, tie rods, idler arm, damper", group: "Steering",
    what: "Arms and rods behind the front axle that carry the steering box movement to both wheels, with a damper to stop shimmy.",
    symptoms: ["Vague or wandering steering", "Shimmy or vibration", "Knocking over bumps", "Uneven tyre wear", "Split ball joint boots"],
    before: [SAFE, NEWNUTS, "Count tie rod thread turns or measure first; get a wheel alignment afterwards."],
    steps: ["Support the car and check each joint and the idler bush for play and torn boots.", "Undo the joint nut and separate the joint with a puller, not by hammering the thread.", "Fit the new part, tighten to torque.", "Align the wheels."],
    tools: ["Ball joint puller", "Torque wrench", "Tape measure"],
    torques: [t("Tie rod nut at steering knuckle", "50 Nm"), t("Drag link self-locking nuts", "50 Nm"), t("Steering damper on drag link", "40 Nm"), t("Idler arm nut to frame bracket", "50 Nm"), t("Idler arm clamp screw", "30 Nm")],
    pages: w(7812, 7814, 7816, 7850, 7852, 8030),
    unconfirmed: ["Damper position in the model is approximate."] });

  // ---------- Brakes ----------
  add({ id: "mech_brake_discs_front", name: "Front brake discs (vented) and hubs", group: "Brakes",
    what: "Ventilated front discs that the calipers squeeze to slow the car.",
    symptoms: ["Pulsing pedal or steering shake when braking", "Deep scoring, cracks or a lip on the edge", "Disc at or below minimum thickness"],
    before: [SAFE, BRAKE, "Always replace discs in pairs and check the pads."],
    steps: ["Remove the wheel.", "Unbolt the caliper and hang it with wire. Do not disconnect the hose or let it hang on the hose.", "Remove the disc locking screw and pull the disc off.", "Clean the hub face, apply a light film of long-life grease at the seat, fit the new disc with a new locking screw.", "Refit caliper and wheel, pump the pedal before moving."],
    tools: ["Torx set", "Micrometer", "Wire", "Torque wrench"],
    torques: [t("Disc locking screw", "10 Nm"), t("Caliper carrier to knuckle (new self-locking bolts)", "115 Nm"), t("Wheel bolts", "110 Nm")],
    pages: w(6776, 6806, 6752, 2390),
    unconfirmed: ["For model 170.447 the manual table lists 25 mm new, 22.4 mm wear limit, 23 mm service limit. Check the minimum stamped on your disc."] });

  add({ id: "mech_brake_discs_rear", name: "Rear brake discs and parking brake drum", group: "Brakes",
    what: "Solid rear discs. The centre of each disc is the drum for the parking brake shoes.",
    symptoms: ["Scoring or thin disc", "Weak parking brake", "Scraping noise"],
    before: [SAFE, BRAKE, "Chock the front wheels before releasing the parking brake.", "Replace in pairs."],
    steps: ["Remove the wheel, release the parking brake.", "Unbolt the caliper and hang it without stressing the hose.", "Remove the locking screw and the disc.", "Inspect the parking brake shoes.", "Fit the disc, refit the caliper with new bolts, adjust the parking brake."],
    tools: ["Torx set", "Micrometer", "Brake shoe adjuster tool"],
    torques: [t("Disc locking screw", "10 Nm"), t("Rear caliper to wheel carrier (new bolts)", "50 Nm"), t("Wheel bolts", "110 Nm")],
    pages: w(6776, 6806, 6760, 6748, 2390),
    unconfirmed: ["Manual table for model 170: 9 mm new, 7.3 mm wear limit, 7.6 mm service limit.", "The rear caliper torque comes from a table with a truncated model list; 50 Nm matches the model 170 entry on the specification page."] });

  add({ id: "mech_calipers_front", name: "Front brake calipers and pads", group: "Brakes",
    what: "Single floating calipers with pads and a pad wear sensor.",
    symptoms: ["Brake wear light", "Squeal or grinding", "Car pulls to one side", "Hot wheel after a drive"],
    before: [SAFE, BRAKE, BFLUID, "Do not press the pedal while a caliper is off the disc."],
    steps: ["Remove the wheel.", "For pads only, leave the hose connected.", "For caliper replacement: disconnect the hose from the metal pipe, then from the caliper, and cap the openings. Do not let the reservoir run empty.", "Unplug the wear sensor and unbolt the caliper.", "Refit with new bolts and a new wear sensor if worn.", "Bleed the brakes if the hydraulics were opened, check for leaks and pump the pedal firm."],
    tools: ["Torx and socket set", "Line wrench", "Piston press", "Bleeder bottle"],
    torques: [t("Caliper carrier self-locking bolts", "115 Nm"), t("Caliper guide pin", "25 Nm"), t("Brake pipe to hose", "14 Nm"), t("Hose to caliper", "18 Nm"), t("Wear sensor connector bolt", "30 Nm"), t("Bleed screw", "7 Nm"), t("Wheel bolts", "110 Nm")],
    pages: w(6752, 6753, 6748, 6746, 6708),
    unconfirmed: ["The caliper pages cover several models together; match bolts to your caliper before tightening."] });

  add({ id: "mech_calipers_rear", name: "Rear brake calipers and pads", group: "Brakes",
    what: "Two-piston fixed calipers on the rear discs.",
    symptoms: ["Grinding or squeal", "Seized piston, uneven pad wear", "Fluid at the caliper"],
    before: [SAFE, BRAKE, BFLUID],
    steps: ["Remove the wheel.", "For replacement: disconnect the hose at the pipe, then at the caliper, and cap both.", "Unplug the wear sensor if fitted and remove the caliper bolts.", "Refit with new micro-encapsulated bolts.", "Bleed, check for leaks, pump the pedal firm."],
    tools: ["Socket set", "Line wrench", "Pin punch for pads", "Bleeder bottle"],
    torques: [t("Caliper to wheel carrier", "50 Nm"), t("Hose to caliper", "18 Nm"), t("Bleed screw", "7 Nm"), t("Wheel bolts", "110 Nm")],
    pages: w(6756, 6760, 6762, 6743, 6708),
    unconfirmed: ["Brake pipe to hose: pages give 14 Nm and 18 Nm in different places.", "Caliper position around the disc in the model is approximate."] });

  add({ id: "mech_master_cylinder", name: "Brake master cylinder and fluid reservoir", group: "Brakes",
    what: "Tandem cylinder on the booster, left rear of the engine bay, that turns pedal force into fluid pressure.",
    symptoms: ["Pedal sinks slowly", "Soft pedal", "Low fluid warning", "Fluid behind the cylinder"],
    before: [BFLUID, BRAKE, "Protect paint; wipe and rinse any spill."],
    steps: ["Draw fluid from the reservoir.", "Disconnect the pipes and cap them.", "Remove the two nuts and pull the cylinder straight forward without tilting, so the pushrod is not disturbed.", "Fit a new sealing ring and pre-bled cylinder.", "Bleed the whole system (manual uses a pressure bleeder at 2 bar) and check for leaks."],
    tools: ["Line wrench", "Pressure bleeder", "Syringe"],
    torques: [t("Cylinder to booster nuts", "20 Nm"), t("Brake line to cylinder", "14 Nm"), t("Bleed screws", "7 Nm")],
    pages: w(6916, 6918, 6924, 6712, 6710),
    unconfirmed: ["Manual lists about 0.45 to 0.6 L for a bleed; use the fluid grade printed on your reservoir cap.", "Some ESP cars need a switchover valve opened during bleeding with a scan tool."] });

  add({ id: "mech_brake_booster", name: "Vacuum brake booster", group: "Brakes",
    what: "Round servo on the firewall that uses engine vacuum to multiply pedal force.",
    symptoms: ["Very hard pedal", "Hiss when braking", "Rough idle when pressing the pedal"],
    before: [BRAKE, BFLUID, "Cars with Brake Assist or ESP have extra sensors on the booster; disconnect the battery and take care with them."],
    steps: ["Check the vacuum hose and check valve first.", "For replacement: move fuel pipes, sound mat, washer reservoir and fuse box items aside as needed.", "Draw off brake fluid, remove the brake pipes and master cylinder.", "Unclip the pushrod pin from the pedal side and remove the nuts.", "Check the firewall seals, fit the new booster, refit and bleed."],
    tools: ["Line wrench", "Deep sockets", "Vacuum gauge"],
    torques: [t("Booster mounting nuts", "20 Nm"), t("Check valve", "30 Nm")],
    pages: w(6946, 6974, 6982, 6986) });

  add({ id: "mech_abs_unit", name: "ABS/ESP hydraulic unit", group: "Brakes",
    what: "Valve block and pump next to the master cylinder that modulates brake pressure for anti-lock and traction control.",
    symptoms: ["ABS, ASR or ESP warning light", "Fault codes for pump or valves"],
    before: [BRAKE, BFLUID, "Read codes first; wheel speed sensors and wiring fail more often than the unit."],
    steps: ["Scan the system.", "Check fuses, connectors and wheel sensors.", "Leave unit replacement and coding to a shop with Mercedes diagnostics."],
    tools: ["Mercedes-capable scanner"],
    torques: [t("Brake line union, M10x1", "14 Nm"), t("Brake line union, M12x1", "16 Nm")],
    pages: w(6570, 6576),
    unconfirmed: ["Which hydraulic unit variant (ABS/ASR/ESP) your car has."] });

  // ---------- Suspension ----------
  add({ id: "mech_front_arms", name: "Front wishbones and steering knuckles", group: "Suspension",
    what: "Upper and lower control arms with ball joints that locate each front wheel. The spring and shock bear on the lower arm.",
    symptoms: ["Squeak or thump over bumps", "Wandering, uneven tyre wear", "Torn ball joint boots"],
    before: [SAFE, SPRING, NEWNUTS],
    steps: ["Check ball joints and bushes for play.", "Before freeing a lower arm, compress and remove the front spring correctly.", "Separate the joints with a puller.", "Fit the arm, leave bush bolts loose until the car sits at ride height, then tighten.", "Get a wheel alignment."],
    tools: ["Spring compressor (Mercedes type)", "Ball joint puller", "Torque wrench"],
    torques: [t("Upper ball joint", "45 Nm"), t("Lower supporting joint", "105 Nm")],
    pages: w(7836, 8026, 8038, 8040, 8044, 8054),
    unconfirmed: ["Lower arm inner pivot bolt torques."] });

  add({ id: "mech_front_springs", name: "Front coil springs", group: "Suspension",
    what: "Coil springs between the body and the lower arms, separate from the shock absorbers. Rubber pads of different heights set ride height.",
    symptoms: ["Car sits low on one side", "Broken coil end, knocking", "Bottoming out"],
    before: [SPRING, SAFE, "Replace springs as a matched pair and match the part number stamped on the lowest coil."],
    steps: ["With the car on its wheels, release the upper shock mounting.", "Raise and support the car.", "Fit the clamping plates catching as many coils as possible (manual: 7 to 8 front), insert the compressor and lock it.", "Compress until free and take the spring and rubber mount out forwards.", "Mark plate positions, then unclamp slowly to move them to the new spring.", "Refit with the coil end seated in its pocket on the arm; use a new shock top nut."],
    tools: ["Mercedes front spring compressor 202 589 01 31 00 and clamping plates 202 589 13 63 00", "Protective gloves"],
    pages: w(8206, 8210, 8212, 8216),
    unconfirmed: ["Upper shock nut torque."] });

  add({ id: "mech_front_shocks", name: "Front shock absorbers", group: "Suspension",
    what: "Dampers from the lower arm to the body that stop the springs bouncing.",
    symptoms: ["Bouncy or floaty ride", "Oil on the shock body", "Knock from the top mount", "Cupped tyre wear"],
    before: [SAFE, "Do not let the lower arm drop when the shock is free: the shock limits its travel and the spring is loaded. Support the arm.", "Mercedes guidance for model 170: replace shocks in pairs."],
    steps: ["With the car on its wheels, undo the top nut while holding the piston rod.", "Raise the car and support the lower arm.", "Remove the lower bolt and lift out the shock.", "Fit new mounts and nuts; tighten with the car at ride height."],
    tools: ["Hex key for piston rod", "Offset wrench", "Jack to support the arm"],
    pages: w(8216, 8222, 8223),
    unconfirmed: ["Front shock mounting torques."] });

  add({ id: "mech_rear_links", name: "Rear multilink arms and wheel carriers", group: "Suspension",
    what: "Five links per side (spring link, camber strut, thrust arm, pull arm and track rod) holding each rear wheel carrier.",
    symptoms: ["Rear end steers over bumps", "Clunks", "Inner tyre wear", "Cracked bushes"],
    before: [SAFE, SPRING, NEWNUTS, "Tighten rubber-bushed joints only with the suspension at ride height."],
    steps: ["Change one link at a time where possible.", "If the spring link is involved, compress the spring first.", "Fit the new link loosely, load the suspension to ride height, then torque.", "Check the alignment."],
    tools: ["Rear spring compressor", "Ball joint puller", "Torque wrench"],
    torques: [t("Spring link to rear axle carrier, 1st stage", "70 Nm"), t("Spring link to wheel carrier", "120 Nm"), t("Camber strut to carrier M10 / M12", "40 Nm / 70 Nm"), t("Thrust arm to axle carrier", "70 Nm"), t("Pull arm to wheel carrier, 1st stage", "70 Nm"), t("Track rod to axle carrier, 1st stage", "70 Nm")],
    pages: w(8068, 8102, 8108, 8112, 8114, 8134, 8202, 8230),
    unconfirmed: ["Second-stage angle tightening values where the manual lists a first stage.", "Link positions in the model are simplified."] });

  add({ id: "mech_rear_springs", name: "Rear coil springs", group: "Suspension",
    what: "Coil springs seated on the rear spring links, separate from the shocks.",
    symptoms: ["Rear sits low", "Broken coil, knocking", "Bottoming out"],
    before: [SPRING, SAFE, "Lethal if the car slips off its supports: place them exactly at the lifting points."],
    steps: ["Raise the car. Disconnect the rear level sensor/roll bar switch linkage as fitted.", "Remove the spring link shield and stabiliser link; free the pad wear wire.", "Fit clamping plates (manual: catch 3 to 5 coils).", "Raise the spring link until the half shaft is nearly level, insert the compressor and compress.", "Lower the link and remove the spring with its rubber mount.", "Refit in reverse, tighten with the half shaft nearly level, new self-locking hardware, then check headlamp aim."],
    tools: ["Mercedes rear spring compressor 202 589 02 31 00 and clamping plates 202 589 13 63 00", "Floor jack", "Gloves"],
    torques: [t("Spring link to wheel carrier", "120 Nm"), t("Stabiliser link to spring link", "20 Nm")],
    pages: w(8210, 8212, 8217, 8218, 8219),
    links: [L_PSPRING] });

  add({ id: "mech_rear_shocks", name: "Rear shock absorbers", group: "Suspension",
    what: "Dampers from the rear spring links to the body.",
    symptoms: ["Rear bounces or floats", "Oil leak", "Knocking from the top mount"],
    before: [SAFE, "Support the spring link with a jack before removing a shock: the shock stops it dropping and the spring is loaded.", "Replace in pairs."],
    steps: ["Support the spring link.", "Undo the top mounting from inside the trunk area.", "Remove the lower nut and take the shock out.", "Fit the new shock and tighten with the car at ride height."],
    tools: ["Socket set", "Jack", "Jack stands"],
    torques: [t("Shock to spring link self-locking nut", "55 Nm")],
    pages: w(8066, 8222),
    links: [L_PSPRING],
    unconfirmed: ["Top mounting access and torque."] });

  add({ id: "mech_sway_bars", name: "Stabiliser (sway) bars and links", group: "Suspension",
    what: "Torsion bars linking left and right wheels to reduce body roll. Their rubber bushes are listed separately.",
    symptoms: ["Knocking over small bumps", "Extra body roll", "Worn link joints"],
    before: [SAFE, NEWNUTS],
    steps: ["Support the car with both wheels of that axle equally unloaded.", "Remove the links, then the bush clamps.", "Fit new parts and tighten."],
    tools: ["Socket set", "Torque wrench"],
    torques: [t("Front: bracket to wishbone", "20 Nm"), t("Rear: connecting rod to torsion bar", "30 Nm"), t("Rear: connecting rod to spring link", "20 Nm")],
    pages: w(8178, 8180),
    unconfirmed: ["Front and rear bar mount bolt torques; see the listed pages."] });

  // ---------- Fuel ----------
  add({ id: "mech_fuel_tank", name: "Fuel tank, filler and level sender", group: "Fuel",
    what: "Tank standing behind the seats above the rear axle, filled from the right rear. The level sender is reached from the trunk side.",
    symptoms: ["Fuel smell, especially after filling", "Wrong gauge reading", "Evaporative system fault codes"],
    before: [FUEL, "Any tank or sender work should be done with the tank well under half full."],
    steps: ["For smells, check the filler neck, cap and hose joints.", "Sender work: remove the trunk front trim to reach the access opening; a special spanner is normally needed.", "Leave tank removal to a workshop. The local manual gives no removal procedure for this model."],
    tools: ["Fire extinguisher", "Sender ring spanner"],
    pages: w(5510, 5554),
    unconfirmed: ["Tank position and shape are from a factory-style cutaway drawing and owner reports, not measurements.", "Tank capacity."] });

  add({ id: "mech_fuel_pump", name: "Fuel pump and fuel filter", group: "Fuel",
    what: "External electric pump with the filter beside it, mounted on the floor just ahead of the rear suspension behind a plastic cover.",
    symptoms: ["Cranks but will not start", "Loud whining from the rear", "Power loss at high load"],
    before: [FUEL, SAFE, "Check the fuse and pump relay (in the K40 relay module) before buying a pump."],
    steps: ["Relieve pressure and disconnect the battery.", "Remove the protective cover.", "Clamp the soft supply hose, place a drip tray and open the connections slowly.", "Note the flow direction arrow and wire polarity, then swap the filter or pump.", "Fit new seals and clamps, reconnect, switch the ignition on a few times and check for leaks before starting."],
    tools: ["Line wrenches", "Hose clamp pliers", "Drip tray", "Fire extinguisher"],
    pages: w(1540, 5478, 5480, 5486),
    links: [L_PFILTER],
    unconfirmed: ["The manual gives no removal steps or fitting torques for this model: the steps above are general practice.", "Pressure per manual: 3.2 to 3.6 bar at idle with vacuum, 3.7 to 4.2 bar without; delivery 1 L in 35 seconds.", "Side of the car (modelled on the right)."] });

  add({ id: "mech_charcoal_canister", name: "Charcoal canister and shut-off valve", group: "Fuel",
    what: "Box of activated carbon next to the fuel pump that traps tank vapour, with its electric shut-off valve.",
    symptoms: ["Evaporative emission fault codes", "Fuel smell", "Hard filling"],
    before: [FUEL, SAFE],
    steps: ["Read codes and check the fuel cap first.", "Inspect hoses and the valve connector.", "Replace the cracked hose, valve or canister, keeping each hose on its own port."],
    tools: ["Scanner", "Smoke tester"],
    pages: w(5508, 5510),
    unconfirmed: ["Layout changed for model 170 cars from February 2000: check which version you have.", "Side of the car."] });

  add({ id: "mech_fuel_lines", name: "Fuel lines to the engine", group: "Fuel",
    what: "Metal and hose lines running under the floor from the pump and filter to the fuel rail.",
    symptoms: ["Fuel smell or drips", "Rusted or crushed pipe"],
    before: [FUEL, SAFE, "Never jack the car on a fuel line."],
    steps: ["Inspect the whole run for corrosion and damp joints.", "Do not repair pressure pipes with ordinary hose and clips; fit the correct parts."],
    tools: ["Torch (flashlight)", "Line wrenches"],
    torques: [t("Fuel rail bolts to cylinder head (engine 111)", "25 Nm")],
    pages: w(5503),
    unconfirmed: ["Routing in the model is schematic."] });
})();
