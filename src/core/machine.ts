import type { Explanation, Fact, FactTable } from './fact.ts';
import type { Citation } from './source.ts';
import type { Text } from './text.ts';

export type Vector = readonly [x: number, y: number, z: number];

/** Millimetres and radians. */
export interface Placement {
  position?: Vector;
  rotation?: { axis: Vector; angle: number };
  scale?: Vector;
}

export type Material = 'cast-iron' | 'steel' | 'polished-steel' | 'aluminium' | 'brass' | 'copper' | 'rubber'
  | 'black-plastic' | 'ceramic' | 'gasket' | 'painted-steel';

export interface Part<FactId extends string = string, GroupId extends string = string> {
  name: Text;
  group: GroupId;
  role: Explanation;
  /** What happens when it fails or is missing, only when a document says so. */
  failure?: Explanation;
  facts: readonly FactId[];
  /** The one document to open first. */
  furtherReading: Citation;
  /** What the drawing of the part leaves out or guesses. */
  simplification: Text;
  material: Material;
  /** Hides moving parts: it can be made transparent. */
  casing?: boolean;
  /** Its teeth sink into its neighbours: the collision test leaves it out. */
  interlocks?: boolean;
  /** Where the part goes once the machine is pulled apart, in millimetres. */
  explode: Vector;
}

/** An object rather than a number, so that a gearbox can add the engaged gear. */
export interface MachineState {
  /** Radians. */
  driveAngle: number;
}

/** Where each part is. A part that is absent stays where it was modelled, a list places several copies. */
export type Pose<PartId extends string = string> = Readonly<Partial<Record<PartId, Placement | readonly Placement[]>>>;

export interface Machine<PartId extends string = string, FactId extends string = string> {
  id: string;
  name: Text;
  /** The years of production. The citations of the summary prove them. */
  period: string;
  summary: Explanation;
  principle: Explanation;
  /** What the model does not show, or shows without proof. */
  limits: readonly Text[];
  facts: Readonly<Record<FactId, Fact>>;
  tables: readonly FactTable[];
  /** The facts that present the machine. */
  highlights: readonly FactId[];
  groups: Readonly<Record<string, Text>>;
  parts: Readonly<Record<PartId, Part<FactId>>>;
  drive: {
    label: Text;
    /** The angle after which the machine looks the same, in radians. */
    cycle: number;
  };
  /** How the machine leans once installed, in radians around its main axis. */
  tilt: number;
  pose: (state: MachineState) => Pose<PartId>;
}

export function defineMachine<PartId extends string, FactId extends string>(
  machine: Machine<PartId, FactId>,
): Machine<PartId, FactId> {
  return machine;
}
