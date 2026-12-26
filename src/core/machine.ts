import type { Explanation, Fact, FactTable, Unit } from './fact.ts';
import type { Citation, Citations } from './source.ts';
import type { Text } from './text.ts';
import type { Vector } from './vector.ts';

/** Millimetres and radians. */
export interface Placement {
  position?: Vector;
  rotation?: { axis: Vector; angle: number };
  scale?: Vector;
}

export type Material = 'cast-iron' | 'steel' | 'polished-steel' | 'aluminium' | 'machined-aluminium' | 'brass'
  | 'copper' | 'rubber' | 'black-plastic' | 'ceramic' | 'gasket' | 'painted-steel';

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

/** The state of what fills a chamber. Each tone has one colour, in the 3D view and in the page. */
export const TONES = ['fresh', 'squeezed', 'burning', 'spent'] as const;
export type Tone = (typeof TONES)[number];

/** What several chambers do in turn, such as the strokes of an engine. */
export interface Phases<Kind extends string = string> {
  label: Text;
  kinds: Readonly<Record<Kind, {
    name: Text;
    text: Text;
    tone: Tone;
    /** The one that moves the machine. */
    drives?: boolean;
  }>>;
  citations: Citations;
  /** How the view simplifies them. */
  note: Text;
  chambers: readonly {
    name: Text;
    phaseAt: (state: MachineState) => Kind;
    /** Stretches a cylinder of radius 1 and height 1, standing on y = 0, until it fills the chamber. */
    fillAt: (state: MachineState) => Placement;
  }[];
}

/** A quantity that changes while the machine turns, shown as a number. */
interface Gauge {
  name: Text;
  unit: Unit;
  valueAt: (state: MachineState) => number;
}

/** What the home page says of a machine. Every page of the site carries it: it stays a few lines long. */
export interface MachineCard {
  id: string;
  name: Text;
  /** The years of production, for a machine that has some. */
  period?: string;
  summary: Text;
}

export interface Machine<PartId extends string = string, FactId extends string = string> extends MachineCard {
  /** What proves the summary and the period of the card. */
  summaryCitations: Citations;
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
  phases?: Phases;
  gauges?: readonly Gauge[];
  /** How the machine leans once installed, in radians around its main axis. */
  tilt: number;
  pose: (state: MachineState) => Pose<PartId>;
}

export function defineMachine<PartId extends string, FactId extends string>(
  machine: Machine<PartId, FactId>,
): Machine<PartId, FactId> {
  return machine;
}
