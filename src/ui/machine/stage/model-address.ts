/** The files that tools/build-models.ts writes. Their address changes with their content, as that of the scripts. */
const addresses = import.meta.glob<string>('../../../../models/*.glb', { eager: true, query: '?url', import: 'default' });

export function modelAddress(machine: string): string {
  const address = addresses[`../../../../models/${machine}.glb`];
  if (address === undefined) throw new Error(`No 3D file for ${machine}: run node --run models`);
  return address;
}
