/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. */
/* todas as chamadas em /api passam por aqui. O que não está na lista responde 404 */
import { Recusa, anota, corpoDaLoja, json, vai } from './http.mjs'; import { ACOES, quem } from './conta.mjs'; import { arquivo, compra, compras, pedido, precos } from './loja.mjs';
const poe = (r, cookies = []) => { for (const c of cookies) r.headers.append('set-cookie', c); return r; };
async function dentro(p, req, faz) { const { conta, cookies } = await quem(p, req); if (!conta) return poe(json({ erro: 'Entre na sua conta.' }, 401), cookies); try { return poe(await faz(conta), cookies); } catch (e) { return poe(falha(e), cookies); } }
function falha(e) { if (e instanceof Recusa) return json({ erro: e.message, ...(e.campo && { campo: e.campo }) }, e.status); anota('erro', { tipo: e?.name, codigo: e?.code, onde: String(e?.stack || '').split('\n')[1]?.trim().slice(0, 160) }); return json({ erro: 'Algo falhou do nosso lado. Tente de novo em um minuto.' }, 500); }
export async function responde(p, req) {
  const url = new URL(req.url), rota = `${req.method} ${url.pathname.replace(/^\/api\//, '')}`;
  try {
    if (rota === 'GET precos') return json({ precos: await precos(p) }, 200, { 'cache-control': 'public, max-age=60' });
    if (rota === 'GET compras') return await dentro(p, req, async (conta) => json({ email: conta.email, compras: await compras(p, conta) }));
    if (rota === 'GET pedido') return await dentro(p, req, async (conta) => json(await pedido(p, conta, url.searchParams.get('sessao'))));
    if (rota === 'POST comprar') { const d = await corpoDaLoja(req); return await dentro(p, req, async (conta) => json(await compra(p, conta, d.site))); }
    if (rota === 'GET baixar') return await baixa(p, req, url.searchParams.get('acesso'));
    const acao = req.method === 'POST' && url.pathname.startsWith('/api/conta/') ? url.pathname.slice(11) : ''; if (Object.hasOwn(ACOES, acao)) { const r = await ACOES[acao](p, req, await corpoDaLoja(req)); return poe(json({ ok: true }), r.cookies); }
    return json({ erro: 'Não existe.' }, 404);
  } catch (e) { return falha(e); }
}
/* o download é um link comum: quando não pode, volta para a página da conta com o motivo */
async function baixa(p, req, id) {
  if (!['same-origin', 'none', null].includes(req.headers.get('sec-fetch-site'))) return vai('/minhas-compras/'); const { conta, cookies } = await quem(p, req); if (!conta) return poe(vai('/entrar/'), cookies);
  try { return poe(await arquivo(p, conta, id), cookies); } catch (e) { if (!(e instanceof Recusa)) falha(e); return poe(vai('/minhas-compras/?aviso=' + (e instanceof Recusa ? e.message : 'falha')), cookies); }
}
