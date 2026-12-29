/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. */
/* volta da Stripe: esta página só pergunta ao servidor se o aviso de pagamento chegou. Ela não libera nada */
import { $, pede, marcaEntrou } from './loja.js';
const caixa = $('[data-retorno]'), titulo = $('[data-titulo]'), texto = $('[data-texto]'), acoes = $('[data-acoes]'), sessao = new URLSearchParams(location.search).get('sessao') || ''; let vezes = 0;
function mostra(estado, t, x, rotulo, href) { caixa.dataset.estado = estado; titulo.textContent = t; texto.textContent = x; if (rotulo) { const a = document.createElement('a'); a.className = 'botao'; a.href = href; a.textContent = rotulo; acoes.replaceChildren(a); acoes.hidden = false; } }
async function olha() {
  let d; try { d = await pede('/Nuvrix-template-loja-virtual/api/pedido?sessao=' + encodeURIComponent(sessao)); } catch { d = { ok: false, status: 0 }; }
  if (d.status === 401) { marcaEntrou(false); location.replace('/Nuvrix-template-loja-virtual/entrar/'); return; }
  if (d.status === 404) return mostra('nada', 'Não achamos este pedido', 'Veja se você entrou com a mesma conta da compra.', 'Minhas compras', '/Nuvrix-template-loja-virtual/minhas-compras/');
  if (d.situacao === 'pago') return mostra('pago', 'Pagamento confirmado', `A ${d.nome} está na sua conta. Você pode baixar agora ou depois.`, 'Baixar em Minhas compras', '/Nuvrix-template-loja-virtual/minhas-compras/');
  if (d.situacao === 'falhou' || d.situacao === 'expirado') return mostra('nada', 'O pagamento não passou', 'Nada foi liberado. Você pode tentar de novo com outro cartão ou por Pix.', 'Tentar de novo', `/Nuvrix-template-loja-virtual/sites/${d.site}/`);
  if (d.situacao === 'reembolsado' || d.situacao === 'contestado') return mostra('nada', 'Este pedido está encerrado', 'Veja a situação em Minhas compras.', 'Minhas compras', '/Nuvrix-template-loja-virtual/minhas-compras/');
  if (++vezes < 30) setTimeout(olha, vezes < 10 ? 2000 : 5000); else mostra('esperando', 'Ainda esperando o pagamento', 'Pode fechar esta página. Quando cair, o arquivo aparece em Minhas compras.', 'Minhas compras', '/Nuvrix-template-loja-virtual/minhas-compras/');
}
if (/^cs_\w{10,}$/.test(sessao)) olha(); else mostra('nada', 'Não achamos este pedido', 'As suas compras ficam em Minhas compras.', 'Minhas compras', '/Nuvrix-template-loja-virtual/minhas-compras/');
