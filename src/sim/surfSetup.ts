// Turns a surf spot into what a session on the force-based wave needs: the wave field, which way it peels, the sky, where to wait.
import type { WaveField } from '../peel/wave';
import type { LookName } from '../peel/render/water';
import { spotById, type Spot } from './spots';
import { PEEL_SPOTS, SPOT_IDS, spotField, type SpotId } from '../peel/spots';

export interface SpotSurf { spot: Spot; field: WaveField; side: 1 | -1; sky: LookName; lineup: { x: number; off: number; angle: number; world?: boolean } }
/** The wave at `spotId`. The same seed gives the same sets on every machine. */
export function spotSurf(spotId: string, seed: number, size = 1): SpotSurf {
  const spot = spotById(spotId), id = (SPOT_IDS as readonly string[]).includes(spot.id) ? (spot.id as SpotId) : 'home', P = PEEL_SPOTS[id], field = spotField(id, seed, size);
  return { spot, field, side: field.peelSign < 0 ? -1 : 1, sky: P.look, lineup: { x: P.lineup.x * size, off: P.lineup.z * size, angle: P.lineup.angle, world: true } };
}
