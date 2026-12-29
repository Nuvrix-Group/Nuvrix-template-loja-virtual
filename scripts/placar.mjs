/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE.
   Desenha os gráficos do README com dados do GitHub: membros, commits e linguagens. Só lê o que é público.
   Cada um sai em duas versões: membros.svg para o tema escuro do GitHub e membros-claro.svg para o claro.
   No GitHub, roda sozinho (.github/workflows/graficos.yml). Aqui: node scripts/placar.mjs pasta-de-saida */
import { execFileSync } from 'node:child_process'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { extname, join, resolve } from 'node:path';
const raiz = resolve(import.meta.dirname, '..'), saida = resolve(process.argv[2] || 'graficos'), ORG = 'Nuvrix-Group', SEMANAS = 8, W = 800, X0 = 430, DIA = 864e5, LIMA = '#c6ff4a';
const TEMAS = {
  '': { texto: '#f5f3ee', apoio: '#b4b7be', traco: '#4a4d56', borda: 'none', HTML: '#f5f3ee', JavaScript: LIMA, CSS: '#8f95a3', SQL: '#5b606c' },
  '-claro': { texto: '#111115', apoio: '#45474d', traco: '#b4b7be', borda: '#111115', HTML: '#111115', JavaScript: LIMA, CSS: '#8f95a3', SQL: '#c9cbd1' }
};
const h = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), figtree = readFileSync(join(raiz, 'scripts/letras/figtree.woff2')).toString('base64');
const corte = (x, y, w, a, c) => `M${x} ${y}H${x + w - c}L${x + w} ${y + c}V${y + a}H${x + c}L${x} ${y + a - c}Z`;
const texto = (x, y, t, cor, { t: tam = 26, p = 500, a = 'start' } = {}) => `<text x="${x}" y="${y}" font-size="${tam}" font-weight="${p}" fill="${cor}" text-anchor="${a}">${h(t)}</text>`;
const quadro = (alt, titulo, desc, corpo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${alt}" width="${W}" height="${alt}" role="img" aria-labelledby="t d"><title id="t">${h(titulo)}</title><desc id="d">${h(desc)}</desc><style>@font-face{font-family:F;font-weight:400 700;src:url(data:font/woff2;base64,${figtree})}text{font-family:F,'Segoe UI',sans-serif}</style>${corpo}</svg>\n`;
const guarda = (nome, desenha) => { for (const [fim, T] of Object.entries(TEMAS)) writeFileSync(join(saida, nome + fim + '.svg'), desenha(T)); };
const num = (n) => n.toLocaleString('pt-BR'), commits = (n) => `${num(n)} ${n === 1 ? 'commit' : 'commits'}`, dia = (d, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(d).toLocaleDateString('pt-BR', { ...o, timeZone: 'America/Fortaleza' }), curto = { day: 'numeric', month: 'short' };
async function api(u) { const r = await fetch('https://api.github.com' + u, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'graficos-do-readme', ...(process.env.GITHUB_TOKEN && { authorization: 'Bearer ' + process.env.GITHUB_TOKEN }) } }); if (r.status === 409 || r.status === 404) return []; if (!r.ok) throw new Error(`GitHub respondeu ${r.status} em ${u}`); return r.json(); }

