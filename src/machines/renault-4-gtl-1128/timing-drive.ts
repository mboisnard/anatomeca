import { pitchRadius, type Pulley } from '../../core/mechanisms/belt.ts';
import { chainAround } from '../../core/mechanisms/chain.ts';
import { facts } from './facts.ts';
import { CAMSHAFT } from './layout.ts';

const { value: pitch } = facts.chainPitch;
export const sprocketRadius = {
  crankshaft: pitchRadius(facts.crankshaftSprocketTeeth.value, pitch),
  camshaft: pitchRadius(facts.camshaftSprocketTeeth.value, pitch),
};

/** Seen from the chain, the crankshaft turns clockwise: the chain leaves it on the left, where it is loose. */
const sprockets: Pulley[] = [
  { center: [0, 0], radius: sprocketRadius.crankshaft },
  { center: CAMSHAFT, radius: sprocketRadius.camshaft },
];

/** The shoe pushes the loose side until the 58 links go exactly around. */
export const timingChain = chainAround({
  sprockets,
  loose: 0,
  pitch,
  links: facts.chainLinks.value,
  travel: 2 * sprocketRadius.crankshaft,
});
const [onCrankshaft = 0, onCamshaft = 0] = timingChain.pins;
/** Where a gap of each sprocket is when cylinder 1 fires, in radians from the top towards the camshaft. */
export const gapAt = { crankshaft: onCrankshaft, camshaft: onCamshaft };
