// SLK Explorer: cabin and vario roof facts. "Workshop" and "Owner 1999" page numbers are PDF page numbers.
(function () {
  var AIRBAG = "AIRBAG WARNING: airbags and belt tensioners can deploy and injure or kill. Before unplugging or removing anything airbag-related, switch off, disconnect the battery and follow the maker's waiting time and handling rules. Never probe airbag wiring (yellow connectors) with a meter or test light. Leave this to a qualified technician if unsure.";
  var ROOF = "Danger: the roof, frame and trunk lid can crush hands, and a partly open roof can collapse. Support it securely before reaching in, keep body parts out of the linkage, and wear eye protection.";
  var PRESSURE = "Hydraulic pressure stays in the lines after the roof has been run by the switch with the ignition still on. Switch the ignition off before opening any line, wrap the fitting in a rag, plug both ends at once and keep every line in its numbered port.";

  function w() { return Array.prototype.slice.call(arguments).map(function (p) { return { manual: "Workshop", page: p }; }); }
  function o() { return Array.prototype.slice.call(arguments).map(function (p) { return { manual: "Owner 1999", page: p }; }); }
  function t(item, value) { return { item: item, value: value }; }
  function l(label, url) { return { label: label, url: url }; }
  var L_TOPH = l("Owner's write-up: R170 roof cylinder removal (Top Hydraulics)", "https://www.tophydraulics.com/R170%20SLK-Class%20Cylinder%20Removal.pdf");
  var L_MEDIC = l("MercedesMedic: buying a used R170 (roof checks, fluid)", "https://www.mercedesmedic.com/mercedes-benz-r170-slk-buying-used-slk230-slk320/");

  function card(c) {
    ["symptoms", "before", "steps", "tools", "torques", "pages", "links", "unconfirmed"].forEach(function (k) { if (!c[k]) c[k] = []; });
    c.priority = false;
    (window.PARTS = window.PARTS || []).push(c);
  }

  /* ---------- roof ---------- */
  card({
    id: "cab_roof_linkage", name: "Vario roof: how it works (sequence and frame)", group: "Roof",
    what: "A two-piece steel hardtop (front shell and rear window section) on a folding frame, moved by five hydraulic cylinders: two for the roof, two for the trunk lid, one for the front lock. A control module reads limit switches and runs a pump and valves in the trunk. LOWERING: parking brake on, key in position 2, car stopped, trunk lid and luggage cover closed; hold the switch back. The lamp lights, door windows drop, locks release, the trunk lid opens rearward, the roof folds into the trunk while the shelf behind the roll bars opens and the rear quarter windows drop, the shelf closes, the lid closes, the lamp goes out. RAISING: hold the switch forward; the same stages run in reverse and the roof locks to the windshield header.",
    symptoms: ["Roof stops part way: releasing the switch stops it on purpose", "Lamp flashes slowly: fault, low battery voltage or overheated system", "Lamp flashes very fast: trunk lid open or luggage cover not closed", "Lamp stays on, or warning gong when driving off: roof or lid not fully locked"],
    before: [ROOF, "Allow about 1.65 m of height and an extra 25 cm behind the car.", "Load the trunk no higher than the luggage cover; nothing on top of it or on the rear shelf."],
    steps: ["Do not push the rear shelf corner flaps by hand; the owner manual warns this damages the folding mechanism.", "If held or re-operated within about 30 seconds of finishing, the door windows close again.", "After about 5 cycles in a row, let the system rest about 10 minutes.", "If it stalls on low voltage, run the engine while holding the switch.", "When the switch is let go part way with the ignition left on, the roof holds its position for about 7 minutes (workshop stop function); it must not be relied on as a safety support."],
    pages: o(70, 71, 72, 73).concat(w(10222, 10376)),
    links: [L_TOPH],
    unconfirmed: ["The exact moment the front lock and trunk frame catches release relative to the windows and lid is taken from forum descriptions, not a factory timing chart.", "The 3D motion, pivot points, angles and cylinder mounting positions are visual approximations from photographs, not factory geometry.", "Timing shown in the animation is illustrative."]
  });
  card({
    id: "cab_roof_switch", name: "Vario roof switch and warning lamp (S84)", group: "Roof",
    what: "Two-way switch on the centre console behind the shifter. It sends a coded voltage to the control module; its built-in lamp is the roof status indicator.",
    symptoms: ["Nothing happens in either direction", "Lamp steady with no switch pressed: roof not locked", "Lamp on while the switch is held: pump running (normal)", "Lamp flashing while operating: fault stored in the control module", "Fast flashing while operating: trunk lid open or luggage cover not extended"],
    before: ["Check the trunk fuse and the battery voltage before blaming the switch."],
    steps: ["Let the switch return to its rest position, then press again; the module needs to see it released first.", "The roof will not run above walking pace; an unlocked roof can still be locked while driving by pushing the switch forward."],
    pages: w(10344, 10376, 10542).concat(o(71, 72, 73)),
    unconfirmed: ["Exact speed thresholds and switch hold time are partly blank in the manual text (8 km/h and 5 km/h appear)."]
  });
  card({
    id: "cab_roof_pump", name: "Roof hydraulic pump unit (A7/5): pump, valves, relay, reservoir", group: "Roof",
    what: "Electric pump with fluid reservoir, two solenoid valves (roof and trunk circuits), pump relay, thermal overload protection and the manual release screw. Sits behind the right-hand trunk trim.",
    symptoms: ["Roof dead or very slow, pump silent", "Pump runs but nothing moves (low fluid, or manual release screw left open)", "Fluid stains on the right trunk trim", "Stops after repeated cycling: thermal protection"],
    before: [ROOF, PRESSURE, "Manual raising needs two people."],
    steps: ["FLUID CHECK: remove the right trunk trim, unscrew the filler, fill so the level is between the two triangle marks, refit the screw.", "REMOVE: take off the trim, mark and remove the support console, unplug both connectors, undo the nuts, separate the lines and plug everything immediately, lift out the unit. Refit in reverse, matching line numbers.", "MANUAL CLOSING (owner manual): open doors or windows, remove the key, open trunk, take the hex wrench from inside the right trunk cover and turn the pump screw anticlockwise to its stop.", "Pull the handles of the left and right cables behind the trunk trim to release the lid hinge locks; the second person pulls the lid rearward by its hinge.", "Close the lid, reopen it by the front end and swing it fully back, press its rear end down until the lock clicks, pull it rearward to the stop.", "Lift the hardtop out from below; with the rear section upright, guide the front section pins into the windshield frame.", "Remove the headliner cap, turn the wrench clockwise to its stop to close the catch, then anticlockwise to lock. Close the trunk lid. Quarter windows will not rise.", "Do not press the roof switch while the pump screw is open (pump damage). Tighten the screw before electric use."],
    tools: ["Hex wrench stored in the right trunk cover", "Line plug set 129 589 00 91 00 and caps 129 589 00 91 07", "Squeeze bottle for topping up", "Trim tool"],
    torques: [t("Emergency (manual release) valve on the hydraulic unit", "3 Nm")],
    pages: w(10172, 10180, 10182, 10188, 10228, 10292, 10293).concat(o(128, 129, 130)),
    links: [L_TOPH, L_MEDIC],
    unconfirmed: ["Fluid: the manual pages read give no specification or capacity. A single web source gives Mercedes A 000 989 91 03 (or Febi 02615). Confirm with a dealer parts counter before topping up; do not mix in brake fluid or ATF.", "The pump's exact outline and position in the model are approximate."]
  });
  card({
    id: "cab_roof_cyl_main", name: "Roof actuating cylinders (left and right)", group: "Roof",
    what: "One cylinder in each main roof mount behind the seats. They raise and fold the hardtop. Hydraulic lines 41/42 serve the right one and 43/44 the left.",
    symptoms: ["Oil on trim near the B-pillar, carpet or trunk side", "Roof moves unevenly, slowly or stops", "Top drops or will not hold"],
    before: [ROOF, PRESSURE],
    steps: ["Remove trunk trim.", "Open the roof and pivot the lid back; remove the covers over the mount.", "Close the roof, pivot the lid back and open the trunk, then switch off the ignition.", "Remove the clip and pin, then the retaining ring and pin.", "Trace the two lines to the pump, disconnect, plug and remove the cylinder with its lines.", "Refit in reverse following line routing and numbers. Check fluid level and cycle the roof."],
    tools: ["Plug set 129 589 00 91 00 / 91 07", "Circlip and clip tools", "Trim tools"],
    pages: w(10257, 10264, 10266, 10268, 10172),
    links: [L_TOPH],
    unconfirmed: ["Seal leaks are widely reported as the most common R170 roof fault; rebuild or replacement choice and prices vary by source."]
  });
  card({
    id: "cab_roof_cyl_trunk", name: "Trunk lid cylinders (left and right)", group: "Roof",
    what: "Behind both trunk side panels. They tip the trunk lid rearward and back, and through cables unlock the folding-frame catches in the trunk. Lines 20/22 serve the left and 21/23 the right.",
    symptoms: ["Lid will not tip open or stops part way", "Fluid behind the side trim", "Frame catches do not release"],
    before: [ROOF, PRESSURE],
    steps: ["Remove the side trim in the trunk.", "Pivot the lid back, open the trunk, switch off the ignition.", "Remove the clip and pin; swing the retaining plate open and remove the lower pin.", "Disconnect the two lines at the pump, plug, and remove the cylinder with its lines.", "Refit in reverse, matching line numbers and hooking the control cable back on."],
    tools: ["Plug set 129 589 00 91 00 / 91 07", "Trim tools"],
    pages: w(10254, 10270, 10272, 10274),
    links: [L_TOPH]
  });
  card({
    id: "cab_roof_cyl_lock", name: "Front roof lock cylinder and catches", group: "Roof",
    what: "A single cylinder at the front of the roof works the two rotary catches that hold the roof to the windshield header. Lines 31 and 33 feed it. Two limit switches (S69/2, S69/3) report locked.",
    symptoms: ["Roof seated but not locked, lamp stays on", "Oil dripping at the header or headliner", "Rattle or wind noise at the front"],
    before: [ROOF, PRESSURE],
    steps: ["CATCH: set the roof to the service position with the switch, remove the front covering, press off the limit switches and cable, undo the screws and take out catch and cylinder.", "Refit: start all screws, lock the catch with a 6 mm Allen key and unlock again, hold it toward unlocked and tighten the outer screws first, then the centre.", "CYLINDER ALONE: remove the catch, right C-pillar, right trunk and upper right B-pillar trim, trace lines 31/33 to the pump, plug, remove the ring and screws."],
    tools: ["6 mm Allen key", "Plug sets 129 589 00 91 01 / 91 07", "Trim tools"],
    torques: [t("Screws for catch on vario roof", "10 Nm")],
    pages: w(10282, 10284, 10298, 10300, 10318, 10320),
    links: [L_TOPH],
    unconfirmed: ["The linkage between the cylinder and the two catches is drawn schematically."]
  });
  card({
    id: "cab_roof_lines", name: "Roof hydraulic lines", group: "Roof",
    what: "Numbered pipes from the pump unit to all five cylinders.",
    symptoms: ["Damp fittings or fluid in the trunk", "Roof works backwards or jams after a repair (lines swapped)"],
    before: [PRESSURE],
    steps: ["Label before disconnecting; reconnect by printed number.", "Disconnect lines at the pump end.", "Route exactly as before so the moving frame cannot pinch them."],
    pages: w(10172, 10268, 10278, 10280),
    unconfirmed: ["Line routing in the model is schematic."]
  });
  card({
    id: "cab_roof_switches", name: "Roof limit switches", group: "Roof",
    what: "Ground-signal switches that tell the control module where everything is: roof closed (right catch at header), roof locked left and right, trunk lid closed/locked left and right (wheelhouses), trunk lid open (right of roof storage), luggage cover closed (right trunk panel), roof lowered (right main mount) and the trunk lid tumbler switch. A stage does not start until the previous one is reported.",
    symptoms: ["Roof stops at the same stage every time", "Fast-flashing lamp although the luggage cover is in place", "Gong when driving although the roof looks shut"],
    before: [ROOF, "Check the luggage cover is properly hooked in first."],
    steps: ["Have fault codes and live switch states read from the control module.", "Check the suspect switch, its connector and its adjustment before replacing hydraulic parts."],
    tools: ["Diagnostic scanner that reads the Mercedes body modules"],
    pages: w(10346, 10348, 10350, 10352, 10358, 10360, 10362),
    unconfirmed: ["Switch positions in the model are approximate."]
  });
  card({
    id: "cab_trunk_cover", name: "Retractable luggage cover", group: "Roof",
    what: "Roll-out cover in the trunk that keeps luggage out of the space the roof folds into. It has its own closed switch.",
    symptoms: ["Roof refuses to lower, lamp flashes rapidly"],
    before: ["Keep loads below the closed cover."],
    steps: ["Pull the handle and hook the rod into both side holders.", "To stow luggage higher, unhook it; the roof then stays up."],
    pages: o(70, 102).concat(w(10360))
  });
  card({
    id: "cab_rear_shelf", name: "Rear shelf and corner flaps", group: "Roof",
    what: "Shelf behind the roll bars. Its corner flaps open so the roof can pass, then close again.",
    symptoms: ["Flaps stick up or are broken"],
    before: [ROOF, "Never move the corner flaps by hand."],
    steps: ["Keep the shelf empty.", "Workshop procedure AR77.50-P-3010G covers the cover between trunk lid and roll bar."],
    pages: o(70).concat(w(10212, 10214, 10216)),
    unconfirmed: ["Flap shape and hinge line are approximate."]
  });
  card({
    id: "cab_roof_module", name: "Roof control module (combination module N10-3)", group: "Roof",
    what: "Multi-function control module that runs the roof sequence from the switch and limit switches, and stores faults. Lives in the control module box in the engine compartment.",
    symptoms: ["No roof response with good fuse and switch", "Several unrelated body functions misbehaving"],
    before: ["Disconnect the battery before unplugging modules.", "Read fault codes first."],
    steps: ["Open the control module box.", "Unplug the module connectors.", "Release the clamping spring and lift the module out."],
    pages: w(4336, 10346),
    unconfirmed: ["The workshop pictures show a 170.435 car; box side and position on this car not verified."]
  });

  /* ---------- electrical ---------- */
  card({
    id: "cab_fuse_trunk", name: "Trunk fuse box (F4)", group: "Cabin",
    what: "Fuses in the trunk behind an access flap. Fuse 25 (30 A) feeds the roof hydraulic unit. Fuse 23 (20 A) covers the locking supply pump, alarm horn and trunk lamp; fuse 24 (40 A) the PSE module.",
    symptoms: ["Roof completely dead", "Central locking and trunk lamp dead"],
    before: ["Ignition off.", "Find the cause of a blown fuse; never fit a higher rating."],
    steps: ["Open the flap in the trunk.", "Pull and inspect the fuse, replace with the same amperage."],
    pages: w(1969, 1972, 7280),
    unconfirmed: ["Which side of the trunk the box sits on is not clear from the drawing."]
  });
  card({
    id: "cab_fuse_dash", name: "Fuse boxes (dash end and engine compartment)", group: "Cabin",
    what: "The auxiliary box to the left of the light switch holds the lighting fuses. The main box (F1) in the engine compartment holds most interior circuits; spare fuses are kept in both.",
    symptoms: ["A light or electrical accessory stops working"],
    before: ["Ignition off."],
    steps: ["Dash end: turn the two locks with a coin and remove the cover.", "Engine bay: release the clamp and lift the lid.", "Replace with the same colour and rating."],
    tools: ["Fuse puller from the car's tool kit", "Coin"],
    pages: o(118).concat(w(1950, 7278))
  });

  /* ---------- cabin ---------- */
  card({
    id: "cab_airbag_module", name: "Airbag and belt tensioner control module (N2/2)", group: "Cabin",
    what: "Crash sensor and firing unit on the tunnel under the centre console, ahead of the shifter.",
    symptoms: ["SRS warning lamp on"],
    before: [AIRBAG],
    steps: ["Have SRS faults read with suitable diagnostic equipment.", "Do not open, move or swap the module yourself."],
    pages: w(8958, 8954),
    unconfirmed: ["The workshop location picture is of a model 163; position on the R170 not verified."]
  });
  card({
    id: "cab_dashboard", name: "Dashboard and vents", group: "Cabin",
    what: "Upper dash with vents, glovebox and passenger airbag.",
    symptoms: ["Rattles, cracked trim, broken vent slats"],
    before: [AIRBAG],
    steps: ["Removing the dash means disturbing airbag parts; follow the factory procedure."],
    pages: w(10032),
    unconfirmed: ["No dashboard removal procedure was confirmed in the manual pages checked."]
  });
  card({
    id: "cab_instrument_cluster", name: "Instrument cluster (A1)", group: "Cabin",
    what: "Three round dials with warning lamps. It also sounds the roof warning gong.",
    symptoms: ["Dead lamps or dim dials", "Missing display segments or erratic gauges"],
    before: [AIRBAG, "Do not use solvents on the clear cover."],
    steps: ["Disconnect the battery.", "Remove the cluster.", "Replace the failed bulbs and refit."],
    tools: ["Cluster removal hooks (special tool)"],
    pages: w(8018, 10750, 10753),
    unconfirmed: ["The bulb procedure is shared with other Mercedes models."]
  });
  card({
    id: "cab_steering_wheel", name: "Steering wheel, airbag and column", group: "Cabin",
    what: "Four-spoke wheel with driver airbag, on a column that telescopes. A clock spring carries the airbag and horn circuits.",
    symptoms: ["Horn dead or SRS lamp on (clock spring)", "Column loose", "Worn rim"],
    before: [AIRBAG, "Front wheels straight ahead, wheel level."],
    steps: ["Push the column fully in, remove the key and let the steering lock.", "Disconnect the battery and insulate the cable.", "Remove the airbag unit and store it face up.", "Hold the wheel and remove the countersunk bolt; fit a new one on reassembly.", "Feed the airbag cable through and lift off the wheel; check the clock spring.", "Refit aligned on the splines, reconnect, test turn signal cancelling."],
    tools: ["Torx drivers", "Torque wrench"],
    torques: [t("Steering wheel to steering shaft bolt", "80 Nm")],
    pages: w(8016, 8020, 8021, 8022).concat(o(45)),
    unconfirmed: ["The removal pictures show a model 208; details on the R170 may differ."]
  });
  card({
    id: "cab_center_console", name: "Centre console, climate and radio stack, parking brake lever", group: "Cabin",
    what: "Holds the climate dials, radio, switch row, shifter surround, armrest and parking brake lever.",
    symptoms: ["Rattles, broken covers, loose armrest"],
    before: [AIRBAG + " The airbag module is under this console."],
    steps: ["Workshop procedures AR68.20-P-2010G (front console) and 2020G (rear console) cover removal; take covers off before the carrier."],
    tools: ["Trim tools", "Torx drivers"],
    pages: w(10020, 10022, 10024, 10026, 10028)
  });
  card({
    id: "cab_shifter", name: "Automatic selector lever", group: "Cabin",
    what: "Gated selector with a mechanical link to the transmission and an interlock cable to the ignition lock.",
    symptoms: ["Stuck in Park", "Indicated gear does not match", "Sloppy lever (worn linkage bushes)"],
    before: ["Parking brake on and wheels chocked before touching the linkage."],
    steps: ["Remove the lever cover and console surround.", "Inspect linkage bushes and interlock cable.", "Unbolt the floor shift if it has to come out; adjust the linkage afterwards."],
    torques: [t("Floor selector to body bolt", "6 Nm")],
    pages: w(5986, 6002, 6004, 10022),
    unconfirmed: []
  });
  var SEAT_STEPS = ["Disconnect the battery and observe the airbag waiting time before unplugging anything under the seat.", "Remove the front seat, then the seat cushion.", "For the backrest: take off the outer cover, free the height toggle lever, remove the backrest fitting bolts and lift off.", "Refit, checking the plastic bushes in the rest hinges."];
  [["cab_seat_driver", "Driver seat"], ["cab_seat_passenger", "Passenger seat"]].forEach(function (s) {
    card({
      id: s[0], name: s[1], group: "Cabin",
      what: "Bucket seat with side bolsters, head restraint and belt buckle with tensioner.",
      symptoms: ["Seat rocks or creaks (track)", "Worn bolster", "Heater or SRS fault"],
      before: [AIRBAG],
      steps: SEAT_STEPS,
      tools: ["Torx set including T45", "Torque wrench"],
      torques: [t("Bolt on backrest fitting", "35 Nm"), t("Collar bolt on height toggle lever", "20 Nm")],
      pages: w(10442, 10444, 10472),
      unconfirmed: ["Seat-to-floor bolt torque not found in the pages checked."]
    });
  });
  card({
    id: "cab_door_cards", name: "Door trim panels", group: "Cabin",
    what: "Trim on both doors with armrest, pull handle and speaker. Side airbags are mounted in the doors.",
    symptoms: ["Window or lock fault needing access", "Loose panel, speaker buzz"],
    before: [AIRBAG + " The doors contain airbags."],
    steps: ["Follow AR72.10-P-1000G (front door liner). Disconnect the battery first and never pull on airbag wiring."],
    tools: ["Trim tools", "Torx drivers"],
    pages: w(9890, 8944),
    unconfirmed: ["Fastener positions for the liner were not transcribed."]
  });
  card({
    id: "cab_roll_bars", name: "Roll bars", group: "Cabin",
    what: "Fixed black hoops behind each seat that protect occupants in a rollover.",
    symptoms: ["Damaged trim, looseness after impact"],
    before: ["Do not drill, weld or repair a damaged roll bar; replace it."],
    steps: ["Remove the surrounding rear trim to reach the mounting screws."],
    torques: [t("Rollover bar unit to body screws", "23 Nm")],
    pages: w(10210),
    unconfirmed: ["Removal sequence for the bar itself was not found."]
  });
  card({
    id: "cab_pedals", name: "Brake and accelerator pedals", group: "Cabin",
    what: "Brake pedal (to the booster) and accelerator pedal with position sensor. The parking brake is a hand lever.",
    symptoms: ["Hard, soft or sinking brake pedal", "Poor throttle response or limp mode (pedal sensor)"],
    before: ["Brake faults are safety-critical: do not drive until fixed."],
    steps: ["Check for loose mats or obstructions.", "Read fault codes for throttle complaints.", "Have brake hydraulic faults diagnosed before replacing parts."],
    pages: w(4254, 5366, 5368, 6718),
    unconfirmed: ["Pedal assembly torques not transcribed."]
  });
})();
