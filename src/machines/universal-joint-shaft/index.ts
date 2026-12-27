import { defineMachine } from '../../core/machine.ts';
import { cite } from '../../sources.ts';
import { universalJointShaftCard } from './card.ts';
import { facts } from './facts.ts';
import { outputSpeed, propellerSpeed } from './motion.ts';
import { groups, parts } from './parts.ts';
import { pose } from './pose.ts';

export const universalJointShaft = defineMachine({
  ...universalJointShaftCard,
  summaryCitations: [cite('us-army-tm-9-8000', 'p. 28-2 and 28-3'), cite('michaud-chailly-joints', 'p. 829')],
  principleCitations: [cite('us-army-tm-9-8000', 'p. 28-2 and 28-3')],
  facts,
  tables: [],
  highlights: ['bend', 'inputSpeed', 'lowestSpeed', 'highestSpeed'],
  groups,
  parts,
  drive: { cycle: 2 * Math.PI },
  gauges: [
    { part: 'input-shaft', unit: 'rpm', valueAt: () => facts.inputSpeed.value },
    { part: 'propeller-shaft', unit: 'rpm', valueAt: ({ driveAngle }) => propellerSpeed(driveAngle) },
    { part: 'output-shaft', unit: 'rpm', valueAt: ({ driveAngle }) => outputSpeed(driveAngle) },
  ],
  tilt: 0,
  pose,
});
