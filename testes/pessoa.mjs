/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. */
/* um navegador de mentira: guarda cookies e fala com a loja como uma pessoa falaria */
import { randomBytes } from 'node:crypto'; import { responde } from '../servidor/porta.mjs'; import { aviso } from '../servidor/avisos.mjs'; import { avisoDe } from './falsos.mjs';
export const BASE = 'http://127.0.0.1:4452', senhaDeTeste = () => 'teste ' + randomBytes(9).toString('hex'); let n = 0;
export function pessoa(m, { ip } = {}) {
  const potes = new Map(), eu = { email: `cliente${++n}@exemplo.test`, senha: senhaDeTeste(), ip: ip || `10.1.${n >> 8}.${n & 255}`, potes, cru: [] };
  eu.manda = async (rota, corpo, cab = {}) => {
    const [metodo, caminho] = rota.split(' '), post = metodo === 'POST', h = { cookie: [...potes].map(([k, v]) => `${k}=${v}`).join('; '), ...(post && { origin: BASE, 'content-type': 'application/json' }), ...cab }; for (const k in h) if (h[k] === null) delete h[k];
    const r = await responde({ ...m.p, ip: eu.ip }, new Request(BASE + caminho, { method: metodo, headers: h, body: post ? (typeof corpo === 'string' ? corpo : JSON.stringify(corpo ?? {})) : undefined })); eu.cru = r.headers.getSetCookie();
    for (const c of eu.cru) { const [, k, v] = c.match(/^([^=]+)=([^;]*)/); /Max-Age=0\b/.test(c) ? potes.delete(k) : potes.set(k, v); } const tipo = r.headers.get('content-type') || ''; return { status: r.status, h: r.headers, d: /json/.test(tipo) ? await r.json() : null, bytes: /zip/.test(tipo) ? Buffer.from(await r.arrayBuffer()) : null }; };
  eu.link = (tipo) => m.contas.correio.find((c) => c.para === eu.email && c.tipo === tipo)?.link.split('=')[1]; eu.criar = () => eu.manda('POST /api/conta/criar', { email: eu.email, senha: eu.senha }); eu.entrar = (senha = eu.senha) => eu.manda('POST /api/conta/entrar', { email: eu.email, senha });
  eu.chega = async () => { await eu.criar(); const r = await eu.manda('POST /api/conta/confirmar', { tipo: 'confirmation', passe: eu.link('confirmation') }); if (r.status !== 200) throw new Error('não entrou: ' + JSON.stringify(r.d)); return eu; };
  eu.compra = (site) => eu.manda('POST /api/comprar', { site }); eu.compras = async () => (await eu.manda('GET /api/compras')).d.compras; return eu;
}
export const manda = (m, tipo, objeto, op) => aviso(m.p, avisoDe(m.stripe, m.segredo, BASE + '/api/stripe', tipo, objeto, op));
export const sessaoDe = (m, url) => m.loja.sessoes.get(url.split('/').pop());
export const paga = (m, s, mais = {}) => { Object.assign(s, { status: 'complete', payment_status: 'paid', payment_intent: 'pi_' + s.id.slice(8) }); return manda(m, 'checkout.session.completed', { ...s, ...mais }); };
