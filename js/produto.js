/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. */
/* página de um site: a demonstração de verdade dentro da moldura, e o botão de comprar */
import { $, $$, pede, marcaEntrou } from './loja.js';
const mesa = $('[data-produto]'), id = mesa.dataset.produto, visor = $('[data-visor]'), liga = $('[data-liga]'), modos = $('[data-modos]'), recados = $$('[data-recado]'); let quadro = null;
const MEDIDA = { computador: 1366, celular: 390 };
liga.hidden = modos.hidden = false;
if (matchMedia('(max-width: 700px)').matches) troca('celular');
function mede() { if (!quadro) return; const caixa = $(visor.dataset.modo === 'celular' ? '.fone' : '.tela', visor), borda = visor.dataset.modo === 'celular' ? 12 : 0, larg = caixa.clientWidth - borda, alt = caixa.clientHeight - borda, base = MEDIDA[visor.dataset.modo], e = larg / base; if (quadro.parentNode !== caixa) caixa.append(quadro); quadro.width = base; quadro.height = Math.round(alt / e); quadro.style.transform = `scale(${e})`; }
function troca(modo) { visor.dataset.modo = modo; $$('button', modos).forEach((b) => b.setAttribute('aria-pressed', b.dataset.modo === modo)); if (quadro) { quadro.remove(); quadro = null; abre(); } }
function abre() { quadro = document.createElement('iframe'); quadro.title = 'Demonstração do site'; quadro.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox'); quadro.referrerPolicy = 'no-referrer'; quadro.allow = ''; mede(); quadro.src = mesa.dataset.demo; liga.hidden = true; }
modos.addEventListener('click', (e) => { const b = e.target.closest('[data-modo]'); if (b) troca(b.dataset.modo); });
liga.addEventListener('click', () => { abre(); quadro.focus(); });
new ResizeObserver(mede).observe(visor);

/* comprar: o navegador só diz QUAL site. Preço, conta e pedido são com o servidor */
const botoes = $$('[data-comprar]'), diz = (t, ruim) => recados.forEach((r) => { r.textContent = t; r.classList.toggle('ruim', !!ruim); });
const ocupa = (sim) => botoes.forEach((b) => { b.setAttribute('aria-disabled', sim); b.textContent = sim ? 'Abrindo o pagamento' : 'Comprar'; });
async function compra() {
  if (botoes[0].getAttribute('aria-disabled') === 'true') return; ocupa(true); let d;
  try { d = await pede('/Nuvrix-template-loja-virtual/api/comprar', { site: id }); } catch { d = { ok: false, status: 0 }; }
  if (d.ok && d.ja) { marcaEntrou(true); location.href = '/Nuvrix-template-loja-virtual/minhas-compras/'; return; }
  if (d.ok && /^https?:\/\//.test(d.url)) { location.href = d.url; return; }
  if (d.status === 401) { marcaEntrou(false); location.href = '/Nuvrix-template-loja-virtual/entrar/?comprar=' + encodeURIComponent(id); return; }
  ocupa(false); diz(d.erro || 'O pagamento não abriu. Confira a internet e tente de novo.', true); (botoes.find((b) => b.offsetParent) || botoes[0]).focus();
}
botoes.forEach((b) => b.addEventListener('click', compra));
if (new URLSearchParams(location.search).get('comprar') === '1') { history.replaceState(null, '', location.pathname); compra(); }
/* no celular, a barra de compra aparece quando a caixa do preço sai da tela */
const barra = $('[data-barra]'); new IntersectionObserver(([e]) => barra.classList.toggle('vista', !e.isIntersecting && e.boundingClientRect.top < 0)).observe($('.caixa'));
addEventListener('pageshow', (e) => { if (e.persisted) ocupa(false); });
