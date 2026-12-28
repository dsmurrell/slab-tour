// Boards, board upgrades and fins: what they cost and how they change the ride.
// All multipliers sit around 1. No board is best everywhere: tail, core and water temperature all matter.
import type { Spot } from './spots';
import type { RiderStats } from './ride';
import { clamp } from './math';

export type StatKey = 'speed' | 'turn' | 'pop' | 'hold' | 'balance';
export const STAT_KEYS: readonly StatKey[] = ['speed', 'turn', 'pop', 'hold', 'balance'];
export type StatBlock = Record<StatKey, number>;
export type Core = 'PE' | 'PP' | 'NRG';
export type BoardId = 'tern' | 'saltbox' | 'kestrel' | 'slate' | 'magpie' | 'meridian';
export interface BoardDef {
  id: BoardId; name: string; blurb: string; price: number; core: Core; tail: 'crescent' | 'bat';
  speed: number; turn: number; pop: number; hold: number;
  deck: number; slick: number; rail: number;
}
export const BOARDS: readonly BoardDef[] = [
  { id: 'tern', name: 'Tern', blurb: 'A used starter board. Forgiving, a bit slow.', price: 0, core: 'PE', tail: 'crescent', speed: 0.94, turn: 0.96, pop: 0.92, hold: 0.97, deck: 0xffd23f, slick: 0x1a1a22, rail: 0xff5a3c },
  { id: 'saltbox', name: 'Saltbox', blurb: 'Soft core and a crescent tail. Likes cold water and steep faces.', price: 450, core: 'PE', tail: 'crescent', speed: 0.98, turn: 1.0, pop: 0.95, hold: 1.04, deck: 0x2f6f9f, slick: 0xf2efe6, rail: 0x16324a },
  { id: 'kestrel', name: 'Kestrel', blurb: 'Stiff core and a bat tail. Loose, with plenty of pop.', price: 900, core: 'PP', tail: 'bat', speed: 1.01, turn: 1.01, pop: 1.05, hold: 0.94, deck: 0xe8542f, slick: 0x20242c, rail: 0xffe3a1 },
  { id: 'slate', name: 'Slate', blurb: 'The fastest board here. Built to hold a line in heavy barrels.', price: 1600, core: 'PP', tail: 'crescent', speed: 1.07, turn: 0.98, pop: 0.99, hold: 1.08, deck: 0x3a3f4b, slick: 0x9fe0d0, rail: 0x111318 },
  { id: 'magpie', name: 'Magpie', blurb: 'A light air board. Big pop and quick turns, less grip.', price: 2500, core: 'NRG', tail: 'bat', speed: 1.0, turn: 1.07, pop: 1.1, hold: 0.95, deck: 0xf4f4ef, slick: 0x14161c, rail: 0x3f6bd8 },
  { id: 'meridian', name: 'Meridian Pro', blurb: 'An all-round tour board. Good at everything, not the best at any one thing.', price: 3900, core: 'NRG', tail: 'crescent', speed: 1.03, turn: 1.04, pop: 1.05, hold: 1.05, deck: 0x12a594, slick: 0xffc53d, rail: 0x0b3b40 },
];
export const START_BOARD: BoardId = 'tern';
export const boardById = (id: BoardId): BoardDef => BOARDS.find(b => b.id === id) ?? BOARDS[0];

export type UpgradeId = 'stringers' | 'slick' | 'channels' | 'contours';
export type BoardUpgrades = Record<UpgradeId, number>;
export interface UpgradeDef { id: UpgradeId; name: string; blurb: string; /** Price of each level. */ prices: readonly number[]; /** Added to the multipliers per level. */ per: Partial<StatBlock>; }
export const UPGRADES: readonly UpgradeDef[] = [
  { id: 'stringers', name: 'Stringers', blurb: 'Carbon rods. More speed and pop.', prices: [250, 480], per: { speed: 0.012, pop: 0.02 } },
  { id: 'slick', name: 'Surlyn slick', blurb: 'A harder, faster bottom skin.', prices: [220], per: { speed: 0.02 } },
  { id: 'channels', name: 'Channels', blurb: 'Grooves near the tail. More grip on steep faces.', prices: [280], per: { hold: 0.035 } },
  { id: 'contours', name: 'Deck contours', blurb: 'Shaped elbow and hand rests. Easier to turn.', prices: [260], per: { turn: 0.03 } },
];
export const upgradeById = (id: UpgradeId): UpgradeDef => UPGRADES.find(u => u.id === id) ?? UPGRADES[0];
export const noUpgrades = (): BoardUpgrades => ({ stringers: 0, slick: 0, channels: 0, contours: 0 });

export interface FinDef { name: string; blurb: string; price: number; speed: number; turn: number; }
/** Indexed by tier; tier 0 is what everyone starts with. */
export const FINS: readonly FinDef[] = [
  { name: 'Club fins', blurb: 'Old rubber fins. They work.', price: 0, speed: 0, turn: 0 },
  { name: 'Channel fins', blurb: 'Stiffer blades. A bit more drive.', price: 180, speed: 0.012, turn: 0.005 },
  { name: 'Race fins', blurb: 'Long, stiff blades. The most drive.', price: 520, speed: 0.024, turn: 0.01 },
];

/** How a core feels in each water temperature, added to the multipliers. Missing means no change. */
export const CORE_WATER: Record<Core, Partial<Record<Spot['water'], Partial<StatBlock>>>> = {
  PE: { warm: { speed: -0.04, pop: -0.02 }, cold: { turn: 0.015 } },
  PP: { cold: { turn: -0.05, pop: -0.02 }, warm: { speed: 0.01 } },
  NRG: {},
};
/** Short note for the shop and the pre-heat screen, or '' when the core suits the water. */
export function waterNote(core: Core, water: Spot['water']) {
  if (core === 'PE' && water === 'warm') return 'PE goes soft in warm water. You lose some speed.';
  if (core === 'PP' && water === 'cold') return 'PP goes stiff in cold water. It turns less easily.';
  return '';
}

/** Final multipliers never leave this range, whatever is stacked. */
export const STAT_RANGE = [0.85, 1.3] as const;
/** Board x upgrades x fins at a spot. Pass no spot for the plain shop numbers. */
export function gearStats(id: BoardId, up: BoardUpgrades, finTier: number, spot?: Spot): StatBlock {
  const b = boardById(id), f = FINS[finTier] ?? FINS[0], w = spot ? CORE_WATER[b.core][spot.water] ?? {} : {};
  const o: StatBlock = { speed: b.speed + f.speed, turn: b.turn + f.turn, pop: b.pop, hold: b.hold, balance: 1 };
  for (const k of STAT_KEYS) { o[k] += w[k] ?? 0; for (const u of UPGRADES) o[k] += (u.per[k] ?? 0) * up[u.id]; }
  return o;
}
export const clampStats = (s: StatBlock, moves: RiderStats['moves']): RiderStats => {
  const c = (x: number) => clamp(x, STAT_RANGE[0], STAT_RANGE[1]);
  return { speed: c(s.speed), turn: c(s.turn), pop: c(s.pop), hold: c(s.hold), balance: c(s.balance), moves };
};
