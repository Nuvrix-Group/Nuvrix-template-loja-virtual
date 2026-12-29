/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. */
import { $, pede, marcaEntrou, reais } from './loja.js';
const lista = $('[data-lista]'), cria = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
const dia = (d) => new Date(d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
const AVISO = { limite: 'Você já baixou este site 10 vezes hoje. Tente de novo amanhã.', nada: 'Este arquivo não está liberado nesta conta.', falha: 'O arquivo não abriu. Tente de novo em um minuto.' }, aviso = AVISO[new URLSearchParams(location.search).get('aviso')];
if (aviso) { const p = cria('p', 'recado ruim', aviso); p.setAttribute('role', 'alert'); lista.before(p); history.replaceState(null, '', location.pathname); }
const SITUACAO = { processando: 'Esperando o pagamento cair. No Pix costuma ser na hora.', reembolsado: 'Reembolsado. O download foi encerrado.', contestado: 'Pagamento em contestação. O download está parado.' };
function vazio(texto, rotulo, href) { const d = cria('div', 'vazio'), a = cria('a', 'botao', rotulo); a.href = href; d.append(cria('p', '', texto), a); lista.replaceChildren(d); }
async function abre() {
  let d; try { d = await pede('/Nuvrix-template-loja-virtual/api/compras'); } catch { d = { ok: false }; } lista.setAttribute('aria-busy', 'false');
  if (d.status === 401) { marcaEntrou(false); location.replace('/Nuvrix-template-loja-virtual/entrar/'); return; }
  if (!d.ok) { const x = cria('div', 'vazio'), b = cria('button', 'botao', 'Tentar de novo'); b.type = 'button'; b.addEventListener('click', abre); x.append(cria('p', '', 'As compras não carregaram. Elas continuam na sua conta.'), b); lista.replaceChildren(x); return; }
  marcaEntrou(true); $('[data-email]').textContent = d.email; if (!d.compras.length) return vazio('Você ainda não comprou nenhum site.', 'Ver os sites', '/Nuvrix-template-loja-virtual/#sites');
  lista.replaceChildren(...d.compras.map((c) => {
    const i = cria('article', 'item'), t = cria('span', 'tela s-' + c.site), im = cria('img'), m = cria('div'); im.src = `/Nuvrix-template-loja-virtual/img/sites/${c.site}-tela-m.webp`; im.alt = ''; im.width = 800; im.height = 500; t.append(im);
    m.append(cria('h2', '', c.nome), cria('p', '', `${reais(c.valor)}, pedido de ${dia(c.quando)}`)); if (SITUACAO[c.situacao]) m.append(cria('p', '', SITUACAO[c.situacao])); i.append(t, m);
    if (c.baixar) { const a = cria('a', 'botao', 'Baixar o ZIP'); a.href = '/Nuvrix-template-loja-virtual/api/baixar?acesso=' + encodeURIComponent(c.baixar); a.setAttribute('aria-label', 'Baixar o ZIP da ' + c.nome); i.append(a); } return i; }));
}
$('[data-sair]').addEventListener('click', async () => { try { await pede('/Nuvrix-template-loja-virtual/api/conta/sair', {}); } finally { marcaEntrou(false); location.replace('/Nuvrix-template-loja-virtual/'); } }); abre();
