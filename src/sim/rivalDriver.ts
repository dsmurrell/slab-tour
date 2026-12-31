// Who steers the other riders in a heat: the trick-riding bot on the wave, and the contest sense around it
// (wait your turn, respect priority, pull off when you have dropped in, get back out).
import type { Surfer } from '../peel/session';
import { noIntent, type Intent } from '../peel/pilot';
import { BotPilot, repertoireFor } from '../peel/botPilot';
import { DT } from '../peel/session';
import { applyStats } from '../peel/tricks';
import type { MoveId } from './moves';
import type { LiveHeat } from './liveHeat';

export type Driver = (s: Surfer, heat: LiveHeat) => Intent;
/** `skill` 0..1: better riders are choosier about waves, miss fewer and try harder moves. */
export function rivalDriver(skill: number, seed: number, repertoire?: readonly MoveId[]): Driver {
  const rep = repertoire ?? repertoireFor(skill).filter(m => m !== 'tube' || skill >= 0.4), g = 0.82 + 0.42 * skill, idle = noIntent(), bot = new BotPilot({ skill: 0.1 + 0.68 * skill, seed, repertoire: rep }); let rode = 0, limit = 0, nth = 0; let pick = -1, want = false, set = false;
  return (s, heat) => {
    const S = heat.session, c = Math.sqrt(S.L), b = s.board, it = bot.intent(b, S.field, S.t, S.opt.side, DT);
    // A rival's fitness and feel follow their rating, as the player's follow training and gear.
    if (!set) { set = true; s.pilot.level = 1; applyStats(b, s.pilot, { speed: g, turn: g, pop: g, hold: g, balance: g, moves: new Set(rep) }); s.watch.moves = new Set(rep); }
    if (b.status !== 'active') return it;
    // Weaker riders run out of ideas and wave sooner: they straighten out and pull off early.
    if (s.phase === 'riding') { if (rode === 0) { const h = Math.imul(++nth + seed, 2246822519) >>> 0; limit = (5 + 20 * skill * skill + 5 * (h % 1000) / 1000) * c; } rode += DT; if (heat.warned(s.id) || (rode > limit && !b.ride.airborne && !b.ride.inBarrel)) S.kickOut(s); return it; }
    rode = 0;
    if (s.phase === 'lineup') {
      if (s.next && s.next.id !== pick) { pick = s.next.id; const h = Math.imul(pick + 1, 2654435761) ^ Math.imul(seed + s.slot, 40503), r = ((h >>> 8) & 0xffff) / 65536; want = r < 0.6 + 0.3 * skill || heat.rank(s.id) === 1; }
      const ok = !!s.next && want && heat.clock > 0 && heat.left > 0 && heat.wavesLeft(s.id) > 0 && !heat.isOut(s.id) && heat.clear(s.id, s.next.id);
      if (!ok) { it.go = false; it.spin = it.roll = it.flip = it.stall = false; } return it;
    }
    idle.go = false; idle.dive = false; idle.stall = false; idle.sx = 0; idle.sy = 0;
    if (S.opt.returnMode === 'ski') { if (s.phaseTime > 1.5) S.callSki(s); } else { idle.go = true; if (s.bore && s.eta < 2.4 * c && s.eta > 0) idle.dive = true; }
    return idle;
  };
}
/** Kept for the tools: the same driver. */
export const basicDriver = rivalDriver;
