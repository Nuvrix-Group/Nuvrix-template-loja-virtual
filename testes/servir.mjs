/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE.
   Servidor local da loja, só em 127.0.0.1. Entrega publico/ com os cabeçalhos de segurança de verdade.
   Uso: node testes/servir.mjs [--porta=4452] [--banca=pasta com os pacotes] */
import { createServer } from 'node:http'; import { readFileSync, existsSync, statSync } from 'node:fs'; import { extname, join, resolve, sep } from 'node:path';
const raiz = resolve(import.meta.dirname, '../publico'), porta = +(process.argv.find((a) => a.startsWith('--porta='))?.slice(8) || 4452);
const TIPO = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.txt': 'text/plain; charset=utf-8' };
const regras = []; for (const l of readFileSync(join(raiz, '_headers'), 'utf8').split(/\r?\n/)) { if (!l.trim()) continue; if (!/^\s/.test(l)) regras.push([new RegExp('^' + l.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$'), []]); else { const i = l.indexOf(':'); regras.at(-1)[1].push([l.slice(0, i).trim(), l.slice(i + 1).trim()]); } }
/* em casa não há HTTPS: tira só o que obrigaria o navegador a usar */
const cabecalhos = (url) => { const o = {}; for (const [re, hs] of regras) if (re.test(url)) for (const [k, v] of hs) if (k !== 'Strict-Transport-Security') o[k] = v.replace('; upgrade-insecure-requests', ''); return o; };
let api = null; try { api = (await import('./api-local.mjs')).responde; } catch (e) { console.log(e.message + '\nsem o servidor da loja: só as páginas'); }
createServer(async (q, r) => {
  const url = new URL(q.url, `http://127.0.0.1:${porta}`);
  if (api && await api(q, r, url)) return;
  let p; try { p = resolve(raiz, '.' + decodeURIComponent(url.pathname)); } catch { p = raiz + sep + '404.html'; }
  if (p !== raiz && !p.startsWith(raiz + sep)) { r.writeHead(400).end(); return; }
  if (existsSync(p) && statSync(p).isDirectory()) { if (!url.pathname.endsWith('/')) { r.writeHead(301, { location: url.pathname + '/' + url.search }).end(); return; } p = join(p, 'index.html'); }
  let status = 200; if (!existsSync(p) || p.endsWith('_headers')) { status = url.pathname.startsWith('/api/') ? 503 : 404; p = join(raiz, '404.html'); }
  r.writeHead(status, { 'content-type': TIPO[extname(p)] || 'application/octet-stream', 'cache-control': 'no-cache', ...cabecalhos(url.pathname) }); r.end(q.method === 'HEAD' ? undefined : readFileSync(p));
}).listen(porta, '127.0.0.1', () => console.log('loja em http://127.0.0.1:' + porta));
