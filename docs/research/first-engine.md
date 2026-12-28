# First engine for the site: Volkswagen EA827 1.8, code DX (Golf I GTI)

Research date: 2026-12-26. Oil, coolant and EA211 completed on 2026-12-27.

## 0. How to read this report

**Confidence**

| Mark | Meaning |
|---|---|
| **C** | Confirmed: I opened the source and read the value |
| **W** | Weak: a single weak source (retailer, enthusiast site) |
| **D** | Derived: calculated here from C values, formula given |
| **M** | From memory, unverified. Do not publish without a source |
| **NF** | Not found |

**Source rank**: A = manufacturer, standard, government manual, patent, SAE. B = recognised publisher, university, ministry, museum. C = specialist site or retailer. Anything resting only on rank C is flagged.

**Core sources**

| ID | Rank | Source | Link |
|---|---|---|---|
| S1 | A | FIA/FISA homologation form A-5096, "Volkswagen 17 Golf GTI", Group A, valid from 1 Jan 1983, 31 pp., German/English. Data declared by Volkswagenwerk AG | [PDF](https://historicdb.fia.com/sites/default/files/car_attachment/1601069401/homologation_form_number_5096_group_a.pdf), [car page](https://historicdb.fia.com/car/volkswagen-golf-gti-typ-17) |
| S2 | A | FIA form N-5096, Group N supplement for the same car, valid from 1 Jan 1984, 14 pp. (scan) | [PDF](https://historicdb.fia.com/sites/default/files/car_attachment/1601069401/homologation_form_number_5096_group_n.pdf) |
| S3 | A | FIA form 5212, Golf II GTI (Typ 19), 1781 cm³, 1984. Same engine data, much cleaner scan (PDF pp. 2–5 and 45–47) | [PDF](https://historicdb.fia.com/sites/default/files/car_attachment/1601064901/homologation_form_number_5212_group_a.pdf) |
| S4 | A by origin | *Volkswagen Workshop Manual Golf / Golf Cabriolet / Scirocco Mk1*: "4 Cyl. injection engine (2-valve), Mechanics" (Repair Groups 10, 13, 15, 17, 19, 20, 26) and "K-Jetronic / Ignition system" (RG 25, 28) | **No link.** See warning below |
| S5 | A | Volkswagen Newsroom, *Engine versions Golf 1 GTI* and *Vehicle data Golf 1 GTI* | [engines](https://www.volkswagen-newsroom.com/en/engine-versions-golf-1-gti-profile-19500), [vehicle](https://www.volkswagen-newsroom.com/en/vehicle-data-golf-1-gti-profile-19499) |
| S6 | A | US Army TM 9-8000, *Principles of Automotive Vehicles*, 25 Oct 1985, with Change 1 | [archive.org](https://archive.org/details/tm-9-8000-principles-of-automotive-vehicles-1985) |
| S7 | A | Audi SSP 920253, *The Audi 1.4l TFSI Engine* (EA211), hosted by the US road-safety agency NHTSA | [PDF](https://static.nhtsa.gov/odi/tsbs/2015/MC-10124696-9999.pdf) |
| S8 | A | *Data Base for Light-Weight Automotive Diesel Power Plants, Volume II: Discussion and Results*, B. Wiedemann, R. Schmidt, Volkswagenwerk AG for the US Department of Transportation, December 1979, DOT-TSC-NHTSA-79-62-II. Printed page = PDF page − 26. **Related engine, not the DX**: the 1.5 L diesel, whose "design base" is "the 1.5-liter gasoline engine" (p. 179) | [archive.org](https://archive.org/details/databaseforlight00wied_0) |
| S9 | A | *Passenger Car Spark Ignition Data Base, Volume II: Discussion and Results*, H. Oetting, Volkswagenwerk AG for the same department, December 1979, DOT-TSC-NHTSA-79-16 (II). **Related engine, not the DX**: the 1.6 L petrol engine of the Rabbit, the US Golf | [archive.org](https://archive.org/details/passengercarspar00oett_0) |
| S10 | A | Volkswagen Classic Parts, picture boards of the Golf Mk1 1982–84: exploded drawings with the engine codes of each part | Boards [115-011](https://www.volkswagen-classic-parts.com/catalog/en_de/bt?partNumber=068115105AN&illustration=115-011&normalizedIllustration=115011&episType=007), [115-021](https://www.volkswagen-classic-parts.com/catalog/en_de/bt?partNumber=056115561G&illustration=115-021&normalizedIllustration=115021&episType=007), [121-005](https://www.volkswagen-classic-parts.com/catalog/en_de/bt?partNumber=068121058C&illustration=121-005&normalizedIllustration=121005&episType=007), [121-001](https://www.volkswagen-classic-parts.com/catalog/en_de/bt?partNumber=056121113A&illustration=121-001&normalizedIllustration=121001&episType=007), [109-005](https://www.volkswagen-classic-parts.com/catalog/en_de/bt?partNumber=049109111C&illustration=109-005&normalizedIllustration=109005&episType=007), [133-001](https://www.volkswagen-classic-parts.com/catalog/en_de/bt?partNumber=049133379A&illustration=133-001&normalizedIllustration=133001&episType=007), [133-003](https://www.volkswagen-classic-parts.com/catalog/en_de/bt?partNumber=049133379A&illustration=133-003&normalizedIllustration=133003&episType=007), [911-000](https://www.volkswagen-classic-parts.com/catalog/en_de/bt?partNumber=055911063A&illustration=911-000&normalizedIllustration=911000&episType=007) |
| S11 | A | Volkswagen of America, *Jetta Hybrid Quick Reference Specification Book*, 2013 and 2014 (EA211, code CNLA), hosted by NHTSA | [2013](https://static.nhtsa.gov/odi/tsbs/2012/SB-10062540-7690.pdf), [2014](https://static.nhtsa.gov/odi/tsbs/2014/MC-10074000-2280.pdf) |
| S12 | A by origin | Volkswagen of America, SSP 820333, *The 1.4L EA211 Gasoline Engine* (code CNLA), February 2014 | **No link.** Read on a third-party site; the document forbids reposting without permission |

> **Warning about S4.** I read the workshop manual through an unofficial online reproduction. It must not be linked from the site. Values that rest **only** on S4 (journal tolerances, torques, pressures, clearances, thermostat, ignition) should be re-checked against a legitimately obtained copy (VW erWin, or a purchased Bentley/Haynes manual) before publication. Values also present in S1–S3 are safe to cite from the FIA forms.

> **Reading S10.** Trust the engine codes on the row of each part. The "model specification" text of a part page describes the whole board, not the part. The boards need JavaScript. They show shape and order, not to scale.

---

## 1. Choice of engine

### Verdict: the EA827 wins. The hypothesis holds, for a better reason than "it has all the parts"

| Criterion | EA827 water-cooled inline-4 | Beetle air-cooled flat-4 |
|---|---|---|
| Parts the project asked for (head gasket, timing belt, plugs, pistons, crankshaft) | All present (S1, S2, S4) | Air-cooled boxer: confirmed by [VW Newsroom](https://www.volkswagen-newsroom.com/en/vehicle-data-beetle-kaefer-16001600i-profile-19604) (C) |
| Head gasket | Yes, 1.6 mm tightened (S2 p.3) | Air-cooled heads are sealed to the cylinders "by soft metal rings", with separate cylinders: general statement, S6 p. 3-4. Not checked in a Beetle manual |
| Timing drive | Toothed belt (S1 p.4) | Gear-driven central camshaft with pushrods, no belt: **M** |
| Public, legal, manufacturer-declared dimensions | Exceptional: rod length, compression height, block height, gasket thickness and full cam-lobe table | Not researched in depth |
| Modern descendant to compare | Direct: belt-driven inline-4 EA211 | None |

The deciding argument is documentation. The FIA forms give the geometry a 3D model needs, declared by Volkswagen, on an official public server. The flat-4 is a good second engine, because it contradicts nearly every part of the first.

### Exact variant

**Volkswagen Golf I GTI 1.8 (Typ 17), engine code DX, 1781 cm³, 82 kW (112 PS), Bosch K-Jetronic, transistorised ignition with Hall sender and distributor, bucket tappets adjusted with shims.**

- Engine from 08/1982 (S4). Golf I 1.8 GTI listed 1982–1983 (S5).
- The code DX covers **three valve-timing versions** (S4). Use version 1, the one in the FIA form:
  1. up to 04/84: 6° / 49° / 45° / 8°, shim tappets. **Chosen.**
  2. 05/84 to 07/85: 2° / 45° / 45° / 8°
  3. from 08/85: hydraulic tappets, inlet opens 3° *after* TDC, closes 43°; exhaust 37° / 3°
- Do not mix in the earlier 1.6 GTI (code EG): 79.5 × 80 mm, 81 kW (S4 and [FIA form 5731](https://historicdb.fia.com/sites/default/files/car_attachment/1601039101/homologation_form_number_5731_group_1.pdf)). Rod, journals and valves differ.

---

## 2. Geometry

### 2.1 Bottom end

| Item | Value | Source | Conf. |
|---|---|---|---|
| Layout | 4 in line, transverse at front, liquid cooled | S1 p.2 | C |
| **Tilt in the car** | **15° to the rear** | S1 p.2, S3 | C |
| Bore | 81.01 mm (S1); 81.0 nominal (S4) | S1 p.3 | C |
| Stroke | 86.4 mm | S1 p.3 | C |
| Displacement | 1781 cm³ (445 per cylinder) | S1 p.2 | C |
| Compression ratio | 10.0 : 1 | S2 p.2, S4 | C |
| **Rod length, centre to centre** | **144 ± 0.1 mm** | S1 p.3, S3 | C |
| Rod big-end bore, without shells | 50.6 mm | S1 p.3 | C |
| Rod minimum weight | 572 g | S1 p.3 | C |
| **Compression height** (pin axis to crown) | **33.3 ± 0.05 mm** | S2 p.2, S3 | C |
| Piston | aluminium, 3 rings, 414 g min., bowl 11 cm³ | S2 p.2 | C |
| Piston diameter | 80.98 mm for the 81.01 bore | S4 RG13 | C (S4 only) |
| Piston pin | Ø 20 mm, length 54 mm (57 from 08/85) | S4 RG13 | C (S4 only) |
| Main journals | 5 plain bearings, Ø 54 mm | S1 p.3; S4: 54.00 −0.022/−0.042 | C |
| Rod journals | Ø 47.80 −0.022/−0.042 mm | S4 RG13 | C (S4 only) |
| Crankshaft | forged steel, one piece, 12,950 g min. | S1 p.3 | C |
| Overall block height, minimum | 277.8 mm (whole block, **not** crank to deck) | S2 p.2, S3 | C |
| **Deck height** (crank axis to gasket face) | **≈ 219.7 to 221 mm** | 43.2 + 144 + 33.3 = 220.5 with the crown flush; see conflict 1 in §7 | D |
| **Bore spacing** | **88 mm** | S8 p. 237: "The distance between cylinders is 88 mm throughout the entire engine family", written of the Volkswagen diesels; S8 p. 195 gives 88 mm for the 1.5 L block too. [Wikipedia](https://en.wikipedia.org/wiki/Volkswagen_EA827_engine) and [Curbside Classic](https://www.curbsideclassic.com/automotive-histories/engine-history-audis-ea827-engine-the-inline-four-that-could/) extend it to the EA827 | C, related engine |
| Head gasket, tightened | 1.6 ± 0.1 mm | S2 p.3, S3 | C |

### 2.2 Head and valvetrain

| Item | Value | Source | Conf. |
|---|---|---|---|
| Head | one piece, aluminium; minimum height 132.9 mm (S2) or 132.6 (S4) | S1 p.3, S2 p.2 | C |
| Combustion chamber in head / total | 29 cm³ / 49.47 cm³ | S2 p.2 | C |
| Valves per cylinder | 1 inlet + 1 exhaust | S1 pp.4–5 | C |
| Inlet valve | Ø 40.0 (FIA max. 40.1), stem 7.97, length 98.70 mm | S4, S1 p.4 | C |
| Exhaust valve | Ø 33.0 (FIA max. 33.3), stem 7.95, length 98.50 mm | S4, S1 p.5 | C |
| Valve seat angle | 45° | S4 RG15 | C (S4 only) |
| Springs, 2 per valve | outer Ø 30.6 / 21.1; wire 3.8 / 2.6; free length 37.9 / 33.1 mm | S2 p.4 | C |
| Camshaft | 1, overhead, 5 bearings Ø 26 mm | S1 p.4, S2 p.3 | C |
| Lobe | base circle Ø 38 mm, total height 48.8 mm | S2 p.3, S3 | C |
| **Lobe lift** | **10.8 mm** inlet and exhaust | S2 p.3 | C |
| Port at manifold face | inlet 32 × 36 mm; exhaust 26 × 34 mm (head side), ± 2 | S1 p.14 | C |

**Cam lift in mm against camshaft angle from the lobe peak** (S2 p.3, S3; symmetric on both sides):

| Cam angle | 0° | 5° | 10° | 15° | 30° | 45° | 60° | 75° | 90° | 105° |
|---|---|---|---|---|---|---|---|---|---|---|
| Inlet | 10.8 | 10.710 | 10.442 | 9.996 | 7.646 | 4.118 | 0.818 | 0.129 | 0.000 | – |
| Exhaust | 10.8 | 10.708 | 10.432 | 9.975 | 7.564 | 3.975 | 0.805 | 0.223 | 0.007 | 0 |

**Valve lift in mm against crankshaft angle after opening, measured with 1 mm clearance** (S2 p.4):

| Crank angle | 20° | 40° | 60° | 80° | 100° | 120° | 140° | 160° | 180° | 200° | 220° | 240° |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Inlet | 2.113 | 4.615 | 6.846 | 8.515 | 9.510 | 9.796 | 9.367 | 8.233 | 6.439 | 4.123 | 1.622 | 0 |
| Exhaust | 2.091 | 4.614 | 6.870 | 8.549 | 9.534 | 9.792 | 9.314 | 8.115 | 6.245 | 3.865 | 1.362 | 0 |

The two tables agree: 10.8 mm of lobe minus 1 mm of clearance gives the 9.8 mm peak. Interpolate the first table for the animation, then subtract the real clearance (§3). No invented cam profile is needed.

### 2.3 Belt, sprockets, flywheel

| Item | Value | Source | Conf. |
|---|---|---|---|
| Belt | 121 teeth, 18 mm wide, 9.525 mm pitch | [ContiTech CT848 at Spareto](https://spareto.com/products/contitech-timing-belt/ct848), retailer page, opened | W, rank C |
| Crankshaft sprocket | 22 teeth | [febi catalogue](https://partsfinder.bilsteingroup.com/article/febi/24680) (part is for related VW engines, not proven for DX) | W |
| Camshaft sprocket | 44 teeth | [SWAG 30040001 at Spareto](https://spareto.com/products/swag-gear-camshaft/30040001) | W, rank C |
| Ratio | 44 : 22 = 2 : 1, as a four-stroke requires | S6 p. 2-7 for the principle | D |
| Belt length, pitch diameters | 1152.5 mm; crank 66.7 mm; cam 133.4 mm | teeth × 9.525 (÷ π) | D from W |
| **Intermediate shaft sprocket** | same part as the camshaft sprocket, 049 109 111 C, DX in both lists; so the same tooth count, 44 | S10 boards 115-011 (item 9) and 109-005 (item 4); the count itself is W | C for the part, W for the count |
| V-belt | 9.5 × 950 mm, part 050 903 137, listed for the Golf I 1.8 GTI, DX, 08/82–12/83 | [Der Ersatzteile-Profi](https://www.der-ersatzteile-profi.de/artikel/keilriemen-a1046479), retailer page, opened; its details give a width of 10 mm. [Mecatechnic](https://www.mecatechnic.com/de-DE/p/riemen-fur-lichtmaschine-und-wasserpumpe-10-x-950-mm_GC35600) sells it as 10 × 950, for 8-valve engines without power steering | W, rank C |
| Coolant pump pulley, V-belt | Ø 133 mm at the edge, 26 mm deep, DX in the list of engine codes | [Heritage Parts Centre](https://www.heritagepartscentre.com/uk/026121031f-water-pump-pulley-for-1-6-1-8-engines.html), retailer page, opened | W, rank C |
| Crankshaft and alternator pulleys, V-belt | ≈ 133 and 70 mm at the edge | read on photos C and D of S1 p.11, at the scale of the block | Estimate |
| Alternator axis | ≈ 199 mm above the crankshaft, 190 mm to the front | height read on photo D, offset computed from the length of the V-belt; S4 fig. V13-0790 gives the same offset | Estimate |
| Flywheel | steel, 5,050 g with ring gear; clutch disc Ø 210 mm | S1 p.3, S2 p.6 | C |
| Flywheel radius at timing mark | ≈ 114.6 mm (12.0 mm arc for 6°) | S4 RG28 for the 12.0 mm | D |
| Flywheel outer diameter, ring gear teeth | – | – | NF |

---

## 3. Kinematics and timing

| Item | Value | Source | Conf. |
|---|---|---|---|
| Firing order | **1-3-4-2**; No. 1 at the pulley/belt end | S4 RG10, RG13 | C (S4 only) |
| Crank throws | 1 and 4 together, 2 and 3 together, 180° apart | S6 p. 3-18 (four-cylinder in-line) | C (general) |
| Full cycle | 720° of crankshaft, 360° of camshaft; one firing every 180° | S6 p. 2-7 and ch. 2 | C |
| Inlet opens / closes | **6° before TDC / 49° after BDC** | S2 p.3, S4 | C |
| Exhaust opens / closes | **45° before BDC / 8° after TDC** | S2 p.3, S4 | C |
| **Lift reference** | those angles are at **1 mm** | S2 p.3, S4 | C |
| Durations at 1 mm | inlet 235°, exhaust 233°, overlap 14° | 180+6+49; 180+45+8; 6+8 | D |
| Lobe centres | inlet 111.5° after TDC; exhaust 108.5° before TDC | midpoints, symmetric lobe | D |
| Valve clearance, warm | inlet 0.20–0.30; exhaust 0.40–0.50 mm | S4 RG15 | C (S4 only) |
| Ignition at idle | 6 ± 1° before TDC, vacuum hose off | S4 RG28 | C (S4 only) |
| Advance curve against speed and vacuum | mechanisms exist, **values not found** | S4 | **NF** |
| Idle speed | 950 ± 50 rpm (900 ± 100 with idle boost) | S4 | C (S4 only) |
| Speed limiter | 6,500–6,900 rpm, by the rotor arm | S4 RG28 | C (S4 only) |
| Power | 82 kW (112 PS) at 5,800 rpm | S5, S4 | C |
| Torque | **150 Nm** (S5) or **153 Nm** (S4), at 3,500 rpm | conflict 2 in §7 | C, conflicting |
| **Crankshaft rotation** | clockwise seen from the pulley end | [kfz-tech.de](https://www.kfz-tech.de/Engl/KurbelwDrehrichtung.htm) reports the DIN convention; nothing specific to DX | **W, rank C** |
| Distributor rotation | clockwise (sheet for the later 1.8i, code 2H) | golf1cabriolet.com | W, rank C |

**Piston position for the animation** (standard slider-crank, r = 43.2, L = 144, θ from TDC), distance below TDC:

`x = r(1 − cos θ) + L − √(L² − r² sin² θ)`

Check values: 30° → 7.42 mm; 60° → 26.54; **90° → 49.83**, already past mid-stroke (43.2); 120° → 69.74; 180° → 86.4.

**What the intermediate shaft drives** (S4 RG13, RG17, RG28; C, S4 only): the timing belt turns the shaft. A helical gear on the shaft turns the distributor. A tongue at the bottom of the distributor turns the oil pump. On this engine the fuel pump is electric (S2 p.5), so the shaft drives no fuel pump. That it drives a mechanical fuel pump on carburettor versions is **M**.

The distributor must turn at half crankshaft speed, since it serves four cylinders in 720°. The intermediate shaft has the same sprocket as the camshaft (S10 boards 115-011 and 109-005) and the same belt turns both. So it also turns at **half crankshaft speed** (D). S9 p. 112 agrees for the 1.6 L petrol engine: the oil pump turns at "the speed of the distributor shaft, i.e. to half the speed of the crankshaft".

---

## 4. Parts inventory

Functions are written in my own words. The general principle is covered by the S6 page given for each system. **Fails** cites a source when I opened one; **M** means from memory, unverified. "–" in the material column means not found.

### 4.1 Block and bottom end (S6 ch. 3, pp. 3-1 to 3-26)

| English / French | Function | Material | Attached to / driven by | When it fails |
|---|---|---|---|---|
| Cylinder block / bloc-cylindres | Holds the cylinders, crankshaft and coolant passages | Cast iron, no liners (S1 p.3) | On 3 mounts (S2 p.2) | Frost or overheating cracks (M) |
| Crankshaft / vilebrequin | Turns the pistons' up-and-down motion into rotation | Forged steel (S1 p.3) | 5 main bearings in the block | Breaks after combustion faults, sudden seizure or torsional vibration (Motorservice SI 1171) |
| Main and big-end bearing shells / coussinets de palier et de bielle | Carry the shaft on an oil film | – | Between journals and block or rods | Wear, scoring, seizure (MAHLE pp. 108–133) |
| Main bearing cap / chapeau de palier | Clamps the crankshaft into the block | Cast iron (S1 p.3) | Bolted at 65 Nm; No. 1 at pulley end (S4) | Wrong position ruins alignment (M) |
| Thrust washers / cales de réglage axial | Stop the crankshaft from moving lengthwise | – | Bearing 3 (S4) | Excess end float (limit in S4) |
| Connecting rod / bielle | Links piston and crankshaft | Steel, two-piece (S1 p.3) | Piston pin above, rod journal below | Can break through the block (M) |
| Piston / piston | Receives gas pressure, seals the moving end of the chamber | Aluminium (S2 p.2) | On the rod by its pin | Seizure from lack of clearance, oil or cooling (Kolbenschmidt pp. 10–24) |
| Compression rings / segments de compression (or d'étanchéité) | Seal the gas and pass heat to the cylinder: about 70 % of the heat the piston absorbs (Motorservice rings brochure, pp. 6–7) | – | Piston grooves, gaps 120° apart (S4) | Lost compression, piston overheating |
| Oil control ring / segment racleur | Scrapes surplus oil off the cylinder wall | – | Third groove | Oil consumption (Kolbenschmidt pp. 74–76) |
| Piston pin / axe de piston | Hinge between piston and rod | – | Ø 20 mm | Seizure in the bosses (Kolbenschmidt pp. 56–59) |
| Flywheel / volant moteur | Carries the crank between power strokes; carries clutch and ring gear | Steel (S1 p.3) | Bolted to crankshaft, gearbox end | Vibration, hard starting if the ring gear is worn (M) |
| Crankshaft pulley / poulie de vilebrequin | Drives the V-belt; carries a timing mark | – | Pulley end of crankshaft | Lost charging and coolant flow (M) |

### 4.2 Cylinder head and valvetrain (S6 pp. 3-4, 3-27 to 3-35)

| English / French | Function | Material | Attached to / driven by | When it fails |
|---|---|---|---|---|
| Cylinder head / culasse | Closes the cylinders; holds valves, ports, plugs, injectors, camshaft | Aluminium (S1 p.3) | Bolted to block: 40 Nm, 60 Nm, then +180° (S4) | Warps if overheated (M) |
| Camshaft / arbre à cames | Opens the valves at the right moment | – | 5 bearings; driven by the toothed belt | Worn lobes reduce lift (M) |
| Bucket tappet / poussoir à coupelle | Takes the cam's sideways push and presses the valve | – | Between lobe and valve | Noise, wear (M) |
| Adjusting shim / pastille de réglage | Sets valve clearance by its thickness, 3.00 to 4.25 mm (S4) | – | On top of the bucket | Too little clearance keeps the valve from closing (M) |
| Inlet valve / soupape d'admission | Lets the mixture in | – | In a guide in the head | Impact marks on the piston if it hits (MAHLE pp. 34–35) |
| Exhaust valve / soupape d'échappement | Lets burnt gas out | – | In a guide in the head | Burnt valve head (MAHLE pp. 104–105) |
| Valve springs / ressorts de soupape | Close the valve | – | 2 per valve (S2 p.4) | Valve no longer follows the cam (M) |
| Valve guide, seat / guide, siège de soupape | Centre the stem; seal the closed valve | – | Set in the head | Seat wear (MAHLE pp. 88–101) |
| Valve stem seal / joint de queue de soupape | Limits oil running down the stem | – | Top of guide | Oil consumption (Motorservice oil brochure, p. 8) |

Valve order from the belt end (S4 fig. V15-0624): **Ex-In, Ex-In, In-Ex, In-Ex**. Inlet and exhaust ports are on the **same side** of the head (S4 fig. V15-0636, S1 photos pp. 11–12).

### 4.3 Timing drive (S6 pp. 3-30, 3-31)

| English / French | Function | Material | Attached to / driven by | When it fails |
|---|---|---|---|---|
| Toothed belt / courroie de distribution (courroie crantée) | Keeps camshaft and crankshaft in step | Rubber with glass-fibre cords, in general (NTN-SNR p. 3) | Driven by the crankshaft sprocket | Engine stops; pistons may strike valves on engines where they can (NTN-SNR p. 3). See conflict 3 |
| Crankshaft sprocket / pignon de vilebrequin | Drives the belt | – | Crankshaft nose | Timing shift (M) |
| Camshaft sprocket / roue dentée d'arbre à cames | Turns the camshaft at half crank speed | – | Bolted at 80 Nm (S4) | Timing shift (M) |
| Intermediate shaft and sprocket / arbre intermédiaire et sa roue dentée | Drives distributor and oil pump | – | Driven by the belt, in the block | No spark and no oil pressure (deduced from the drive path) |
| Tensioner / galet tendeur | Presses on the smooth back of the belt | – | 45 Nm; correct when the belt just twists 90° between cam and intermediate sprockets (S4) | Overheats or lets the belt jump if set wrong (NTN-SNR p. 8) |
| Belt cover / carter de distribution | Keeps out dirt and oil | – | Front of engine | Contamination shortens belt life (M) |

### 4.4 Lubrication (S6 ch. 8, pp. 8-1 to 8-14)

| English / French | Function | Material | Attached to / driven by | When it fails |
|---|---|---|---|---|
| Oil sump / carter d'huile | Stores the oil: 3.5 L with filter (S4) | – | Under the block | Leaks (M) |
| Oil pump / pompe à huile | Gear pump that feeds the circuit | – | Driven by the distributor tongue (S4) | Lost pressure, then bearing damage (MAHLE pp. 124–129) |
| Strainer / crépine | Stops large debris before the pump | – | Pump inlet | Blocks: low pressure (M) |
| Relief valve / clapet de décharge | Limits pressure, opens at 5.7–6.7 bar (S4) | – | In the pump | Pressure too high or too low (M) |
| Oil filter / filtre à huile | Traps particles | – | On its flange | Abrasive wear (M) |
| Oil cooler / radiateur d'huile | Cools oil; thermostat starts to open near 110 °C (S4, DX to 7/84) | – | In front of the engine (S2 p.5) | Hot, thin oil (M) |
| Pressure switch / manocontact d'huile | Turns on the warning light | – | Oil circuit | False or missing warning (M) |

Test value: at least 2.0 bar at 2,000 rpm and 80 °C (S4).

**The path of the oil.** S8 describes it for the related 1.5 L diesel; nothing equivalent was found for the DX by name. Publish it as "the circuit of this engine family", and name the 1.5 L.

| Step | What the document says | Source | Conf. |
|---|---|---|---|
| Drive | "The gear-type oil pump is driven by a worm gear on the intermediate shaft." The diesel has a thrust cover "in the position occupied by the distributor on the spark ignition engine". On the DX the distributor sits there and its tongue turns the pump (S4) | S8 p. 211 | C, related |
| Pump speed | "half the speed of the crankshaft" | S9 p. 112, 1.6 L petrol | C, related |
| Sump to gallery | "drawn from the oil pan via the oil pump cover, which doubles as a suction tube", then "forced through the oil filter and into the main oil gallery" | S8 p. 211 | C, related |
| Gallery to crankshaft | "The main bearing supports and the main oil gallery in the cylinder crankcase are connected via bores" | S8 p. 211 | C, related |
| Main to rod journals | Holes drilled in the crankshaft: the principle of force-feed lubrication, for engines in general | S6 § 8-19, p. 8-13 | C, general |
| Feed to the head | One bore goes through the head gasket, then lateral bores reach the camshaft bearings | S8 p. 211 | C, related |
| Cams, tappets, valves | "splash lubricated from the camshaft bearings" | S8 p. 211 | C, related |
| Return | "through three large bores in the cylinder head and block" | S8 p. 211 | C, related |
| Pressure | Rises quickly, then stays constant "because of the control valve". The study assumes 6.2 bar over the whole speed range | S9 pp. 112–113, 1.6 L petrol | C, related |

The 6.2 bar falls inside the 5.7–6.7 bar of S4 for the relief valve.

**Shape and place**

- **Cross section** of the 1.5 L, S8 p. 185, fig. 5.1-6: intermediate shaft, vertical pump shaft, pump low in the sump with its suction tube, main gallery, and the filter hanging at an angle outside the block. Longitudinal section: p. 186, fig. 5.1-7. These are the best drawings found. The scale can be taken from the 80 mm stroke and 76.5 mm bore written on p. 186. A measurement on them is an estimate for the DX.
- **Intermediate shaft**, measured on both sections at the scale of the stroke and the bore: axis 72 mm in front of the crankshaft and 75 mm above it, two journals of 42 mm centred 166 mm before and 107 mm after the middle of the engine, gear at 144 mm. The pump shaft crosses 107 mm in front of the crankshaft and leans 5° to the front. Two holes, one above the other, lead to and from the filter at 103 mm. The lower one, of 12 mm, is level with the main gallery, and p. 185 shows the bore that joins them: it is the way back from the filter. The upper one, at 119 mm, is then the way in.
- **Oil passages**, measured on both sections at the same scale: main gallery of about 12 mm, 49 mm in front of the crankshaft and 107 mm above it, with one bore leaning from it to the top of each main bearing. In the head, a bore 23 mm in front of the camshaft and 44 mm below its axis: the drawing does not name it.
- **Bare head of the DX**, S1 p. 11, photo F, at the scale of its bolts: four holes larger than those of the coolant, at 0 and −75 mm along the engine near the front, and in both rear corners. A small channel beside a front bolt, at about 99 mm, is probably the feed of the head: S8 p. 185 shows a bore of about 6 mm that goes up from the main gallery to the gasket, 50 mm in front of the crankshaft, without naming it. The slot of the coolant is missing beside it.
- **Belt of the petrol engine**, S8 p. 209, fig. 5.1-25, beside that of the diesel: the tensioner bends the belt about 228 mm above the crankshaft. On the section of p. 186, at a better scale, its axis is 234 mm above it: the model takes that value. S8 p. 208: the belt wraps 135° of the crankshaft pulley on the petrol engine.
- **Pump**, S10 board 115-011: housing, shaft with tongue and gear, second gear, cover with suction tube and relief valve, strainer, baffle. The board shows two pumps (13 and 13A) and does not say which one the DX has. Pump 068 115 105 AN is listed for **diesel** engines only: do not use its size for the DX.
- **Filter**, S10 board 115-021: 056 115 561 G for the DX, 124 × 78 mm, on a bracket. A seal of the bracket with the oil-cooler thermostat is listed for EG, DX and JJ.
- **Sump**, S10 [103-002](https://www.volkswagen-classic-parts.com/catalog/en_de/bt?partNumber=051103601&illustration=103-002&normalizedIllustration=103002&episType=007): 051 103 601 for DX, JJ, EW, HN, 408 × 268 × 123 mm.
- The DX itself: S1 p. 11, photo D shows the filter on its bracket, near the distributor.

**Not found for the DX**: diameter and exact place of the drillings; which pump it has in a document of Volkswagen (two retailers list 027 115 105 for the DX, rank C: [Heritage](https://www.heritagepartscentre.com/uk/027115105-oil-pump-1-5-2-0-8v.html), [Mecatechnic](https://www.mecatechnic.com/en-GB/p/oil-pump-for-golf-1-gasoline_GC50200); one of these pages shows a photo of it); its size; where the oil cooler joins the circuit; a pressure in a document that can be linked.

**What closes and holds the engine** (ticket #145)

- **Sealing flanges of the crankshaft**: S10 board 103-002 shows one at each end of the block, items 17 (051 103 152, with DX in its list) and 24, with their seals 3 and 4. S8 p. 175 lists "Crankshaft sealing flanges, front and rear"; p. 185 and 186 show them in section. Seals from 16 to 23 mm of radius at the front, from 41 to 52 mm at the flywheel. P. 185 marks four bosses about 64 mm on each side of the crankshaft, 3 mm above it and 43 mm under it: our reading is that the screws go there. Board 103-002 also shows upper screws, not drawn in the model. The sump is screwed under the flanges too. The front one stands about 15 mm out of the block and the rear one 16 mm: the model has 12 and 13, because the sprocket is close to the front one and the flywheel to the rear one. Their outline is on no drawing at a known scale, and no page names their material: both are estimated.
- **Flange of the intermediate shaft**: S8 p. 186, two screws 35 mm above and below the shaft, and a seal.
- **Sump**: board 103-002 gives one gasket (34) and 20 screws M6 × 14 (37).
- **End of the block behind the belt**: board 103-002 (1) shows it flat, narrower above than below, with the opening of the crankshaft, that of the intermediate shaft and ears along its back edge. The drawing has no scale.
- **Bolts of the head**: S8 p. 185, washers 72 mm above the face of the gasket.
- **Tensioner**: S8 p. 186, its stud is screwed into the head, about 14 mm above the gasket. On the diesel it goes through the belt cover, where a nut holds it. Photos C and D of the DX show a smooth hump there and no nut: the model puts the nut under it.
- **Seal of the camshaft**: S8 p. 186, from 15.4 to 23 mm of radius, 10 mm long, in a ring of 29 mm that stands out of the head.
- **Belt cover**: on photos C and D of S1, its edge comes against the engine, a hump stands in front of the tensioner, and the heads of two screws are seen beside it at the back, about 161 and 101 mm above the crankshaft. S8 p. 209 shows the cover of the petrol engine in one piece. P. 186: above the head, it goes back behind the camshaft sprocket.
- **Not found**: whether the DX has a second guard behind the belt; the inside and the exact fixing of its cover; the exact outline of the block and of the head behind it; what closes the camshaft bearing on the side of the flywheel (S8 p. 186 shows a plug on the diesel).

### 4.5 Cooling (S6 ch. 9, pp. 9-1 to 9-9)

| English / French | Function | Material | Attached to / driven by | When it fails |
|---|---|---|---|---|
| Coolant pump / pompe à eau | Circulates the coolant | – | **V-belt, not the timing belt** (S4 figs. V13-0918, V13-0953) | Overheating, leaks (M) |
| Thermostat / thermostat (calorstat) | Keeps coolant out of the radiator until warm: opens near 85 °C, fully open near 105 °C (S4) | – | Coolant circuit | Stuck shut: overheats. Stuck open: runs cold (M) |
| Radiator / radiateur | Gives heat to the air | – | Front of car | Overheating (M) |
| Electric fan / ventilateur électrique | Pulls air at low speed; Ø 280 mm, 4 blades, PVC (S2 p.5) | PVC blades | Switched on at 92–97 °C (S4) | Overheats in traffic (M) |
| Expansion tank and cap / vase d'expansion et bouchon | Absorbs expansion; cap holds 1.2–1.5 bar (S4) | – | Circuit high point | Boiling, coolant loss (M) |

Capacity 6.5 L (S2 p.5).

**The path of the coolant.** S8 gives the logic on the related diesel. S10 board 121-005 gives the hoses with DX in the engine codes. The two agree.

| Step | What the document says | Source | Conf. |
|---|---|---|---|
| Pump | A V-belt from the crankshaft "powers the alternator and water pump". Housing of die-cast aluminium, off-centre at the front of the engine; it "contains a thermostat" | S8 p. 211 | C, related |
| Way out of the head | Diesel: "through a duct between cylinders 3 and 4". DX: hoses start from flanges on the head | S8 p. 211; S10 121-005 | C; the place differs by engine |
| **Small circuit**, cold | The radiator is bypassed: the pump draws coolant from the outlet of the head and "pumps it back into the cylinder block". On the DX, hose 2 goes from the flange of the head to the pump | S8 p. 211; S10 121-005 | C |
| **Large circuit**, warm | Head → hose 11 (533 121 101 F, for DX and JJ) → top of radiator → hose 1 → thermostat cover at the bottom of the pump | S10 121-005; schematic in S8 p. 212, fig. 5.1-28 | C |
| Heater | Its own loop: from the head, through a valve worked by hand, back to the pump. Return hose 026 121 063 A, for EG, DX, JJ | S8 pp. 211–212; S10 121-005 | C |
| Expansion tank | Joined to the circuit by two hoses (13, 14) | S10 121-005 | C |

The bypass keeps coolant moving in the block when the thermostat is shut: general principle in S6 § 9-9, p. 9-6.

**Thermostat temperatures: three documents, three answers.**

| Starts to open | Fully open | Engine | Source |
|---|---|---|---|
| 80 °C | 86 °C | 1.5 L diesel, 1979 | S8 p. 211 |
| ≈ 85 °C | ≈ 105 °C | Golf Mk1 injection engines | S4, no link |
| 80 °C or 87 °C | 91 °C or 102 °C | Parts 056 121 113 A and 068 121 113 H; the first is listed for a "diesel- industrial engine", the second for the diesels CR, JK and CY | S10 121-001 |

None that can be linked names the DX. The animation can show the switch from one circuit to the other. If it prints a temperature, it must name the engine it comes from.

**Coolant spaces**, measured on both sections of S8 at the scale of the stroke, so an estimate for the DX:

- Jacket of the block, p. 185: about 8 mm wide, from 5 to 7 mm outside the bore, closed just under the gasket. It goes down to about 78 mm above the crankshaft at the back, and 139 mm at the front, above the main oil gallery. The outer wall ends about 60 mm from the axis of the cylinders.
- P. 186 also draws a narrow space between two cylinders. The bores of the DX are 4.5 mm wider for the same spacing: whether it keeps this space is not documented, so the model leaves the metal there.
- Opening at the front of the block, p. 186: about 42 mm wide and 24 to 32 mm high (its lower edge is not clear), centred 147 mm before the middle of the engine and 125 mm above the crankshaft, with a bolt on each side. The drawing does not name it. It is where the pump of photo D is bolted: our reading.
- Head, p. 186: the coolant surrounds the guides of the valves, from about 14 to 62 mm above the gasket.
- Flange and bypass hose of the DX, S1 p. 11, photo D, at the scale of the spark plugs: the open pipe of the flange is between the third and the fourth plug, about 94 mm behind the middle of the engine and 53 mm above the gasket. The hose, about 30 mm wide, leaves it towards the belt, goes down beside the alternator, and ends at the upper pipe of the pump, about 42 mm above the axis. The lower pipe, for the radiator, is about 50 mm under the axis. A third pipe, just under the axis, is not drawn in the model.

Shape: S10 board 121-001 shows the pump apart, with housing, pulley, thermostat and cover. S1 p. 11, photo D shows it on the DX, with the thermostat housing low and the bypass hose.

### 4.6 Intake and fuel: Bosch K-Jetronic (S6 pp. 4-42, 4-43; Bosch patents in §5)

| English / French | Function | Material | Attached to / driven by | When it fails |
|---|---|---|---|---|
| Air filter / filtre à air | Cleans intake air | – | Before the air-flow meter | Abrasive wear (MAHLE pp. 6–7) |
| Air-flow meter with sensor plate / débitmètre d'air à plateau-sonde | Incoming air moves a plate; its position measures the air | – | Moved by air alone (S1 p.4) | Wrong mixture (M) |
| Fuel distributor / doseur-distributeur de carburant | Meters fuel to each injector according to the plate | – | On the air-flow meter | Uneven mixture (M) |
| Warm-up regulator / régulateur de réchauffage | Changes control pressure to enrich a cold engine: 1.0–1.4 bar cold at 20 °C, 3.4–3.8 warm (S4) | – | Control-pressure line | Bad cold or warm running (M) |
| Electric fuel pump / pompe à carburant électrique | Supplies system pressure, 4.7–5.4 bar (S4) | – | Rear floor (S2 p.5) | Engine stops (M) |
| Fuel accumulator / accumulateur de carburant | Holds pressure after stopping | – | Fuel line | Hard hot starting (M) |
| Injectors / injecteurs | Spray **continuously** once pressure passes 3.5–4.1 bar (S4) | – | In the cylinder head (S1 p.4) | Uneven running (M) |
| Cold-start valve and thermo-time switch / injecteur de départ à froid et thermocontact temporisé | Add fuel briefly for a cold start | – | Intake manifold | Hard cold start or flooding (M) |
| Auxiliary air valve / commande d'air additionnel | Adds air for a faster cold idle | – | Bypasses the throttle | Low cold idle or high hot idle (M) |
| Throttle body / boîtier de papillon | Controls air, so power; two stages, 35 and 44 mm (S1 p.4) | – | On the manifold | Sticking, bad idle (M) |
| Intake manifold / collecteur d'admission | Shares air between cylinders | Aluminium (S1 p.4) | On the head | Air leak, lean mixture (M) |

**Shape and place.** Two S10 boards show the system apart, for EG, EN, DX and JJ: 133-001 has the air-flow meter, fuel distributor, warm-up regulator, air filter housing and intake pipe; 133-003 has the fuel lines, the injector with its insert and O-ring, the cold-start valve and the fuel filter. S1 p. 12, photo H shows the mixture control unit of the DX on its air filter box, and S1 p. 11, photo E shows it in the car. **No document gives their dimensions**: sizes read on these pictures are estimates.

### 4.7 Ignition (S6 ch. 15, pp. 15-1 to 15-17)

| English / French | Function | Material | Attached to / driven by | When it fails |
|---|---|---|---|---|
| Ignition coil / bobine d'allumage | Turns 12 V into high voltage; one coil (S2 p.5) | – | Control unit | No spark (M) |
| Control unit / module d'allumage (calculateur TCI-H) | Switches coil current from the Hall signal | – | Hall sender | No spark (M) |
| Hall sender / capteur à effet Hall | Tells the module where the engine is | – | In the distributor | No spark (M) |
| Distributor, cap, rotor / allumeur, tête, doigt (rotor) | Sends high voltage to the right plug; rotor also limits speed (S4) | – | Helical gear on the intermediate shaft (S4) | Misfire, no start (M) |
| Centrifugal and vacuum advance / avance centrifuge et à dépression | Move the spark earlier with speed and at light load | – | In the distributor | Lost power or knock (M) |
| Spark plug / bougie d'allumage | Lights the mixture; one per cylinder (S1 p.5), 20 Nm (S4) | – | In the head | Misfire: fouling or overheating (NGK France p. 3) |
| HT leads / faisceau haute tension | Carry high voltage | – | Cap to plugs | Misfire (M) |

### 4.8 Exhaust and sealing (S6 p. 3-4)

| English / French | Function | Material | Attached to / driven by | When it fails |
|---|---|---|---|---|
| Exhaust manifold / collecteur d'échappement | Collects burnt gas | Cast iron (S1 p.5) | Same side of the head as the intake | Cracks, leaks (M) |
| **Head gasket / joint de culasse** | Seals gas, oil and coolant between block and head | – for DX | Marked "OBEN" (top), facing the head (S4) | Gas in coolant, coolant in oil, lost compression (M) |
| Crankshaft seals / joints spi de vilebrequin | Hold oil in at both ends | – | Both crank ends | Oil loss (Motorservice oil brochure, p. 20) |
| Rocker cover gasket / joint de couvre-culasse | Seals the head cover | – | Under the cover | Oil leak (M) |
| Sump gasket / joint de carter d'huile | Seals the sump | – | Under the block | Oil leak (M) |

### 4.9 Starting and charging (S6 pp. 14-2 to 14-8; 13-28)

| English / French | Function | Material | Attached to / driven by | When it fails |
|---|---|---|---|---|
| Starter motor / démarreur | Turns the engine until it runs | – | Pinion engages the flywheel ring gear | No start (M) |
| Ring gear / couronne de démarrage | Teeth for the starter pinion | – | Flywheel | Grinding, no crank (M) |
| Alternator / alternateur | Charges the battery | – | V-belt (S2 p.6) | Battery goes flat (M) |
| V-belt / courroie trapézoïdale | Drives alternator and coolant pump (S4) | – | Crankshaft pulley | **No charge and no coolant flow** (deduced from the drive path) |
| Battery / batterie | 12 V supply (S2 p.6) | – | Starter and ignition | No start (M) |

**Starter, shape.** S10 board 911-000 shows it apart and assembled, with bracket and heat shield, in several versions. It does not say which one the DX has. Position and size: not found.

---

## 5. "Go further" links for visitors

Every link here answered (HTTP 200) on 2026-12-26 and I opened the document, unless noted. No pirated copies.

### 5.1 By topic

| Topic | Source | Rank | Where | Lang., price | What the short text cannot say |
|---|---|---|---|---|---|
| **Four strokes** | [US Army TM 9-8000](https://archive.org/details/tm-9-8000-principles-of-automotive-vehicles-1985), 1985 | A | §§ 2-4 to 2-8, pp. 2-2 to 2-5 (PDF 33–36) | EN, free | Stroke-by-stroke drawings and the pressure logic |
| | [N. A. Otto, US patent 194,047](https://patents.google.com/patent/US194047A/en), 1877 | A | Description, drawings | EN, free | The principle in Otto's own words |
| | [Transcription of Beau de Rochas's 1862 mémoire](https://engrxiv.org/preprint/view/3003), C. Naaktgeboren, engrXiv, 2023 (preprint, not peer reviewed) | B | Ch. 6–7 | Text **FR**, notes EN, free, CC BY 4.0 | The first statement of the four strokes, from the BnF manuscript |
| **Valve timing** | TM 9-8000 | A | § 2-26, pp. 2-34 to 2-36 (PDF 65–67) | EN, free | Overlap, and why valves open before dead centre |
| | [MIT 2.61, lecture 8, intake and exhaust](https://ocw.mit.edu/courses/2-61-internal-combustion-engines-spring-2017/resources/mit2_61s17_lec8/), W. Cheng, 2017 | B | Whole lecture | EN, free | Gas-flow losses and volumetric efficiency |
| | [Éduscol, TP « Distribution moteur 4 temps »](https://eduscol.education.fr/sti/sites/eduscol.education.fr.sti/files/ressources/pedagogiques/10336/10336-tp2-moteur.docx), French Ministry of Education | B | Whole document (Word) | **FR**, free | How to plot a timing diagram: AOA, RFA, AOE, RFE |
| **Cam lobe and dimensions** | FIA form 5212 (S3) | A | PDF pp. 45–47 | DE/EN, free | The numbers Volkswagen declared, lift by lift |
| **Pistons** | [« Dommages sur les pistons »](https://www.ms-motorservice.com/MediaAssets/1642064_ks_50003973-03_web.pdf), Kolbenschmidt / Motorservice | A | pp. 10–24 seizure; 25 on, combustion faults | **FR**, free ([EN](https://www.ms-motorservice.com/MediaAssets/piston-damage-recognising-and-rectifying_51730.pdf)) | Photos of real failures and their causes |
| **Piston rings** | [« Segments de piston pour moteurs à combustion »](https://www.ms-motorservice.com/MediaAssets/segments-de-piston-pour-les-moteurs-a-combustion-interne_53087.pdf), Motorservice | A | pp. 4–9 | **FR**, free | Heat path and ring shapes |
| **Crankshaft** | [« Dommages du vilebrequin », SI 1171](https://www.ms-motorservice.com/MediaAssets/dommages-du-vilebrequinleurs-causes-et-comment-les-prevenir_56710.pdf), Motorservice, 2012 | A | 2 pp. | **FR**, free | Why crankshafts really break |
| | TM 9-8000 | A | §§ 3-9 to 3-11, pp. 3-17 to 3-26 | EN, free | Throws, balance, vibration damping |
| **Bearings and valves** | [« Pièces moteur : dommages, causes, solutions et prévention »](https://www.mahle-aftermarket.com/media/homepage/facelift/media-center/workshop/damage-brochure/fr_mah-schadensbroschuere-motorenteile-240523_web_doppelseiten.pdf), MAHLE, 2025 | A | Valves pp. 86–105; bearings pp. 108–133 | **FR**, free | Diagnosis from photographs |
| **Timing belt** | [« Distribution Moteur »](https://ntn-snr.com/sites/default/files/2017-03/Engine%20Timing_FR.pdf), NTN-SNR, 2016 | A | p. 3 belt; pp. 7–8 fitting and failures | **FR**, free | Belt layers, what a wrong tension looks like |
| | [US patent 2,507,852](https://patents.google.com/patent/US2507852A/en), R. Y. Case, US Rubber Co. | A | Description | EN, free | How a toothed belt meshes |
| **Lubrication** | TM 9-8000 | A | Ch. 8, pp. 8-1 to 8-14 (PDF 221–235) | EN, free | Pump, filter and full-pressure circuit drawings |
| | [« Consommation d'huile et perte d'huile »](https://www.ms-motorservice.com/MediaAssets/consommation-dhuile-et-perte-dhuile_51749.pdf), Motorservice | A | pp. 4–22 | **FR**, free | Where oil goes, cause by cause |
| | [MIT 2.61, lecture 19, friction](https://ocw.mit.edu/courses/2-61-internal-combustion-engines-spring-2017/resources/mit2_61s17_lec19/) | B | Whole lecture | EN, free | Oil-film regimes and friction losses |
| **Cooling** | TM 9-8000 | A | Ch. 9, pp. 9-1 to 9-9 (PDF 236–244) | EN, free | Thermostat types, bypass circuit |
| | [« Pompes à eau à entraînement mécanique »](https://www.ms-motorservice.com/MediaAssets/pompes-a-eau-a-entrainement-mecanique_56596.pdf), Motorservice / Pierburg | A | pp. 5–12 | **FR**, free | Pump cutaways, seals, coolant chemistry |
| **Ignition** | TM 9-8000 | A | Ch. 15, pp. 15-1 to 15-17 (PDF 343–359) | EN, free | Coil, distributor, both advance mechanisms. Does not cover the Hall sender |
| | [US patent 4,235,213](https://patents.google.com/patent/US4235213A/en), Motorola | A | Description | EN, free | A Hall-effect distributor from inside (not VW's) |
| | [« Bougies Iridium IX »](https://www.ngkntk.com/fileadmin/france/qr_code_do_not_rename/documentation-ix.pdf), NGK France | A | p. 3, symptom table | **FR**, free | Reading a used plug. Partly a sales leaflet |
| **Fuel metering** | TM 9-8000 | A | § 4-27, pp. 4-42 to 4-43 (PDF 152–153) | EN, free | Diagram of continuous mechanical injection |
| | [US 3,730,155](https://patents.google.com/patent/US3730155A/en), H. Knapp, Robert Bosch GmbH, 1973 | A | Abstract, figs. 1–2 | EN, free | Air sensor, metering valve and warm-up control |
| | [FR 2 072 531](https://patents.google.com/patent/FR2072531A5/fr), Robert Bosch GmbH, priority 1969 | A | Title only on Google Patents; full text not available there | **FR**, free | French patent for continuous injection. Weak link: prefer the US one |
| | [SAE 820253](https://doi.org/10.4271/820253), W. Maisch (Bosch), 1982 | A | Abstract free, paper **paid**; I read only the abstract | EN | Bosch's explanation of K-, then KE-Jetronic |
| **History** | [VW Newsroom, Golf 1 GTI 1976–1983](https://www.volkswagen-newsroom.com/en/golf-1-gti-19761983-19498) | A | Whole page | EN, free | Why the 1.8 replaced the 1.6 |

No dedicated free source was found for exhaust manifolds. For **starting and charging**, use TM 9-8000 pp. 14-1 to 14-11 for the starter, and pp. 13-22 to 13-29 for the alternator.

### 5.2 Cite by title, never link

- *Volkswagen Workshop Manual Golf / Cabriolet / Scirocco Mk1*, Repair Groups 10–28 (S4).
- Bosch Technical Instruction *K-Jetronic*, order no. 1 987 722 009. The best text on this injection system, but the copies online are unofficial. I did not verify its content.
- Bentley and Haynes manuals for the Golf Mk1: titles, years and pages not checked.
- Elring, *Joint de culasse*: a French head-gasket brochure appears in search results, but its addresses returned 404. **The head gasket therefore has only TM 9-8000 p. 3-4 as a source.**

### 5.3 Rejected links

Blocked or dead: pipercams catalogue page (403), TheSamba worksheet (403), Volkswagen Classic Parts belt page (404), Heritage Parts Centre camshaft page (404), ContiTech PTG8624 in French (404), Gallica record tried (403).

---

## 6. What would make the animation wrong

1. **Water pump on the timing belt.** Here the V-belt drives it, with the alternator. Many later engines differ.
2. **The intermediate shaft is not a camshaft or a balance shaft.** It drives the distributor, whose lower end drives the oil pump. A US service text I read says the rotor is driven by the camshaft: wrong for this engine.
3. **The belt meets three toothed sprockets** (crankshaft, intermediate, camshaft) plus a smooth tensioner pressing on its **back**.
4. **The camshaft turns at half crankshaft speed**, in the same direction as the crankshaft, because an internally toothed belt wraps both. One cycle is two crankshaft turns.
5. **Cylinders do not fire 1-2-3-4** but 1-3-4-2. Pistons 1 and 4 move together, and 2 and 3 together, but each pair is on different strokes.
6. **Valves do not switch at dead centre.** Both are slightly open around TDC at the end of exhaust. The published angles are at 1 mm of lift, so real movement starts earlier and ends later.
7. **The spark comes before TDC**, and earlier as speed rises. Showing it at TDC is wrong.
8. **K-Jetronic does not pulse.** Injectors spray all the time while the engine runs. An animation that squirts once per cycle shows a different system.
9. **No rocker arms.** Lobes press buckets directly. No hydraulic tappets before 08/85.
10. **Intake and exhaust are on the same side** of the head. A cross-flow drawing would be a different engine.
11. **Valve order is Ex-In, Ex-In, In-Ex, In-Ex**, not a repeated pattern.
12. **The engine leans 15° to the rear.**
13. **The piston is not at mid-stroke at 90°**: it is 49.8 mm down, not 43.2. A pure sine wave is visibly wrong.
14. **Exhaust stroke is not optional visually**: an ignition event belongs to each cylinder every 720°, not every 360°.
15. **The block is iron and the head is aluminium.** Do not give both the same finish.

---

## 7. Conflicts and gaps

**Conflicts between sources**

1. **Piston height at TDC.** Form 5212 shows "+0.8" mm relative to the block face. Read as standing proud, it gives a compression ratio near 11, not the declared 10.0. The declared volumes (29 + 11 + gasket, total 49.47 cm³) instead suggest the crown sits about 0.2 mm *below* the face. Model it flush and publish no figure.
2. **Torque.** 150 Nm (VW Newsroom) against 153 Nm (workshop manual). Publish 150 Nm, which has a public link.
3. **Does a broken belt bend valves?** The workshop manual warns against turning the camshaft with a piston at TDC only for the 1.6 (EG), not for DX. A US text for the related JH engine calls it an "interference design". S8 (1979) says of the petrol engines of the family that the valves were set back so that they do not touch the piston at TDC (p. 201), and that such engines "are not affected" (p. 208). It predates the DX. Do not state either for DX.
4. **"Big end" of 54 mm** in the English FIA text is a mistranslation: it is the main journal. Rod journals are 47.8.

**Not found**: size and exact place of the oil drillings, oil pump version and starter version of the DX; its thermostat temperature in a document that can be linked; dimensions of the K-Jetronic parts; a document of the manufacturer that ties the V-belt and its three pulleys to the DX (Volkswagen Classic Parts lists several such pulleys with overall sizes, without saying which one is for the DX); DX ignition advance curve; flywheel outer diameter and ring-gear teeth; materials of camshaft, valves and bearings; official deck height; a DX-specific source for rotation direction; EA211 rod length and sprocket teeth.

**Weak, rank C only**: belt and sprocket tooth counts; V-belt length and coolant pump pulley; rotation direction.

**Best way to close them**: measure a scrap DX or JH block and sprockets with calipers, and buy one legitimate workshop manual. A photographed measurement is a primary source the site can own.

---

## 8. Modern counterpart: EA211 1.4 TSI (Golf VII)

**Recommendation: EA211, not EA888.** It still has a belt-driven camshaft, four cylinders and the same place in the car, so each difference stands out. The EA888 adds chains and balance shafts on an iron block ([Audi SSP 920243](https://static.nhtsa.gov/odi/tsbs/2014/MC-10122162-9999.pdf)), which blurs the comparison.

| Item | DX, 1982 | EA211 1.4 TSI, code CNLA | Conf. (EA211) |
|---|---|---|---|
| Displacement | 1781 cm³ | 1395 cm³ | C, S11 (2014) p. 18 |
| Bore × stroke | 81.0 × 86.4 mm | 74.5 × 80.0 mm | C, S11 p. 18 |
| Compression ratio | 10.0 | 10.5 | C, S11 p. 18. The Audi CUKB has 10.0 (S7 p. 3) |
| Power | 82 kW at 5,800 rpm | 110 kW at 5,000 rpm | C, S11 p. 18 |
| Torque | 150 Nm at 3,500 rpm | 250 Nm at 1,400–3,500 rpm (S11 p. 18) or 220 Nm (S12 p. 4) | C, conflicting |
| Firing order | 1-3-4-2 | 1-3-4-2 | C, S11 p. 18 |
| Cylinder spacing | 88 mm (related diesel, S8 p. 237) | 82 mm | C, VW |
| Main bearings | 54 mm | 48 mm | C, VW |
| Rod journals | 47.8 mm | 48.00 mm (−0.022 / −0.042) | C, S11 p. 31 |
| Valves | 2 per cylinder | 4 per cylinder; inlet Ø 28.5, exhaust Ø 25.0 mm; lengths 110.25 and 110.09 mm | C, S11 p. 42 |
| Valve lift | 9.8 mm at 1 mm clearance | 9 mm, inlet and exhaust | C, S12 p. 14 |
| Camshaft phasing | none | inlet 50°, exhaust 40° of crankshaft | C, S12 p. 12; same ranges for CUKB, S7 p. 14 |
| Timing belt | 121 teeth, 18 mm (W) | 163 teeth, 20 mm | W, [febi 47890](https://partsfinder.bilsteingroup.com/article/febi/47890) |
| Sprocket teeth | 22 / 44 (W) | – ; ratio 2 : 1, as a four-stroke requires | **NF**; ratio D |
| Tilt | 15° to rear | 12° to rear | C, VW |
| **Rod length** | 144 mm | – | **NF**, see below |

"VW" = [VW Newsroom, *The new Golf: powertrain structure, engines and gearboxes*](https://www.volkswagen-newsroom.com/en/the-new-golf-das-auto-international-driving-presentation-2797/the-new-golf-powertrain-structure-engines-and-gearboxes-2835), which describes the Golf VII family, not the CNLA by name.

**Variant to choose: CNLA**, Volkswagen Jetta Hybrid, North America, model years 2013 and 2014, built from 07/2012 (S11 p. 18). It is the only code found with a published valve timing diagram. S7 describes the CUKB of the 2016 Audi A3 Sportback e-tron: do not mix the two. The five differences below cite S7, so their pages describe the CUKB.

**Valve timing of the CNLA** (S12 p. 14; the figure does not say at what lift the angles are taken):

| Valve | Position of the adjuster | Opens | Closes |
|---|---|---|---|
| Inlet | basic | 22° after TDC | 36° after BDC |
| Inlet | fully adjusted | 28° before TDC | 14° before BDC |
| Exhaust | basic | 25° before BDC | 25° before TDC |
| Exhaust | fully adjusted | 15° after BDC | 15° after TDC |

Check (D): the inlet stays open 194° and moves by 50°; the exhaust stays open 180° and moves by 40°. Both agree with the adjuster ranges.

**Rod length: no document of rank A or B.** One rod maker sells **140 mm and 144 mm** rods for the same "1.4 TSI EA211" ([FCP Engineering](https://fcp-engineering.com/752-audi-vw-14-16v-tsi-ea211), rank C). The page contradicts itself, so neither figure can be published, even as an estimate. Searched without result:

- S7, S11, S12, and the other Volkswagen and Audi training courses found on NHTSA;
- the FIA database: no form for 1395 cm³;
- patents, and open papers and theses in English, German, Czech, Polish and Chinese.

Papers that may hold it, not read: [Applied Thermal Engineering 2021](https://doi.org/10.1016/j.applthermaleng.2021.117535) (the full-text index matches "EA211" and "rod length"; the publisher refuses automated reading), and the Volkswagen article in [MTZ 73, 2012, pp. 476–482](https://doi.org/10.1007/s35146-012-0363-9) (paid). A person can open the first one in a browser. Otherwise, measure a scrap rod.

**Five differences that teach something**

1. **Block:** cast iron → die-cast aluminium, open-deck, with iron liners (S7 p.6; VW gives 104 kg for the 1.4 TSI). Teaches weight, warm-up and stiffness.
2. **Valvetrain:** one camshaft, 8 valves, buckets, fixed timing → two camshafts, 16 valves, roller cam followers, intake timing variable over 50° of crankshaft. Teaches why fixed timing is a compromise.
3. **Fuel:** continuous mechanical spray near the valve → direct injection at about 100 to 200 bar (S7 p.31), with a turbocharger. Teaches how 1.4 L beats 1.8 L.
4. **Ignition:** one coil and a rotating distributor → one coil per cylinder, no distributor (S7 p.35). Teaches why the intermediate shaft disappeared; the oil pump is now chain-driven from the crankshaft (S7 p.8).
5. **Exhaust and cooling:** separate cast-iron manifold and V-belt coolant pump → manifold cast into the head, cooled by coolant, with a pump driven by its own small belt from the exhaust camshaft (S7 pp.14, 21, 23). Teaches heat management.

---

## 9. Legal notes

This is a research summary, not legal advice. Items marked M need checking.

| Document | Reuse |
|---|---|
| US Army TM 9-8000 | US Government work, so public domain in the United States (17 U.S.C. § 105, M). Its drawings are the safest to reproduce, with credit. Check the pages for third-party material |
| FIA homologation forms | Publicly viewable; the site says they are for consultation. **Link and cite; do not rehost scans or photos.** Redraw from the numbers |
| Dimensions and facts | Facts as such are generally not protected by copyright; the drawing or text expressing them is (M) |
| VW/Audi self-study programmes, including those on the NHTSA server | Still copyright Audi/VW. Link to the government address, do not copy images |
| Volkswagen reports for the US Department of Transportation (S8, S9) | Written by a contractor, so not automatically public domain (M). Link and cite; redraw, do not copy the figures |
| Volkswagen Classic Parts boards (S10) | Copyright Volkswagen. Link only |
| VW workshop manual, Bentley, Haynes, Bosch booklets | Cite title and page only |
| MAHLE, Motorservice, NTN-SNR, NGK brochures | Link only. Motorservice states that reproduction needs written permission |
| Patents (US, FR) | These have expired (M). Text and drawings are generally reusable (M); link to the record |
| MIT OpenCourseWare | Creative Commons, non-commercial, share-alike; third-party figures excluded. Do not mix into an incompatible open-source licence |
| Beau de Rochas transcription | CC BY 4.0: reusable with credit |
| Volkswagen, Golf, GTI names | Trademarks. Descriptive use only, no logo, and state that the site is not affiliated (M) |
