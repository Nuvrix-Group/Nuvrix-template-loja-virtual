/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. */
/* aviso da Stripe: a única porta que libera um arquivo. Sem a assinatura certa, não passa daqui */
import { anota, json, leAte } from './http.mjs'; import { juntos } from './banco.mjs';
export async function aviso(p, req) {
  if (!p.stripe || !p.segredo) return json({ erro: 'desligado' }, 503); let e;
  try { e = await p.stripe.webhooks.constructEventAsync(await leAte(req, 1048576), req.headers.get('stripe-signature') || '', p.segredo); } catch { anota('aviso-sem-assinatura'); return json({ erro: 'assinatura' }, 400); }
  /* se algo falhar, nada fica gravado e a Stripe manda de novo */
  let resultado; try { resultado = await juntos(p.db, async (c) => {
    if (!(await c.query("insert into avisos_stripe (id, tipo, resultado) values ($1, $2, 'recebido') on conflict (id) do nothing", [e.id, e.type])).rowCount) return 'repetido';
    const [r, pedido] = await (TRATA[e.type] || (() => ['ignorado']))(c, e.data.object); await c.query('update avisos_stripe set resultado = $2, pedido_id = $3 where id = $1', [e.id, r, pedido || null]); return r; }); } catch (x) { anota('aviso-falhou', { id: e.id, tipo: e.type, codigo: x?.code }); return json({ erro: 'tente de novo' }, 500); }
  anota('aviso', { id: e.id, tipo: e.type, resultado }); return json({ ok: true });
}
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i, codigo = (x) => (typeof x === 'string' ? x : x?.id) || null;
const acha = async (c, onde, valor) => (valor ? (await c.query(`select * from pedidos where ${onde} = $1 for update`, [valor])).rows[0] : undefined);
const daSessao = async (c, s) => { const o = UUID.test(s.client_reference_id || '') ? await acha(c, 'id', s.client_reference_id) : undefined; return o && (!o.stripe_sessao || o.stripe_sessao === s.id) ? o : undefined; };
const muda = (c, o, s) => c.query('update pedidos set situacao = $2 where id = $1', [o.id, s]), libera = (c, o) => c.query('insert into liberacoes (pedido_id, cliente_id, produto_id) values ($1, $2, $3) on conflict do nothing', [o.id, o.cliente_id, o.produto_id]);
/* fecha a liberação deste pedido. Se a pessoa pagou o mesmo site em outro pedido, aquele passa a valer */
async function fecha(c, o) { await c.query('update liberacoes set ativa = false where pedido_id = $1', [o.id]); const { rows: [outro] } = await c.query("select * from pedidos where cliente_id = $1 and produto_id = $2 and id <> $3 and situacao = 'pago' limit 1", [o.cliente_id, o.produto_id, o.id]); if (outro) await libera(c, outro); }

async function pago(c, s) {
  const o = await daSessao(c, s); if (!o) return ['sem pedido'];
  if (s.payment_status !== 'paid') { if (o.situacao === 'aguardando') await c.query("update pedidos set situacao = 'processando', stripe_sessao = $2 where id = $1", [o.id, s.id]); return ['esperando pagamento', o.id]; }
  if (s.mode !== 'payment' || s.currency !== 'brl' || s.amount_total !== o.valor_centavos) { anota('valor-nao-bate', { pedido: o.id }); return ['valor não bate', o.id]; }
  if (['pago', 'reembolsado', 'contestado'].includes(o.situacao)) return ['já resolvido', o.id];
  await c.query("update pedidos set situacao = 'pago', pago_em = now(), stripe_sessao = $2, stripe_pagamento = $3 where id = $1", [o.id, s.id, codigo(s.payment_intent)]);
  const { rowCount } = await libera(c, o);
  if (!rowCount) anota('pago-em-dobro', { pedido: o.id }); return [rowCount ? 'liberado' : 'pago em dobro', o.id];
}
const encerra = (para) => async (c, s) => { const o = await daSessao(c, s); if (!o) return ['sem pedido']; if (!['aguardando', 'processando'].includes(o.situacao)) return ['já resolvido', o.id]; await muda(c, o, para); return [para, o.id]; };
async function reembolso(c, ch) {
  const o = await acha(c, 'stripe_pagamento', codigo(ch.payment_intent)) || (UUID.test(ch.metadata?.pedido || '') ? await acha(c, 'id', ch.metadata.pedido) : undefined); if (!o) return ['sem pedido'];
  if (!ch.refunded) return ['reembolso de uma parte', o.id]; await muda(c, o, 'reembolsado'); await fecha(c, o); return ['reembolsado', o.id];
}
async function contesta(c, d) { const o = await acha(c, 'stripe_pagamento', codigo(d.payment_intent)); if (!o) return ['sem pedido']; if (o.situacao !== 'pago') return ['já resolvido', o.id]; await muda(c, o, 'contestado'); await fecha(c, o); return ['contestado', o.id]; }
async function contestacaoFechada(c, d) {
  const o = await acha(c, 'stripe_pagamento', codigo(d.payment_intent)); if (!o) return ['sem pedido']; if (o.situacao !== 'contestado' || d.status !== 'won') return ['sem mudança', o.id]; await muda(c, o, 'pago');
  await c.query('update liberacoes l set ativa = true where pedido_id = $1 and not exists (select 1 from liberacoes x where x.cliente_id = l.cliente_id and x.produto_id = l.produto_id and x.ativa)', [o.id]); return ['liberado de novo', o.id];
}
const TRATA = {
  'checkout.session.completed': pago, 'checkout.session.async_payment_succeeded': pago, 'checkout.session.async_payment_failed': encerra('falhou'), 'checkout.session.expired': encerra('expirado'),
  'charge.refunded': reembolso, 'charge.dispute.created': contesta, 'charge.dispute.closed': contestacaoFechada
};
export const TIPOS = Object.keys(TRATA);
