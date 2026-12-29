/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. */
import { $, $$, guarda, pede, marcaEntrou } from './loja.js'; import { SITES } from './dados.js';
const partes = $$('[data-parte]'), quer = SITES.find((s) => s.id === (new URLSearchParams(location.search).get('comprar') || guarda.le('nuvrix-quer')));
/* o link do e-mail abre em outra aba: o site escolhido fica anotado neste navegador até a pessoa entrar */
if (quer) guarda.poe('nuvrix-quer', quer.id);
/* depois de entrar, volta para o site que a pessoa ia comprar. Só endereço da própria loja */
const destino = () => { guarda.poe('nuvrix-quer', null); return quer ? `/Nuvrix-template-loja-virtual/sites/${quer.id}/?comprar=1` : '/Nuvrix-template-loja-virtual/minhas-compras/'; };
if (quer) { const t = $('[data-texto-levando]'); t.textContent = `Depois de entrar, você segue para o pagamento da ${quer.nome}.`; t.hidden = false; const f = $('[data-levando]'); f.hidden = false; f.classList.add('s-' + quer.id); $('img', f).src = `/Nuvrix-template-loja-virtual/img/sites/${quer.id}-tela.webp`; }
let primeira = true;
function mostra(nome) { const p = partes.find((x) => x.dataset.parte === nome) || partes[0]; partes.forEach((x) => { x.hidden = x !== p; }); document.title = $('h1', p).textContent + ' | Loja da Nuvrix'; if (!primeira) { const alvo = $('input:not([tabindex="-1"])', p); if (alvo) alvo.focus(); else { const h = $('h1', p); h.tabIndex = -1; h.focus(); } } primeira = false; }
const FALHA = 'Não deu para conectar. Confira a internet e tente de novo.';
const erra = (form, campo, texto) => { const i = form.elements[campo], p = $(`[data-erro="${campo}"]`, form); if (!i || !p) return; i.setAttribute('aria-invalid', !!texto); p.textContent = texto || ''; p.hidden = !texto; if (texto) { p.id ||= i.id + '-erro'; i.setAttribute('aria-errormessage', p.id); } };
const recado = (form, t, ruim) => { const r = $('[data-recado]', form); r.textContent = t; r.classList.toggle('ruim', !!ruim); };
function confere(form) { let certo = true; const e = form.elements.email, s = form.elements.senha; if (e) { const ruim = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.value.trim()); erra(form, 'email', ruim ? 'Escreva o e-mail completo, como nome@site.com.' : ''); certo &&= !ruim; } if (s) { const nova = s.autocomplete === 'new-password', ruim = !s.value ? 'Escreva a senha.' : nova && s.value.length < 12 ? `A senha precisa de pelo menos 12 letras ou números.` : ''; erra(form, 'senha', ruim); certo &&= !ruim; } if (!certo) $('[aria-invalid=true]', form)?.focus(); return certo; }
const DEPOIS = {
  entrar: () => { marcaEntrou(true); location.replace(destino()); },
  criar: (d, form) => { $('[data-texto-email]').textContent = `Mandamos um link para ${form.elements.email.value.trim()}. Abra o link para confirmar a conta. Se não achar, olhe no spam. Se você já tinha conta com este e-mail, o link não chega: entre com a senha ou peça para trocar.`; mostra('email'); },
  recuperar: (d, form) => { $('[data-texto-email]').textContent = `Se ${form.elements.email.value.trim()} tem conta aqui, o link para trocar a senha chega em alguns minutos. Se não achar, olhe no spam.`; mostra('email'); },
  nova: () => { marcaEntrou(true); location.replace(destino()); }
};
$$('[data-form]').forEach((form) => form.addEventListener('submit', async (ev) => {
  ev.preventDefault(); const b = $('button.cheio', form), nome = form.dataset.form, texto = b.textContent; if (b.getAttribute('aria-disabled') === 'true' || !confere(form)) return;
  b.setAttribute('aria-disabled', 'true'); b.textContent = 'Um instante'; recado(form, ''); const corpo = Object.fromEntries(new FormData(form)); if (corpo.email) corpo.email = corpo.email.trim();
  let d; try { d = await pede(form.getAttribute('action'), corpo); } catch { d = { ok: false, erro: FALHA }; }
  b.removeAttribute('aria-disabled'); b.textContent = texto; if (d.ok) { DEPOIS[nome](d, form); return; } if (d.campo) erra(form, d.campo, d.erro); else recado(form, d.erro || FALHA, true); (d.campo ? form.elements[d.campo] : b).focus();
}));
$$('[data-olho]').forEach((b) => b.addEventListener('click', () => { const i = b.previousElementSibling, ver = i.type === 'password'; i.type = ver ? 'text' : 'password'; b.setAttribute('aria-pressed', ver); b.textContent = ver ? 'Esconder' : 'Mostrar'; }));
/* links que chegam por e-mail: o código vem depois do #, some do endereço na hora e vai só para o servidor */
async function abre() {
  const m = location.hash.match(/^#(confirmation|recovery)_token=([\w-]{10,200})$/); if (!m) return mostra(location.hash.slice(1) || 'entrar');
  history.replaceState(null, '', location.pathname + location.search); mostra('espera'); let d; try { d = await pede('/Nuvrix-template-loja-virtual/api/conta/confirmar', { tipo: m[1], passe: m[2] }); } catch { d = { ok: false, erro: FALHA }; }
  if (!d.ok) { mostra(m[1] === 'recovery' ? 'recuperar' : 'entrar'); recado($(m[1] === 'recovery' ? '[data-form=recuperar]' : '[data-form=entrar]'), d.erro || 'Este link venceu ou já foi usado.', true); return; }
  if (m[1] === 'recovery') mostra('nova'); else DEPOIS.entrar();
}
abre(); addEventListener('hashchange', abre);
