# Real machines for the 3D site: source report (every machine after the Volkswagen engine)

Checked on 26 December 2026; section 2.14 on 27 December 2026, sections 2.6 and 2.15 on 28 December 2026, section 2.16 on 29 December 2026. "Opened" means the document itself was opened and the figure read in it.

## 0. How to read this report

**Confidence**
- **C1**: confirmed by a source opened during this research.
- **C2**: single weak source (rank C only, or a search extract). Do not publish as fact.
- **NF**: not found.
- **DER**: derived by calculation from C1 figures; the calculation is given. Publish it as "calculated".
- **MEM**: from memory, unverified. Do not publish before a source is found.

**Source rank**
- **A**: manufacturer, standard, military or government technical manual, patent, SAE or peer-reviewed paper.
- **B**: recognised technical publisher, university or school course, museum.
- **C**: specialist site or enthusiast community. A figure resting on C alone is flagged.

**Link rule.** Copies of copyrighted manuals on sites that do not appear authorised are cited by title and page, with no link. Four sets of figures below rely on such copies (Renault JH1 manual, Ferrari owner's and workshop manuals, Buick 1975 manual): they were read there, but the site should cite the document, not the copy.

**Licence remarks are not legal advice.** "Public domain in the US" applies to works of the US federal government (17 U.S.C. § 105). Check the French position before redistributing whole files; linking and quoting figures is not affected.

---

## 1. Summary table

| Machine | Reference chosen | Sourcing | Main gap |
|---|---|---|---|
| Manual gearbox | Renault JH1-002, Twingo I | A for every tooth count, but no free official link | centre distance, module, differential bevel gears |
| Cardan / drive shafts | Dana Spicer 1310 propeller shaft (TM 9-8000) + ball joint | A for principle and for the propeller shaft (Army manual, maker's catalogue, patents) | dimensions of the actual Twingo shaft |
| Electric powertrain | Nissan LEAF 2011-2012 | A, free, US national laboratory | lengths of the reducer, helix, place of the inverter |
| Lawn mower engine | Honda GCV160 | A, free, manufacturer | rod length, pulley teeth |
| Automatic gearbox | GM THM400 / 3L80 | A for ratios; tooth counts rest on one C source that the A ratios corroborate | tooth counts from the maker, sizes of the wheels and of the converter |
| Ferrari engine | 308 Quattrovalvole, V8 | A, free FIA form, includes rod length | two manuals to confirm on original copies, teeth of the timing gears |
| Motorcycle engine | Harley-Davidson WLA 45 | A, free, public domain | rod length, gearbox teeth |
| Twingo engine | Renault D7F | C only for bore and stroke | nearly everything: do not start yet |
| Aircraft piston engine | Continental R975-C4 radial | A, free, public domain | master rod length, knuckle pin radius |
| Locomotive | Pennsylvania Railroad K4s | A/B, free, dimensioned drawings of 1916 | main rod length, eccentric throw |
| Aircraft turbine | General Electric J85-GE-13/-17A | A + B, free | blade count per stage |
| Boat engine | Wärtsilä RTA96C | A, free to read | rod length, firing order |
| Formula 1 | Honda RA168E (1988) | A, free to read, mostly Japanese | rod length, firing order, crank throws |
| Modern Volkswagen engine | EA211 1.4 TSI, code CNLA (Jetta Hybrid 2013-2014) | A, free, US road-safety agency; the valve timing has no free official link | rod length, sprocket teeth |
| Modern V8 | Audi 4.0 TFSI, EA825, code CXYA (A8, 2020) | A, free, US road-safety agency | rod length, valve timing and lift, teeth of the gears |
| Air-cooled flat four | Volkswagen Beetle 1302 S, 1.6 litre, letters AD (1970) | A, free FIA form of the car and of two sister cars | cylinder spacing, offset of the banks, height of the camshaft |

---

## 2. The machines

### 2.1 Manual gearbox: Renault JH1-002 (Twingo I), 5 speeds, two shafts

**Why this one.** The Renault workshop manual gives the tooth count of every gear, so the animation can be exact. It is a transverse front-wheel-drive gearbox: two shafts, final drive and differential in one casing, which is what most European visitors drive. It leads directly to the drive shafts.

**What it teaches that the engine does not.** Trading speed for torque; gears always in mesh that turn freely until a sleeve locks one to its shaft; matching speeds by friction (synchroniser); the differential.

**Figures.** Source for the tooth counts: Renault, *Workshop Repair Manual, Manual gearbox, Type JH1 (Twingo, Clio), JH3, JR5*, ref. 77 11 299 962, March 2001, English, p. 21-4 "Ratios". Rank A. Copyright Renault. Cite only, no link.

| Figure | Value (primary / secondary teeth) | Ratio (DER) | Confidence |
|---|---|---|---|
| 1st | 11 / 37 | 3.364 | C1 |
| 2nd | 22 / 41 | 1.864 | C1 |
| 3rd | 28 / 37 | 1.321 | C1 |
| 4th | 30 / 29 | 0.967 | C1 |
| 5th | 41 / 31 | 0.756 | C1 |
| Reverse | 11 / 39 (through an idler) | 3.545 | C1 for teeth |
| Final drive | 15 / 56 | 3.733 | C1 |
| Speedometer drive | 21 / 20 | | C1 |
| Oil capacity (JH) | 2.8 l | | C1 |
| Centre distance primary to secondary | 66 mm ± 2, measured on the section | | estimate |
| Centre distance secondary to differential | 116 mm ± 3, measured on the section | | estimate |
| Gear module, helix angle | | | NF |
| Differential side gear and pinion teeth | | | NF |

**What places the parts.** The French edition of the manual (77 11 299 960, March 2001) has a section of the whole JH box, p. 21-1. It carries no dimension, but four of its bearings are in the [NTN-SNR gearbox catalogue 2014](https://www.ntn-snr.com/sites/default/files/2017-03/Gearbox%20Catalogue%202014_MULTILANGUAGES.pdf), p. 48, rank A, free: 100 × 130 × 15.3 and 40 × 68 × 15 (differential), 25 × 59 × 17.5 (end of the shafts), 34 × 51 × 17.5 (secondary shaft, rollers). Six of their diameters give the same scale within 5%, so the section can be measured. The two centre distances above come from there. The order of the parts is also on p. 21-12: every free wheel is on the secondary shaft, except that of the fifth gear, which is on the primary shaft, outside the bearings.

**Reverse.** The 39 teeth are cut around the sleeve of the third and fourth gears. An idler slides along its own shaft to join them to the 11 teeth of the primary shaft. It has no synchroniser. Renault, *Boîtes de vitesses mécaniques, types JB0 to JB5, JC5* (77 11 190 277, February 1997), p. 21-81, says of the older box that the idler always turns with the primary shaft and that reverse only goes in once that shaft has stopped. Not confirmed for the JH.

Modelling warning: the tooth sums differ (48, 63, 65, 59, 72), and all pairs share one centre distance, so the pairs do not have the same module or helix. Do not draw all teeth at the same size. Other Twingo indexes differ (JH1-003: 5th 39/32, final drive 15/58; JH1-007: 4th 34/35, 5th 39/32, final drive 15/61), so always name the index.

**Moving parts and links.** Clutch disc (friction clutch). Primary shaft to free or fixed gears (external gear pairs). Hub, sleeve and cone (synchroniser). Fork on sleeve (sliding fork with detent ball). Reverse idler. Final drive gear pair. Differential (bevel set).

**Classic mistake.** Showing gears sliding along the shaft into mesh to change speed. In a constant-mesh gearbox the forward pairs are always meshed; only the sleeve slides. TM 9-8000 § 22-8, p. 22-6, states this and says reverse, by contrast, uses a sliding gear in the gearboxes it describes. Whether the JH1 reverse works exactly that way was not checked in the Renault manual.

**Visitor links**
- *Principles of Automotive Vehicles*, TM 9-8000, US Army, 1985, English, free, A. Ch. 22: constant mesh p. 22-6 and 22-7, synchronisers fig. 22-9 p. 22-8. https://everyspec.com/ARMY/TM-Tech-Manual/TM_9-8000_CHG-1_48512/ (answered)
- Éduscol, BTS Après-vente automobile 2017, technical file on a Getrag DC4 dual-clutch gearbox on a Renault, **French**, free, B. Shows how the shift actuators are geared. https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/concours-examens/8848/8848-bts-ava-2017-dossier-technique.docx (answered)

---

### 2.2 The "cardan": drive shafts with constant-velocity joints, and the true cardan joint

**The word.** Strictly, a *joint de cardan* is the universal joint (Hooke joint): two forks at right angles joined by a cross. In everyday French, "changer un cardan" means replacing a front drive shaft, which has two **constant-velocity** joints (*joints homocinétiques*) and normally no cardan joint at all. The site should show both side by side.

**Reference.** Three joints:
1. Hooke joint, as described and plotted in TM 9-8000 ch. 28.
2. Wheel side: ball joint of the Rzeppa type, patent US 1,665,280 (Alfred H. Rzeppa).
3. Gearbox side: sliding tripod joint, patent US 3,125,870 (Michel Orain, Glaenzer Spicer, French priority of 4 July 1960). Inventor and assignee were read in the patent itself.

The part number and exact joint types of the Twingo shaft were **not found**. Present this machine as "the two patented joint types used on front-wheel-drive cars", not as "the Twingo's shaft".

**What it teaches.** Turning two shafts at an angle; why a simple joint makes the output speed pulse; how geometry removes the pulse; why one joint must also slide in length.

| Figure | Value | Source | Confidence |
|---|---|---|---|
| Hooke joint at 30°, input 1,000 rpm | output swings between 866 and 1,155 rpm, twice per revolution | TM 9-8000 § 28-4, p. 28-2, fig. 28-3 p. 28-3, A | C1. Matches cos 30° = 0.866 and 1/cos 30° = 1.155 |
| Speed fluctuation | about 7 % at 15°, about 30 % at 30° | same | C1 |
| Motion law | θ₂ = arctan(tan θ₁ · cos α) | university-style course sheet, French, https://usergeweb.github.io/synthese_joints_acc_homocinetiques.pdf (answered; author institution not identified, treat as C) | C1 for the formula, consistent with the TM figures |
| Two joints cancel the pulse | only if both angles are equal and the two forks of the middle shaft are in the same plane | TM 9-8000 p. 28-3 | C1 |
| Tripod | three pivots at 120°, each with a roller in a pair of grooves | US 3,125,870 | C1 |
| Rzeppa | balls in a cage, running in curved grooves of the inner and outer races | US 1,665,280 | C1 |
| Number of balls in a car joint | 6 | search extracts of GKN brochures; the PDFs did not download | C2 |
| Maximum angles (47° or 50° ball joint, 23° or 26° tripod) and plunge (50 mm) | the extracts contradict each other | same | C2: do not publish |

The TM says the driven shaft matches the driving speed at 45°, 135°, 225° and 315°. That is a rounding: with the exact law the crossing points move with the joint angle. Animate the formula, not the round numbers.

It also says (p. 28-5) that the cross lies, at those four moments, in the plane that bisects the angle of the shafts. The geometry does not agree: at 30°, that plane and the plane of the cross are always at least 15° apart. The cross rocks from square with one shaft to square with the other, twice per turn. The site only says that it rocks.

**Published since then (27 December 2026).** The site uses these documents, all opened:
- Dana Spicer publishes the dimensions and weights of its 1310 series: the 10 Series catalogue p. 4 and 5 (tube, splines, slip), and one page per part on danaaftermarket.com (5-153X, 2-3-8001KX, 2-40-1711, 2-28-367, 2-4-6641-1, 2-70-18X). The weights of 2-3-8001KX contradict each other: not used. The flange yokes 2-2-329 do not reach 30°.
- NTN Corporation, patent US 6,267,682: six balls, col. 1; usual offset of the grooves, 0.14 times their radius, col. 4; proportions, fig. 23. It gives no absolute size.
- NTN-SNR, guide of the constant-velocity joints, p. 3: "La transmission (ou cardan)", the second meaning of the word. Larousse, "cardan": the first one.
- Still not found: the size of a ball joint of a given car, and a free drawing of its sliding joint.

**Classic mistake.** Turning both sides of a single Hooke joint at the same constant speed; calling a constant-velocity joint a cardan; showing the balls fixed to one race instead of staying in the plane that bisects the shaft angle.

**Visitor links**
- TM 9-8000 ch. 28 (address above), p. 28-2 to 28-8: universal joints, then Rzeppa (p. 28-6), Bendix-Weiss (p. 28-7), Tracta (p. 28-8). English, free, A.
- Patent US 1,665,280, English, free, A: https://patents.google.com/patent/US1665280A/en (answered)
- Patent US 3,125,870, English, free, A: https://patents.google.com/patent/US3125870A/en (answered)
- Éduscol, *Étude cinématique : joint de cardan*, **French**, free, B: simulation exercise on single and double cardan. https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/ressources/pedagogiques/11177/11177-etudecinematique-jointdecardan.doc (answered); same exercise for the tripod joint: https://sti.eduscol.education.fr/sites/eduscol.education.fr.sti/files/ressources/pedagogiques/11177/11177-etudecinematique-jointtripode.doc (answered)
- Techniques de l'Ingénieur, B5815, *Joints homocinétiques*, paid, B: https://www.techniques-ingenieur.fr/en/resources/mecanique-th7/fonctions-et-composants-mecaniques-ti152/joints-homocinetiques-b5815 (page answered; article not read)
- Michaud Chailly, *Joints de cardans et soufflets, principes généraux*, **French**, free, A (supplier), p. 1: https://www.michaud-chailly.fr/custom/images/rtf/principe-generaux-joint-cardan-type_t7-ltyp1.pdf (answered)

---

### 2.3 Electric powertrain: Nissan LEAF, model years 2011-2012

**Why this one.** Oak Ridge National Laboratory took the car's motor, inverter and reducer apart for the US Department of Energy and published the measurements. No other electric car in this search has figures of that quality for free.

**What it teaches.** Torque from a rotating magnetic field, no contact and no combustion; one fixed ratio instead of a gearbox; the inverter as the real "accelerator".

| Figure | Value | Source | Confidence |
|---|---|---|---|
| Motor type | synchronous, magnets inside the rotor | ORNL 2013, slides 10-11 | C1 |
| Stator slots / rotor poles | 48 / 8 | ORNL 2012, slide 22; Miller, slide 14 | C1 |
| Pole pairs | 4 | 8 / 2 | DER |
| Power, torque, top speed | 80 kW, 280 Nm, 10,390 rpm | ORNL 2012, slide 22 | C1 |
| Mass of the motor, of the reducer | about 56 kg, 26.8 kg | ORNL 2013, slide 10; ORNL 2012, slide 23 | C1 |
| Stator: outer diameter, bore, stack | 198.12, 130.96, 151.38 mm | Miller, slide 14 | C1 |
| Rotor: diameter, stack, shaft | 129.97, 151.16, 44.45 mm | Miller, slide 14 | C1 |
| Mass of the rotor, of its magnets | 16.45 kg, 1.895 kg | Miller, slide 14 | C1 |
| Air gap | 0.495 mm | half the difference of the diameters | DER |
| Magnets, per pole | one of 28.85 × 3.79 mm, two of 21.3 × 2.29 mm, about 8.35 mm long | McMaster, p. 55 and 60 | C1 |
| Number of magnets | 432: 18 rows of 3 on 8 poles | length of the rotor; the mass agrees within 1% for a density of 7.6 | DER |
| Rotor in two halves, turned by | 3.75° | angle: McMaster, p. 55; halves: photo of ORNL 2012, slide 22 | C1 |
| V of the small magnets | 127° | McMaster, p. 82 | C1 |
| Slots: from, to | 132.817 and 172.886 mm across | McMaster, p. 64 | C1 |
| Coils | 8 per phase over 6 slots, 8 turns, one layer | McMaster, p. 54, 55 and 64 | C1 |
| Order around the bore | A A −C −C B B −A −A C C −B −B | McMaster, p. 64 | C1 |
| Water jacket | about: three channels of 35 × 12.5 mm; 200, 250 and 210 mm | NREL, p. 3 | C1 |
| Reducer | 17→31, then 17→74 teeth, no planetary set | ORNL 2012, slide 23; ORNL gearing, p. 10 | C1 |
| Total ratio | 7.9377, as the teeth give | Nissan, press kit 2012 | C1 |
| Lamination thickness, supply, switching | 0.3 mm, 375 V DC, 5 kHz | ORNL 2013, slide 11 | C1 |
| Rotor position sensor | resolver, 10 stator teeth, 4 lobes | ORNL 2013, slide 10 | C1 |
| Parking lock | a 12-8 switched reluctance motor and an elliptical gear engage a wheel of the motor pinion | ORNL 2012, slide 23 | C1 |
| Distances between the shafts | 83 mm ± 3, 123 mm ± 5 | photo of ORNL gearing, p. 11, scaled on the 6207 bearing | estimated |
| Teeth: parking wheel, side gears, planets | 9 ± 1, 22 ± 5, 12 ± 4 | photo of ORNL 2012, slide 23 | estimated |
| Helix | 25° ± 8; right-hand on the motor pinion and on the ring gear | same photo | estimated |
| Angle from a pole of the rotor to the pole that pulls it, full torque | 35° of the shaft | (90 + 50) / 4, from McMaster, p. 99 | DER |
| Face widths; place of the inverter on the motor | | | NF |

**Sources.** All of rank A but one, in English, free, and they answered:
- ORNL 2012: https://www.energy.gov/sites/default/files/2014/03/f10/ape006_burress_2012_p.pdf
- ORNL 2013: https://www.energy.gov/sites/prod/files/2014/03/f13/ape006_burress_2013_o.pdf
- Miller, also ORNL, 2013: https://www.energy.gov/sites/prod/files/2014/03/f13/ape051_miller_2013_o.pdf
- ORNL gearing, § 2.6, p. 10-11: https://info.ornl.gov/sites/publications/files/Pub46325.pdf
- NREL, 2016: https://docs.nlr.gov/docs/fy16osti/64941.pdf (the old address at nrel.gov no longer answers)
- McMaster University, thesis of Rong Yang, 2016 (B): https://macsphere.mcmaster.ca/bitstream/11375/20895/2/Yang_Rong_2016December_Ph.D..pdf
- Nissan, press kit 2012: https://usa.nissannews.com/en-US/releases/us-2012-nissan-leaf-press-kit

**Where the documents disagree.** ORNL counts 20 strands of wire per turn, McMaster 15: leave the number out. McMaster writes that the coils stand 12.35 and 29.15 mm out of the laminations, but the photo of the same page, scaled on the length of the stator, shows about 23 and 53 mm. McMaster gives 1.8954 kg of magnets on p. 55 and 1.962 kg on p. 82. The gearing report cuts the ratio off at 7.93.

**Angle of the field.** McMaster, p. 99, gives the angle of the current ahead of the voltage of the magnets: 50° at full torque, 78.2° at top speed. That voltage is 90° ahead of the poles, so the field is (90 + 50) / 4 = 35° of the shaft ahead, then 42°. Page 98 adds that the iron of the rotor gives about two thirds of the torque, the magnets the rest. A study of this motor by finite elements finds the greatest torque for a current angle of about 35°: University of Danang, 2023, p. 4, table 3 (B), https://jst-ud.vn/jst-ud/article/download/8814/6049/18808 (answered). It proves no value here. Its model has another winding than the one McMaster describes, and its text says that it counts the angle from the magnets, where the torque would be at its greatest beyond 90°. Counted as usual from the direction halfway between two poles, it would make about 31° of the shaft between a pole of the rotor and the pole that pulls it.

**Colours.** See [colours.md](colours.md).

**Moving parts and links.** Rotor (electromagnetic synchronous link: rotor angle = electrical angle / 4). Two external gear pairs. Differential. Drive shafts. Parking lock.

**Classic mistake.** Showing brushes that feed the rotor, a multi-speed gearbox, or a rotor that turns slower than the field, like that of an induction motor. This rotor turns at exactly the field speed. The brushes of this reducer only ground a shaft. Another one: showing coils physically moving.

**Visitor links.** The documents above. No French A source was found.

---

### 2.4 Lawn mower engine: Honda GCV160 (vertical shaft, internal timing belt)

**Why this one.** Honda publishes the data sheet and wrote about the design itself. It was preferred to a Briggs & Stratton engine because no free official manual for those was found.

**What it teaches.** The simplest complete four-stroke: one cylinder, vertical crankshaft, air cooling, splash lubrication, ignition with no battery (magnet in the flywheel), speed held by a governor, and a timing belt inside the crankcase.

| Figure | Value | Source | Confidence |
|---|---|---|---|
| Bore × stroke | 64 × 50 mm | Honda data sheet, A | C1 |
| Displacement | 160 cm³ (calculated 160.8) | same | C1 |
| Compression ratio | 8.5:1 | same | C1 |
| Power / torque | 3.3 kW at 3,600 rpm / 9.4 Nm at 2,500 rpm | same | C1 |
| Ignition, lubrication, start | transistor magneto, splash, recoil | same | C1 |
| Mass | 10.5 kg | same | C1 |
| Valve drive | overhead cam, internal timing belt | Honda news 15 April 1997, A | C1 |
| Cam speed | half the crank speed | four-stroke principle | DER |
| Rod length, pulley teeth, valve timing, governor linkage | | | NF |

**Moving parts and links.** Slider-crank; toothed belt 2:1; cam and rocker; flywheel magneto; governor linked to the throttle (existence and type MEM, not in the sheet read); recoil starter (ratchet).

**Classic mistake.** Adding a battery and a distributor, leaving out the flywheel magnets and the governor, or drawing pushrods: this engine is overhead-cam. The newer GCV170 generation is a different, overhead-valve engine.

**Visitor links**
- Data sheet, Japanese and English, free, A: https://www.honda.co.jp/engines/pdf/GCV160.pdf (answered)
- Honda news release, 1997, English, free, A: https://global.honda/en/newsroom/worldnews/1997/p970415.html (answered)
- Honda R&D Technical Review vol. 31-2, English, free, A: compares this engine family with its successor. https://global.honda/en/technical-review/PDF/031-2/31-2_25e.pdf (answered)

---

### 2.5 Automatic gearbox: GM Turbo-Hydramatic 400 (military name 3L80), 3 speeds

**Why this one.** It served in the US Army HMMWV, so its repair manual is a US government publication. It uses the Simpson gear set, two identical planetary sets sharing one sun gear, which is about the clearest layout to explain.

**What it teaches.** Changing ratio without moving any gear; planetary sets; torque converter; one-way clutches; clutches and bands applied by oil pressure.

| Figure | Value | Source | Confidence |
|---|---|---|---|
| Ratios | 2.48 / 1.48 / 1.00, reverse 2.08 | TM 9-2320-280-34, p. 1-4, A | C1 |
| Torque converter ratio | 1.96:1 | same | C1 |
| Sun / planet / ring teeth, both sets | 39 / 21 / 81 | Ate Up With Motor, C | C2, but corroborated: 39 + 2×21 = 81, and the teeth give 2.481, 1.481 and 2.077, equal to the Army figures |
| Contents | 3-element converter, 3 multi-disc clutches, 2 roller clutches, 2 bands | Buick 1975 service manual, sect. 7D, p. 7D-1 and 7D-2, A, cite only | C1 |
| Faced plates | forward 5, direct 5, intermediate 3 | same, p. 7D-67 | C1 |
| Planets per carrier | 4, both sets | TM 9-2320-289-34P, p. 74-1, items 26 and 33, A | C1 |
| Steel plates | forward 4 flat and 1 waved, direct 5 flat, intermediate 2 flat and 1 waved | same, p. 73-1; TM 9-2320-289-34, p. 5-84, 5-94 and 5-106, A | C1 |
| Needles in each planet | 18 | TM 9-2320-289-34, p. 5-117, A | C1 |
| Size of the faced plates | outside 5.895 in, 42 teeth (forward and direct); outside 6.56 in, 47 teeth (intermediate) | Raybestos Powertrain, *Automatic Transmission Parts Catalog*, file dated 7 December 2021, p. 170, A: https://global-uploads.webflow.com/5c5b471f76e86765efb73e1b/61b108204047bb415d557601_2021.12.07%20RPT%20Catalog%20without%20images.pdf (answered). Replacement plates, listed under GM numbers 8655619 and 8623151, which are those of the Army's list | C1 |

**Speed equations to animate** (S = 39, R = 81): 1st = 2 + S/R; 2nd = 1 + S/R; 3rd = 1; reverse = −R/S (DER; same formulas in the C source).

**Clutch and band table**

| Gear | Forward clutch | Intermediate clutch | Direct clutch | Rear band | Front band | One-way clutch holding | Confidence |
|---|---|---|---|---|---|---|---|
| Drive, 1st | on | | | | | low (rear) | C2 |
| Drive, 2nd | on | on | | | | intermediate | C2 |
| Drive, 3rd | on | on | on | | | none | C2 |
| 2nd held (L2) | on | on | | | on | | C2 (the source says the band works only when a lower range is selected) |
| 1st held (L1) | on | | | on | | | MEM |
| Reverse | | | on | on | | | MEM |

**Published since then (28 December 2026).** The chart now has a rank A document. GM patent US 3,321,056 (Winchell and others, filed on 12 December 1963) tells gear by gear, in columns 5 and 6, which clutch, disc brake, band and one-way brake holds, for drive range, low range and reverse. It agrees with every row above, except for the front band in Drive, 2nd (see below). It is prose, not a printed table. Its figure 1a is a lengthwise half-section of the whole gearbox, with the governor and the 1-2 shift valve; the 2-3 valve is in figure 1b.

- **What links the patent to this gearbox.** Its text does not say "Turbo Hydra-Matic 400". The Buick manual (p. 7D-1 and 7D-2) and the Army manuals show the same elements in the same order. Its one-way brakes are drawn with a sprag for second gear; the Buick and CUCV gearboxes have rollers (TM 9-2320-289-34, p. 5-93), the HMMWV has a sprag (TM 9-2320-280-34, p. 17-26). The ratios come from the HMMWV manual: those of the CUCV do not print them.
- **The front band.** The patent also applies it in second gear of drive range. The Buick fault table (p. 7D-11) only blames it for a lack of engine braking in L2, as the C source says.
- **The exact variant.** US Army trucks of the M1008 series (CUCV): "GM THM 400", three-element converter (TM 9-2320-289-20, p. 1-9 and 1-12). Its diesel engine has a vacuum pump for the shift signals. TM 9-2320-289-34, p. 5-20 to 5-130, draws every inner part while it is taken apart; TM 9-2320-289-34P, p. 73 to 79, gives exploded views with quantities. Same address as TM 9-2320-280-34 below.
- **Still not found**: the speed of the turbine at a given moment, any size of the wheels, the helix, the size of the converter.

The C2 rows come from the Ate Up With Motor article, and the MEM rows are now settled by the patent. **TM 9-8000 p. 23-8 does print an official chart, but for a different Simpson gearbox** (two clutches, two bands, one overrunning clutch; approximate ratios 2.45 and 2.2). Do not copy that chart onto the THM400. The tooth counts only rest on a C source: the site gives them as estimated.

**Moving parts and links.** Torque converter (hydrodynamic). Two planetary sets. Multi-disc clutches. Band brakes. One-way clutches. Hydraulic pistons.

**Classic mistake.** Showing gears sliding or meshing at each shift. All gears stay in mesh; only what is held or driven changes. Second mistake: leaving out the one-way clutches, which make the 1-2 shift possible by engaging a single element.

**Visitor links**
- TM 9-8000 § 23-10, p. 23-8 to 23-11 (address in 2.1): Simpson power flow gear by gear, with chart. English, free, A. One-way clutches: p. 23-5; band: p. 23-4; torque converter: p. 21-15 to 21-17.
- TM 9-2320-280-34, US Army, English, free, A, ch. 17: https://archive.org/details/0000-00-00-00-us-military-vehicle-manuals-unclassified-and-or-declassified (answered; large collection, name the file "TM 9-2320-280-34")
- Ate Up With Motor, *Secrets of the Simpson Gearset*, 2017, English, free, C: https://ateupwithmotor.com/terms-technology-definitions/simpson-gearset/view-all/ (answered)

---

### 2.6 Ferrari engine: 308 Quattrovalvole, 90° V8

**Why this one.** The FIA publishes the homologation form Ferrari filed, in French and Italian, for free. It gives the rod length, which is usually the missing number. For a modern road car, it is the best-documented engine in this report.

**What it teaches.** Two banks sharing one crankshaft; four camshafts; four valves per cylinder; a flat-plane crankshaft.

Source F = FIA/FISA homologation form B-241, valid 1 April 1983: https://historicdb.fia.com/sites/default/files/car_attachment/1601078401/homologation_form_number_241_group_b.pdf (answered, A). Source M = Ferrari, *308 Quattrovalvole* owner's manual, Italian/French/English, pp. 10-12 (A, cite only).

| Figure | Value | Source | Confidence |
|---|---|---|---|
| Bore × stroke | 81 × 71 mm | F p. 3, items 314 and 316 | C1 |
| Displacement | 2,926.9 cm³ (calculated 2,926.9) | F p. 2 | C1 |
| **Rod length, centre to centre** | **137 mm ± 0.1** | F p. 3, item 318d, checked by eye on the scan | C1 |
| Rod / crank radius | 137 / 35.5 = 3.86 | | DER |
| Big-end bore without shells; journals | 47.1 mm; 63.0 mm, 5 bearings | F p. 3 | C1 |
| Valve lift | 7.9 mm intake and exhaust, at 0.5 mm clearance | F p. 4 | C1 |
| Valve head diameter | intake 29 mm, exhaust 26 mm, 2 + 2 per cylinder | F pp. 4-5 | C1 |
| Valve timing | intake opens 16° before TDC, closes 48° after BDC; exhaust opens 54° before BDC, closes 10° after TDC | M | C1 |
| Firing order | 1-5-3-7-4-8-2-6 (cylinders 1-4 on the right bank, 5-8 on the left) | M p. 11, checked by eye | C1 |
| Compression, power | 9.2:1, 176.5 kW at 7,000 rpm | M | C1 |
| Camshaft drive | toothed belts, direct tappets | F p. 4 | C1 |
| Crankshaft plane | flat, throws at 180° | see below | DER |
| Gears | 40/13, 36/17, 32/21, 28/25, 24/29; reverse 38/13; final 65/17; transfer 1.111 | F pp. 6-7 | C1 (first of two gear sets on the form) |
| Rod width; rod journal, diameter and width | 20.85 to 20.90; 43.619 to 43.637, 42 mm | W p. B18 | C1 |
| Pin of the piston, 0.8 mm off its middle; seat of a liner in the block | 18.494 to 18.500; 87 mm, recess of 93 × 8 mm | W p. B15 and B3 | C1 |
| Materials | caps of the main bearings in light alloy, flywheel in cast iron, wet liners | F p. 3 | C1 |
| Lean of the valves from the cylinder | inlet 15°, exhaust 18°30′ | W p. B23 | C1 |
| Head, from the gasket to the plane of the camshafts | 120.10 to 120.20 mm | W p. B23 | C1 |
| Teeth of the pulleys, the gears and the belts; distance between bores; height of the piston above its pin | measured, see below | W, U | estimated |
| Valve angle | **33°30′** in both manuals, 46° on the form | U p. 65; W p. B23; F p. 10 | C1, the form disagrees |
| Drive of the camshafts | two belts, each driven by a gear that the crankshaft turns | U p. 65 | C1 |
| Cylinders on each journal, from the belts | 1-8, 2-7, 3-6, 4-5 | U p. 71, fig. 63 | C1 |

**American manual.** Source U = Ferrari, *308 quattrovalvole, owner's manual, U.S. version, 1983 models*, English and Italian (A, cite only), opened on 28 December 2026. Same bore, stroke, bank angle, firing order (p. 14 and 71) and inlet timing (p. 13 and 66). Its exhaust opens 50° before BDC and closes 14° after TDC, its compression ratio is 8.6 and its power 169 kW: do not mix the two versions. The timing is set with a clearance of 0.5 mm; a cold engine runs with 0.20 to 0.25 mm at the inlet and 0.35 to 0.40 mm at the exhaust (p. 14).

**Workshop manual.** Source W = Ferrari, *308 quattrovalvole / 328 GTB – 328 GTS, workshop manual*, Cat. 550/89, in four languages (A, cite only), opened on 28 December 2026. It covers the European version, F 105 A: compression 9.2, 176.5 kW at 7,000 rpm, 259.9 Nm at 5,000 rpm (p. B1 and B2), and the four angles of the timing (p. B41). They match source M. Its scale drawings are the best found: cross section p. B1, longitudinal section p. B2, crankshaft p. B10, head p. B23, camshaft p. B29.

**Where the manual contradicts itself.** Its drawings show three rings on a piston (W p. B2, B15 and B18), its table lists four (p. B16). Running clearance of a cold engine at the exhaust: 0.30 to 0.35 mm in the text (W p. B30 and B32), 0.35 to 0.40 mm on its fig. 27 and in U p. 14 and 66.

**Measured on the drawings of W and U**, at the scale of the stroke and the bore: 94 mm between bores, block face 208 mm from the crankshaft, crown of the piston 31 mm above its pin. On the drawing of the belts (U p. 65, fig. 57): 20 teeth on the pulleys that drive, about 30 on the camshafts, 9.5 mm between two teeth, which gives belts of 96 teeth. A forum (C) says 27 teeth on the gear of the crankshaft and 36 on the two others: with 20 and 30, the camshafts turn at half speed, as they must.

**Valve angle.** The section of p. 64 shows about 33° between the two stems, as the text of the manual. The 46° of the form may measure something else.

**Trap.** The left bank is numbered from the other end: cylinder 1 faces cylinder 8, not 5. The motion does not show the mistake, since the crankshaft is flat.

**Crank derivation.** The firing order strictly alternates right and left banks, and each bank fires 1-3-4-2 at equal 180° intervals, exactly like an in-line four. That needs throws at 180°. Fig. 63 of source U draws it that way. No opened A document states it in words, so say "calculated from the firing order".

The earlier two-valve 308 GTB (FIA form 648) has a dry sump. The Quattrovalvole form says wet sump with one pump. Do not mix the two.

**Moving parts and links.** Eight slider-cranks, two rods per crankpin; two gears from the crankshaft, each with its toothed belt; cams on bucket tappets; gears; clutch.

**To draw it.** The sections of source W, p. B1 and B2, and the layout of the belts in source U, p. 65; the engine is photographed on F p. 11 and 12.

**Classic mistake.** Using an American cross-plane crankshaft (throws at 90°) and its sound for a Ferrari V8.

**Visitor links**
- FIA form 241 (above), **French** and Italian, free, A; record page: https://historicdb.fia.com/node/99533 (answered)
- Ferrari's model page, French or English, free, A: https://www.ferrari.com/fr-FR/auto/308-gtb-quattrovalvole. It answered once and confirmed 81 × 71 mm, belts and wet sump, then returned 403 to later automated checks. Test it in a browser.

---

### 2.7 Motorcycle engine: Harley-Davidson WLA 45 (1942-1945)

**Why this one.** Its War Department manual is public domain and on Project Gutenberg, so text **and illustrations** can be reused.

**What it teaches.** A narrow V-twin with both rods on one crankpin, hence uneven firing; side valves; dry sump; separate gearbox; chain drive. Everything between crankshaft and rear wheel is visible.

| Figure | Value | Source | Confidence |
|---|---|---|---|
| Bore × stroke | 2-3/4 × 3-13/16 in (69.85 × 96.84 mm) | TM 9-879, 1943, A | C1 |
| Displacement, compression | 45.12 cu in, 5.0:1 (bore and stroke give 45.29) | same | C1 |
| Sprockets: engine / countershaft / rear | 31 / 17 / 41 teeth | same | C1 |
| Overall ratio in high | 4.59:1 | same | C1 |
| Clutch sprocket | 59 teeth (4.59 × 31 × 17 / 41 = 59.0) | | DER |
| Engine rotation | counterclockwise seen from the left (chain) side | same | C1 |
| Tappet clearance | intake 0.004-0.005 in, exhaust 0.006-0.007 in | same | C1 |
| Bank angle | 45° | National Motorcycle Museum pages on the sister WLD and WL, B | C1 for the family |
| Firing intervals | 315° / 405°, if both rods share one crankpin | | DER; the shared crankpin itself is MEM |
| Rod length, gearbox teeth, valve timing | | | NF |

**Trap.** In the manual, "V-45″" means 45 **cubic inches**, not 45 degrees. The two numbers are equal by coincidence. Cite the museum for the angle.

**Moving parts and links.** Two slider-cranks on a shared crankpin; gear-driven side-valve cams; oil pumps; primary chain; clutch; gearbox; rear chain.

**Classic mistake.** Evenly spaced firing, or one crankpin per cylinder.

**Visitor links**
- TM 9-879, War Department, 1943, English, free, public domain, A: https://www.gutenberg.org/ebooks/51058 (answered); scan: https://archive.org/details/TM9-879 (answered). Data in § 4 and in the engine section.
- National Motorcycle Museum, 1942 WLD, English, free, B: https://nationalmcmuseum.org/2016/04/02/1942-harley-davidson-wld/ (answered)
- FAA powerplant handbook ch. 1, p. 1-9: fork-and-blade rods (address in 2.9).

The Ordnance maintenance manual TM 9-1879 should hold the missing dimensions. No free scan was found.

---

### 2.8 Renault Twingo engine: D7F, 1,149 cm³

**Not ready.** The existence of the engine and its displacement are confirmed by the Renault Twingo handbook (engine table p. 200, read through a manual-hosting site). Everything else found is rank C.

| Figure | Value | Confidence |
|---|---|---|
| Displacement | 1,149 cm³ | C1 (Renault handbook) |
| Bore × stroke | 69 × 76.8 mm (calculated 1,148.7 cm³, consistent) | C2: https://www.auto-abc.eu/Renault-Twingo/v12489-2007 (answered) |
| Compression ratio | 9.5 or 9.6, sources differ | C2 |
| Layout | single overhead cam, belt, 8 valves, rockers | C2 |
| Firing order | 1-3-4-2 | C2: one Renault forum, seen in a search extract |
| Rod length, valve timing, pulley teeth, lift | | NF |

**What it would teach.** The ordinary modern small car engine: belt-driven overhead cam, transverse mounting. It reuses almost all of the Volkswagen engine's animation work, so it is cheap once sourced.

**How to unblock it.** Buy or borrow the Renault engine workshop manual covering the D7F, or measure a scrap engine and publish the measurements with photographs, which would make the site itself the primary source.

**Classic mistake.** Presenting the 16-valve D4F as the D7F: both are 1,149 cm³.

**Visitor link.** None of rank A or B found.

---

### 2.9 Aircraft piston engine: Continental R975-C4, 9-cylinder radial

**Why this one.** A 272-page public-domain Ordnance manual with cutaway drawings and tolerances. **Say clearly that this is the tank version** of the Wright Whirlwind aircraft engine: no propeller. That the design derives from the Whirlwind is MEM: find a source before publishing it.

**What it teaches.** Nine pistons on one crankpin through a master rod; a cam ring instead of a camshaft; an odd number of cylinders for even firing.

| Figure | Value | Source | Confidence |
|---|---|---|---|
| Bore × stroke | 5.00 × 5.50 in | TM 9-1725 pp. 27-28, A | C1 |
| Displacement | 973 cu in (calculated 971.9) | same | C1 |
| Compression, power | 5.7:1, 485 bhp at 2,400 rpm | same | C1 |
| Firing order | 1-3-5-7-9-2-4-6-8 | same | C1 |
| Firing interval / cylinder spacing | 80° / 40° | FAA ch. 1 | C1 |
| Valve timing | intake opens 8° before TDC, closes 34° after BDC; exhaust opens 56° before BDC, closes 19° after TDC | TM 9-1725 | C1 |
| Rods | master rod in cylinder 1, eight articulated rods | TM 9-1725 pp. 13-14, fig. 7 | C1 |
| Magnetos | 1.125 × crank speed | same | C1 |
| Cam ring | probably 5 lobes at 1/10 crank speed, same direction as the crank | inferred from the external gear drive and FAA fig. 1-27 | DER: verify on a photograph |
| Master rod length, knuckle pin radius | | | NF |

**Moving parts and links.** Master rod (true slider-crank) and eight articulated rods whose motion differs slightly from it; cam ring; roller tappets, pushrods, rockers; supercharger gear train.

**Classic mistake.** Attaching all nine rods to the crankpin itself, or confusing a radial (fixed cylinders) with a rotary (cylinders turn). Nine identical piston motions is also wrong: see FAA p. 1-10 on knuckle pins.

**Visitor links**
- TM 9-1725, English, free, public domain, A: https://archive.org/details/TM9-1725 (answered)
- FAA-H-8083-32B, ch. 1, English, free, A: rods p. 1-9 and 1-10, cam rings p. 1-18 to 1-20. https://www.faa.gov/sites/faa.gov/files/03_amtp_ch1.pdf (answered)

---

### 2.10 Locomotive: Pennsylvania Railroad class K4s, 4-6-2 steam

**Why steam, and why this one.** A diesel-electric locomotive mostly repeats an engine and electric motors. Steam adds five new links. The K4s has fully dimensioned drawings in the *Locomotive Dictionary* of 1916, marked "Not in copyright" on archive.org. The French SNCF 141 R was the natural candidate, but only rank C technical sources were found for it.

**What it teaches.** Steam pushing both sides of a piston; crosshead; coupling rods; Walschaerts valve gear, which both times the steam and reverses the engine.

Source D = *Locomotive Dictionary*, Simmons-Boardman, 1916, B: https://archive.org/details/locomotivedictio00amer (answered). All D figures were read by eye on the drawings.

| Figure | Value | Source | Confidence |
|---|---|---|---|
| Side rods, pin to pin | 6 ft 11 in + 6 ft 11 in | D fig. 885, p. 440 | C1 |
| Pin bores in side rods | main 9 in, front and rear 6 in | same | C1 |
| Eccentric rod | 4 ft 5 in | D fig. 720, p. 402, part 3 | C1 |
| Radius rod | 7 ft 4-7/8 in total, 14 in + 6 ft 2-7/8 in | same, part 1 | C1 |
| Link slot radius | 7 ft 4-7/8 in, equal to the radius rod, as the principle requires | same | C1 |
| Link foot | 18-1/4 in from the pivot, offset 6-1/2 in | same | C1 |
| Combination lever | arms 3-1/2 in and 2 ft 3 in | same, part 7 | C1 |
| Union link | 14-1/32 in | same, part 8 (role inferred from shape) | C1 for length |
| Piston valve | 12 in diameter, 2 ft 6-3/4 in long | D fig. 670, p. 386 | C1 |
| Crosshead | shoe 24 in long | D fig. 849, p. 431 | C1 |
| Cylinders, wheels, pressure | 27 × 28 in, 80 in, 205 psi | encyclopaedia and locomotive sites | C2 |
| Phase between left and right sides | 90° | | MEM; find the page in one of the books below |
| Main rod length, eccentric throw, lap, lead, travel | | | NF |

Fig. 720 does not name the parts; names above follow from shape and from the general Walschaerts descriptions. Which pin of the combination lever takes the valve rod decides the lap + lead (1.6 or 1.8 in by calculation), so check it on an assembly view before animating.

**Moving parts and links.** Double-acting piston; crosshead slider-crank; coupling rods (parallelogram); eccentric crank, oscillating link, radius rod, combination lever (multi-bar linkage); piston valve.

**Classic mistake.** Steam pushing one side only; left and right sides in step, which would leave the engine stuck at dead centre; valve gear drawn as decoration that does not move the valve correctly.

**Visitor links**
- *Locomotive Dictionary* p. 402, direct page image: https://archive.org/download/locomotivedictio00amer/page/n409_w1376.jpg (answered). Page numbering: image number = printed page + 7.
- Baldwin Locomotive Works, *Walschaerts Valve Gear*, English, free, A: https://archive.org/details/baldwinlocomotivbald (answered)
- W. W. Wood, *The Walschaert Locomotive Valve Gear*, 1907, English, free, B: https://archive.org/details/walschaertlocom01woodgoog (answered)
- M. Demoulin, *La locomotive actuelle*, 1906, **French**, free, B: https://archive.org/details/lalocomotiveact00demogoog (answered)
- J. Morandière, *Étude sur le système de distribution dit Système Walschaerts*, 1867, **French**, free, B: https://archive.org/details/etudesurlesystem00mora (page answered; text not read)

---

### 2.11 Aircraft turbine: General Electric J85-GE-13 / -17A turbojet

**Why this one.** Small, one shaft, no reduction gear, studied in several public NASA reports, and shown cut open by the Smithsonian. A turbofan or turboprop adds a second shaft or a gearbox: a good later extension.

**What it teaches.** Continuous combustion with nothing going back and forth; blades that turn and blades that do not; the turbine driving the compressor.

| Figure | Value | Source | Confidence |
|---|---|---|---|
| Layout | one shaft, 8-stage axial compressor, annular combustor, 2-stage turbine | Smithsonian (B), NASA (A) | C1 |
| Rated speed | 16,500 rpm | both | C1 |
| Blade rows in compressor | 18: inlet guide vanes, 8 rotors, 8 stators, outlet guide vanes | NASA CR-134978 | C1 |
| Variable parts | inlet guide vanes, interstage bleeds | same | C1 |
| Thrust, mass (-17A) | 12,680 N, 181 kg | Smithsonian | C1 |
| Size (-17A) | 114.3 × 66 × 58.4 cm | Smithsonian | C1 |
| Blades per row | | | NF |
| Pressure ratio | about 7 | | MEM |

The NASA figures concern the -13 version, the Smithsonian ones the -17A. Label each. The J85-21 has nine stages: do not mix it in.

**Moving parts and links.** One rigid rotor (continuous rotation); gas flow through alternating fixed and moving rows; variable vanes on a linkage.

**Classic mistake.** Turning the stator blades, or turning compressor and turbine at different speeds on a single-shaft engine. An invented blade count should be labelled "simplified".

**Visitor links**
- Smithsonian National Air and Space Museum, cutaway J85, English, free, B: https://airandspace.si.edu/collection-objects/turbojet-engine-cutaway-general-electric-j85-ge-17a/nasm_A19800072000 (answered)
- NASA CR-134978, English, free, A, § 3.1.1, fig. 1 and table 1: https://ntrs.nasa.gov/api/citations/19760015112/downloads/19760015112.pdf (answered)
- NASA NTRS 19760006008, English, free, A: https://ntrs.nasa.gov/api/citations/19760006008/downloads/19760006008.pdf (answered)
- NASA Glenn, turbojet page, English, free, A: https://www.grc.nasa.gov/www/k-12/airplane/aturbj.html (address answered; content not read)

---

### 2.12 Boat engine: Wärtsilä RTA96C, two-stroke crosshead diesel

**Why this one.** A small inboard repeats a car engine. A large ship's engine is a different machine, and the manufacturer's technology review describes this one in detail.

**What it teaches.** Two-stroke cycle; piston rod and crosshead; ports uncovered by the piston at the bottom and one exhaust valve at the top; around 100 rpm.

| Figure | Value | Source | Confidence |
|---|---|---|---|
| Bore × stroke | 960 × 2,500 mm | Wärtsilä review p. 5, A | C1 |
| Speed | 92-102 rpm | same | C1 |
| Power per cylinder | 6,030 kW | same | C1 |
| Mean piston speed at 102 rpm | 8.5 m/s | 2 × 2.5 × 102 / 60 | DER |
| Gas exchange | inlet ports low in the cylinder, one central exhaust valve | same p. 18 | C1 |
| Running gear | piston rod through a gland, crosshead with guide shoes | same pp. 14-15 | C1 |
| Valve drive | camshaft on the RTA96C, common rail on the RT-flex96C | same pp. 8, 11 | C1 |
| Dates | December 1994; RT-flex 2003 | same p. 4 | C1 |
| Rod length, firing order, port height, valve timing | | | NF |

**Classic mistake.** Four strokes, a car-type piston swinging directly on the rod, or intake valves. There are none.

**Visitor links**
- Wärtsilä, *RT-flex96C and RTA96C engine technology review*, English, free, A: no link, since the copy found is hosted by an enthusiast site without a known permission
- WinGD X62-1.2 data sheet, English, free, A, a current engine of the same type (620 × 2,658 mm): https://wingd.com/media/hoyldbfd/x62-1-2_20260402_1535.pdf (answered)
- MAN Energy Solutions (now Everllence), ME engine description, English, free, A: https://man-es.com/applications/projectguides/2stroke/content/199078584.pdf (answered)
- NAVPERS 16178, US Navy, 1945, English, free, public domain, A, § 7-10 p. 44, fig. 7-15: crossheads. https://archive.org/details/NAVPERS16178 (answered)

---

### 2.13 Formula 1: Honda RA168E (1988, McLaren MP4/4)

**Why this one.** Honda's engineers published it, with a data table and a cross-section, in their own technical review and at SAE. Retired F1 engines are rarely documented by their makers at this level.

**What it teaches.** Turbocharging, high boost, and design under a fuel limit.

| Figure | Value | Confidence |
|---|---|---|
| Layout | 80° V6, twin turbo | C1 |
| Bore × stroke | 79.0 × 50.8 mm, 1,494 cm³ (calculated 1,494.0) | C1 |
| Compression ratio | 9.4 | C1 |
| Mass | 146 kg | C1 |
| Valve included angle | 32° | C1 |
| Power at 2.5 bar boost | 504 kW (685 PS), measured at 12,500 rpm | C1 |
| Peak cylinder pressure | 16.7 MPa | C1 |
| Block, fuel | ductile iron; 84 % toluene | C1 |
| Rod length, firing order, crank throws, camshaft drive | | NF |

Source: Honda R&D Technical Review vol. 1, 1989, pp. 1-8, table 2, fig. 1 p. 2, A. The table was read by OCR on a Japanese page.

**The present hybrid power unit: what can be said.** Source: FIA, *2026 Formula 1 Regulations, Section C, issue 21, 19 October 2026*, A, free.

*With a source:* four-stroke, 1,600 cm³, 90° V6, two inlet and two exhaust valves per cylinder, three rod journals (C5.1); fuel energy flow at most 3,000 MJ/h (C5.2.3); electric motor at most 350 kW (C5.2.7) and 60,000 rpm (C5.18.5); bore 80 mm ± 0.1 (C5.4.1); bore spacing 101 ± 2 mm; compression at most 16.0 (C5.4.3). The stroke follows: about 53.05 mm (DER).

*Without a source, so not to be stated:* real power, combustion chamber and prechamber shape, rod length, firing order, valve lift, internal turbocharger design, or any team's actual values. A text search of the 2026 rules did not find the exhaust heat motor (MGU-H) used in earlier years.

**Classic mistake.** Modelling "an F1 engine" that mixes periods, or presenting legal limits as measured values.

**Visitor links**
- Honda R&D paper, Japanese with English abstract, free, A: https://global.honda/jp/technical-review/PDF/001/001_1.pdf ; stable address https://doi.org/10.69239/hondatechnicalreview.1989_1_1 (both answered)
- SAE 890877, English, paid, A: https://saemobilus.sae.org/papers/honda-formula-one-turbo-charged-v-6-15l-engine-890877 (page answered; paper not read)
- FIA 2026 technical rules, English, free, A: https://www.fia.com/system/files/documents/fia_2026_f1_regulations_-_section_c_technical_-_iss_21_-_2026-10-19.pdf (answered; issues are replaced often, so record the issue number)

### 2.14 Modern Volkswagen engine: EA211 1.4 TSI, code CNLA (Jetta Hybrid, North America, 2013-2014)

**Why this one.** It is the direct descendant of the first engine of the site: four cylinders in line and a toothed belt. Of the EA211 codes searched, only the CNLA has a published valve timing diagram.

**What it teaches.** Four valves per cylinder, variable timing, direct injection, turbocharging, an exhaust manifold cast into the head. The comparison with the DX is in `first-engine.md`, section 8.

| Figure | Value | Source | Confidence |
|---|---|---|---|
| Code and period | CNLA, built from 07/2012 | Spec book p. 18 | C1 |
| Displacement, bore × stroke | 1,395 cm³, 74.5 × 80.0 mm | Spec book p. 18 | C1 |
| Compression ratio | 10.5 | Spec book p. 18 | C1 |
| Firing order | 1-3-4-2 | Spec book p. 18 | C1 |
| Rod journal | 48.00 mm (−0.022 / −0.042) | Spec book p. 31 | C1 |
| Piston diameter | 74.42 mm, without coating | Spec book p. 31 | C1 |
| Valves: head Ø, stem Ø, length | inlet 28.5, 4.973, 110.25 mm; exhaust 25.0, 4.963, 110.09 mm | Spec book p. 42 | C1 |
| Valve angle | inlet 21°, exhaust 22.4° | SSP 820333 p. 11 | C1 |
| Valve lift | 9 mm, inlet and exhaust | SSP 820333 p. 14 | C1 |
| Phasing range | inlet 50°, exhaust 40° of crankshaft | SSP 820333 p. 12 | C1 |
| Inlet opens / closes, basic position | 22° after TDC / 36° after BDC | SSP 820333 p. 14 | C1 |
| Exhaust opens / closes, basic position | 25° before BDC / 25° before TDC | SSP 820333 p. 14 | C1 |
| Lift at which these angles are taken | | | NF |
| Timing belt | 163 teeth, 20 mm wide | febi 47890, C | C2 |
| Belt ratio | 2 : 1, as a four-stroke requires | | DER |
| Sprocket teeth | | | NF |
| **Rod length** | one maker sells both 140 and 144 mm for this family | FCP Engineering, C | **NF** |

Spec book: Volkswagen of America, *Jetta Hybrid Quick Reference Specification Book*, February 2014, A. SSP 820333: Volkswagen of America, *The 1.4L EA211 Gasoline Engine*, February 2014, A by origin; read on a third-party site, so cite the title only.

**Moving parts and links.** Crank, rod and piston (slider-crank). Belt with three toothed wheels, a tensioner and a guide pulley. Two camshafts with vane adjusters. Roller cam followers. Oil pump on its own chain from the crankshaft. Coolant pump on its own belt from the exhaust camshaft.

**Classic mistake.** Mixing codes. The Audi CUKB has the same bore and stroke but a compression ratio of 10.0, not 10.5 (Audi SSP 920253, p. 3).

**Not ready to model.** The piston motion needs the rod length. What was searched, and two papers that may hold it, are in `first-engine.md`, section 8.

**Visitor links**
- Jetta Hybrid specification book, English, free, A: https://static.nhtsa.gov/odi/tsbs/2014/MC-10074000-2280.pdf (answered)
- Audi SSP 920253, for the related CUKB, English, free, A: https://static.nhtsa.gov/odi/tsbs/2015/MC-10124696-9999.pdf (answered); p. 8 shows the belt and the oil pump chain

---

### 2.15 Modern V8: Audi 4.0 TFSI, EA825, code CXYA (Audi A8, 2020)

**Conclusion.** Good enough to move and to draw. Audi's own course is free on the site of the US road-safety agency. It gives both firing orders, the drive of the camshafts and how four cylinders are shut off. It does not give the rod length, the valve timing or the valve lift: these are estimated below.

**Trap: the cylinder spacing of the course is wrong.** Page 7 says 82.0 mm for a bore of 86.0 mm. The cylinders would run into each other, and p. 8 and 61 show a wall between them. Measured there: 93 mm.

**What it teaches.** Two turbochargers between the banks; four camshafts driven by a gear and two chains, each with its own adjuster; four cylinders shut off at low load by sliding cams; a crankshaft shaped as a cross, unlike that of the Ferrari.

Source K = Audi of America, eSelf-Study Program 920493, *The Audi 4.0l V8 TFSI engine from the EA825 series*, February 2020: https://static.nhtsa.gov/odi/tsbs/2020/MC-10172005-0001.pdf (answered, A).

| Figure | Value | Source | Confidence |
|---|---|---|---|
| Bore × stroke, displacement | 86.0 × 86.0 mm, 3,996 cm³ | K p. 7 | C1 |
| Bank angle, compression | 90°, 11.0 | K p. 7 | C1 |
| Power, torque | 338 kW at 5,500 rpm; 660 Nm from 1,850 to 4,500 rpm | K p. 7 | C1 |
| Highest charge pressure | 2.2 bar absolute | K p. 7 | C1 |
| Weight | engine 231 kg; block with its bearing covers and bolts 39.1 kg | K p. 7 and 8 | C1 |
| Firing order | 1-3-7-2-6-5-4-8; on four cylinders 1-7-6-4 | K p. 7 and 26 | C1 |
| Cylinders on each journal, from the front | 1-5, 2-6, 3-7, 4-8 | K p. 12 (text), p. 26 (numbers) | C1 |
| Shape of the crankshaft | a cross: journals 1 and 4 opposite, 2 and 3 opposite, at right angles | from the firing order; seen on K p. 13 | DER |
| Direction of rotation | from the right bank (1 to 4) to the left bank; the camshafts turn the other way | from the firing order; arrows of K p. 31 | DER |
| Rod bearing, piston pin, offset of the pin | 22.3 mm wide; 22 mm; 0.5 mm | K p. 15 and 16 | C1 |
| Camshaft adjustment | 50° of crankshaft, on all four; at rest, inlet late and exhaust early | K p. 29 and 30 | C1 |
| Four-cylinder running | from 85 to 220 Nm depending on the speed, not in gears 1 to 3, 300 s at most | K p. 27 | C1 |
| Oil pump chain | 31 teeth on the crankshaft, 32 on the pump | K p. 48 | C1 |
| Coating of the cylinders | iron, about 0.15 mm | K p. 9 | C1 |
| Cylinder spacing | 93 mm ± 1.5, not the 82 mm of p. 7 | measured on K p. 8 and 61 | estimated |
| Rod length | 155 mm ± 4 | measured on K p. 15 | estimated |
| Valve lift | 10 mm ± 1.5 | another Audi engine, below | estimated |
| Valve timing at rest | inlet opens 5° after TDC, closes 67° after BDC; exhaust opens 66° before BDC, closes 1° after TDC; all ± 20° | another Audi engine, below | estimated |
| Teeth: camshaft sprockets, intermediate gear | 38 (± 1), 73 (± 1) | counted on K p. 30 and 34 | estimated |
| Teeth: gear of the crankshaft, sprockets of the intermediate gear | 73 (± 2), 19 (± 1) | below | estimated |
| Main bearings, journals, valves, valve angle, turbochargers, chain pitch | | | NF |

**Rod length.** On the section of p. 15, the red lines of the two bores give the scale, 1.22 to 1.23 pixels per millimetre. The two pins and the crankshaft then give 155 mm; two other readings of the same figure gave 154.7 and 156 mm. A maker of tuning parts, BAR-TEK (C), lists rods of "155 x 22 mm" for this engine, code CXYA included: https://www.bar-tek.com/detail/019c326445ea72cd9c63a73b3f6274e3 (answered).

**Cylinder spacing.** The edges of the four bores, along their row, fit a view in perspective when they are 93.7 mm apart (p. 61) or 92.4 mm (p. 8). A specialist site (C) gives 93 mm for the V6 EA839, from which this engine comes (K p. 5): https://motor-car.net/vw-engines/item/20039-vw-ea839 (answered).

**Valves.** Audi draws the lift of another engine of the time, the 2.5 TFSI EA855 EVO, in its course 920273, p. 13 (A): inlet 195° and 10.7 mm, exhaust 200° or 270° and 10 mm. Its adjusters rest at the same ends. On that figure, the inlet peaks about 126° after TDC and the exhaust of 200° about 122° before it. The angles count from about 1 mm of lift; a smooth curve that has them leaves the seat about 24° earlier. https://static.nhtsa.gov/odi/tsbs/2017/MC-10127901-9999.pdf (answered)

**Drive of the camshafts.** The camshafts have to turn at half speed. With 38 teeth on the camshafts and 73 on the intermediate gear, 73 teeth on the crankshaft and 19 on the sprockets do it exactly. The visible teeth of both agree: 70 to 72 by their pitch on the figure of p. 13, about 20 on that of p. 34. The camshaft sprockets are not round but slightly three-sided (K p. 32), by about 1% of their radius on the figure of p. 30.

**Not explained.** The section of p. 15 is seen from the front and calls the inner side of the right bank its pressure side. The direction of rotation says the outer side. Do not draw the offset of the pin before this is understood: it is 0.5 mm.

**Relatives, not the same engine.** Porsche's page on the V8 of the Panamera Turbo confirms the bore, the stroke, the 50° and the cylinders that are shut off, up to 250 Nm (A): https://newsroom.porsche.com/en/company/porsche-new-v8-petrol-engines-dynamic-efficiency-12694.html (answered). Porsche's slides on the engines of the Cayenne show the same family, without a dimension of the V8 to draw from (A): https://newsroom.porsche.com/dam/jcr:7962da75-6724-48ee-b1ca-489e3622ef9e/Cayenne_Tech_Powertrain_EN.pdf (answered). The previous Audi 4.0 (EA824) has 84.5 × 89.0 mm, rod journals of 54 mm and inlet valves of 33.85 mm (Audi A8 specification book, March 2013, p. 82, 90 and 92, A): https://static.nhtsa.gov/odi/tsbs/2013/MC-10123813-9999.pdf (answered). It is a guide for proportions only.

**Searched without success.** The course 920173 on the V6 EA839, to which K refers for the adjusters and the oil pump; a specification book of the A8 after 2018; the papers of Porsche and Audi on this engine.

**Moving parts and links.** Eight slider-cranks, two rods per journal; a gear pair, two chains, four camshafts with vane adjusters; roller cam followers; four pairs of sliding cams on the inlet side and four on the exhaust side; a chain to the oil pump; two turbochargers that turn in opposite directions (K p. 74).

**To draw it.** Section across the engine p. 15; crankshaft p. 13; valve gear p. 21; cams p. 24 to 28; drive of the camshafts p. 26, 31 and 32; intermediate gear p. 34 and 35; oil pump p. 48; turbocharger p. 75. Audi's figures are copyrighted: cite and link only.

**Sizes read for the drawing.** All estimated: measured on Audi's figures at the scale of the bores, or chosen to fit. Each one has its tolerance and its reason in `src/machines/audi-a8-cxya/facts.ts`.

| Part | Value | Read on |
|---|---|---|
| Face of the block, compression height of the piston | 230 ± 4, 32 ± 3 mm | K p. 15 |
| Journals of the crankshaft, main and rod | 65 ± 3, 54 ± 3 mm | K p. 12 and 13 |
| Camshafts above the face of the head, then across the bank | 137 ± 4, then 54.6 ± 4 (inlet) and 64 ± 4 mm (exhaust) | K p. 32 and 81 |
| Lean of the valves, inlet and exhaust | 20 ± 5, 23 ± 5° | the place of the camshafts on K p. 81; no figure shows a valve in the head |
| Pitch and links of the timing chains | 8 ± 0.3 mm; 120 and 124 ± 4 | K p. 32; what closes the loop |
| Axis of the intermediate gear | 113 ± 4 mm up, 12.6 ± 4 mm towards the right bank | K p. 15 |
| Oil pump | 62 ± 15 mm down, 146 ± 20 mm to the left; the 7 mm chain is published | K p. 48 and 49 |
| Wheels of the turbochargers, compressor and turbine | 59 ± 4, 51 ± 4 mm | K p. 75 |
| Axes of the turbochargers | 368 ± 25 mm up, 64 ± 10 mm from the middle | what the manifolds need, as on K p. 73 and 76; K p. 74 |

**Contradictions in the course.** The arrows of p. 74, seen from the rear, and those of p. 70, seen from the front, give opposite directions to the same turbocharger. The words of p. 74, anticlockwise for bank 1 and clockwise for bank 2, only fit its own figure when they are read from the front. The outlets of the compressors agree with p. 70: the drawing follows them. Page 18 lists an exhaust manifold integrated in the head, but p. 73, 75 and 76 show separate manifolds bolted to it: the drawing follows these. For the offset of the pistons, see above.

**Colours.** The figures of K are pictures of the parts, some of them tinted to point at something. A tint is not a colour: the red manifolds of p. 73, the blue cams of p. 24 and the green sensors of p. 31 stay metal or are left out.

| Part | Colour | Shown on |
|---|---|---|
| Block, heads, their covers, upper sump, front and timing covers | bare aluminium | K p. 8, 11, 17 and 20 |
| Lower sump | black, although it is aluminium | K p. 11, 17 and 33 |
| Ignition coils, actuators of the cams | black | K p. 20 |
| Intake manifolds, air pipes, tanks of the coolers | black | K p. 69 to 71 |
| Throttles | bare metal, with a black cover | K p. 72 |
| Injectors | black, with a metal tip and a metal head | K p. 81 |
| Rails of the chains | a black arm, a brown shoe where the chain slides. The arm of one guide rail is pale grey: the drawing keeps it black | K p. 26, 31, 32 and 48 |
| Belt pulley | black | K p. 17 and 33 |
| Exhaust manifolds, turbine housings | silver foil that insulates them. The drawing takes this cover off, so it shows bare cast iron | K p. 76 |
| Head gaskets | copper on the figure, perhaps to make them stand out: they are three layers of metal | K p. 20, doubtful |

Under the bonnet, black covers hide nearly all of this (K p. 5 and 19). The drawing leaves them out.

**Left out.** The air cleaner, the oil cooler and its filter, the coolant pump, the pipes of the coolant and of the oil, the belts and what they drive, the valves that limit the turbochargers, the catalytic converters, the starter and the sensors: the course shows most of them, but too little to draw them to size.

**Classic mistake.** Mixing the two generations. The previous 4.0 TFSI fires 1-5-4-8-6-3-7-2 on eight cylinders and 1-4-6-7 on four (Audi, A): https://www.audi-technology-portal.de/en/drivetrain/engine-efficiency-technologies/4.0-tfsi-engine-with-cylinder-on-demand-en (answered).

---

### 2.16 Air-cooled flat four: Volkswagen Beetle 1302 S, 1.6 litre, letters AD (August 1970)

**Conclusion.** Good enough to move and to draw. The form that Volkswagen signed for this very car gives the bore, the stroke, the lifts, the four timing angles, the lobes and the weights. Two Brazilian sisters with the same bore, stroke and crankshaft weight give the rod, the valves, the bearings and the fan. The distances between the parts are in no document found: they are measured below.

**What it teaches.** Pistons that go out in pairs; no water: a fan pushes air over fins; one camshaft under the crankshaft that opens valves far away, through pushrods and rockers; oil that also cools.

Sources, all rank A and free: S = FIA form 5364 (1302 S), T = form 5363 (1302, its 1.3 litre sister, with the same photos printed better), B = form A-5333 (Fusca 1.6, Brazil), C = form 5848 (113/1600, Brazil), D = form 1269 (1200, 1964), K = form 581 (Karmann Ghia 1500), R = British report BIOS 998 on an engine of 1941, M = US War Department TM E9-803 (1944), P = the page of one part in the shop of Volkswagen Classic Parts, by its number.

| Figure | Value | Source | Confidence |
|---|---|---|---|
| Bore × stroke, displacement | 85.5 × 69 mm, 1,584 cm³ | S p. 8 | C1 |
| Compression, volume above the piston | 7.5; 62.46 cm³, which gives 7.34 | S p. 8 | C1 |
| Hollow of the head alone | 49 ± 1 cm³ | C p. 9 | C1, sister |
| Piston pin to crown, rings | 39.4 mm, 3 rings, the upper one 2 mm high and the oil one 5 mm | S p. 8; P 341107302 and 341107371 | C1 |
| Rod, centre to centre | 137 ± 0.1 mm | B p. 3 | C1, sister |
| Big end without shells; rod journal | 57.805 mm; 55 mm | B p. 3; S p. 8 | C1, sister |
| Main journals | 54.99 mm for no. 1 to 3, 42.01 for no. 4 | C p. 4 | C1, sister |
| Weights | crankshaft 8.6, rod 0.61, piston with pin and rings 0.65, flywheel 7.04 kg | S p. 8 | C1 |
| Valves: head Ø, lift | inlet 35.6 and 8.8 mm; exhaust 32.1 and 8.5 mm | S p. 9 | C1 |
| Stem Ø, length of the inlet valve | 7.9 mm, 111.6 mm | B p. 4 (P 311109601 rounds it to 112 mm) | C1, sister |
| Length of the exhaust valve | 113 mm | P 113109612A | C1 |
| Timing, with a clearance of 1 mm | inlet opens 7°30' before TDC, closes 37° after BDC; exhaust opens 44°30' before BDC, closes 4° after TDC | S p. 9 | C1 |
| Lobes: centre to nose, centre to back | inlet 23.3 and 15.5 mm; exhaust 22.9 and 15.5 mm | S p. 4 | C1 |
| Firing order | 1-4-3-2 | D p. 2; R p. 14 (cast on the crankcase) | C1, sister |
| Cylinders that face each other | 1 and 3, 2 and 4 | R p. 14 (1 near the flywheel) and the order: they fire one turn apart. M p. 66 pairs them too | DER |
| Side of cylinder 1 | right | the usual numbering only | **NF** |
| Fan | 28 blades bent forwards; 232 mm across, inlet 146 mm | S p. 8; C p. 9 | C1, size from a sister |
| Air moved | about 575 litres per second at 4,000 rpm | C p. 9 | C1, sister |
| Speed of the fan on the engine of 1941 | 1.75 turns for one of the crankshaft | R p. 13. The pulleys of the 1302 give less, see below | C1, not used |
| V-belt | 9.7 × 905 mm | P 111903137D, listed for the 1302 and 1303 with a dynamo. The belt of 11.3 × 912 mm (P 111903137E) is listed for those with an alternator in the table of its page, though its description says "DC generator" | C1 |
| Oil | 2.5 litres in circulation, with an oil cooler | S p. 8 | C1 |
| Rocker ratio | 1.15 | lifts of the valves over those of the lobes | DER |
| Direction of rotation | clockwise seen from the fan belt | the usual convention only | **NF** |

**Settled: three bearings or four.** S counts 3 main bearings, B and C count 4, D gives 55 mm for no. 1 to 3 and 40 mm for no. 4. R p. 14 explains it: "three main bearings, and an additional bearing which acts as a steady for the auxiliary drives". There are four.

**Do not use.** B p. 4 says that the camshaft is in the head, against its own "indirect" valve operation and against S p. 9. Its lifts and its exhaust valve (118.8 mm long, 9.44 mm of lift) belong to another valve train.

**Measured on photos and drawings**, all published as estimates:

| Figure | Value | How |
|---|---|---|
| Cylinder spacing | 112 ± 2 mm | the joint face of the head, on K p. 3 alone (scale: the 35.5 mm inlet valve of the same form). Read twice, separately: 111.6 and 111 mm |
| Valves, from the axis of the cylinder | inlet 22, exhaust 19 ± 1.5 mm | K p. 3 |
| Offset of the banks | 38 ± 4 mm | the four holes of the pushrods are not centred on the head. Once the depth of the photo is corrected, they are off by 19.7 mm on K, 19.5 on T and 17.5 on C: half of the offset, since one lobe serves two sides |
| Which bank is forward | the left one | photos I and J of C p. 6 |
| Holes of the pushrods, below the axis of the cylinder | 88 ± 7 mm | the same three photos: 90, 94 and 80 mm |
| Camshaft, below the crankshaft | 98 ± 5 mm | the gears: P gives 70 mm across for the small wheel (113105209) and 131 to 140 mm for the wheel of two camshafts (113109023G, 113109025D). Less the depth of the teeth, their axes are 95 to 100 mm apart |
| Tilt of the valves, depth of the chamber | 9.5 ± 1°, 12 ± 1.5 mm | the section of the head in B p. 14, whose 30.6 mm port gives the scale |
| Teeth of the crankshaft gear | 25 ± 1 | counted on the photo of P 113105209, then checked by calculating where 25, 26 and 27 teeth would fall: only 25 fall on the teeth all around |
| Teeth of the camshaft gear | 50 ± 2 | twice as many, since it turns at half speed (R p. 14) |
| Lobes, radius of the nose and of the flank | 7.2 and 8.4 ± 1 mm, 60 ± 30 mm | chosen so that the lobe of S p. 4 gives the timing of S p. 9. No document gives them |
| Tappet, from the camshaft to the ball of the rod | 46 ± 17 mm | what a rod leaves between the rocker and the camshaft. The two rods found give the limits: 271.5 mm (P 113109301D, listed for the 1200 to the 1303) leaves 62 mm, 303.2 mm (M p. 63, engine of 1944) leaves 31 mm |
| Tip of the adjusting screw | 4 ± 1.5 mm | a little less than half of the 9 mm screw of the 1200 and of the T3 (P 025109451, whose photo shows an end narrower than the thread) |
| Piston pin | 22 ± 1 mm | photo M of T p. 3 (scale: the 77 mm bore) |
| Pulleys | generator 106 ± 6 mm along the belt, crankshaft 1.55 ± 0.1 times as wide, axis of the generator shifted by 80 ± 10 mm to the right | photo O of T p. 3 (scale: the belt of 905 mm goes round both): 1.59, 103 mm, 79 mm. The same way, photo O of K p. 3 gives 1.58, 110 and 89, and a photo of the industrial engine 122 on Wikimedia Commons (File:VW Boxer 1192cm3.jpg) 1.51, 107 and 89. That photo also shows the firing order cast on the case: "Zündfolge 1-4-3-2" |

**Searched and not found**: a drawing with the cylinder spacing, the teeth of the gears, the diameters of the pulleys, the length of the pushrod (two rods of sister engines, 271.5 and 303.2 mm, P 113109301D and M p. 63), the pressure of the oil, the direction of rotation. No leaflet of the industrial engine 126 A from Volkswagen was found, only unofficial copies. The free excerpt of report 998 stops before its drawings of the engine.

**Not to be opened by a program.** The picture boards of Volkswagen Classic Parts load from addresses that its robots.txt closes (`?epis=`). No value here rests on them. The pages of the parts are open: `/catalog/en_de/part/<number>`.

**Links**
- S: https://historicdb.fia.com/sites/default/files/car_attachment/1601055601/homologation_form_number_5364_group_1.pdf (answered)
- T: https://historicdb.fia.com/sites/default/files/car_attachment/1600899601/homologation_form_number_5363_group_1.pdf (answered)
- K: https://historicdb.fia.com/sites/default/files/car_attachment/1601037001/homologation_form_number_581_group_3.pdf (answered)
- P: https://www.volkswagen-classic-parts.com/catalog/en_de/part/113105209, and the same address with the other numbers (answered)
- M: https://www.ibiblio.org/hyperwar/USA/ref/TM/pdfs/TME9-803.pdf (answered); p. 76 shows the way of the oil, p. 66 and 67 the rockers
- R: https://www.cdvandt.org/BIOS-998.pdf (answered, excerpt)

---

## 3. The one table of link types

This table decides what the animation core must support. "Law" is what the code computes. TM = TM 9-8000, address in 2.1. FAA = FAA ch. 1, address in 2.9.

| # | Link type | Law | Machines | Where a visitor can read more |
|---|---|---|---|---|
| 1 | Slider-crank | x = r cos θ + √(l² − r² sin² θ) | all piston engines | FAA p. 1-9 |
| 2 | V slider-crank, shared crankpin | two of no. 1, offset by the bank angle | Ferrari, Harley (MEM); Honda F1 probable, crank throws not found | FAA p. 1-9; TM fig. 3-34 p. 3-20 |
| 3 | Master and articulated rods | no. 1 + pins on the moving master rod | R975 | TM 9-1725 pp. 13-14; FAA p. 1-10 |
| 4 | Crosshead and piston rod | no. 1 at the crosshead, rigid link to the piston | ship, locomotive | NAVPERS 16178 p. 44 |
| 5 | Coupling rods | circular translation, equal cranks | locomotive | Locomotive Dictionary p. 440 |
| 6 | Multi-bar valve gear | closed loop, solved numerically per frame | locomotive | Baldwin; Demoulin (French) |
| 7 | External gear pair | ω₂ = −ω₁ · z₁/z₂ | gearbox, LEAF, Ferrari, R975 | TM ch. 22 |
| 8 | Planetary set | S·ω_S + R·ω_R = (S+R)·ω_C | THM400 | TM p. 23-6 to 23-11; Simpson article |
| 9 | Bevel differential | ω_left + ω_right = 2·ω_case | gearbox, LEAF | TM p. 29-1 to 29-3 |
| 10 | Toothed belt | same direction, z₁/z₂ | GCV160, Ferrari, D7F | Honda 1997 release; FIA form 241 p. 4 |
| 11 | Chain and sprockets | same direction, z₁/z₂ | Harley | TM 9-879 |
| 12 | Cam and follower (bucket, rocker, side valve) | lift = f(cam angle), table | all four-strokes | TM p. 3-29, 3-30; FIA form 241 p. 4 |
| 13 | Cam ring | no. 12 with several lobes at a reduced speed | R975 | FAA p. 1-18 to 1-20 |
| 14 | Synchroniser and sliding sleeve | state: free, slipping, locked | gearbox | TM p. 22-6, 22-8 |
| 15 | Friction clutch (disc, multi-disc) | state: open, slipping, closed | gearbox, THM400, Harley | TM ch. 21; p. 23-2 |
| 16 | Band brake | state: free or held | THM400 | TM p. 23-4 |
| 17 | One-way clutch | locks if relative speed would reverse | THM400 | TM p. 23-5; p. 14-5 |
| 18 | Torque converter | slip, no fixed ratio | THM400 | TM p. 21-15 to 21-17 |
| 19 | Hooke joint | tan θ₂ = tan θ₁ · cos α | true cardan | TM p. 28-2, 28-3; éduscol (French) |
| 20 | Ball joint (Rzeppa) | ω₂ = ω₁, balls in the bisecting plane | drive shaft | TM p. 28-6; US 1,665,280 |
| 21 | Tripod joint, sliding | ω₂ ≈ ω₁ plus axial slide | drive shaft | US 3,125,870; éduscol (French) |
| 22 | Synchronous electromagnetic | rotor angle = field angle / pole pairs | LEAF | ORNL 2012 and 2013 |
| 23 | Flywheel magneto | pulse at a crank angle | GCV160, R975 | TM p. 15-18 to 15-21 |
| 24 | Governor | feedback from speed to throttle | GCV160 | TM § 4-72, p. 4-48 (centrifugal governor) |
| 25 | Two-stroke ports | open or closed by piston position | ship | TM fig. 2-21 p. 2-15; Wärtsilä p. 18 |
| 26 | Double-acting cylinder | pressure side from valve position | locomotive | Baldwin; Demoulin (French) |
| 27 | Rigid continuous rotor | one ω for all parts | J85, turbochargers | Smithsonian; NASA CR-134978 |
| 28 | Gas or fluid flow | particles along a path, display only | J85, all engines | NASA CR-134978 |

**What this means for the animation core.** Five families are enough:
1. **Closed formulas driven by one angle** (1-5, 7, 9-13, 19-22, 27): most of the work.
2. **Linear speed equations** for planetary sets and differentials (8, 9): solve a small system, do not hard-code each gear.
3. **State machines** (14-18, 23, 25, 26): who is locked to whom.
4. **One numerical loop solver** (6): needed only for the locomotive.
5. **Decorative flow** (18, 28), marked on screen as illustrative.

Rows 24 and 28 can be simplified without saying anything false if the page says so.

---

## 4. General sources

### 4.1 Free to redistribute

| Source | Covers | Licence |
|---|---|---|
| TM 9-8000, *Principles of Automotive Vehicles*, US Army, 1985 + Change 1 (1988), 780 pages. https://everyspec.com/ARMY/TM-Tech-Manual/TM_9-8000_CHG-1_48512/ (answered) | Nearly every car link here: engines, clutches, gearboxes, Simpson set, joints, differentials, magnetos | US government work. Look for commercial artwork before reusing figures |
| TM 9-2700, same title, 1947. https://archive.org/details/TM9-2700 (answered) | Older, simpler drawings | US government work |
| TM 9-879, Harley-Davidson, 1943. https://www.gutenberg.org/ebooks/51058 (answered) | Motorcycle | US government work; Gutenberg terms apply to its edition |
| TM 9-1725, R975-C4. https://archive.org/details/TM9-1725 (answered) | Radial engine | US government work |
| TM 9-2320-280-34, HMMWV (address in 2.5) | 3L80 gearbox repair | US government work |
| FAA-H-8083-32B, 2023. https://www.faa.gov/sites/faa.gov/files/02_amtp_toc.pdf (answered) | Piston and turbine aircraft engines | US government work; some figures may be credited to third parties |
| NAVPERS 16178, *Fundamentals of Diesel Engines*, 1945. https://archive.org/details/NAVPERS16178 (answered) | Marine diesels, crossheads, opposed pistons | US government work |
| NAVPERS 10334-A, *Aircraft Engines*, 1951. https://archive.org/details/AircraftEngines10334A (answered) | Radials, cam rings | US government work |
| ORNL slides and report (2.3) | Electric powertrain | Made by a contractor for the US government: check the notice in each file |
| NASA reports (2.11) | J85 | Public on NTRS; CR-134978 was written by General Electric under contract: check its notice |
| *Locomotive Dictionary*, 1916; Baldwin; Wood, 1907 | Steam locomotives | Old US publications; "Not in copyright" for the Dictionary; check the others' dates |
| Demoulin, 1906; Morandière, 1867, **French** | Steam locomotives | Old; in France, confirm the authors died more than 70 years ago |
| Expired patents US 1,665,280, US 2,010,899, US 2,046,584, US 3,125,870 | CV joints | Invention free to use; patent text and drawings are generally reusable |

### 4.2 Cite or link only

| Source | Reason |
|---|---|
| Renault gearbox manual 77 11 299 962 | copyright Renault; no authorised free copy found |
| Ferrari 308 QV owner's manual; Buick 1975 manual | copyright; copies found are not from the makers |
| FIA homologation forms and F1 regulations | published by the FIA, all rights reserved; link freely |
| Honda data sheets, releases, technical review | free to read, copyright Honda |
| Wärtsilä, WinGD, MAN/Everllence documents | free to read, copyright |
| SAE papers, Techniques de l'Ingénieur | paid, copyright |
| Smithsonian pages | check the licence shown on each image |
| Éduscol files | free to read; reuse terms not checked |
| Ate Up With Motor and other specialist sites | copyright; rank C |

Not used: maritime.org refused automated access (403), so its Navy manuals were not checked there. GKN's brochures did not download.

---

## 5. Recommended order

The Volkswagen engine is no. 1.

| # | Machine | Reason |
|---|---|---|
| 2 | Manual gearbox, JH1 | All tooth counts known, big teaching value, and it adds gears and the differential that four later machines reuse. |
| 3 | Cardan and drive shafts | Small, corrects a confusion every French visitor has, and completes the path from engine to wheel. |
| 4 | Ferrari 308 V8 | Now the best-sourced road engine, rod length included; reuses the Volkswagen piston and cam code directly. |
| 5 | Nissan LEAF | Free laboratory sources; reuses gears, differential and drive shafts; one new link. |
| 6 | Honda GCV160 | Simple and familiar, reuses the engine code; needs a rod length first. |
| 7 | Automatic gearbox, THM400 | Very strong contrast with no. 2; needs the planetary solver and lock states. The official application chart was found: see its section. |
| 8 | Harley-Davidson WLA | Public-domain text and drawings; reuses the V engine and adds chains; needs a rod length. |
| 9 | Radial engine, R975 | Public-domain manual; spectacular; extends the shared-crankpin code. |
| 10 | Steam locomotive, K4s | Dimensioned drawings, French reading available, but needs the only numerical linkage solver. |
| 11 | Turbojet, J85 | Easy to animate, good sources, little reuse. |
| 12 | Ship engine, RTA96C | Reuses the crosshead from no. 10; key dimensions missing. |
| 13 | Formula 1, RA168E | Good headline data but inner geometry missing, so partly schematic. |
| after 4 | Audi 4.0 TFSI, CXYA | A free official course; reuses the V8 of the Ferrari, and adds sliding cams, chains and turbochargers. |
| after 4 | Beetle 1302 S, AD | A free official form of the car itself; adds the pushrods that the 2CV and the Mini reuse, and cooling by air. |
| hold | EA211 1.4 TSI, CNLA | Reuses no. 1 almost entirely, but its rod length is missing. Start as soon as it is found or measured. |\n| hold | Twingo D7F | Cheap to build after no. 1, but no A or B source for its dimensions. Move it to no. 2 or 3 as soon as a Renault manual or measurements are available. |

---

## 6. Gaps to close before publishing

1. **Rod lengths**: found only for the Ferrari. Missing for GCV160, WLA, R975, RTA96C, K4s, RA168E, D7F, EA211; measured on a drawing for the Audi CXYA. Until found, use a plausible value and say on the page that it is an assumption: it slightly changes the piston motion.
2. **Twingo D7F**: no A or B source beyond displacement.
3. **THM400**: tooth counts rest on one C source, and no document gives the size of a wheel, the helix or the blades of the converter. The application chart is settled by GM patent US 3,321,056.
4. **Drive shafts**: no dimensions, ball count or angles from an opened A source.
5. **JH1**: centre distances only measured on a drawing; no module, helix angle or differential teeth. The angle between the three shafts is only visible on views in perspective.
6. **K4s**: cylinder and wheel sizes from C sources; main rod, eccentric throw, lap and lead missing; combination lever orientation to confirm.
7. **WLA**: shared crankpin not confirmed in an A source.
8. **R975**: cam lobe count is an inference; link with the Wright Whirlwind is from memory.
9. **French A sources** are scarce: FIA form 241, Michaud Chailly, and the 19th and early 20th century locomotive books. Éduscol is the best modern French resource (B).
10. **Links** were checked once, mostly by an automated request. Ferrari's site and manualslib refused later checks. Add an automatic link check to the site's build and keep title, date and page next to every link.
