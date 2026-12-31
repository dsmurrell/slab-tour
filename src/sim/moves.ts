// The move list: what each is worth and whether it has to be learned first.
export type MoveId = 'cutback' | 'snap' | 'spin' | 'rspin' | 'air' | 'rollo' | 'invert' | 'airfwd' | 'airrev' | 'ars' | 'backflip' | 'drollo' | 'air720' | 'tube' | 'combo';
export interface MoveDef { id: MoveId; name: string; base: number; tier: number; learn: boolean; how: string; }
export const MOVES: Record<MoveId, MoveDef> = {
  cutback: { id: 'cutback', name: 'Cutback', base: 0.75, tier: 1, learn: false, how: 'Carve back toward the curl, then turn down the line again.' },
  snap: { id: 'snap', name: 'Snap', base: 0.6, tier: 1, learn: false, how: 'Turn hard off the top of the wave.' },
  spin: { id: 'spin', name: 'Spin 360', base: 0.7, tier: 1, learn: false, how: 'Press Spin on the face.' },
  rspin: { id: 'rspin', name: 'Reverse Spin', base: 1.0, tier: 2, learn: true, how: 'Hold toward the curl and press Spin on the face.' },
  air: { id: 'air', name: 'Air', base: 0.6, tier: 1, learn: false, how: 'Steer up the face and press Pop near the top to launch off the lip.' },
  rollo: { id: 'rollo', name: 'El Rollo', base: 1.6, tier: 2, learn: true, how: 'Press Roll near the top of the face or in the air. Best off a pitching lip.' },
  invert: { id: 'invert', name: 'Invert', base: 1.5, tier: 3, learn: true, how: 'Hold Stall in the air to turn the board to the sky. Let go before you land.' },
  airfwd: { id: 'airfwd', name: 'Air Forward', base: 1.9, tier: 3, learn: true, how: 'Press Spin in the air.' },
  airrev: { id: 'airrev', name: 'Air Reverse', base: 2.3, tier: 4, learn: true, how: 'Hold toward the curl and press Spin in the air.' },
  ars: { id: 'ars', name: 'ARS', base: 3.0, tier: 4, learn: true, how: 'Press Roll, then Spin, in one air.' },
  backflip: { id: 'backflip', name: 'Backflip', base: 3.3, tier: 5, learn: true, how: 'Press Flip near the top of the face or in the air. Needs a big air off a steep lip.' },
  drollo: { id: 'drollo', name: 'Double Rollo', base: 3.5, tier: 5, learn: true, how: 'Press Roll twice for one air.' },
  air720: { id: 'air720', name: 'Air 720', base: 3.6, tier: 5, learn: true, how: 'Press Spin twice in one air.' },
  tube: { id: 'tube', name: 'Barrel', base: 1.3, tier: 2, learn: false, how: 'Hold Stall to sit under the falling lip, then let go to race out before it shuts.' },
  combo: { id: 'combo', name: 'Combo', base: 1, tier: 5, learn: false, how: 'Link air moves.' },
};
export const LEARNABLE = (Object.values(MOVES) as MoveDef[]).filter(m => m.learn);
export const START_MOVES: MoveId[] = ['cutback', 'snap', 'spin', 'air', 'tube', 'combo'];
