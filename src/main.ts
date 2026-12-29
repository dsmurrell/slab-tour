import '@fontsource/bricolage-grotesque/latin-700.css'; import '@fontsource/bricolage-grotesque/latin-800.css';
import '@fontsource/figtree/latin-500.css'; import '@fontsource/figtree/latin-600.css'; import '@fontsource/figtree/latin-700.css'; import '@fontsource/figtree/latin-800.css';
import './ui/style.css';
const fail = (e: any) => { console.error('BOOT', e?.stack ?? e); (window as any).fail = String(e); const p = document.querySelector('#boot p'); if (p) p.textContent = 'This browser could not start the 3D graphics. Update it, or turn on hardware acceleration in its settings, then reload.'; };
if (import.meta.env.DEV && new URLSearchParams(location.search).has('hubdev')) { document.getElementById('boot')?.remove(); import('./devhub').then(m => m.devhub()).catch(fail); }
else if (import.meta.env.DEV && new URLSearchParams(location.search).has('surf')) { document.getElementById('boot')?.remove(); import('./surfdev').then(m => m.surfdev()).catch(fail); }
else if (import.meta.env.DEV && new URLSearchParams(location.search).has('peeldev')) { document.getElementById('boot')?.remove(); import('./peeldev').then(m => m.peeldev()).catch(fail); }
else if (import.meta.env.DEV && new URLSearchParams(location.search).has('hold')) { document.getElementById('boot')?.remove(); import('./dev').then(m => m.dev()).catch(fail); }
else import('./app').then(async m => { const app = new m.App(); if (import.meta.env.DEV || /[#&]test$/.test(location.hash)) (window as any).app = app; await app.boot(); (window as any).ready = true; document.getElementById('boot')?.classList.add('gone'); }).catch(fail);
