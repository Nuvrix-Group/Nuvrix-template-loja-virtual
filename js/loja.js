/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. */
/* comum a todas as páginas: conta no topo, preço vindo do banco e a letra gigante que ocupa a largura */
export const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
export const parado = matchMedia('(prefers-reduced-motion: reduce)');
export const guarda = { le(k) { try { return localStorage.getItem(k); } catch { return null; } }, poe(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
export const marcaEntrou = (sim) => { guarda.poe('nuvrix-entrou', sim ? '1' : null); mostraConta(); };
export const entrou = () => guarda.le('nuvrix-entrou') === '1';
/* só muda o texto do topo. Quem decide se a pessoa está dentro da conta é sempre o servidor */
function mostraConta() { const a = $('[data-conta]'); if (!a) return; a.href = entrou() ? '/Nuvrix-template-loja-virtual/minhas-compras/' : '/Nuvrix-template-loja-virtual/entrar/'; a.firstElementChild.textContent = entrou() ? 'Minhas compras' : 'Entrar'; }
mostraConta();
/* o link que chega por e-mail abre a página inicial: leva o código para a página da conta */
if (/^#(confirmation|recovery)_token=/.test(location.hash) && !location.pathname.startsWith('/Nuvrix-template-loja-virtual/entrar/')) location.replace('/Nuvrix-template-loja-virtual/entrar/' + location.hash);

export const reais = (centavos) => (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
/* sem servidor: responde aqui mesmo, sem mandar nada para lugar nenhum */
export async function pede(url) {
  if (url.includes('/Nuvrix-template-loja-virtual/api/precos')) return { ok: true, status: 200, precos: {} }; if (/\/api\/(compras|pedido)/.test(url)) return { ok: false, status: 401 };
  return { ok: false, status: 503, erro: url.includes('/Nuvrix-template-loja-virtual/api/comprar') ? 'As vendas ainda não abriram. Escreva para nuvrixgroup.contato@gmail.com.' : 'As contas abrem junto com as vendas. Nada do que você escreveu foi enviado.' };
}
/* o preço de verdade está no banco. Sem ele, fica o R$ 00,00 da página */
export const precos = (async () => { if (!$('[data-preco]')) return {}; try { const d = await pede('/Nuvrix-template-loja-virtual/api/precos'); if (!d.ok) return {}; for (const e of $$('[data-preco]')) mostraPreco(e, d.precos); return d.precos; } catch { return {}; } })();
export function mostraPreco(e, lista) { const p = lista[e.dataset.preco]; e.textContent = p ? reais(p) : 'R$\u00a000,00'; }

export function encaixaGigante(p) { if (!p) return; const s = p.firstElementChild, cabe = p.clientWidth; s.style.fontSize = '200px'; const larg = s.getBoundingClientRect().width || 1, teto = innerWidth >= 1000 ? Math.min(innerHeight * .36, 330) : 120; s.style.fontSize = Math.min(200 * cabe / larg * .995, teto) + 'px'; s.style.webkitTextStrokeWidth = innerWidth >= 1000 ? '4px' : '3px'; }
const g = $$('.gigante'), todos = () => g.forEach(encaixaGigante); if (g.length) { todos(); document.fonts?.load('700 200px Tomorrow', 'Calçados').then(todos, () => {}); addEventListener('resize', todos); }
