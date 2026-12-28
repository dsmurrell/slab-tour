/** Tiny DOM helper: h('div.card', {onclick}, child, 'text'). */
type Kid = Node | string | number | null | undefined | false | Kid[];
export function h<K extends keyof HTMLElementTagNameMap = 'div'>(sel: string, attrs?: Record<string, any> | Kid, ...kids: Kid[]): HTMLElementTagNameMap[K] {
  const [tagId, ...cls] = sel.split('.'), [tag, id] = tagId.split('#'); const el = document.createElement(tag || 'div') as any; if (id) el.id = id; if (cls.length) el.className = cls.join(' ');
  if (attrs && typeof attrs === 'object' && !(attrs instanceof Node) && !Array.isArray(attrs)) { for (const k in attrs) { const v = (attrs as any)[k]; if (v == null || v === false) continue; if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v); else if (k === 'html') el.innerHTML = v; else if (k in el && k !== 'list') try { el[k] = v; } catch { el.setAttribute(k, v); } else el.setAttribute(k, v === true ? '' : v); } }
  else kids.unshift(attrs as Kid);
  const add = (k: Kid) => { if (k == null || k === false) return; if (Array.isArray(k)) k.forEach(add); else el.append(k instanceof Node ? k : String(k)); }; kids.forEach(add); return el;
}
export const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
export const money = (n: number) => '$' + Math.round(n).toLocaleString('en-US');
