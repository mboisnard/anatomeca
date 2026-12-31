# Engines of iconic cars: which ones can be drawn, and from what

Checked on 28 December 2026. "Opened" means that the document itself was opened and the figure read in it. The labels C1, C2, NF, DER and MEM and the source ranks A, B and C are those of [next-machines.md](next-machines.md).

## 1. Conclusion

- **Two engines can be drawn now: the Volkswagen Beetle 1302 S and the Renault 4 GTL.** Every value that drives their motion is published or derived, except the cylinder spacing of the Beetle. The firing order of the Renault, 1-3-4-2, rests on a club sheet only, not on an official document.
- **The Renault 5 GT Turbo comes almost free after the Renault 4 GTL.** It has the same connecting rod length and, by all signs, the same block. The sizes of the wheels of its turbocharger are published too.
- **The Mini is ready too, as an engine.** Its rod length is published on the form of the last Mini Cooper, and its chief designer said that the rods of the family share one length. The gears that go down to the gearbox are measured on photos, and only a seller of parts gives their teeth.
- **The 2CV and the Jaguar E-Type lack a rod length.** Drawing them now means an estimate, clearly marked.
- **No "Renault 5 GTI" was found.** The maintainer must say which car they mean (section 3.3).

The key source is the public database of the FIA, the international motor sport federation. To race a car, its maker had to file a form with the sizes and photos of the engine. The forms are free, official (rank A) and can be linked, not copied.

| Car | Engine to draw | Verdict | What is missing |
|---|---|---|---|
| Volkswagen Beetle | 1302 S, letters AD, 1584 cc, August 1970 | **Ready to draw**, layout estimated | cylinder spacing, offset of the two sides, gear teeth |
| Renault 4 GTL | 1108 cc, type 1128, form of 1986 | **Ready to draw** | firing order in an official document |
| Renault 5 GT Turbo | 1397 cc, type C405, 1985 | **Ready to draw** once the maintainer confirms the car | firing order in an official document |
| Mini | 848 cc, Austin Seven and Morris Mini-Minor, 1959 | **Ready to draw** for the engine, gearbox with estimates | gears between engine and gearbox |
| Citroën 2CV | 425 cc, 2 CV AZ, 1965 | **Feasible with estimates** | rod length, offset of the cylinders |
| Jaguar E-Type | 3.8 litres, 1961 | **Feasible with estimates**, the weakest file | rod length, valve angle, cylinder spacing, chain teeth |

**Recommended order**

1. **Volkswagen Beetle.** The most famous engine of the list. It gives the site its first pushrods, its first flat layout and its first air cooling.
2. **Renault 4 GTL.** The best figures of all, on a simple layout. It reuses the pushrods and adds the chain and the wet sleeves.
3. **Renault 5 GT Turbo.** Small work after the Renault 4, and the first turbocharger of the old cars.
4. **Mini.** Same valve gear again. The new lesson is the gearbox under the engine.
5. **Citroën 2CV.** It reuses the flat layout and the fan of the Beetle. The time gained can go into the search for the rod length.
6. **Jaguar E-Type.** The largest work with the weakest sources. Do it last, after a paid manual or paper has been read.

## 2. What these engines need that the site does not have

| Mechanical link | Cars |
|---|---|
| Tappet, pushrod and rocker turning on its shaft | all but the Jaguar |
| Timing chain, single or double | Renault 4 and 5, Mini, Jaguar |
| Camshaft driven by gears | Beetle, 2CV |
| Cylinders lying flat on both sides | Beetle, 2CV |
| Fan, fins and air ducts | Beetle, 2CV |
| Gears that carry the drive down to a gearbox in the sump | Mini |
| Turbocharger that blows through a carburettor | Renault 5 GT Turbo |
| Carburettor: fixed throat (Solex, Zenith) or moving piston (SU) | all |
| One spark for both cylinders at once | 2CV |

**Already there and reusable.** In `src/core/mechanisms`: slider-crank, four-stroke, cam, bank (to test at 180° between the sides). `belt` may serve for the path of a chain, not for its links. In `src/modelling`: crankshaft, connecting rod, piston and rings, poppet valve, cam lobe, nested springs, spark plug, gears, tubes, V-belt, alternator, fasteners, casting skins.

## 3. The cars

### 3.1 Volkswagen Beetle: 1302 S, engine letters AD, August 1970

**Why this one.** The bore and stroke of this engine are the only ones for which a published rod length was found on a later form. The timing, the lifts and the cam sizes are on its own form.

**Documents opened**
- FIA form 5364, group 1, *Volkswagen 1302 S*, valid 1 October 1970, German, free, **A**. https://historicdb.fia.com/sites/default/files/car_attachment/1601055601/homologation_form_number_5364_group_1.pdf . Photos p. 2 and 3, pipes and cams p. 4, engine p. 8 to 10.
- FIA form A-5333, *VW do Brasil Fusca 113 1.6*, Portuguese and English, free, **A**. https://historicdb.fia.com/sites/default/files/car_attachment/1601057701/homologation_form_number_5333_group_a.pdf . Engine p. 2 to 5.
- FIA form 1269, group T, *Volkswagen 1200*, valid 13 January 1964, German, free, **A**. https://historicdb.fia.com/sites/default/files/car_attachment/1601083801/homologation_form_number_1269_group_t.pdf . Engine p. 2, photos p. 8.
- US War Department, *TM E9-803, German Volkswagen*, 6 June 1944, English, free, public domain in the US, **A**. https://www.ibiblio.org/hyperwar/USA/ref/TM/pdfs/TME9-803.pdf . Wartime engine of the same family. Data p. 62 and 63, valve gear fig. 8 p. 66, rockers fig. 9 p. 67, oil circuit fig. 16 p. 76, fan fig. 28 p. 87.

