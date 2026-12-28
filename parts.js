// SLK Explorer: plain-English facts for each part (2000 SLK 230, 170.447, engine 111.973, automatic transmission, 722.6).
// "Workshop" page numbers are PDF page numbers of the local workshop manual. "Owner 1999" pages are PDF page numbers of the owner manual.
(function () {
  var SAFE = "Safety: park on flat, hard ground, chock the wheels and support the car on rated jack stands (or a proper lift). Never go under a car held only by a jack. The jack that came with the car is for changing wheels only.";
  var HOT = "Let the engine and exhaust cool completely first, and wear eye protection.";
  var NEWNUTS = "Replace self-locking nuts, micro-encapsulated bolts and self-locking bolts with new ones. Clean the old thread-locker out of the threads before fitting a new locking bolt.";

  function w() { return Array.prototype.slice.call(arguments).map(function (p) { return { manual: "Workshop", page: p }; }); }
  function o(p) { return { manual: "Owner 1999", page: p }; }
  function t(item, value) { return { item: item, value: value }; }
  function l(label, url) { return { label: label, url: url }; }

  var L_TMOUNT = l("Pelican Parts: SLK230 transmission mount replacement", "https://www.pelicanparts.com/techarticles/Mercedes-SLK230/53-TRANS-Rear_Engine_Transmission_Mount_Replacement/53-TRANS-Rear_Engine_Transmission_Mount_Replacement.htm");
  var L_EMOUNT = l("Pelican Parts: SLK230 engine mount replacement", "https://www.pelicanparts.com/techarticles/Mercedes-SLK230/22-ENGINE-Engine_Mount_Replacement/22-ENGINE-Engine_Mount_Replacement.htm");
  var L_R170 = l("Pelican Parts: R170 how-to index", "https://www.pelicanparts.com/techarticles/MBZ_Tech_Index-R170.htm");

  window.PARTS = [
    {
      id: "engine", name: "Engine (2.3 L supercharged four, M111)", group: "Engine", priority: false,
      what: "Makes the power. The supercharger (Kompressor) pushes extra air in. The back of the engine turns the flex plate, which drives the automatic transmission.",
      symptoms: ["Oil spots under the front of the car", "Rough idle or shaking (check the engine mounts as well)", "Warning lamps, low oil warning or overheating"],
      before: ["Fix oil leaks before fitting new rubber mounts, because oil softens rubber"],
      steps: ["Check oil on level ground with the engine warm, about 5 minutes after switching off.", "Keep the level between the min and max marks. The gap between the marks is about 2.0 L (2.1 US qt). Do not overfill.", "The owner manual lists about 5.8 L (6.1 US qt) for an oil change with filter."],
      tools: ["Rag", "Funnel", "Torch"],
      torques: [],
      pages: [o(101), o(139)],
      links: [L_R170],
      unconfirmed: []
    },
    {
      id: "engine_mounts", name: "Engine mounts (left and right)", group: "Engine", priority: true,
      what: "Two rubber blocks that hold the engine to the front frame and soak up its shaking. On many cars they are oil filled and sag or leak with age.",
      symptoms: ["Vibration through the seat, floor or steering wheel, often worst at idle in gear", "Clunk when shifting into Drive or Reverse, or when getting on and off the gas", "Cracked or separated rubber, oil leaking from the mount, or the engine sitting lower on one side"],
      before: ["Check the transmission mount too, since the symptoms are very similar", "Have new bolts ready", "Arrange a way to lift the engine safely"],
      steps: [SAFE, HOT, "Disconnect the battery as a general precaution.", "Move the fan shroud out of the way if needed so the fan cannot hit it when the engine rises.", "If fitted on your engine, unbolt the intake manifold support.", "Right side: remove the shield for the steering idler arm.", "Left side: detach the steering damper to make room.", "Undo the mount bolts at the engine bracket and at the frame.", "Raise the engine by the front lifting eye. Watch the power steering hose, coolant hoses and fuel line, and do not let the back of the engine touch the body. Never put your hands where the engine could drop on them.", "If a bolt cannot be reached (right side, near the supercharger), the engine bracket comes off the block together with the mount.", "Fit the new mount so its anti-twist tab sits in the slot in the engine bracket.", "Refit in reverse order with new locking bolts. Watch the transmission wiring bracket on automatic cars."],
      tools: ["Engine hoist or support with lifting hook", "Jack stands", "Socket set with extensions", "Torque wrench"],
      torques: [t("Engine mount to frame crossmember, M8", "25 Nm"), t("Engine mount to engine bracket", "55 Nm"), t("Engine bracket to crankcase, 1st stage (no later stage shown)", "20 Nm"), t("Shield to engine bracket, M6", "10 Nm")],
      pages: w(2762, 2766, 2768, 2769, 2770, 2771),
      links: [L_EMOUNT, l("MBWorld R170 owners: broken motor mount", "https://mbworld.org/forums/slk-class-r170/521356-motor-mount-broken.html")],
      unconfirmed: ["The torque page does not name a model, and it shows only a 1st stage for the bracket-to-crankcase bolt. Check this before removing the brackets.", "The fan shroud step lists engine 111 for models 208 and 210, not clearly model 170", "Whether your engine has the intake manifold support (only some intake types)"]
    },
    {
      id: "flex_plate", name: "Flex plate (driven plate)", group: "Transmission", priority: true,
      what: "A thin steel disc bolted to the back of the crankshaft. It connects the engine to the torque converter, and its starter ring gear is what the starter turns. It is not the same thing as the rubber flex discs on the driveshaft.",
      symptoms: ["Knocking or rattling from between the engine and transmission, often changing with idle and gear position", "Ticking or clicking that follows engine speed", "Starter grinding or not engaging if the ring gear is damaged"],
      before: ["The automatic transmission must come out first. This is a big job; consider a professional.", "Buy new flywheel/driven plate bolts and identify which bolt version you have before tightening", "Have a torque wrench plus angle gauge", "Rule out other noises first (loose converter bolts, exhaust, belt drive)"],
      steps: [SAFE, "Disconnect the battery.", "Remove the automatic transmission with its torque converter (use a transmission jack).", "Lock the crankshaft with the ring gear locking tool. Use M6 x 90 bolts for it; other lengths can damage the threads in the rear engine cover.", "Remove the bolts, noting the washers/discs.", "Inspect the stretch bolts: compare with the length and thickness limits in the manual, or simply fit new ones.", "Take off the driven plate. A straight pin sets its position. A replacement plate is already balanced.", "Refit in reverse order. Tighten in two steps: the first torque, then the extra angle. Do not use a flexible-shaft or bending-beam style torque wrench for the angle.", "If only the flex plate is replaced, no balancing is needed. (The manual asks for a Star Diagnosis re-learn only if a flywheel is replaced.)"],
      tools: ["Transmission jack", "Crankshaft ring gear lock", "Torque wrench", "Torque angle gauge", "Socket set", "Vernier caliper"],
      torques: [
        t("Stretch shank bolt, flywheel to crankshaft (engine 111)", "40 Nm, then turn 90 degrees"),
        t("Straight stretch shank bolt, flywheel to crankshaft", "45 Nm, then turn 90 degrees"),
        t("Bolt for flywheel / driven plate to crankshaft", "45 Nm, then turn 90 degrees")
      ],
      pages: w(6444, 6446, 6447, 6450, 6454, 6458),
      links: [l("MBWorld: flex disc vs flex plate (CLK thread)", "https://mbworld.org/forums/clk-class-w208/173348-flex-disc-plate.html")],
      unconfirmed: ["Which bolt version your engine uses (40 Nm or 45 Nm first step). Confirm by part number before tightening.", "Bolt stretch limits: the manual's table for engine 111 is labelled for two-mass flywheels, not clearly the automatic driven plate", "Torque for the converter-to-flex-plate bolts was not found", "No transmission removal procedure for this car was found in the manual", "Symptoms are general mechanical knowledge"]
    },
    {
      id: "torque_converter", name: "Torque converter", group: "Transmission", priority: false,
      what: "A doughnut-shaped fluid coupling between the flex plate and the transmission. It lets the engine idle while the car is stopped, and has a lock-up clutch for cruising.",
      symptoms: ["Shudder at steady cruising speed, like driving over rumble strips", "Slipping or high revs without matching speed", "Whine or fluid leak at the front of the transmission"],
      before: ["Have the fault codes read first; many shudders are fluid or electrical problems", "Removing the converter means removing the transmission"],
      steps: [SAFE, HOT, "The converter has its own drain plug, reached when changing the transmission fluid.", "Replacing the converter requires removing the transmission; leave this to a transmission shop unless you are experienced.", "After any drain, refill only with the approved fluid and check the level with the service dipstick."],
      tools: ["Drain pan", "Torque wrench", "Scan tool"],
      torques: [t("Torque converter oil drain plug", "20 Nm")],
      pages: w(6034, 6036, 6072),
      links: [L_R170],
      unconfirmed: ["Converter-to-flex-plate bolt torque was not found", "Symptoms are general mechanical knowledge"]
    },
    {
      id: "transmission", name: "Automatic transmission (722.6, 5-speed)", group: "Transmission", priority: false,
      what: "Picks the gear ratio and sends power to the driveshaft. It is electronically controlled.",
      symptoms: ["Harsh, late or flaring shifts", "Stuck in one gear (limp mode)", "Fluid leak at the pan or at the electrical connector"],
      before: ["Confirm your car really has the 722.6 automatic", "Get fault codes read before buying parts"],
      steps: [SAFE, HOT, "The factory calls the fluid filled for life and there is no normal dipstick. If you notice leaks or shifting problems, check the level.", "Use only MB automatic transmission fluid approved for the 722.6. Too much or too little can damage it.", "Level checks need the special service dipstick (140 589 15 21 00), inserted only to its stop, with the engine idling, and the fluid temperature known.", "When removing the pan: drain, take off the pan, replace the filter and gasket, and tighten evenly."],
      tools: ["Service dipstick for 722.6", "Scan tool that reads transmission temperature", "Drain pan", "Low-range torque wrench"],
      torques: [t("Oil pan to transmission housing", "8 Nm"), t("Control module (electrohydraulic) to transmission", "8 Nm"), t("Torque converter drain plug", "20 Nm")],
      pages: w(1728, 1730, 1734, 6064, 6071, 6072).concat([o(101), o(139)]),
      links: [L_R170],
      unconfirmed: ["Exact 722.6xx version number of your transmission (check the case or VIN with a dealer)", "Fluid: the manual names MB part 001 989 21 03 10 and says part 001 989 45 03 10 can also be used in the 722.6. Ask a dealer which is current.", "The owner manual lists 8.0 L total; a drain and fill takes less", "Transmission pan drain plug torque was not found"]
    },
    {
      id: "transmission_mount", name: "Transmission mount", group: "Transmission", priority: true,
      what: "A rubber block between the back of the transmission and the rear engine crossmember. It holds the transmission in place and keeps vibration out of the cabin.",
      symptoms: ["Vibration in the seat or floor, often at idle or while accelerating", "Thump or clunk going into gear or on and off the gas", "Cracked, squashed or separated rubber; the transmission can be pried up and down easily", "Driveshaft vibration from the transmission sitting low"],
      before: ["Inspect the engine mounts and flex disc too", "Have a second jack or transmission support and a block of wood", "Get new locking bolts"],
      steps: [SAFE, HOT, "Remove any lower panel in the way.", "Support the transmission with a jack and a wide wooden block. The pan is thin and dents easily.", "Unbolt the rear engine crossmember.", "Note which way round the mount sits, then unbolt it from the transmission and crossmember.", "Fit the new mount the same way round.", "Refit in reverse order, start all bolts by hand, then torque them.", "Lower the jack, then check for vibration and shift clunks."],
      tools: ["Jack and jack stands", "Second jack with wood block", "13 mm, 16 mm and 17 mm sockets (check on your car)", "Torque wrench"],
      torques: [t("Rear mount to rear engine crossmember", "25 Nm"), t("Rear mount to transmission (bolt or nut)", "40 Nm"), t("Rear engine crossmember to body", "40 Nm")],
      pages: w(2764, 6042),
      links: [L_TMOUNT, l("MercedesMedic: transmission mount DIY (general Mercedes)", "https://www.mercedesmedic.com/how-to-replace-transmission-mount-diy-mercedes-benz/")],
      unconfirmed: ["The manual procedure and torque pages do not name a model", "Socket sizes"]
    },
    {
      id: "crossmember", name: "Rear engine crossmember", group: "Transmission", priority: false,
      what: "The metal bar under the transmission. The transmission mount sits on it and it bolts to the body.",
      symptoms: ["Clunk if its bolts are loose", "Visible bending, rust or damage from jacking or bottoming out"],
      before: ["Support the transmission before loosening it"],
      steps: [SAFE, HOT, "Support the transmission with a jack and wood block.", "Unbolt the mount from the crossmember, then the crossmember from the body.", "Check the body threads and the crossmember for cracks or rust.", "Refit in reverse order with new locking bolts."],
      tools: ["Jack stands", "Support jack", "Socket set", "Torque wrench"],
      torques: [t("Rear engine crossmember to body", "40 Nm"), t("Rear mount to rear engine crossmember", "25 Nm")],
      pages: w(2764, 6042),
      links: [L_TMOUNT],
      unconfirmed: ["The torque page does not name a model"]
    },
    {
      id: "flex_disc_front", name: "Front flex disc (at transmission)", group: "Driveline", priority: true,
      what: "A rubber and fabric disc joining the transmission output to the front half of the driveshaft. It cushions shocks in the drivetrain.",
      symptoms: ["Thud when shifting or pulling away", "Vibration that rises with road speed", "Cracks between the bolt holes, torn fibres or a deformed disc"],
      before: ["Inspect it first: look for cracks and crushed or split areas around the metal sleeves", "Have new self-locking bolts and nuts", "Check the center bearing and rear flex disc at the same time"],
      steps: [SAFE, HOT, "Unhook the exhaust hangers, support the exhaust and remove the heat shield and braces below the driveshaft.", "Mark the flanges so everything goes back in the same position.", "Take out the bolts and free the fitted sleeves with a drift (they can be tight).", "Separate the shaft from the transmission flange, without letting the shaft hang.", "Fit the new disc the correct way round (follow the markings on the disc) with new nuts and bolts. Hold the bolt head still and turn the nut if you can, so the rubber is not twisted.", "Tighten the flex discs before tightening the center bearing bolts."],
      tools: ["Jack stands", "Socket and wrench set", "Drift for the fitted sleeves", "Torque wrench", "Paint marker"],
      torques: [t("Flex disc self-locking nut, M10", "40 Nm"), t("Flex disc self-locking nut, M12", "60 Nm")],
      pages: w(6340, 6358, 6424, 6426, 6428, 6440),
      links: [l("MBWorld: flex disc photos (C230, similar design)", "https://mbworld.org/forums/c-class-w202/547800-new-flex-discs-98-c230-pix.html")],
      unconfirmed: ["Whether your front disc uses M10 or M12 bolts", "Disc direction and holding-the-bolt advice is general mechanical knowledge"]
    },
    {
      id: "propshaft_front", name: "Driveshaft, front half", group: "Driveline", priority: false,
      what: "The front tube of the two-piece driveshaft. It carries power from the transmission to the center bearing and the rear half.",
      symptoms: ["Vibration that grows with speed", "Clunk from a worn centering bush or loose clamping nut", "Dents or lost balance weights"],
      before: ["Mark both halves so they go back together in the same position, or balance is lost", "Have new locking nuts and bolts"],
      steps: [SAFE, HOT, "Unhook the exhaust hangers, support the exhaust, and remove the heat shield, rear left cross brace and rear bridge/reinforcement braces.", "Loosen the shaft clamping nut about one turn without sliding the rubber boot back.", "Loosen the center bearing bolts.", "The manual removes the rear (transmission) mount on automatic cars, so support the transmission.", "Detach the shaft at the transmission and differential; the flex discs stay on the shaft.", "Remove the center bearing bolts while supporting the shaft, pull it off the centering pins and remove it rearward.", "Inspect the flex discs, centering bushes and center bearing. Plastic or multi-alloy bushes get multi-purpose grease (6 g quoted for the centering sleeve); coat the splines with MB long-term grease.", "Refit in reverse order. Fix the flex discs first, then the center bearing, then tighten the clamping nut.", "If vibration remains, have the driveshaft angles measured with the car standing on its wheels."],
      tools: ["Jack stands", "Socket set", "Two large wrenches for the clamping nut", "Grease", "Paint marker"],
      torques: [t("Flex disc nut M10", "40 Nm"), t("Flex disc nut M12", "60 Nm"), t("Front reinforcement brace to floor", "20 Nm"), t("Rear bridge to floor", "20 Nm"), t("Rear cross brace to floor (self-locking)", "60 Nm")],
      pages: w(6340, 6356, 6360, 6424, 6425, 6426),
      links: [l("PeachParts: driveshaft part replacement thread (Mercedes general)", "https://www.peachparts.com/shopforum/tech-help/53456-drive-shaft-parts-replace-print.html")],
      unconfirmed: ["Torque for the shaft clamping nut was not found"]
    },
    {
      id: "center_bearing", name: "Driveshaft center bearing", group: "Driveline", priority: true,
      what: "A ball bearing inside a rubber ring that holds the middle of the driveshaft up to the floor.",
      symptoms: ["Thump when pulling away", "Rumble or droning that changes with road speed", "Torn or sagging rubber, or the shaft can be moved a lot by hand"],
      before: ["You need the driveshaft out", "A press or puller is needed; check whether you can buy the bearing with its rubber carrier"],
      steps: [SAFE, HOT, "Remove the driveshaft (see the front driveshaft steps).", "Mark, then separate the two halves.", "Pull the rubber carrier with the bearing off the joint fork. Model 170 has no protective caps at the bearing.", "Press the bearing out of the rubber carrier and press the new one fully into its seat.", "Press the carrier back onto the shaft with the open side of the bearing facing backwards.", "When refitting, put the carrier bolts in loosely. Tighten them only after both flex discs are fitted."],
      tools: ["Bearing puller or press", "Press-in adapters", "Socket set", "Torque wrench"],
      torques: [t("Center bearing to floor, bolt with washer", "25 Nm"), t("Center bearing to floor, collared self-centering bolt", "30 Nm")],
      pages: w(6340, 6430, 6431, 6432, 6436, 6442),
      links: [l("MBWorld: center support bearing thread (R230, similar idea)", "https://mbworld.org/forums/sl-class-r230/862737-propshaft-center-support-bearing.html")],
      unconfirmed: ["Bearing size for your car (the manual lists tools for more than one size)"]
    },
    {
      id: "propshaft_rear", name: "Driveshaft, rear half", group: "Driveline", priority: false,
      what: "The rear tube of the driveshaft, from the center bearing to the differential.",
      symptoms: ["Vibration that grows with speed", "Clunk on and off the gas", "Dents or lost balance weights"],
      before: ["Mark both halves before separating them"],
      steps: [SAFE, HOT, "Remove the driveshaft as described for the front half.", "Check the splines, centering bush and rear flex disc.", "Refit with the marks lined up and new locking nuts.", "Tighten flex discs before the center bearing bolts."],
      tools: ["Jack stands", "Socket set", "Grease", "Paint marker"],
      torques: [t("Flex disc nut M10", "40 Nm"), t("Flex disc nut M12", "60 Nm")],
      pages: w(6340, 6424, 6425, 6426),
      links: [L_R170],
      unconfirmed: ["Torque for the shaft clamping nut was not found"]
    },
    {
      id: "flex_disc_rear", name: "Rear flex disc (at differential)", group: "Driveline", priority: true,
      what: "The rubber disc joining the rear of the driveshaft to the differential.",
      symptoms: ["Thud from the rear when shifting or pulling away", "Vibration that rises with speed", "Cracks, torn fibres or deformed rubber"],
      before: ["Inspect first", "Have new self-locking bolts and nuts"],
      steps: [SAFE, HOT, "Unhook and support the exhaust and remove shields or braces that block access.", "Mark the flanges, remove the bolts and free the fitted sleeves with a drift.", "Separate the shaft from the differential flange and support it.", "Fit the new disc the correct way round with new nuts and bolts.", "Tighten the flex discs before the center bearing bolts."],
      tools: ["Jack stands", "Socket and wrench set", "Drift for the fitted sleeves", "Torque wrench"],
      torques: [t("Flex disc to rear shaft or differential, M10", "40 Nm"), t("Flex disc to rear shaft or differential, M12", "60 Nm")],
      pages: w(6340, 6358, 6425, 6440, 8188),
      links: [L_R170],
      unconfirmed: ["Whether your rear disc uses M10 or M12 bolts"]
    },
    {
      id: "differential", name: "Differential (rear axle center)", group: "Driveline", priority: false,
      what: "Turns the driveshaft's spin 90 degrees to the rear wheels and lets the wheels turn at different speeds in corners.",
      symptoms: ["Whine that changes with speed or throttle", "Oil leak at the seals or cover", "Clunk on and off the gas (check the mounts and flex disc first)"],
      before: ["Find out whether you have a normal or limited slip differential, as the oil differs", "Make sure you can open the fill plug before draining"],
      steps: [SAFE, HOT, "Keep the car level.", "Remove the fill plug and check the oil level.", "Top up with the correct MB hypoid gear oil.", "Refit and torque the plug. Removing the unit itself is done with the rear axle assembly lowered; leave it to a shop."],
      tools: ["14 mm hex (Allen) key, check size on your car", "Fluid pump", "Torque wrench", "Jack stands"],
      torques: [t("Differential oil filler plug", "50 Nm")],
      pages: w(1628, 8188, 8190).concat([o(139)]),
      links: [L_R170],
      unconfirmed: ["Capacity: workshop manual says 1.1 L, owner manual says 1.3 L. Fill to the level of the filler hole.", "Plug key size"]
    },
    {
      id: "diff_mounts", name: "Differential mounts", group: "Suspension", priority: true,
      what: "Rubber bushings that hold the differential inside the rear subframe.",
      symptoms: ["Loud single clunk from the rear when pulling away or shifting", "Differential moves a lot when pried", "Torn or oily rubber"],
      before: ["The rear mount job in the manual needs the whole rear axle assembly out, including brake line work. Consider a professional.", "Check flex disc and subframe bushings first"],
      steps: [SAFE, "Rear mount: remove the complete rear axle assembly, support it on wooden blocks, remove the differential center, then press out the rear rubber mount.", "Note the position of the center unit in the carrier and refit in reverse order.", NEWNUTS, "Bleed the brakes afterwards if they were opened, and have the alignment checked."],
      tools: ["Lift or tall jack stands", "Transmission jack", "Bush press tool", "Brake bleeding kit"],
      torques: [],
      pages: w(6168, 6170),
      links: [l("MBWorld: rear thunk traced to differential mount (SLK32)", "https://mbworld.org/forums/slk32-amg-r170/832810-close-finding-loud-thunk-rear-diff-support.html")],
      unconfirmed: ["Torques for the differential mount bolts were not found", "The manual mount procedures do not name a model; the front mount page is mostly pictures and shows a modified design"]
    },
    {
      id: "axle_shafts", name: "Rear axle shafts", group: "Driveline", priority: false,
      what: "The two short shafts that drive the rear wheels. Each has a joint with a rubber boot at both ends.",
      symptoms: ["Split boot with grease flung around", "Clicking or knocking when pulling away", "Vibration under load"],
      before: ["Get a new 12-point axle nut and new locking bolts", "Do not roll the car on its wheel with the shaft removed (wheel bearing damage)"],
      steps: [SAFE, HOT, "Remove the exhaust from the flange connection if it is in the way.", "Loosen the axle nut and remove the wheel.", "Unbolt the shaft at the differential flange. Make sure the bit is fully seated in the bolt heads.", "Keep the shaft about level, push it together and lift it off, then push it out of the wheel hub. Protect the boots and speed sensor ring.", "Refit in reverse order with the bolt threads and head faces oiled, and a new axle nut."],
      tools: ["Large 12-point socket", "Breaker bar", "Multi-point bit set", "Torque wrench up to at least 220 Nm"],
      torques: [t("12-point axle nut to axle flange", "220 Nm"), t("Shaft to connecting flange, self-locking M10 bolt (oiled)", "70 Nm")],
      pages: w(6212, 6220),
      links: [L_R170],
      unconfirmed: ["The manual removal pictures show model 140, so details on model 170 may differ", "Symptoms are general mechanical knowledge"]
    },
    {
      id: "exhaust", name: "Exhaust system", group: "Exhaust", priority: false,
      what: "Carries exhaust gas from the manifold through one front pipe with the catalytic converter, then through the rear pipe to a single muffler behind the rear axle on the left, ending in one oval tailpipe tip on the left. There is one oxygen sensor before the converter and one after it. The pipe runs beside the driveshaft, so it often has to be moved for driveline work.",
      symptoms: ["Louder than normal or hissing", "Rattle from a loose heat shield", "Exhaust smell in the car (stop driving and fix it)"],
      before: ["Cold system only", "Spray rusty nuts with penetrating oil the day before", "Have a helper or a stand to support it"],
      steps: [SAFE, HOT, "Never run the engine in a closed space; carbon monoxide can kill.", "For driveline work: unhook the rubber hangers and support the system at the rear muffler; do not let it hang on the front joint.", "Remove the heat shield from the tunnel if needed.", "Refit without strain: check clearance all round before tightening."],
      tools: ["Penetrating oil", "Socket set", "Hanger removal pliers", "Support stand"],
      torques: [],
      pages: w(6424).concat([o(27)]),
      links: [L_R170],
      unconfirmed: ["Exact oxygen sensor positions on your car", "Part numbers: Mercedes parts listings show front pipe with converter 170-490-04-19 (1999) and rear pipe with muffler 170-490-02-21 (1998-2000); check by VIN", "Exhaust joint torques were not found", "No full exhaust removal procedure for model 170 was found"]
    },
    {
      id: "exhaust_hangers", name: "Exhaust rubber hangers", group: "Exhaust", priority: true,
      what: "Rubber loops and brackets that hold the exhaust: a bracket near the back of the transmission and rubbers along the rear pipe and at the muffler.",
      symptoms: ["Rattle or knock over bumps", "Exhaust sagging or sitting off-center at the tailpipe", "Cracked, stretched or broken rubber"],
      before: ["Cold exhaust only", "Buy the hangers by your VIN"],
      steps: [SAFE, HOT, "Support the exhaust under the muffler.", "Pry each rubber off its pins (soapy water helps), one at a time.", "Fit the new rubber and check the exhaust has clearance all round."],
      tools: ["Hanger pliers or pry bar", "Support stand", "Soapy water"],
      torques: [],
      pages: w(6424),
      links: [l("Autodoc: exhaust mounting guides for SLK", "https://club.autodoc.co.uk/manuals/exhaust-system/mounting-kit-exhaust-system/mercedes-benz/slk")],
      unconfirmed: ["Number and part numbers of hangers on your car"]
    },
    {
      id: "subframe_bushings", name: "Rear subframe (axle carrier) bushings", group: "Suspension", priority: true,
      what: "Large rubber mounts that hold the rear axle carrier (which carries the differential and rear suspension) to the body.",
      symptoms: ["Rear end feels loose or steers itself", "Clunk from the rear on and off the gas or over bumps", "Cracked, sagging or torn rubber, or play when pried"],
      before: ["This lowers the rear axle and involves springs and possibly brake lines. A professional job for most people.", "You need a bush press tool and a way to support the axle"],
      steps: [SAFE, "Remove both frame cross struts, the exhaust from the flange connection and the heat shield.", "Disconnect the driveshaft at the rear (the flex disc stays on the shaft) and free the center bearing.", "Support the rear axle carrier securely before loosening its mounting bolts. Rear springs store a lot of energy; use the proper spring tool if you remove them.", "Lower as far as needed, without stretching hoses or wires, and press out the old rubber mounts.", "Clean up the floor threads with a tap, press in the new mounts and refit with new locking bolts.", "Fit the flex disc to the differential before tightening the center bearing.", "Check rear ride height, differential oil, headlamp aim and wheel alignment."],
      tools: ["Lift or heavy jack stands", "Transmission jack", "Bush press tool", "Spring compressor", "Thread tap", "Torque wrench"],
      torques: [t("Front rubber mount of rear axle carrier to floor", "90 Nm"), t("Rear rubber mount of rear axle carrier to floor", "90 Nm"), t("Rear cross strut to floor", "60 Nm")],
      pages: w(6162, 6164, 6165, 8188, 8193, 8194),
      links: [l("Powerflex: notes on R170/W202 rear bushings", "https://www.powerflex.co.uk/blog/nl2017-32-mercedes-c-class-w202-clk-w208c208-slk-r170")],
      unconfirmed: ["The bushing procedure does not name model 170; some listed items (hydraulic system, linkages) belong to other models"]
    },
    {
      id: "control_arm_bushings_front", name: "Front control arm bushings", group: "Suspension", priority: true,
      what: "Rubber bushings where the front suspension arms pivot on the car. The arms hold the front wheels in position.",
      symptoms: ["Clunk or creak over bumps, when braking or turning sharply while parking", "Wandering steering or pulling under braking", "Uneven front tire wear", "Cracked or oil-leaking rubber"],
      before: ["Check ball joints and sway bar links too", "Decide between pressing new bushings or fitting a complete arm", "Plan a wheel alignment"],
      steps: [SAFE, "Remove the wheel and inspect the bushings and joint boots. Look for play with a pry bar.", "A spring is loaded on the suspension: do not undo an arm unless the spring and arm are properly supported.", "Mark adjuster positions before loosening pivot bolts.", "Do the final tightening of pivot bolts with the suspension at normal ride height, so the rubber is not twisted.", NEWNUTS, "Have the alignment set afterwards."],
      tools: ["Jack stands", "Pry bar", "Bush press or ball joint tool", "Spring compressor", "Torque wrench"],
      torques: [t("Supporting (lower ball) joint to steering knuckle or wishbone, self-locking nut", "105 Nm"), t("Upper wishbone joint to steering knuckle, first time", "45 Nm")],
      pages: w(8040, 8044, 8046, 8048, 8088),
      links: [l("MBWorld R170: arm bushings thread", "https://mbworld.org/forums/slk-class-r170/273641-arm-bsuhings.html")],
      unconfirmed: ["No removal procedure or pivot bolt torque for the front control arm bushings was found; get these before doing the job", "The ball joint torques are for the joints, not the bushings", "Tightening at ride height and symptoms are general mechanical knowledge"]
    },
    {
      id: "control_arm_bushings_rear", name: "Rear suspension arm bushings", group: "Suspension", priority: true,
      what: "The rubber pivots in the several arms (links) that locate each rear wheel: spring link, camber strut, thrust arm, torque strut and track rod.",
      symptoms: ["Rear feels loose or steps sideways over bumps", "Clunk or creak from the rear", "Uneven rear tire wear", "Cracked or split rubber"],
      before: ["Find which arm is worn", "Rear springs act on the spring link: use the proper spring tool", "Plan an alignment"],
      steps: [SAFE, "Remove the wheel and check each arm for play.", "Mark the cam bolt on the track rod before loosening it.", "Support the spring link and deal with the rear spring safely before undoing it.", "Replace one arm at a time so the others hold the wheel in place.", "Hold the rear axle shaft horizontal when doing the final tightening.", NEWNUTS, "Check and adjust the rear alignment."],
      tools: ["Jack stands", "Spring compressor", "Bush press tool", "Torque wrench", "Paint marker"],
      torques: [
        t("Spring link to rear axle carrier, 1st stage (no later stage shown)", "70 Nm"),
        t("Spring link to wheel carrier", "120 Nm"),
        t("Thrust arm to rear axle carrier", "70 Nm"),
        t("Thrust arm to wheel carrier", "M10: 40 Nm; M12: 70 Nm"),
        t("Camber strut to wheel carrier", "M10: 40 Nm; M12: 70 Nm"),
        t("Torque strut to axle carrier and to wheel carrier, 1st stage", "70 Nm"),
        t("Track rod to axle carrier, 1st stage", "70 Nm"),
        t("Track rod to wheel carrier", "yellow M10x1: 30 Nm; silver or blue M10x1: 25 Nm; silver or blue M10x1.5: 30 Nm"),
        t("Shock absorber to spring link", "55 Nm")
      ],
      pages: w(8066, 8068, 8072, 8074, 8102, 8104, 8108, 8134, 8136, 8230, 8232),
      links: [L_R170],
      unconfirmed: ["Several torques are marked 1st stage and the manual shows no second stage", "Arm procedures are illustrated on models 129 and 210, though the torque strut page mentions 170"]
    },
    {
      id: "sway_bar_bushings", name: "Sway bar bushings and links", group: "Suspension", priority: true,
      what: "Rubber blocks that hold the anti-roll (sway) bars, front and rear. The bars reduce body lean in corners.",
      symptoms: ["Knocking over small bumps", "Squeak or creak when the body moves", "More body lean than usual"],
      before: ["Measure the bar before ordering bushings", "The rear bar job in the manual needs the rear axle removed"],
      steps: [SAFE, "Front: remove the bar clamps and the swivelling lever and mounting plate. The levers differ left to right, so mark them.", "The front bracket is under preload: fit its socket-head bolt first when reassembling.", "Line the bar up, pull off the old rubbers and fit new ones.", "Rear: the manual removes the rear axle, then the link rods and clamps. Center the bar when refitting.", NEWNUTS],
      tools: ["Jack stands", "Socket and hex set", "Torque wrench", "Paint marker"],
      torques: [
        t("Front: bracket to wishbone", "20 Nm"),
        t("Front: bracket to top of swivelling lever, M10", "40 Nm"),
        t("Front: bracket to bottom of swivelling lever, M8", "20 Nm"),
        t("Front: swivelling lever to side member", "60 Nm"),
        t("Rear: connecting rod to sway bar", "30 Nm"),
        t("Rear: connecting rod to spring link", "20 Nm"),
        t("Rear: sway bar rubber mount to floor", "20 Nm")
      ],
      pages: w(8178, 8180, 8182, 8184),
      links: [l("MBWorld: common suspension noises (C-Class)", "https://mbworld.org/forums/c-class-w203/363495-common-suspension-noises-solutions-14.html")],
      unconfirmed: ["The manual sway bar pages do not name a model", "Bar diameter and bushing size for your car"]
    }
  ];
})();
