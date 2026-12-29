/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE.
   Imitações do Netlify Identity e da Stripe para testar a loja no computador, sem conta, sem internet e sem dinheiro.
   Só servem para teste: nada daqui vai para o site. */
import { createServer } from 'node:http'; import { randomBytes, randomUUID, scryptSync } from 'node:crypto';
const cod = (n = 16) => randomBytes(n).toString('hex'), le = async (q) => { let t = ''; for await (const p of q) t += p; return t; };
const liga = (trata) => new Promise((ok) => { const s = createServer(async (q, r) => { try { const [st, d] = await trata(q, new URL(q.url, 'http://x'), await le(q)); r.writeHead(st, { 'content-type': 'application/json' }).end(JSON.stringify(d)); } catch (e) { console.error(e); r.writeHead(500).end('{}'); } }); s.listen(0, '127.0.0.1', () => ok({ s, porta: s.address().port })); });

export async function identityFalso() {
  const contas = new Map(), passes = new Map(), renovas = new Map(), links = new Map(), correio = [], x = { contas, correio, fora: false, validade: 3600 }, some = (s, sal) => scryptSync(s, sal, 32).toString('hex');
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), abre = (u) => { const a = `${b64({ alg: 'HS256' })}.${b64({ sub: u.id, exp: Math.floor(Date.now() / 1000) + x.validade })}.${cod()}`, r = cod(11); passes.set(a, u); renovas.set(r, u); return { access_token: a, token_type: 'bearer', expires_in: x.validade, refresh_token: r }; };
  const manda = (tipo, u) => { const t = cod(11); links.set(t, [tipo, u]); correio.unshift({ para: u.email, tipo, link: `/#${tipo}_token=${t}` }); }, mostra = (u) => ({ id: u.id, email: u.email, confirmed_at: u.confirmado || undefined });
  const { s, porta } = await liga((q, url, t) => {
    if (x.fora) return [502, {}]; const rota = `${q.method} ${url.pathname}`, passe = (q.headers.authorization || '').slice(7), u = passes.get(passe), form = /urlencoded/.test(q.headers['content-type'] || '') ? Object.fromEntries(new URLSearchParams(t)) : t ? JSON.parse(t) : {};
    if (rota === 'POST /signup') { const v = contas.get(form.email); if (v?.confirmado) return [400, { code: 400, msg: 'A user with this email address has already been registered' }]; const n = v || { id: randomUUID(), email: form.email }; n.sal = cod(); n.senha = some(form.password, n.sal); contas.set(n.email, n); manda('confirmation', n); return [200, mostra(n)]; }
    if (rota === 'POST /token' && form.grant_type === 'password') { const c = contas.get(form.username); if (!c) return [400, { error: 'invalid_grant', error_description: 'No user found with that email, or password invalid.' }]; if (!c.confirmado) return [400, { error: 'invalid_grant', error_description: 'Email not confirmed' }]; if (c.senha !== some(form.password, c.sal)) return [400, { error: 'invalid_grant' }]; return [200, abre(c)]; }
    if (rota === 'POST /token') { const c = renovas.get(form.refresh_token); if (!c) return [400, { error: 'invalid_grant' }]; renovas.delete(form.refresh_token); return [200, abre(c)]; }
    if (rota === 'POST /verify') { const [tipo, c] = links.get(form.token) || []; if (tipo !== { signup: 'confirmation', recovery: 'recovery' }[form.type]) return [404, { msg: 'not found' }]; links.delete(form.token); c.confirmado ||= new Date().toISOString(); return [200, abre(c)]; }
    if (rota === 'POST /recover') { const c = contas.get(form.email); if (!c) return [404, { msg: 'User not found' }]; manda('recovery', c); return [200, {}]; }
    if (!u) return [401, { msg: 'Invalid token' }]; if (rota === 'GET /user') return [200, mostra(u)]; if (rota === 'PUT /user') { u.sal = cod(); u.senha = some(form.password, u.sal); return [200, mostra(u)]; }
    if (rota === 'POST /logout') { for (const [k, v] of renovas) if (v === u) renovas.delete(k); return [204, {}]; } return [404, {}]; });
  return Object.assign(x, { s, url: `http://127.0.0.1:${porta}` });
}

export async function stripeFalsa(pagina) {
  const sessoes = new Map(), chaves = new Map(), pedidos = [], x = { sessoes, pedidos };
  const { s, porta } = await liga((q, url, t) => {
    const f = Object.fromEntries(new URLSearchParams(t)), [, id, fim] = url.pathname.match(/^\/v1\/checkout\/sessions(?:\/(\w+)(?:\/(\w+))?)?$/) || [], nao = (m) => [400, { error: { type: 'invalid_request_error', message: m } }]; pedidos.push({ rota: `${q.method} ${url.pathname}`, f, chave: q.headers['idempotency-key'], versao: q.headers['stripe-version'] });
    if (q.method === 'POST' && !id) { const k = q.headers['idempotency-key'], v = chaves.get(k); if (v) return v.t === t ? [200, v.o] : nao('Keys for idempotent requests can only be used with the same parameters'); const falta = Number(f.expires_at) - Date.now() / 1000; if (falta < 1800 || falta > 86400) return nao('expires_at'); const o = { id: 'cs_test_' + cod(20), object: 'checkout.session', mode: f.mode, status: 'open', payment_status: 'unpaid', currency: f['line_items[0][price_data][currency]'], amount_total: Number(f['line_items[0][price_data][unit_amount]']), client_reference_id: f.client_reference_id, customer_email: f.customer_email, metadata: { pedido: f['metadata[pedido]'] }, success_url: f.success_url, cancel_url: f.cancel_url, nome: f['line_items[0][price_data][product_data][name]'], payment_intent: null }; o.url = pagina(o); sessoes.set(o.id, o); chaves.set(k, { t, o }); return [200, o]; }
    const o = sessoes.get(id); if (!o) return [404, { error: { type: 'invalid_request_error', message: 'No such session' } }]; if (fim === 'expire') { o.status = 'expired'; o.url = null; } return [200, o]; });
  return Object.assign(x, { s, porta });
}
/* aviso igual ao da Stripe, assinado com o segredo de teste */
export function avisoDe(stripe, segredo, url, tipo, objeto, { id = 'evt_' + cod(12), quando, assina = segredo, troca = (t) => t } = {}) { const t = JSON.stringify({ id, object: 'event', api_version: '2026-12-16.endive', type: tipo, data: { object: objeto } }); return new Request(url, { method: 'POST', headers: { 'content-type': 'application/json', 'stripe-signature': stripe.webhooks.generateTestHeaderString({ payload: t, secret: assina, timestamp: quando }) }, body: troca(t) }); }
