// Small drawings used in the menus: boards, the rider, wave profiles and icons. All inline SVG, coloured from game data.
import { h, hex } from './dom';
import type { Spot } from '../sim/spots';

export interface BoardArt { deck: number; slick: number; rail: number; tail?: 'crescent' | 'bat' }
export interface RiderArt extends BoardArt { suit: number; suit2: number; skin: number; hair: number; fins: number }
const svg = (cls: string, vb: string, body: string, label = '') => h('span.' + cls, { html: `<svg viewBox="${vb}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>` });
/** Board outline seen from above, nose to the right: 106 long, 54 wide, centred on y = 0. */
const outline = (tail: BoardArt['tail']) => 'M106,-16.5 L106,16.5 Q95,24.8 65,27 Q26.5,27 0,23.5 ' + (tail === 'bat' ? 'Q13,11 1,0 Q13,-11 0,-23.5' : 'Q15,0 0,-23.5') + ' Q26.5,-27 65,-27 Q95,-24.8 106,-16.5Z';
const boardShape = (b: BoardArt, side: 'deck' | 'slick') => { const d = outline(b.tail); return `<path d="${d}" fill="${hex(side === 'deck' ? b.deck : b.slick)}" stroke="${hex(b.rail)}" stroke-width="4" stroke-linejoin="round"/>` + (side === 'deck' ? '<path d="M30,-9 Q60,-13 88,-8 M30,9 Q60,13 88,8" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.5" stroke-linecap="round"/>' : '<path d="M8,-13 H34 M8,13 H34" stroke="#000" stroke-opacity=".22" stroke-width="3" stroke-linecap="round"/>'); };
/** Deck side in front, slick side behind. */
export const boardArt = (b: BoardArt) => svg('art-board', '0 0 150 92', `<g transform="translate(34 40) rotate(-9)">${boardShape(b, 'slick')}</g><g transform="translate(8 52) rotate(-9)">${boardShape(b, 'deck')}</g>`);
/** The rider lying on the board, from above. */
export function riderArt(l: RiderArt) {
  const suit = hex(l.suit), s2 = hex(l.suit2), skin = hex(l.skin), fin = hex(l.fins), limb = (d: string, c: string, w: number) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return svg('art-rider', '0 0 220 110', `<g transform="translate(92 58) rotate(-8)">${boardShape(l, 'deck')}
    ${limb('M10,-8 L-34,-14', suit, 14)}${limb('M10,8 L-34,16', suit, 14)}
    <path d="M-36,-20 L-72,-27 Q-78,-15 -72,-6 L-36,-9Z" fill="${fin}"/><path d="M-36,11 L-72,8 Q-78,20 -72,30 L-36,22Z" fill="${fin}"/>
    <path d="M-60,-24 L-70,-25 M-60,-9 L-70,-8 M-60,12 L-70,11 M-60,25 L-70,27" stroke="#000" stroke-opacity=".25" stroke-width="2"/>
    ${limb('M46,-14 L62,-25 L88,-17', suit, 11)}${limb('M46,14 L66,24 L86,14', suit, 11)}<circle cx="93" cy="-15" r="6" fill="${skin}"/><circle cx="91" cy="12" r="6" fill="${skin}"/>
    <path d="M2,-13 Q28,-15 48,-20 Q60,0 48,20 Q28,15 2,13 Q-4,0 2,-13Z" fill="${suit}"/><path d="M36,-17.5 L46,-19.5 Q57,0 46,19.5 L36,17.5 Q44,0 36,-17.5Z" fill="${s2}"/>
    <circle cx="67" cy="0" r="12.5" fill="${skin}"/><path d="M71,-12 A12.8,12.8 0 1 0 71,12 Q64,0 71,-12Z" fill="${hex(l.hair)}"/></g>`);
}
/** Side view of a wave drawn to scale beside a 1.7 m person, so sizes can be compared at a glance. */
export function waveArt(H: number, hollow: number, tint: string) {
  const B = 100, m = 20, a = H * m, c = 104, t = B - a, reach = a * (0.12 + hollow * 0.75), f = (n: number) => n.toFixed(1);
  const path = `M0,${B} C46,${B} 62,${f(t)} ${c},${f(t)} C${f(c + reach * 0.7)},${f(t)} ${f(c + reach)},${f(t + a * 0.14)} ${f(c + reach)},${f(t + a * (0.12 + hollow * 0.42))} C${f(c + reach * 0.72)},${f(t + a * 0.16)} ${f(c + a * 0.14)},${f(t + a * 0.1)} ${f(c + a * 0.1)},${f(t + a * 0.5)} C${f(c + a * 0.1)},${f(B - a * 0.12)} ${f(c + a * 0.45)},${B} ${f(c + a * 1.05)},${B} L260,${B} V112 H0Z`;
  return svg('art-wave', '0 0 260 112" preserveAspectRatio="xMidYMax slice', `<rect width="260" height="112" fill="${tint}"/><path d="${path}" fill="#114a60"/><path d="${path.slice(0, path.indexOf(' L260'))}" fill="none" stroke="#fff" stroke-width="2.5" stroke-opacity=".9"/>
    <g fill="#fff" transform="translate(232 ${B - 34})"><circle cx="0" cy="4" r="4"/><path d="M-5,10 H5 L4,22 H3 L2.6,34 H.5 L0,24 L-.5,34 H-2.6 L-3,22 H-4Z"/></g>`, 'Wave height next to a person');
}
/** A pair of swim fins. Longer blades for better fins. */
export function finArt(tier: number, tint: string) { const L = 58 + tier * 20, one = (y: number, r: number) => `<g transform="translate(24 ${y}) rotate(${r})"><path d="M0,-9 Q-6,0 0,9 L34,14 L${34 + L},${20 + tier * 2} Q${28 + L},4 ${36 + L},${-18 - tier * 3} L34,-12Z" fill="${tint}" stroke="#0c2233" stroke-width="3" stroke-linejoin="round"/><ellipse cx="17" cy="0" rx="11" ry="5" fill="#0c2233"/><path d="M42,-7 L${26 + L},${-10 - tier} M42,8 L${24 + L},${12 + tier}" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/></g>`; return svg('art-fins', '0 0 200 122', one(38, -5) + one(82, 6)); }
export const TINT: Record<Spot['look'], string> = { gold: '#eab65a', cold: '#7ea6b8', emerald: '#4bab86', dusk: '#e08876', dawn: '#e9a988', lava: '#b0705c', tropic: '#4fc0c4', storm: '#8b9db0' };
const P: Record<string, string> = {
  wave: '<path d="M2 18c4 0 5-11 12-11 5 0 7 4 6 7-2-3-7-2-7 1 0 2 3 3 9 3"/>', board: '<path d="M5 20c-2-7 0-14 7-17 7 3 9 10 7 17-4-2-10-2-14 0z"/><path d="M12 7v7"/>',
  tool: '<path d="M4 20l9-9M13 11l-2-2 6-6 4 4-6 6z"/><path d="M3 21l3-1-2-2z"/>', coach: '<circle cx="9" cy="14" r="6"/><path d="M12 9h9v4h-6"/><circle cx="9" cy="14" r="1.6"/><path d="M9 3v2"/>',
  rank: '<path d="M3 21v-7h6v7M9 21V8h6v13M15 21v-10h6v10M2 21h20"/>', van: '<path d="M2 17V7h13l5 5h2v5h-2M8 17h7M2 12h18M9 7v5"/><circle cx="5.5" cy="17.500" r="2.300"/><circle cx="17.500" cy="17.500" r="2.300"/>',
};
export const icon = (n: keyof typeof P | string) => h('span.ico', { html: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n] ?? ''}</svg>` });
/** Rings of swell behind the winning screens. */
export const swellArt = () => svg('art-swell', '0 0 1200 700', Array.from({ length: 9 }, (_, i) => `<ellipse cx="1010" cy="760" rx="${150 + i * 130}" ry="${95 + i * 92}" style="animation-delay:${i * 60}ms"/>`).join(''));