/* ---------- membros e commits ---------- */
const repos = [], gente = new Map(), agora = Date.now();
for (const r of (await api(`/orgs/${ORG}/repos?type=public&per_page=100`)).filter((x) => !x.fork && !x.archived)) {
  let n = 0; for (let pag = 1; pag <= 10; pag++) { const l = await api(`/repos/${r.full_name}/commits?per_page=100&page=${pag}`); for (const c of l) { if (!c.author || c.author.type === 'Bot') continue; n++; const p = gente.get(c.author.login) || { nome: c.author.login, foto: c.author.avatar_url, total: 0, semanas: Array(SEMANAS).fill(0) }, s = SEMANAS - 1 - Math.floor((agora - Date.parse(c.commit.author.date)) / (7 * DIA)); p.total++; if (s >= 0) p.semanas[Math.min(s, SEMANAS - 1)]++; gente.set(p.nome, p); } if (l.length < 100) break; }
  if (n) repos.push({ nome: r.name, n });
}
const membros = [...gente.values()].sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome)).slice(0, 12); repos.sort((a, b) => b.n - a.n || a.nome.localeCompare(b.nome)); if (!membros.length) throw new Error('nenhum commit encontrado');
for (const m of membros) { const r = await fetch(m.foto + (m.foto.includes('?') ? '&' : '?') + 's=160'); m.img = `data:${r.headers.get('content-type')};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`; }
const teto = Math.max(...membros.flatMap((m) => m.semanas), 1), maior = Math.max(...repos.map((r) => r.n)), passo = (W - X0) / SEMANAS; mkdirSync(saida, { recursive: true });
guarda('membros', (T) => {
  const barra = (d) => `<path d="${d}" fill="${LIMA}" stroke="${T.borda}" stroke-width="2"/>`; let y = 0, o = '';
  for (const [i, m] of membros.entries()) {
    const base = y + 96; o += `<clipPath id="a${i}"><path d="${corte(0, y, 96, 96, 18)}"/></clipPath><image href="${m.img}" x="0" y="${y}" width="96" height="96" clip-path="url(#a${i})" preserveAspectRatio="xMidYMid slice"/>` + texto(116, y + 42, m.nome, T.texto, { t: 32, p: 700 }) + texto(116, y + 80, commits(m.total), T.apoio) + `<path d="M${X0} ${base}H${W}" stroke="${T.traco}" stroke-width="2"/>`;
    m.semanas.forEach((n, k) => { if (!n) return; const a = Math.max(10, 62 * n / teto), x = X0 + k * passo + 3, l = passo - 6; o += barra(`M${x} ${base}V${base - a}H${x + l - 8}L${x + l} ${base - a + 8}V${base}Z`) + texto(x + l / 2, base - a - 9, n, T.texto, { t: 24, p: 700, a: 'middle' }); });
    y += 128;
  }
  o += texto(X0, y - 4, dia(agora - SEMANAS * 7 * DIA, curto), T.apoio, { t: 24 }) + texto(W - 1, y - 4, dia(agora, curto), T.apoio, { t: 24, a: 'end' }); y += 56; o += texto(1, y, 'Commits por repositório', T.texto, { t: 28, p: 700 }); y += 20;
  for (const r of repos) { const l = Math.max(16, 300 * r.n / maior); o += texto(1, y + 29, r.nome.length > 28 ? r.nome.slice(0, 27) + '…' : r.nome, T.texto) + barra(`M${X0} ${y + 4}H${X0 + l - 9}L${X0 + l} ${y + 13}V${y + 36}H${X0}Z`) + texto(X0 + l + 14, y + 30, num(r.n), T.texto, { p: 700 }); y += 48; }
  y += 34; o += texto(1, y, `Atualizado em ${dia(agora)}`, T.apoio, { t: 24 });
  return quadro(y + 10, 'Membros e commits', `${membros.map((m) => `${m.nome}: ${commits(m.total)}`).join('; ')}. Por repositório: ${repos.map((r) => `${r.nome}, ${r.n}`).join('; ')}.`, o);
});

/* ---------- linguagens deste repositório ---------- */
const LING = { '.js': 'JavaScript', '.mjs': 'JavaScript', '.html': 'HTML', '.css': 'CSS', '.sql': 'SQL' }, tam = {};
for (const f of execFileSync('git', ['-C', raiz, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], { maxBuffer: 1 << 26 }).toString('utf8').split('\0')) { const l = LING[extname(f)]; if (l) tam[l] = (tam[l] || 0) + readFileSync(join(raiz, f)).length; }
const soma = Object.values(tam).reduce((a, b) => a + b, 0), lista = Object.entries(tam).sort((a, b) => b[1] - a[1]), porc = (n) => (100 * n / soma).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';
guarda('linguagens', (T) => {
  const util = W - 2 - 4 * (lista.length - 1); let x = 1, col = 1, o = `<clipPath id="b"><path d="${corte(1, 1, W - 2, 56, 18)}"/></clipPath><g clip-path="url(#b)">`;
  for (const [l, n] of lista) { const w = util * n / soma; o += `<rect x="${x}" y="1" width="${w}" height="56" fill="${T[l]}"/>`; x += w + 4; } o += `</g><path d="${corte(1, 1, W - 2, 56, 18)}" fill="none" stroke="${T.borda}" stroke-width="2"/>`;
  for (const [l, n] of lista) { o += `<path d="${corte(col, 86, 24, 24, 7)}" fill="${T[l]}" stroke="${T.borda}" stroke-width="2"/>` + texto(col + 36, 108, l, T.texto, { t: 28, p: 700 }) + texto(col + 36, 143, porc(n), T.apoio); col += W / lista.length; }
  return quadro(152, 'Linguagens', lista.map(([l, n]) => `${l}: ${porc(n)}`).join('; ') + '.', o);
});
console.log(membros.map((m) => `${m.nome} ${m.total}`).join(', '), '|', repos.map((r) => `${r.nome} ${r.n}`).join(', '), '|', lista.map(([l, n]) => `${l} ${porc(n)}`).join(', '));