| Value | Figure | Where | Confidence |
|---|---|---|---|
| Bore, stroke | 85.5 mm, 69 mm | 5364 p. 8 | C1 |
| Rod, centre to centre | 137 mm ± 0.1 | A-5333 p. 3 | C1 for the Brazilian engine of the same bore and stroke. Say so in the sheet |
| Pin to piston crown | 39.4 mm | 5364 p. 8 | C1 |
| Firing order | 1-4-3-2 | 1269 p. 2, TM p. 62 | C1 for the 1200 and the wartime engine. Say so |
| Crankshaft bearings | four, three of 55 mm and one of 40 mm | 1269 p. 2 | C1 for the 1200. A-5333 also counts four, 5364 counts three |
| Rod bearing | 55 mm | 5364 p. 8 | C1 |
| Inlet opens, closes | 7°30' before top, 37° after bottom | 5364 p. 9, at 1 mm clearance | C1 |
| Exhaust opens, closes | 44°30' before bottom, 4° after top | same | C1 |
| Valve lift | 8.8 and 8.5 mm, running clearance 0.10 mm cold | 5364 p. 9 | C1 |
| Cams, centre to nose, centre to back, diameter of the back | inlet 23.3, 15.5, 31 mm, exhaust 22.9, 15.5, 31 mm | 5364 p. 4 | C1 |
| Rocker ratio | about 1.14 | (8.8 + 0.1) / (23.3 - 15.5) | DER |
| Valves | 35.6 and 32.1 mm | 5364 p. 9 | C1 |
| Camshaft | under the crankshaft, by gears, three bearings | 5364 p. 9, A-5333 p. 4 | C1 |
| Camshaft gear teeth | 2 to 1 by principle, count | | NF |
| Fan | 28 blades curved forward | 5364 p. 8 | C1 |
| Cylinder spacing, offset between the two sides | | | NF. Encyclopedias repeat 112 mm between cylinders without a source, seen in search results only. Test it on the photos, bore known |
| Valve angle | | | NF. The section of the inlet port, 5364 p. 4, may give it |

**Two traps.** The timing is measured with a clearance of 1 mm, not with the running clearance of 0.10 mm. With 0.10 mm the valves stay open longer, so the lift curve must be calculated for 1 mm, then used at 0.10 mm. Form A-5333 also says that the camshaft is in the head ("OHC"). This contradicts its own "indirect" valve drive and form 5364. Its lifts and its two carburettors differ as well: take only the crankshaft and rod from it.

**What it teaches.** An engine without water. Two pairs of cylinders lying flat. A fan and fins that carry the heat away. A camshaft moved by gears.

**Work: large.** Flat layout, gears, pushrods, fan, ducts and fins are all new. The next flat engine will be much cheaper.

**Verdict: ready to draw.** The motion is documented. The spacing of the cylinders and the outside shapes are estimates.

