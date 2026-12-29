/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. */
/* respostas, erros e a conferência de cada pedido que chega */
export class Recusa extends Error { constructor(status, texto, campo) { super(texto); this.status = status; this.campo = campo; } }
const FECHADO = { 'strict-transport-security': 'max-age=63072000; includeSubDomains', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'content-security-policy': "default-src 'none'; frame-ancestors 'none'" };
export function json(corpo, status = 200, mais = {}) { return new Response(JSON.stringify(corpo), { status, headers: { ...FECHADO, 'content-type': 'application/json; charset=utf-8', ...mais } }); }
export function vai(para) { return new Response(null, { status: 303, headers: { ...FECHADO, location: para } }); }

/* todo POST tem que vir da própria loja, em JSON e pequeno. Outro site não consegue mandar nada em nome da pessoa */
export async function corpoDaLoja(req) {
  if (req.headers.get('origin') !== new URL(req.url).origin) throw new Recusa(403, 'Pedido recusado.');
  if (!/^application\/json\b/i.test(req.headers.get('content-type') || '')) throw new Recusa(415, 'Pedido recusado.');
  const texto = await leAte(req, 4096); let d; try { d = JSON.parse(texto); } catch { throw new Recusa(400, 'Pedido recusado.'); }
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Recusa(400, 'Pedido recusado.'); return d;
}
export async function leAte(req, limite) {
  if (Number(req.headers.get('content-length')) > limite) throw new Recusa(413, 'Pedido grande demais.');
  const partes = []; let n = 0; for await (const p of req.body || []) { n += p.length; if (n > limite) throw new Recusa(413, 'Pedido grande demais.'); partes.push(p); } return Buffer.concat(partes).toString('utf8');
}
/* registro sem e-mail, senha, código nem cartão */
export const anota = (oque, dados = {}) => console.log(JSON.stringify({ oque, ...dados }));
