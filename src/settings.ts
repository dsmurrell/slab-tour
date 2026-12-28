// Player settings and the save slot, both in localStorage. Failures (private mode, full disk) are swallowed: the game still runs.
export interface Settings { master: number; sfx: number; music: number; quality: 0 | 1 | 2; coach: boolean; shake: boolean; }
const DEF: Settings = { master: 0.8, sfx: 0.9, music: 0.6, quality: 2, coach: true, shake: true };
const KS = 'slabtour-settings-v1', KG = 'slabtour-save-v1';
export function loadSettings(): Settings { try { const j = JSON.parse(localStorage.getItem(KS) ?? '{}'); const n = (v: any, d: number) => (typeof v === 'number' && isFinite(v) ? Math.min(1, Math.max(0, v)) : d); return { master: n(j.master, DEF.master), sfx: n(j.sfx, DEF.sfx), music: n(j.music, DEF.music), quality: [0, 1, 2].includes(j.quality) ? j.quality : DEF.quality, coach: typeof j.coach === 'boolean' ? j.coach : DEF.coach, shake: typeof j.shake === 'boolean' ? j.shake : DEF.shake }; } catch { return { ...DEF }; } }
export function saveSettings(s: Settings) { try { localStorage.setItem(KS, JSON.stringify(s)); } catch { /* ignore */ } }
export function loadSave(): unknown | null { try { const t = localStorage.getItem(KG); return t ? JSON.parse(t) : null; } catch { return null; } }
export function writeSave(j: unknown) { try { localStorage.setItem(KG, JSON.stringify(j)); return true; } catch { return false; } }
export function clearSave() { try { localStorage.removeItem(KG); } catch { /* ignore */ } }