**Photo.** [Käfer-1302 4128.JPG](https://commons.wikimedia.org/wiki/File:K%C3%A4fer-1302_4128.JPG), Karl Gruber, CC BY-SA 4.0, described as "VW-Käfer 1302 S". Nobody in the picture. The year of the car is not given.

### 3.2 Renault 4 GTL: 1108 cc, type 1128

**Why this one.** People remember the first "4L" of 1961, but the form of the GTL is far more complete. Renault says in its own booklet that the GTL of 1978 took the 1108 cc engine already used in the Renault 8, with five main bearings instead of three.

**Documents opened**
- FIA form 5313, groups A and N, *Renault 4 GTL type 1128*, valid 1 November 1986, French and English, free, **A**. https://historicdb.fia.com/sites/default/files/car_attachment/1601059201/homologation_form_number_5313_group_a.pdf . Engine p. 2 to 5, photos p. 11 and 12 (engine from both sides, bare head, chamber, carburettor, manifolds, gearbox), port drawings p. 14. The group N pages, at pdf p. 31 to 40, add the block height, the cams and the lift tables.
- FIA form 5841, group 1, *Renault 5 GTL* (same bore and stroke), French, free, **A**. https://historicdb.fia.com/sites/default/files/car_attachment/1601037001/homologation_form_number_5841_group_1.pdf . Engine p. 9 to 11, photos p. 13, dimensioned port drawings p. 14.
- FIA form 5650, group 1, *Renault 5 Alpine*, valid 1 August 1976, French, free, **A**. https://historicdb.fia.com/sites/default/files/car_attachment/1613145601/homologation_form_number_5650_group_1.pdf . Port drawings p. 14.
- *The Evolution of Modern Small-Car Engines*, Motor Sport, September 1964, p. 22, English, free, **B**. https://www.motorsportmagazine.com/archive/article/september-1964/22/the-evolution-of-modern-small-car-engines-2/ . Summary of a paper by R. Bachex, chief engine designer of Renault, on the design of this very family: 65 x 72 mm (956 cc) and 70 x 72 mm (1108 cc). No drawing. It explains each choice: five bearings, wet sleeves, wedge chamber, high camshaft, chain with a hydraulic tensioner.
- Renault 9 & 11 Club de France, *Réglage du jeu aux culbuteurs, C1E, C1J, C2J*, 2011, French, free, **C**. https://www.renault-9-11.fr/www/images/Documentation/moteur_reglage_culbuteurs.pdf . Table for setting the valves, p. 3.
- Renault booklet on the Renault 4, p. 20 and 21, French, free, **A**. History only. https://cdn.group.renault.com/ren/master/renault-classic/tools-and-services/Renault4T1.pdf.asset.pdf/379ae4ac61.pdf
- Renault workshop manuals MR175 and MR176 for the Renault 4: see section 5. Only one preview page was read.

| Value | Figure | Where | Confidence |
|---|---|---|---|
| Bore, stroke | 70 mm, 72 mm | 5313 p. 3 | C1 |
| Rod, centre to centre | 128 mm ± 0.1 | 5313 p. 3 | C1. Motor Sport gives a rod to crank ratio of 3.56, so 3.56 x 36 = 128.2: the two agree |
| Pin to piston crown | 40 mm ± 0.05 | 5313 N p. 2 | C1 |
| Block height | 204 mm | 5313 N p. 2 | C1. 128 + 36 + 40 = 204: the piston comes level with the block |
| Main bearings, crankpins | five of 54.8 mm, 43.98 mm | 5313 p. 3, N p. 2 | C1 |
| Cylinder spacing | 85 mm | 5650 p. 14, 5841 p. 14 | DER, see below |
| Firing order | 1-3-4-2 | club sheet p. 3 | C2, see below |
| Inlet opens, closes | 12° before top, 48° after bottom | 5313 N p. 3, clearance 0.30 mm | C1 |
| Exhaust opens, closes | 52° before bottom, 8° after top | same | C1 |
| Valve lift | 7.086 mm at 0.30 mm clearance, and a table every 20° of crankshaft | 5313 p. 4, N p. 4 | C1 |
| Cams | width 27 mm, height 31.7 mm, lift 4.72 mm, with a lift table | 5313 N p. 3 | C1 |
| Valves | 33.5 and 29 mm, stems 7 mm, lengths 89.8 and 88.9 mm | 5313 p. 4 and 5 | C1 |
| Valve angle | zero between inlet and exhaust | 5313 p. 10 | C1 |
| Camshaft | one, in the side of the block, four bearings, chain | 5313 p. 4 | C1 |
| Head height, gasket | 70.15 mm, 1.2 mm | 5313 N p. 2 and 3 | C1 |
| Valve springs | outside 28.4 mm, wire 3.4 mm, free length 42.2 mm | 5313 N p. 4 | C1 |
| Shape of the cam | the upward acceleration follows half a sine wave | Motor Sport | C1 for the family. The lift table decides |
| Timing sprockets | cut from flat steel plate, single chain, hydraulic tensioner. Teeth not found | Motor Sport | C1 for the family. The parts maker [Elgin](https://catalog.elginind.com/engine/renault/default/40aa5069-f98a-4858-8bf3-f7d4eb7a4804/) lists a chain of 58 links for the 1397 cc Renault 5 sold in the US |

**How the 85 mm is obtained.** On the 5 Alpine, each cylinder has its own port and the drawing sets them 85 mm apart. On the 5 GTL, the pairs of inlet ports sit 85 mm on each side of the middle. The photo of the bare head of the Renault 4 GTL (5313 p. 11), corrected for perspective, gives 85 to 86 mm. That these engines share one block spacing is a deduction: no document read says it.

**Firing order.** No official document read gives it. The club sheet says which valves to set when one exhaust valve is fully open: valve 1 open, set inlet 3 and exhaust 4, and so on for 3, 4 and 2. Both of those valves must be closed at that moment. That is true with 1-3-4-2 and false with 1-2-4-3, the only other order this crankshaft allows. The result does not depend on the end from which the cylinders are counted. Two limits: the sheet is rank C, and it covers the C1E, C1J and C2J engines without naming the Renault 4 GTL. Mark the value as estimated until a Renault manual confirms it. Searched without result: Renault booklets, the FIA forms, handbooks of the Renault 8, Dacia 1100, Volvo 340, Renault Alliance and Le Car.

**Found while drawing it (December 2026).** The site [La 4L de Sylvie](https://www.la4ldesylvie.fr/) (enthusiasts, **C**) takes apart the engine of a Renault 4 of type 688, the 1108 cc one. Its photos and pages give what the forms leave out. Its folder of workshop manuals is closed to robots: it was not opened.

| Value | Figure | Where | Confidence |
|---|---|---|---|
| Firing order | 1-3-4-2, cylinder 1 next to the flywheel | [page on the distributor](https://www.la4ldesylvie.fr/controle-et-entretien-allumeur-ducellier-moteur-cleon), refitting | C2, a second sheet that agrees with the first |
| Clearance of the valves, cold | 0.15 mm inlet, 0.20 mm exhaust | [page on the rockers](https://www.la4ldesylvie.fr/controle-et-reglage-du-jeu-des-culbuteurs), same as the club sheet | C2 |
| Distributor | turns clockwise, seen from above | same | C2 |
| Timing sprockets, chain | 17 and 34 teeth, 58 links | counted on the photo of the open timing side, and the same in the [Mecatechnic catalogue](https://www.mecatechnic.com/en-GB/p/distribution-kit-without-tensioner-for-renault-4-10-1972-12-1993-cleon_RT40352) | C2 |
| Pitch of the chain | 9.8 mm on the photo, taken as 9.525 mm, the nearest standard size | same photo, scaled by the 204 mm of the block | DER |
| Place of the camshaft | 127 mm above the crankshaft, 81 mm to the right | from the pins of the chain on this photo | DER, ± 3 mm |
| Lean of the valves | 15° towards the manifolds, all parallel | two photos of the head, with cameras fitted to its ten bolts | DER, ± 2° |
| Gear of the distributor | 11 teeth | photo from above | C2 |
| Power, torque | 34 metric horsepower, 7.6 mkg | [list of the engines of the Renault 4](https://www.la4ldesylvie.fr/images/stories/tutoriels/cara-generales/annees-fab-et-moteurs/caracteristiques-des-moteurs-de-renault-4.pdf) | C2 |

**The form contradicts itself.** Its table of valve lifts still gives 0.29 mm at 240° after the opening, when the valve is declared shut. Its 2.77 mm at 200° does not fit its own table of cam lifts either: the lobe would need a dent. The motion follows the table of the cams.

**Colours of the parts.** The photos of the form (group A, p. 11) come from Renault but are in black and white: they only tell dark from light. The colours come from cars that agree with each other. On Commons: a rebuilt [GTL chassis](https://commons.wikimedia.org/wiki/File:Mecar4.jpg), two engine bays, [one](https://commons.wikimedia.org/wiki/File:Renault_4_012.jpg) and [the other](https://commons.wikimedia.org/wiki/File:Renault_4_engine_(4).jpg). The fourth is the engine taken apart by La 4L de Sylvie.

| Part | Colour | What shows it |
|---|---|---|
| Rocker cover | black paint | all four, dark on the form |
| Block, sump, timing cover | black paint | engine of La 4L de Sylvie before it was taken apart, dark on the form. The block of the rebuilt chassis is green, and so is its gearbox: taken as a repaint |
| Head, water pump | bare aluminium | same engine, light on the form |
| Air filter | black | rebuilt chassis, second bay, dark on the form. White on the car of La 4L de Sylvie, over cracked paint |
| Cap of the distributor | brown plastic | rebuilt chassis, second bay, La 4L de Sylvie |
| Spark plug leads | not settled: black on two cars, red on the two others | drawn in black rubber, the finish of the matter |
| Fan | black plastic | first bay. It stands at the radiator, not on the engine |

**Not found.** An official firing order, the official pitch and teeth of the chain, and the running clearance of the valves in a Renault document.

**The first "4L", if the maintainer insists.** FIA form 5086, group 1, *Renault 4 Export R1123*, engine type 800, valid 1966, French, free, **A**: https://historicdb.fia.com/sites/default/files/car_attachment/1601070001/homologation_form_number_5086_group_1.pdf . Bore 58, stroke 80, 845 cc, three main bearings of 40 mm, pin to crown 30 mm, timing 6° / 30° / 45° / 7° at clearances of 0.15 and 0.20 mm, lifts 5.75 and 6.00 mm, cam sizes p. 7, port spacing p. 8, very clear photos p. 12. The rod length is not on it. Forms 1085 and 1152 (1961 and 1962) add only the full height of the block, 215 mm, which does not give the rod.

**What it teaches.** The valves are up in the head but the camshaft stays down in the block. Long rods carry the motion up and rockers turn it around. The cylinders are separate sleeves that stand in the cooling water.

**Work: medium.** New: the chain, the wet sleeves and the carburettor. The pushrods come from the Beetle.

**Verdict: ready to draw**, with the firing order marked as estimated (1-3-4-2).

**Photo.** [Renault R4 GTL 1982.jpg](https://commons.wikimedia.org/wiki/File:Renault_R4_GTL_1982.jpg), DeFacto, CC BY-SA 4.0. A 1982 GTL built in Wexford, Ireland, in a museum. Nobody in the picture. For the early car: [1963 Renault R1120 R 4L pic-002.JPG](https://commons.wikimedia.org/wiki/File:1963_Renault_R1120_R_4L_pic-002.JPG), AlfvanBeem, CC0, seen from behind, a person sits inside.

### 3.3 Renault 5: which car is the "GTI"?

**No Renault 5 GTI was found.** Two Renault booklets opened list the L, LS, TL, GTL, TS, TX, Alpine, Turbo and Automatic: [*Les Cahiers Passion, Renault 5, 40 ans*](https://cdn.group.renault.com/ren/master/renault-classic/tools-and-services/Renault540ans.pdf.asset.pdf/9542ef6c52.pdf), p. 8 and 9, and the [booklet for the 50 years](https://cdn.group.renault.com/ren/master/renault-new-cars/editorial/discover-renault/r5/mook-50ans/renault-editorial-discover-r5-mook-fr.pdf). They use the letters GTI only for rivals. The [Renault page on the Supercinq GT Turbo](https://theoriginals.renault.com/en/supercinq-gt-turbo) does not mention one either. The candidates:

| Car | Engine | Documents | State |
|---|---|---|---|
| Supercinq **GT Turbo**, 1985 to 1991 | 1397 cc, pushrods, Garrett T2 turbocharger, carburettor | FIA 5262 | best documented |
| **5 Alpine**, 1976 | 1397 cc, pushrods, hemispherical head, no turbocharger | FIA 5650. The rod, 128 mm, is on the form of the [Alpine Turbo, 5003](https://historicdb.fia.com/sites/default/files/car_attachment/1611154801/homologation_form_number_5003_group_a.pdf), p. 3 | good |
| **5 Turbo**, engine behind the seats | 1397 cc, pushrods, turbocharger, injection | [FIA 205](https://historicdb.fia.com/sites/default/files/car_attachment/1662976801/homologation_form_number_205_group_b.pdf), rod 128 mm, p. 3 | rod and lift published, timing not read |
| **5 GTL** | 1108 cc, as in the Renault 4 GTL | FIA 5841 | good, but the same engine as section 3.2 |
| Supercinq **GTE** | 1721 cc, injection | seen in search results only | not studied |

The maintainer may also think of the Peugeot 205 GTI, the rival of the same years. It is in section 6.

**The rest of this section is about the GT Turbo.**

**Document opened.** FIA form 5262, groups A and N, *Renault 5 GT Turbo C405*, valid 1 April 1985, French and English, 99 pages, free, **A**. https://historicdb.fia.com/sites/default/files/car_attachment/1613124001/homologation_form_number_5262_group_a.pdf . Engine p. 2 to 5, photos p. 11 and 12, ports p. 14, turbocharger p. 17 to 20 with a section of its pressure control. Group N pages at pdf p. 73 to 82.

| Value | Figure | Where | Confidence |
|---|---|---|---|
| Bore, stroke | 76 mm, 77 mm | p. 3, extension 18/03 | C1. The first page said 77.2 mm. The extension of October 1987 corrects it |
| Rod, centre to centre | 128 mm ± 0.1 | p. 3 | C1 |
| Pin to piston crown | 38.2 mm ± 0.1 | N p. 2 | C1 |
| Block height, piston at the top | 203.9 mm, 0.8 mm above the block | N p. 2 | C1. 128 + 38.5 + 38.2 = 204.7 = 203.9 + 0.8 |
| Cylinder spacing | 85 mm | as for the Renault 4 GTL | DER |
| Firing order | 1-3-4-2 | club sheet of section 3.2, which names the C1J Turbo | C2 |
| Inlet opens, closes | 14° before top, 66° after bottom | N p. 3, clearance 0.40 mm | C1 |
| Exhaust opens, closes | 54° before bottom, 26° after top | same | C1 |
| Valve lift | 7.85 mm, and a table every 20° | p. 4, N p. 4 | C1 |
| Cams | width 26.9 and 26.8 mm, height 32.15 mm, with a lift table | N p. 3 | C1 |
| Valves | 34.2 and 29 mm, angle between them zero | p. 4, 5 and 10 | C1 |
| Position | across the car, leaning 12°30' to the rear | p. 2 | C1 |
| Turbine wheel | 11 blades, 47 mm and 35 mm | p. 17 | C1 |
| Compressor wheel | 6 + 6 blades, 48 mm and 33.9 mm | p. 17 | C1 |
| Carburettor | one Solex 32 DIS, throat 25.25 mm | p. 3 and 4 | C1 |

**What it teaches.** The exhaust gas drives a pump that pushes more air into the engine. The air is cooled, then blown through a carburettor. The head uses the simple valve gear of the Renault 4.

**Work: small to medium** after the Renault 4 GTL, large if done first.

**Verdict: ready to draw** once the maintainer confirms the car, with the same reserve on the firing order.

**Photo.** [1989 Renault 5 GT Turbo HCC25.jpg](https://commons.wikimedia.org/wiki/File:1989_Renault_5_GT_Turbo_HCC25.jpg), MrWalkr, CC BY-SA 4.0. Nobody in the picture. For the 5 Alpine: [W11965 Renault 5 Alpine 1978](https://commons.wikimedia.org/wiki/File:W11965_Renault_5_Alpine_1978_GS_PoleSud_20260909_170618272PXL.jpg), Llann Wé², CC BY-SA 4.0, a rope barrier crosses the car.

### 3.4 Mini: 848 cc, 1959

**Why this one.** It is the engine of the first Mini, and two forms agree on its timing. The forms of the faster Mini Cooper contradict each other.

**Documents opened** (FIA forms: English, free, **A**)
- Form 1047, group T, *Austin 7 (Mini 850)*, valid 17 September 1959. Engine p. 3, gears p. 5. https://historicdb.fia.com/sites/default/files/car_attachment/1601035201/homologation_form_number_1047_group_t.pdf
- Form 5027, group A, *Austin Mini 848*, form of 1966. Photos p. 3, ports p. 4, engine p. 8 to 11. https://historicdb.fia.com/sites/default/files/car_attachment/1601035201/homologation_form_number_5027_group_a.pdf
- Form 5026, group 1, *Morris Mini Minor 848*, valid 1 January 1966. Same engine as form 5027. Photo of the head from below p. 3. https://historicdb.fia.com/sites/default/files/car_attachment/1601034301/homologation_form_number_5026_group_1.pdf
- Form 5502, group A, *Rover Mini Cooper 1.3i*, valid 1 January 1994. Engine p. 4, 5 and 8, gearbox p. 13. https://historicdb.fia.com/sites/default/files/car_attachment/1601033401/homologation_form_number_5502_group_a.pdf
- Forms 1300 and 5028, *Mini Cooper S 1275*, and 5013, *Mini Cooper 998*. https://historicdb.fia.com/sites/default/files/car_attachment/1601034601/homologation_form_number_1300_group_t.pdf , https://historicdb.fia.com/sites/default/files/car_attachment/1601034301/homologation_form_number_5028_group_1.pdf , https://historicdb.fia.com/sites/default/files/car_attachment/1601034301/homologation_form_number_5013_group_1.pdf
- *The Evolution of Modern Small Car Engines*, Motor Sport, May 1964, p. 35, English, free, **B**. https://www.motorsportmagazine.com/archive/article/may-1964/35/the-evolution-of-modern-small-car-engines/ . Summary of a paper by W. V. Appleby, chief designer of engines at BMC. It tells how the 848 cc came from the 948 cc: same block, head, valves and timing gear, shorter stroke.
- A BMC workshop manual exists. Paid reprints were seen in search results only, none was opened.

| Value | Figure | Where | Confidence |
|---|---|---|---|
| Bore, stroke | 62.94 mm, 68.26 mm | 5027 p. 8 | C1 |
| Rod, centre to centre | 146.1 mm ± 0.1 | 5502 p. 4 | C1 for the 1.3i of 1994. For the 848: 218.4 - 38 - 34.13 = 146.3 at most (DER, form 1047), so the two agree. Motor Sport also says that the 1098 cc kept rods of the standard length of the family |
| Pin to piston crown | 38.05 mm | 5027 p. 8 | C1 |
| Crankshaft centre to top of block | 218.4 mm | 1047 p. 3 | C1 |
| Firing order | 1-3-4-2 | 1047 p. 3 | C1 |
| Main bearings, crankpins | three of 44.46 mm, 41.29 mm | 5027 p. 8 | C1. The form gives 1.6254 in for the crankpins and converts it wrongly to 40.88 mm |
| Inlet opens, closes | 5° before top, 45° after bottom | 1047 p. 3, 5027 p. 9 | C1 |
| Exhaust opens, closes | 40° before bottom, 10° after top | same | C1 |
| Valve lift | 7.14 mm (5027), 7.24 mm (1047) | same | C1, two values |
| Timing clearance | 0.3 mm (5027), 0.48 mm (1047) | same | C1, two values |
| Cams, centre to nose, centre to back, width | 20.57, 14.53, 29.06 mm | 5027 p. 10 | C1 |
| Valves | 27.8 and 25.4 mm | 5027 p. 9 | C1 |
| Valve angle | upright | 5502 p. 5 | C1 for the 1.3i |
| Camshaft | in the block, one roller chain | 1047, 5027 | C1 |
| Gearbox | 28/19 with 32/13, 28/19 and 23/24, final drive 64/17 | 1047 p. 5 | C1. The 5027 form gives a later set |
| Cylinder spacing, 1 to 2 and 3 to 4 | about 71.1 mm | Motor Sport | DER: the 1098 cc kept the cylinder centres of the 948 cc, with a bore of 64.58 mm and 6.5 mm of metal between the bores |
| Cylinder spacing, 2 to 3 | about 81 mm | the cut engine of Birmingham, below | estimate. The first reading, 72 to 73 mm, came from the chambers on the photo of the head. They are spaced almost evenly, but they do not stand over the middle of their bores |
| Gears from the engine down to the gearbox | see below | | NF in an official document |

**Found while drawing it (December 2026).** Forms of sister engines, all from the same FIA database (English or Italian, free, **A**). They fill gaps that the forms of the 848 cc leave.

| Value | Figure | Where | Confidence |
|---|---|---|---|
| Lift on the way up | three quarters of the lift 67.5° after the opening, all of it at 115° | 1047 p. 3 | C1. The fraction is hard to read there, form 1300 p. 3 has the same printed line |
| Power, torque | 34 bhp at 5500 rpm, 44 lb ft at 2900 rpm | 5026 p. 10 | C1 |
| Rod, centre to centre | 146.05 mm ± 0.1 | [form A-5079](https://historicdb.fia.com/sites/default/files/car_attachment/1601070301/homologation_form_number_5079_group_a.pdf), *MG Metro*, 1982, p. 3 | C1 for the 1275 cc. The form of 1994 rounds it to 146.1 |
| Valves | length 90.6 mm ± 0.4, stem 7.1 mm, angle 0° | A-5079 p. 4 and 10 | C1 for the 1275 cc |
| Ratio of the gears down to the gearbox | 1 to 1 | A-5079 p. 7, article 605 e | C1 for the MG Metro. The first document found that gives it |
| Gasket of the head | 0.8 mm | [form 5673](https://historicdb.fia.com/sites/default/files/car_attachment/1601033401/homologation_form_number_5673_group_a.pdf), *Innocenti Mini 90 SL*, 998 cc, 1977, p. 9. Motor Sport also says 1/32 in for the 948 cc | C1 |
| Place of the gears down to the gearbox | the end of the gearbox, open, with the gear of its input shaft and the bearing of the idler | 5673 p. 6, photo H | measured below |
| Place of the clutch and of the primary gear | "between the rear main bearing and the flywheel" | Motor Sport, May 1964, p. 35 | C1 |

**Measured on photos.** No drawing of this engine was found, so its layout is measured. Everything here is an estimate.

- **The cut engine.** [Photo of an engine of the family cut along its cylinders](https://commons.wikimedia.org/wiki/File:BMC_cutaway_engine_at_Birmingham_Museum_Collection_May_2015_(3).jpg), Birmingham, CC BY-SA 3.0. It has an automatic gearbox, so only its engine and the row of its three gears serve here. The place of the camera was computed from the height of the block (218.4 mm) and from the spacing of a pair (71.08 mm). The error left is under 1.3 mm.
- **The heads.** Form 5027 p. 3 and form 5026 p. 3, photos L, with the published diameters of the valves as the scale.
- **The front of the engine.** [Photo of a sister engine of 803 cc](https://commons.wikimedia.org/wiki/File:Austin_A35_van_engines,_original_948cc_left,_replacement_803cc_right,_Swindon,_March_1985_Scans636_(10466635873).jpg), CC BY 2.0: the round cover of the camshaft sprocket next to the pulley of the crankshaft.

| Value | Figure | How |
|---|---|---|
| Spacing, 2 to 3 | 80.8 mm ± 1.5 | cut engine |
| Valves from the middle of the engine | exhaust 22 and 131 mm, inlet 55.5 and 97 mm, ± 2 | cut engine and both heads agree within 2 mm |
| Row of valves | 5.2 mm from the axis of the cylinders, towards the manifolds | form 5027. The axis is supposed halfway between the two rows of studs |
| Rods | 64 mm from the axis of the cylinders, beyond the rocker shaft on the side of the manifolds. Each one stands level with its valve along the engine | both heads |
| Rocker shaft | 95 mm above the block, 35.3 mm towards the manifolds | height on the cut engine. The offset gives the declared lift, and falls near the studs of the shaft (39 mm) |
| Camshaft | 94 mm above the crankshaft, 68 mm towards the manifolds, ± 8 | the rollers of the chain on the cut engine, and the angle of 39° from the upright on the sister engine |
| Chain | rollers every 9.5 mm | cut engine |
| Sprockets | 18 and 36 teeth, ± 2 and 4 | the larger one must fit its cover. The ratio, 1 to 2, is certain |
| Idler | 83 mm under the crankshaft, ± 5 | cut engine |
| Input gear | 83 mm further, about 37° towards the rear of the car | photo H of form 5673. The gear is on the side of the differential, whose joints for the drive shafts show on photos H and J |
| Teeth of the three gears | 24, 31 and 24 | a [seller of parts](https://www.somerfordmini.co.uk/manual-gearbox-primary-idler-and-1st-motion-shaft-drive-gears), rank C, lists them for 1959 with their BMC numbers: 22A79, 22A304 and 2A3545. The ratio of the MG Metro, the teeth seen on photo H and the sizes on the cut engine agree with it |

**Clearance of the valves.** Form 1047 measures the timing with 0.48 mm, form 5026 with 0.3 mm on a cold engine, and both give the same angles. With a rocker ratio of 1.25 and 0.3 mm, the lobes of form 5026 open the valves by 7.24 mm, as form 1047 says. With 0.48 mm they would open by 7.07 mm.

**Which way it turns.** The idler gives the gearbox the direction of the crankshaft, the gearbox keeps it (two pairs of gears), and the final drive reverses it (one pair). For the car to go forwards, the top of the crankshaft must move to the rear of the car: clockwise for who looks at the chain.

**What to draw of the gearbox.** Its case, which is also the sump, and the three gears that lead down to it. The gears inside stay hidden: their teeth are published, but no document gives the place of their shafts. The page must say so.

**Searched without result for these gears.** A patent of Issigonis or of BMC, a paper on the car, an Australian army manual of the Moke. Only a seller of parts gives their teeth.

**Two traps.** Do not measure the spacing on the heads of the Cooper S (form 5028): Motor Sport says that this engine was the first of the family to change its cylinder centres. Form 5013 was corrected in July 1969: "The figures on Page 9 of the original Form of Recognition are incorrect." The right timing of the Cooper 998 is 5° / 45° / 51° / 21°. Forms 1300 and 5028 still differ on the inlet of the Cooper S (5° / 45° or 10° / 50°).

**What it teaches.** The whole gearbox sits in the oil under the engine, so the car can be very short. Two cylinders share one inlet port. The SU carburettor opens its own throat with a piston.

**Work: medium to large.** The engine alone is medium. The gearbox can reuse `toothed-wheel` and much of the Twingo gearbox, but its layout is new.

**Verdict: ready to draw for the engine.** Its motion is documented. The way down to the gearbox needs estimates.

**Photo.** [Morris Mini-Minor 1959 (621 AOK).jpg](https://commons.wikimedia.org/wiki/File:Morris_Mini-Minor_1959_(621_AOK).jpg), DeFacto, CC BY-SA 2.5. Its description says it was the first Mini with a Morris badge off the line. Nobody in front.

### 3.5 Citroën 2CV: 425 cc, 2 CV AZ, 1965

**Why this one.** It is the only 2CV whose full form was found. By its date and power it should be the engine type A 53, made from February 1963 (Méhari Club Cassis, C, https://infos-club.mehariclub.com/?p=3949 , a history of all the 2CV engines without rod length). The later 602 cc is documented only through its sisters: the Dyane 6 and the Ami 6.

**Documents opened**
- FIA form 5033, group 1, *2 CV AZ*, 16 November 1965, French, free, **A**. Photos p. 3, ports p. 4, engine p. 8 to 10. https://historicdb.fia.com/sites/default/files/car_attachment/1601072101/homologation_form_number_5033_group_1.pdf
- FIA form 1025, extensions of 1963, photos of heads, pistons and valves, French, free, **A**. https://historicdb.fia.com/sites/default/files/car_attachment/1601086801/homologation_form_number_1025_group_t.pdf
- FIA form 5278, *Dyane 4*, 435 cc, 1968, and form 5277, *Ami 6*, 602 cc, 1968, French, free, **A**. https://historicdb.fia.com/sites/default/files/car_attachment/1601061601/homologation_form_number_5278_group_1.pdf , https://historicdb.fia.com/sites/default/files/car_attachment/1601061601/homologation_form_number_5277_group_1.pdf
- FIA form 5279, *Dyane 6*, 602 cc, October 1968, French, free, **A**. Very clear photos p. 12. https://historicdb.fia.com/sites/default/files/car_attachment/1601061601/homologation_form_number_5279_group_1.pdf
- Citroën, parts catalogue no. 446, *2 CV*, 1949 to 1969, edition of November 1969, five languages, **A**. Exploded views of the crankcase, cylinders and crankshaft p. 14 and 15, of the camshaft and valves p. 24 to 27, with some sizes. The copy read is hosted by a parts dealer who does not appear authorised: **cite, no link**. No legitimate edition was looked for.

| Value | Figure (form 5033) | Confidence |
|---|---|---|
| Bore, stroke | 66 mm, 62 mm, 424 cc | C1 |
| Rod, centre to centre | | **NF**. Only a seller's "about 130 mm" for another crankshaft, not a source |
| Pin to piston crown | 50.5 mm | C1 |
| Crankshaft | in several parts, two main bearings of 43 and 48 mm, crankpins 36 mm, one-piece rods | C1, rods from the catalogue |
| Inlet opens, closes | 47° before top, 89° after bottom, clearance 0.20 mm | C1 |
| Exhaust opens, closes | 85° before bottom, 51° after top, clearance 0.20 mm | C1 |
| Valve lift, valves | 7.2 mm, 39 and 32 mm | C1 |
| Cams, centre to nose, centre to back, width | 19.379, 13.25, 26.50 mm | C1 |
| Camshaft | in the crankcase, by gears | C1 |
| Fan | 26.7 cm, 6 blades | C1 |
| Offset of the two cylinders, valve angle, gear teeth | | NF |

The timing looks very wide because it is given at a small clearance. The forms of 1968 give it at 1 mm and look narrow: the Dyane 4 opens its inlet 2°05' **after** the top. The two are not to be mixed.

**Rod length.** The exploded view of the catalogue (p. 14) shows the crankshaft with its two rods, but it is drawn at an angle and the big ends are hidden behind the webs. It gives the shape of the rods, not a length to trust. The club history says that the engine of February 1963 received new rods, so a length found for an older 425 cc would not do. The surest way is a Citroën repair manual, or a rod measured by a club or a museum.

**If the maintainer pictures the 602 cc.** Dyane 6 (form 5279): bore 74, stroke 70, compression 8.5, pin to crown 46.4 mm, bearings 52 and 56 mm, valves 40 and 34 mm, lift 7.5 mm, timing at 1 mm clearance 0°05' after top / 49°15' / 35°55' / 3°30', fan 27 cm with 8 blades. No rod length either. Call it the engine of the Dyane 6.

**What it teaches.** Two pistons that move out together and balance each other. A crankshaft built in parts around rods that have no cap. One double coil that fires both plugs at once, once for nothing.

**Work: medium after the Beetle, large before it.**

**Verdict: feasible with estimates**, better after one more search for the rod. The missing length changes the motion of the piston a little, and the width of the engine more.

**Photo.** [2CV AZAM 1965 (Frans).jpg](https://commons.wikimedia.org/wiki/File:2CV_AZAM_1965_(Frans).jpg), FaberL, CC BY-SA 4.0. Nobody in the picture. It is an AZAM of the same year: check that it had the same engine, or name the photo exactly.

### 3.6 Jaguar E-Type: 3.8 litres, 1961

**Why this one.** It is the first E-Type, and its form carries the firing order and the height of the block. The 4.2 is the second choice.

**Documents opened**
- FIA form 34, *E-Type 3.8*, June 1961, English, free, **A**. Engine p. 3, photos p. 2 and 4. https://historicdb.fia.com/sites/default/files/car_attachment/1603792050/homologation_form_number_34_group_gt.pdf
- FIA form 100, same car with racing options, English, free, **A**. Many photos of the head. https://historicdb.fia.com/sites/default/files/car_attachment/1601087101/homologation_form_number_100_group_gt.pdf
- FIA form 619, *E-Type 4.2 Series 2*, August 1968, English, free, **A**. Ports with all their positions along the head p. 4. https://historicdb.fia.com/sites/default/files/car_attachment/1601036402/homologation_form_number_619_group_gt.pdf
- Jaguar Classic, parts catalogue *E-Type Series 1 3.8*, section Engine, English, free, **A**. Exploded view of the block, crankshaft, rods and pistons, plate 1, p. 7. No dimension, no cylinder head in this section. https://parts.jaguarlandroverclassic.com/catalogue/etype-series-1-3-8/engine/ . The viewer uses Flash: the page may show nothing in a visitor's browser.

| Value | Figure (form 34) | Confidence |
|---|---|---|
| Bore, stroke | 87 mm, 106 mm, 3781 cc | C1 |
| Rod, centre to centre | | **NF**. Subtraction does not work, the domed piston rises above the block |
| Pin to piston crown | 57 mm for the 9 to 1 piston | C1 |
| Crankshaft centre to top of block | 291 mm | C1 |
| Firing order | 1-5-3-6-2-4 | C1 |
| Main bearings, crankpins | 69.85 mm, 52.98 mm | C1. Seven main bearings on form 619 |
| Inlet opens, closes | 15° before top, 57° after bottom, clearance 0.25 mm | C1 |
| Exhaust opens, closes | 57° before bottom, 15° after top | C1 |
| Valve lift, valves | 9.5 mm, 44.4 and 41.3 mm | C1 |
| Cams, centre to nose, centre to back, width | 22.99, 13.22, 26.44 mm | C1, form 619, for the 4.2 |
| Camshafts | two, chain in two stages | C1 |
| Valve angle, cylinder spacing, chain teeth | | **NF** |

On the 4.2, the exhaust ports are 96.0, 96.0, 111.1, 96.0 and 96.0 mm apart (DER, form 619 p. 4). The ports do not have to follow the cylinders, so this is a guide, not a spacing. It must not be carried over to the 3.8.

**What would unblock it.** W. M. Heynes, *The Jaguar Engine*, Institution of Mechanical Engineers, 1953, seen in search results only, paid. A workshop manual in a legitimate edition would do as well, none was opened.

**What it teaches.** Two camshafts right above the valves, one chain that climbs in two steps, round combustion chambers, six cylinders that balance each other, three carburettors. The Ferrari already shows two camshafts per bank, so the new lessons are the six in line and the chain.

**Work: large.**

**Verdict: feasible with estimates**, but the rod, the valve angle, the spacing and the chain would all be estimates. Better to wait for one more document.

**Photo.** [Jaguar E-Type 3,8 Coupé (Series I, 1962) (52865278472).jpg](https://commons.wikimedia.org/wiki/File:Jaguar_E-Type_3,8_Coup%C3%A9_(Series_I,_1962)_(52865278472).jpg), Charles from Port Chester, CC BY 2.0. Nobody in front, visitors stand in the background.

## 4. Questions for the maintainer

1. **Which Renault 5?** The Supercinq GT Turbo, the 5 Alpine, the 5 Turbo, or perhaps the Peugeot 205 GTI?
2. **Which Renault 4?** The GTL of 1978 and later is ready. The "4L" of the 1960s has another engine, with no rod length.
3. **Which 2CV?** The small 425 cc of the 1960s, or the 602 cc of the last ones?
4. **Can the maintainer open a free Renault account?** See the next section. It would probably give an official proof of the firing order of the Renault engines.
5. **Is a paid document acceptable?** The Heynes paper would probably unblock the Jaguar. The 1963 book of section 5 would help the Mini and the Renaults.

## 5. What could not be opened

- **Renault workshop manuals.** Renault itself hosts 64 old manuals: https://theoriginals-services.renault.com/fr/manuals . The covers and one page are public. The rest asks for a free account, so it was not opened. The useful ones: MR175 and MR176 (Renault 4), MR193 (Renault 5), MR257 (its cover drawing shows a Supercinq), MR221 (5 Turbo), and MR305 and MR306 (Twingo, which may also unblock the D7F engine of the first report).
- **A book that would settle several points at once.** *Design of small engines for mass-produced motor cars*, Institution of Mechanical Engineers, 1963, 124 pages. It holds the illustrated papers of Appleby (Mini) and Bachex (Renault) that Motor Sport only summarises. Known from Motor Sport (November 1964) and from library records in search results. No copy on line was found, a library or a second-hand seller may have it.
- **Jeep engine manual TM 9-1803A**: two sites refused automated reading.
- **Seen in search results only**: the Heynes paper, the paid manuals for the Mini, a British report of 1947 on the Volkswagen (BIOS no. 998), of which no copy was found.

## 6. Three other iconic cars

Only the first is clearly better documented than the list.

1. **Peugeot 205 GTI 1.9.** FIA form 5325, group A and group N, French, free, **A**: https://historicdb.fia.com/sites/default/files/car_attachment/1600902901/homologation_form_number_5325_group_a.pdf and https://historicdb.fia.com/sites/default/files/car_attachment/1601058301/homologation_form_number_5325_group_n.pdf . Bore 83, stroke 88, rod 143 ± 0.1, timing 26.5° / 58° / 61° / 17° (± 3°) at 0.4 mm, lift tables, valves 41.8 and 34.7 mm, engine leaning 30° to the rear. One camshaft, toothed belt: close to the Golf already published, so small work, but few new lessons. Firing order and cylinder spacing not found. Photo: [1991 Peugeot 205 GTi 1.9 Front.jpg](https://commons.wikimedia.org/wiki/File:1991_Peugeot_205_GTi_1.9_Front.jpg), Vauxford, CC BY-SA 4.0, somebody sits at the wheel.
2. **Porsche 911.** FIA forms 3062 (2.7 litres, 1973) and B-282 (Carrera 3.2, 1986), German, free, **A**: https://historicdb.fia.com/sites/default/files/car_attachment/1601075701/homologation_form_number_3062_group_3.pdf and https://historicdb.fia.com/sites/default/files/car_attachment/1653469201/homologation_form_number_282_group_b.pdf . The valve angles are published (25°30' and 30°15'), but the rod length is left blank. Not better than the Beetle, though a fine step after it.
3. **Jeep Willys MB.** US War Department, *TM 9-803*, 1944, free, public domain in the US, **A**: https://www.ibiblio.org/hyperwar/USA/ref/TM/pdfs/TM9-803.pdf . P. 104: bore 3 1/8 in, stroke 4 3/8 in, firing order 1-3-4-2, with cut views after it. No rod length nor timing found there. Its valves stand beside the cylinders, a layout the site does not have.

## 7. Modern equivalents

First ideas from general knowledge, not checked (MEM).

- **Renault 5 and Renault 4:** the electric Renault 5 and Renault 4 E-Tech. One electric motor could serve both pages, after the Nissan LEAF.
- **Volkswagen Beetle:** the last Beetle used the TSI family, near the EA211 of the first report. The electric ID.3, with its motor at the back, is the other idea.
- **Mini:** the three-cylinder BMW engine of the Mini Cooper.
- **Citroën 2CV:** no direct heir. The three-cylinder PureTech of the C3 is the nearest small Citroën engine.
- **Jaguar E-Type:** the supercharged V6 of the F-Type.
- **Peugeot 205 GTI:** the electric e-208.
