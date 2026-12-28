/** Teeth of a sun wheel, of the planets that turn around it on their carrier, and of the ring that surrounds them. */
interface PlanetarySet {
  sun: number;
  planet: number;
  ring: number;
}

/** How far the carrier turns when the sun and the ring have. Speeds follow the same law. */
export function carrierTurn({ sun, ring }: PlanetarySet, sunTurn: number, ringTurn: number): number {
  return (sun * sunTurn + ring * ringTurn) / (sun + ring);
}

/** How far a planet turns on its own pin. */
export function planetTurn({ sun, planet }: PlanetarySet, sunTurn: number, carrierTurn: number): number {
  return ((carrierTurn - sunTurn) * sun) / planet;
}
