/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. */
/* procura por ramo e "só com 3D". A procura fica no endereço, então dá para mandar o link */
import { $, $$, parado } from './loja.js';
const f = $('[data-procura]'), grade = $('[data-grade]'), nada = $('[data-nada]'), quantos = $('[data-conta-sites]'), limpa = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
function filtra(grava = true) {
  const q = limpa(f.q.value), tres = f.tres.checked, partes = q.split(/\s+/).filter(Boolean).map((p) => (p.length > 3 ? p.replace(/s$/, '') : p)); let n = 0;
  for (const c of $$('.site', grade)) { const cabe = partes.every((p) => c.dataset.busca.includes(p)) && (!tres || 'tres' in c.dataset); c.hidden = !cabe; n += cabe; }
  grade.classList.toggle('solta', !!q || tres); nada.hidden = n > 0; quantos.textContent = q || tres ? `${n} ${n === 1 ? 'site encontrado' : 'sites encontrados'}` : '';
  if (!n) { const termo = f.q.value.trim().slice(0, 60); $('[data-termo]').textContent = termo; $('[data-pede]').href = 'mailto:nuvrixgroup.contato@gmail.com?subject=' + encodeURIComponent('Quero um site para ' + termo); }
  if (grava) { const u = new URL(location); q ? u.searchParams.set('q', f.q.value.trim()) : u.searchParams.delete('q'); tres ? u.searchParams.set('tres', '1') : u.searchParams.delete('tres'); history.replaceState(null, '', u); }
}
const u = new URLSearchParams(location.search); f.q.value = (u.get('q') || '').slice(0, 60); f.tres.checked = u.get('tres') === '1'; if (f.q.value || f.tres.checked) filtra(false);
f.addEventListener('input', () => filtra()); f.addEventListener('submit', (e) => { e.preventDefault(); filtra(); });
/* navegador sem animação presa à rolagem: o mesmo passeio pela página, feito aqui */
if (!CSS.supports('animation-timeline: --janela') && !parado.matches) { const janelas = $$('.janela'), perto = new Set(); let pede = 0; const anda = () => { pede = 0; for (const j of perto) { const r = j.getBoundingClientRect(), i = j.firstElementChild, p = .62 * Math.min(1, Math.max(0, ((innerHeight - r.top) / (innerHeight + r.height) - .38) / .58)); i.style.transform = `translateY(${-(i.offsetHeight - r.height) * p}px)`; } }, chama = () => { pede ||= requestAnimationFrame(anda); }; const o = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? perto.add(e.target) : perto.delete(e.target))); chama(); }); janelas.forEach((j) => o.observe(j)); addEventListener('scroll', chama, { passive: true }); }
