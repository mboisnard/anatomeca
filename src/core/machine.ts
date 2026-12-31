import type { Fact, FactTable } from './fact.ts';
import type { Selector } from './selector.ts';
import type { Citation, Citations } from './source.ts';
import type { MachineState } from './state.ts';
import type { Flash, Flow, Story, Tone } from './story.ts';
import type { Vector } from './vector.ts';

/** A machine holds no text a visitor reads: those are in its folder `locales`. Millimetres and radians. */
export interface Placement {
  position?: Vector;
  rotation?: { axis: Vector; angle: number };
  scale?: Vector;
}

export type Material = 'cast-iron' | 'machined-iron' | 'steel' | 'polished-steel' | 'aluminium' | 'machined-aluminium'
  | 'brass' | 'copper' | 'rubber' | 'black-plastic' | 'blue-plastic' | 'brown-plastic' | 'green-plastic'
  | 'orange-plastic' | 'red-plastic' | 'white-plastic' | 'ceramic' | 'gasket' | 'painted-steel' | 'red-paint'
  | 'red-rubber'
  | 'dark-brown-plastic';

export interface Part<FactId extends string = string, GroupId extends string = string> {
  group: GroupId;
  /** What proves the role of the part. */
  roleCitations: Citations;
  /** What happens when the part fails is only told when a document says so. */
  failureCitations?: Citations;
  facts: readonly FactId[];
  /** The one document to open first. */
  furtherReading: Citation;
  material: Material;
  /** Hides moving parts: it can be made transparent. */
  casing?: boolean;
  /**
   * Where the part goes once the machine is pulled apart, in millimetres. A list sends each copy its own way:
   * those placed around a shaft all leave it.
   */
  explode: Vector | readonly Vector[];
}

/** Where each part is. A part that is absent stays where it was modelled, a list places several copies. */
export type Pose<PartId extends string = string> = Readonly<Partial<Record<PartId, Placement | readonly Placement[]>>>;

/** What several chambers do in turn, such as the strokes of an engine. */
export interface Phases<Kind extends string = string> {
  kinds: Readonly<Record<Kind, {
    tone: Tone;
    /** The one that moves the machine. */
    drives?: boolean;
  }>>;
  citations: Citations;
  chambers: readonly {
    phaseAt: (state: MachineState) => Kind;
    /** Stretches a cylinder of radius 1 and height 1, standing on y = 0, until it fills the chamber. */
    fillAt: (state: MachineState) => Placement;
    /** The part it belongs to: a step that lets this part fade leaves it out. */
    within?: string;
  }[];
}

/** What the home page shows of a machine. Every page of the site carries it: it stays a few lines long. */
export interface MachineCard {
  id: string;
  /** The years of production, for a machine that has some. */
  period?: string;
  /** Who took the picture of the vehicle it comes from, `public/images/vehicles/<id>.webp`. */
  photo?: PhotoCredit;
}

/** What a free licence asks for in return. */
export interface PhotoCredit {
  author: string;
  /** Null in the public domain. */
  licence: { name: string; url: string } | null;
  /** Where the original is. */
  url: string;
}

/** Opens the machine as a museum does: a saw cut through what surrounds the mechanism, which stays whole. */
export interface Cut<PartId extends string = string> {
  /** A point of the cut, and the direction of what is taken away. */
  at: Vector;
  towards: Vector;
  /** Where to look at it from: the visitor may be on the other side. */
  from: Vector;
  /** What is sawn. A part that lies beyond the cut goes away with it. */
  parts: readonly PartId[];
}

export interface Machine<PartId extends string = string, FactId extends string = string> extends MachineCard {
  /** What proves the summary and the period of the card. */
  summaryCitations: Citations;
  principleCitations: Citations;
  facts: Readonly<Record<FactId, Fact>>;
  tables: readonly FactTable[];
  /** The facts that present the machine. */
  highlights: readonly FactId[];
  /** The groups of parts, in the order of the page. */
  groups: readonly string[];
  parts: Readonly<Record<PartId, Part<FactId>>>;
  drive: {
    /** The angle after which the machine looks the same, in radians. */
    cycle: number;
  };
  /** For a machine that can be set, such as a gearbox. */
  selector?: Selector;
  phases?: Phases;
  /** What runs through the machine, such as its gases. */
  flows?: readonly Flow[];
  flashes?: readonly Flash[];
  /** For a machine that has something to open. */
  cut?: Cut<PartId>;
  /** For a machine whose torque does not always take the same way: the parts that carry it. */
  pathAt?: (state: MachineState) => readonly PartId[];
  /** The scenario that explains the machine, step by step. */
  story: Story<PartId>;
  /** How the machine leans once installed, in radians around its main axis. */
  tilt: number;
  pose: (state: MachineState) => Pose<PartId>;
}

export function defineMachine<PartId extends string, FactId extends string>(
  machine: Machine<PartId, FactId>,
): Machine<PartId, FactId> {
  return machine;
}
