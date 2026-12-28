/** What meets at the two ends of the engine, for the parts that are screwed there. */

/** The block and the head are milled flat at both ends, this far from the middle. */
export const BLOCK_END = 187;
/** Section: the ring around the seal of the camshaft. The camshaft cover comes down on it. */
export const CAM_SEAL_RING = { radius: 29, inside: BLOCK_END - 9 };
/** Photo C: the heads of two screws beside the belt cover, at the back. Their depth is estimated. */
export const COVER_LUGS = [{ y: 161, z: -50 }, { y: 101, z: -50 }];
