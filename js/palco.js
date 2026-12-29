/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. */
/* abertura: ao trocar de site, a tela nova entra em cinco faixas na inclinação do N (34,6 graus) */
import { SITES } from './dados.js'; import { $, $$, parado, precos, mostraPreco, encaixaGigante } from './loja.js';
const palco = $('[data-palco]'), tela = $('[data-tela]'), base = $('.base', tela), fone = $('[data-fone]'), foneImg = $('img', fone), agora = $('[data-agora]'), gigante = $('.gigante', palco), toca = $('[data-toca]'), minis = $$('[data-vai]', palco);
const N = 5, SOBE = 110.4, FAIXA = (SOBE + 99.9) / N; let atual = SITES[0].id, vez = 0, lista = {}, relogio = 0, vista = true, pausado = parado.matches;
precos.then((l) => { lista = l; });
const carrega = (src) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = () => (i.decode ? i.decode().then(ok, ok) : ok()); i.src = src; });
const grande = () => (tela.clientWidth * Math.min(devicePixelRatio, 2) > 900 ? '' : '-m');

export async function vai(id) {
  if (id === atual) return; const s = SITES.find((x) => x.id === id), minha = ++vez; atual = id; minis.forEach((b) => b.setAttribute('aria-pressed', b.dataset.vai === id));
  const nova = `/Nuvrix-template-loja-virtual/img/sites/${id}-tela${grande()}.webp`, cel = `/Nuvrix-template-loja-virtual/img/sites/${id}-fone.webp`; await Promise.all([carrega(nova), carrega(cel)]); if (minha !== vez) return;
  $('h2', agora).textContent = s.nome; const p = $('[data-preco]', agora); p.dataset.preco = id; mostraPreco(p, lista); $('a', agora).href = tela.href = `/Nuvrix-template-loja-virtual/sites/${id}/`;
  gigante.firstElementChild.textContent = s.ramo; encaixaGigante(gigante);
  const fim = () => { base.removeAttribute('srcset'); base.src = nova; tela.className = 'tela s-' + id; fone.className = 'fone s-' + id; foneImg.src = cel; $$('.faixa', tela).forEach((f) => f.remove()); };
  if (parado.matches) return fim();
  $$('.faixa', tela).forEach((f) => f.remove());
  const saidas = Array.from({ length: N }, (_, i) => { const f = document.createElement('span'), a = -SOBE + i * FAIXA - .3, b = a + FAIXA + .6, lado = i % 2 ? 1 : -1; f.className = 'faixa'; f.style.backgroundImage = `url("${nova}")`; f.style.clipPath = `polygon(0 ${a}%, 100% ${a + SOBE}%, 100% ${b + SOBE}%, 0 ${b}%)`; tela.append(f); return f.animate([{ transform: `translate(${125 * lado}%, ${125 * lado * SOBE / 100}%)` }, { transform: 'none' }], { duration: 820, delay: i * 45, easing: 'cubic-bezier(.2,.9,.2,1)', fill: 'both' }).finished; });
  gigante.animate([{ transform: 'translateX(5%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' });
  const novo = foneImg.cloneNode(); novo.src = cel; novo.style.position = 'absolute'; novo.style.inset = '6px'; novo.style.width = 'calc(100% - 12px)'; novo.style.height = 'calc(100% - 12px)'; fone.append(novo);
  saidas.push(novo.animate([{ transform: 'translateY(102%)' }, { transform: 'none' }], { duration: 700, delay: 160, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }).finished);
  await Promise.allSettled(saidas); if (minha === vez) fim(); novo.remove();
}
/* troca sozinha até a pessoa escolher. Dá para pausar, e não anda com a abertura fora da tela */
const segue = () => { clearTimeout(relogio); if (!pausado && vista && !document.hidden) relogio = setTimeout(async () => { const i = SITES.findIndex((s) => s.id === atual); await vai(SITES[(i + 1) % SITES.length].id); segue(); }, 4600); };
const pausa = (sim) => { pausado = sim; toca.setAttribute('aria-pressed', sim); $('.so-leitor', toca).textContent = sim ? 'Voltar a trocar os sites sozinho' : 'Pausar a troca de sites'; segue(); };
toca.hidden = false; pausa(pausado); toca.addEventListener('click', () => pausa(!pausado));
minis.forEach((b, i) => { b.addEventListener('click', () => { pausa(true); vai(b.dataset.vai); }); b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); minis[(i + d + minis.length) % minis.length].focus(); } }); });
new IntersectionObserver(([e]) => { vista = e.isIntersecting; segue(); }, { threshold: .25 }).observe(palco); document.addEventListener('visibilitychange', segue);
