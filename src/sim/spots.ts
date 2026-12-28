// Where you surf. Each spot changes how you ride, not only what you see.
import type { WaveSpec } from './wave';
export interface Spot {
  id: string; name: string; place: string; blurb: string; tip: string; dir: 1 | -1;
  wave: WaveSpec;
  /** Look: palette key used by the renderer. */ look: 'gold' | 'tropic' | 'cold' | 'dusk' | 'storm' | 'dawn' | 'emerald' | 'lava';
  water: 'cold' | 'cool' | 'warm';
}
const w = (kind: WaveSpec['kind'], H: number, len: number, peel: number, hollow: number, power: number, racy: number, wedge: number, reef: number): WaveSpec => ({ kind, H, len, peel, hollow, power, racy, wedge, reef });
export const SPOTS: Spot[] = [
  { id: 'home', name: 'Sandy Lane', place: 'Home break', blurb: 'A friendly beach break. Soft walls, room for mistakes.', tip: 'Carve back to the curl when the wave goes flat.', dir: 1, look: 'gold', water: 'cool', wave: w('beach', 1.5, 240, 7.0, 0.2, 0.2, 0.25, 0, 0) },
  { id: 'sintra', name: 'Praia Grande', place: 'Sintra, Portugal', blurb: 'Punchy Atlantic beach break. Sections close fast.', tip: 'Hit closing sections instead of running from them.', dir: -1, look: 'cold', water: 'cold', wave: w('beach', 1.9, 250, 7.8, 0.38, 0.4, 0.6, 0.15, 0) },
  { id: 'itacoa', name: 'Itacoatiara', place: 'Niterói, Brazil', blurb: 'Heavy, wedging beach peaks that throw you skyward.', tip: 'Meet the side-wave peak at the lip for the biggest airs.', dir: 1, look: 'emerald', water: 'warm', wave: w('wedge', 2.2, 210, 8.0, 0.5, 0.6, 0.45, 0.8, 0) },
  { id: 'wedge', name: 'The Wedge', place: 'California, USA', blurb: 'A jetty wedge: short, steep and enormous at the peak.', tip: 'One huge move, then get out before the shorebreak.', dir: -1, look: 'dusk', water: 'cool', wave: w('shore', 2.9, 125, 8.4, 0.62, 0.8, 0.5, 1, 0) },
  { id: 'arica', name: 'El Gringo', place: 'Arica, Chile', blurb: 'A shallow reef peak over urchin-covered rock.', tip: 'Wipe out here and the reef takes its share.', dir: 1, look: 'dawn', water: 'cold', wave: w('reef', 2.5, 260, 8.6, 0.66, 0.75, 0.4, 0.1, 0.8) },
  { id: 'fronton', name: 'El Frontón', place: 'Gran Canaria', blurb: 'A lava slab below the cliff. Very fast, very square.', tip: 'Launch as the lip starts to pitch, not after.', dir: -1, look: 'lava', water: 'cool', wave: w('slab', 3.0, 180, 9.6, 0.8, 0.9, 0.55, 0.4, 0.9) },
  { id: 'chopes', name: 'Teahupoʻo', place: 'Tahiti', blurb: 'The heaviest barrel on tour. Thick lip, dry reef.', tip: 'Stall deep, hold your line, and race out.', dir: -1, look: 'tropic', water: 'warm', wave: w('slab', 3.4, 220, 9.0, 0.95, 1, 0.25, 0, 1) },
  { id: 'pipe', name: 'Pipeline', place: 'Oʻahu, Hawaiʻi', blurb: 'The final. Perfect, powerful and judged hard.', tip: 'Barrel first, then finish with your best air.', dir: -1, look: 'storm', water: 'warm', wave: w('reef', 3.7, 280, 9.2, 0.88, 0.95, 0.35, 0.15, 0.85) },
];
export const spotById = (id: string) => SPOTS.find(s => s.id === id) ?? SPOTS[0];
