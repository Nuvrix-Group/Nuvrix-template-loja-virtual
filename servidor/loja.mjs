/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. */
/* preço, compra, pedidos e download */
import { Recusa, anota } from './http.mjs'; import { freio, juntos } from './banco.mjs'; import { guardaCliente } from './conta.mjs';
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i, SESSAO = /^cs_\w{10,250}$/, HORA = 3600;
export async function precos({ db }) { const { rows } = await db.query('select id, preco_centavos from produtos where a_venda'); return Object.fromEntries(rows.map((p) => [p.id, p.preco_centavos])); }

/* o navegador só diz qual site quer. Preço, nome e cliente saem do banco e da conta */
export async function compra(p, conta, site) {
  if (typeof site !== 'string' || !/^[a-z0-9-]{2,40}$/.test(site)) throw new Recusa(400, 'Não achamos este site.'); await freio(p, [['comprar', conta.id, 20, 60]]); const { db } = p;
  const { rows: [prod] } = await db.query('select id, nome, preco_centavos from produtos where id = $1 and a_venda', [site]); if (!prod) throw new Recusa(409, 'Este site ainda não está à venda.');
  await guardaCliente(db, conta); if ((await db.query('select 1 from liberacoes where cliente_id = $1 and produto_id = $2 and ativa', [conta.id, prod.id])).rowCount) return { ja: true };
  if (!p.stripe) throw new Recusa(503, 'O pagamento ainda não está ligado.');
  for (let vez = 0; vez < 3; vez++) {
    const { rows: [aberto] } = await db.query("select id, valor_centavos, stripe_sessao, situacao, extract(epoch from criado_em)::bigint as criado, criado_em < now() - interval '1 hour' as velho from pedidos where cliente_id = $1 and produto_id = $2 and situacao in ('aguardando', 'processando')", [conta.id, prod.id]);
    if (aberto?.situacao === 'processando') return { url: `${p.base}/obrigado/?sessao=${aberto.stripe_sessao}` };
    if (aberto) { const u = await reaproveita(p, aberto, prod); if (u) return { url: u }; await db.query("update pedidos set situacao = 'expirado' where id = $1 and situacao = 'aguardando'", [aberto.id]); }
    const { rows: [novo] } = await db.query("insert into pedidos (cliente_id, produto_id, valor_centavos) values ($1, $2, $3) on conflict (cliente_id, produto_id) where situacao in ('aguardando', 'processando') do nothing returning id, valor_centavos, extract(epoch from criado_em)::bigint as criado", [conta.id, prod.id, prod.preco_centavos]);
    if (novo) return { url: await abre(p, novo, prod, conta) };
  }
  throw new Recusa(409, 'Já existe um pagamento aberto deste site. Espere um minuto e tente de novo.');
}
async function reaproveita(p, pedido, prod) {
  if (!pedido.stripe_sessao) return pedido.velho || pedido.valor_centavos !== prod.preco_centavos ? null : abre(p, pedido, prod);
  const s = await p.stripe.checkout.sessions.retrieve(pedido.stripe_sessao); if (s.status === 'complete') return `${p.base}/obrigado/?sessao=${s.id}`;
  if (s.status === 'open' && pedido.valor_centavos === prod.preco_centavos) return s.url; if (s.status === 'open') await p.stripe.checkout.sessions.expire(s.id); return null;
}
async function abre(p, pedido, prod, conta) {
  const email = conta?.email ?? (await p.db.query('select c.email from pedidos o join clientes c on c.id = o.cliente_id where o.id = $1', [pedido.id])).rows[0].email;
  const s = await p.stripe.checkout.sessions.create({
    mode: 'payment', locale: 'pt-BR', client_reference_id: pedido.id, customer_email: email, metadata: { pedido: pedido.id }, payment_intent_data: { metadata: { pedido: pedido.id } }, integration_identifier: 'loja-nuvrix-qzhvkwpt',
    line_items: [{ quantity: 1, price_data: { currency: 'brl', unit_amount: pedido.valor_centavos, product_data: { name: `${prod.nome}, código do site` } } }],
    success_url: `${p.base}/obrigado/?sessao={CHECKOUT_SESSION_ID}`, cancel_url: `${p.base}/sites/${prod.id}/`, expires_at: Number(pedido.criado) + 2 * HORA
  }, { idempotencyKey: `pedido-${pedido.id}` });
  await p.db.query('update pedidos set stripe_sessao = $2 where id = $1 and stripe_sessao is null', [pedido.id, s.id]); anota('pagamento-aberto', { pedido: pedido.id }); return s.url;
}

export async function compras({ db }, conta) {
  const { rows } = await db.query(`select o.produto_id as site, p.nome, o.valor_centavos as valor, coalesce(o.pago_em, o.criado_em) as quando, o.situacao, l.id as baixar
    from pedidos o join produtos p on p.id = o.produto_id left join liberacoes l on l.pedido_id = o.id and l.ativa
    where o.cliente_id = $1 and o.situacao in ('processando', 'pago', 'reembolsado', 'contestado') order by o.criado_em desc limit 100`, [conta.id]); return rows;
}
/* o dono entra na própria busca: pedido de outra pessoa responde igual a pedido que não existe */
export async function pedido({ db }, conta, sessao) {
  if (!SESSAO.test(sessao || '')) throw new Recusa(404, 'Não achamos este pedido.');
  const { rows: [o] } = await db.query('select o.situacao, o.produto_id as site, p.nome from pedidos o join produtos p on p.id = o.produto_id where o.stripe_sessao = $1 and o.cliente_id = $2', [sessao, conta.id]); if (!o) throw new Recusa(404, 'Não achamos este pedido.'); return o;
}
export const POR_DIA = 10;
export async function arquivo({ db, cofre }, conta, id) {
  if (!UUID.test(id || '')) throw new Recusa(404, 'nada');
  const nome = await juntos(db, async (c) => {
    const { rows: [l] } = await c.query('select l.id, p.arquivo from liberacoes l join produtos p on p.id = l.produto_id where l.id = $1 and l.cliente_id = $2 and l.ativa for update of l', [id, conta.id]); if (!l) throw new Recusa(404, 'nada');
    const { rows: [{ n }] } = await c.query("select count(*)::int as n from downloads where liberacao_id = $1 and baixado_em > now() - interval '1 day'", [id]); if (n >= POR_DIA) throw new Recusa(429, 'limite'); await c.query('insert into downloads (liberacao_id) values ($1)', [id]); return l.arquivo; });
  const dados = await cofre(nome); if (!dados) { anota('arquivo-falta', { arquivo: nome }); throw new Recusa(500, 'falha'); }
  return new Response(dados, { headers: { 'content-type': 'application/zip', 'content-disposition': `attachment; filename="${nome}"`, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; frame-ancestors 'none'", 'cross-origin-resource-policy': 'same-origin' } });
}
