/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE.
   Desenha os gráficos do README com dados do GitHub: membros, commits e linguagens. Só lê o que é público.
   No GitHub, roda sozinho (.github/workflows/graficos.yml). Aqui: node scripts/placar.mjs pasta-de-saida */
import { execFileSync } from 'node:child_process'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { extname, join, resolve } from 'node:path';
const raiz = resolve(import.meta.dirname, '..'), saida = resolve(process.argv[2] || 'graficos'), ORG = 'Nuvrix-Group', SEMANAS = 16, W = 1600, DIA = 864e5;
const C = { preto: '#111115', grafite: '#2b2d33', traco: '#4a4d56', cinza: '#b4b7be', claro: '#f5f3ee', lima: '#c6ff4a' };
const h = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), letra = (n) => readFileSync(join(raiz, 'scripts/letras', n + '.woff2')).toString('base64');
const corte = (x, y, w, a, c) => `M${x} ${y}H${x + w - c}L${x + w} ${y + c}V${y + a}H${x + c}L${x} ${y + a - c}Z`;
const texto = (x, y, t, { t: tam = 28, p = 500, cor = C.claro, a = 'start', f = 'F' } = {}) => `<text x="${x}" y="${y}" font-family="${f}, 'Segoe UI', sans-serif" font-size="${tam}" font-weight="${p}" fill="${cor}" text-anchor="${a}"${f === 'T' ? ' letter-spacing="-.03em"' : ''}>${h(t)}</text>`;
const quadro = (alt, titulo, desc, corpo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${alt}" width="${W}" height="${alt}" role="img" aria-labelledby="t d"><title id="t">${h(titulo)}</title><desc id="d">${h(desc)}</desc><style>@font-face{font-family:F;font-weight:400 700;src:url(data:font/woff2;base64,${letra('figtree')})}@font-face{font-family:T;font-weight:700;src:url(data:font/woff2;base64,${letra('tomorrow')})}</style><path d="${corte(0, 0, W, alt, 56)}" fill="${C.preto}"/>${corpo}</svg>\n`;
const num = (n) => n.toLocaleString('pt-BR'), commits = (n) => `${num(n)} ${n === 1 ? 'commit' : 'commits'}`, dia = (d, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(d).toLocaleDateString('pt-BR', { ...o, timeZone: 'America/Fortaleza' });
async function api(u) { const r = await fetch('https://api.github.com' + u, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'graficos-do-readme', ...(process.env.GITHUB_TOKEN && { authorization: 'Bearer ' + process.env.GITHUB_TOKEN }) } }); if (r.status === 409 || r.status === 404) return []; if (!r.ok) throw new Error(`GitHub respondeu ${r.status} em ${u}`); return r.json(); }

/* ---------- membros e commits ---------- */
const repos = [], gente = new Map(), agora = Date.now();
for (const r of (await api(`/orgs/${ORG}/repos?type=public&per_page=100`)).filter((x) => !x.fork && !x.archived)) {
  let n = 0; for (let pag = 1; pag <= 10; pag++) { const l = await api(`/repos/${r.full_name}/commits?per_page=100&page=${pag}`); for (const c of l) { if (!c.author || c.author.type === 'Bot') continue; n++; const p = gente.get(c.author.login) || { nome: c.author.login, foto: c.author.avatar_url, total: 0, semanas: Array(SEMANAS).fill(0) }, s = SEMANAS - 1 - Math.floor((agora - Date.parse(c.commit.author.date)) / (7 * DIA)); p.total++; if (s >= 0) p.semanas[Math.min(s, SEMANAS - 1)]++; gente.set(p.nome, p); } if (l.length < 100) break; }
  if (n) repos.push({ nome: r.name, n });
}
const membros = [...gente.values()].sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome)).slice(0, 12); repos.sort((a, b) => b.n - a.n || a.nome.localeCompare(b.nome)); if (!membros.length) throw new Error('nenhum commit encontrado');
for (const m of membros) { const r = await fetch(m.foto + (m.foto.includes('?') ? '&' : '?') + 's=160'); m.img = `data:${r.headers.get('content-type')};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`; }
const teto = Math.max(...membros.flatMap((m) => m.semanas), 1), maior = Math.max(...repos.map((r) => r.n)); let y = 236, o = texto(70, 112, 'Quem faz', { t: 66, p: 700, f: 'T' }) + texto(70, 160, `Commits nos repositórios públicos da Nuvrix Group. ${commits(membros.reduce((s, m) => s + m.total, 0))} ao todo.`, { t: 30, cor: C.cinza });
const X0 = 960, PASSO = (W - 70 - X0) / SEMANAS;
o += texto(X0, y - 18, `últimas ${SEMANAS} semanas`, { t: 24, cor: C.cinza });
for (const [i, m] of membros.entries()) {
  const base = y + 128; o += `<clipPath id="a${i}"><path d="${corte(70, y, 128, 128, 24)}"/></clipPath><image href="${m.img}" x="70" y="${y}" width="128" height="128" clip-path="url(#a${i})" preserveAspectRatio="xMidYMid slice"/>` + texto(232, y + 56, m.nome, { t: 40, p: 700 }) + texto(232, y + 104, commits(m.total), { t: 30, cor: C.cinza });
  o += `<path d="M${X0} ${base}H${W - 70}" stroke="${C.traco}" stroke-width="2"/>`; let marcou = false;
  m.semanas.forEach((n, k) => { if (!n) return; const a = Math.max(10, 96 * n / teto), x = X0 + k * PASSO + 4, l = PASSO - 8; o += `<path d="M${x} ${base}V${base - a}H${x + l - 8}L${x + l} ${base - a + 8}V${base}Z" fill="${C.lima}"/>`; if (!marcou && n === Math.max(...m.semanas)) { marcou = true; o += texto(x + l / 2, base - a - 10, n, { t: 24, p: 700, a: 'middle' }); } });
  y += 176;
}
o += texto(X0, y - 16, dia(agora - SEMANAS * 7 * DIA, { day: 'numeric', month: 'short' }), { t: 22, cor: C.cinza }) + texto(W - 70, y - 16, dia(agora, { day: 'numeric', month: 'short' }), { t: 22, cor: C.cinza, a: 'end' });
y += 62; o += texto(70, y, 'Por repositório', { t: 36, p: 700, f: 'T' }); y += 34;
for (const r of repos) { const l = Math.max(14, 760 * r.n / maior); o += texto(70, y + 34, r.nome, { t: 28 }) + `<path d="M640 ${y + 10}H${640 + l - 10}L${640 + l} ${y + 20}V${y + 40}H640Z" fill="${C.lima}"/>` + texto(640 + l + 16, y + 35, num(r.n), { t: 28, p: 700 }); y += 58; }
y += 52; o += texto(70, y, `Atualizado em ${dia(agora)}`, { t: 24, cor: C.cinza });
mkdirSync(saida, { recursive: true }); writeFileSync(join(saida, 'membros.svg'), quadro(y + 48, 'Membros e commits', `${membros.map((m) => `${m.nome}: ${commits(m.total)}`).join('; ')}. Por repositório: ${repos.map((r) => `${r.nome}, ${r.n}`).join('; ')}.`, o));

/* ---------- linguagens deste repositório ---------- */
const LING = { '.js': 'JavaScript', '.mjs': 'JavaScript', '.html': 'HTML', '.css': 'CSS', '.sql': 'SQL' }, COR = { JavaScript: C.lima, HTML: C.claro, CSS: '#8f95a3', SQL: '#5b606c' }, tam = {};
for (const f of execFileSync('git', ['-C', raiz, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], { maxBuffer: 1 << 26 }).toString('utf8').split('\0')) { const l = LING[extname(f)]; if (l) tam[l] = (tam[l] || 0) + readFileSync(join(raiz, f)).length; }
const soma = Object.values(tam).reduce((a, b) => a + b, 0), lista = Object.entries(tam).sort((a, b) => b[1] - a[1]), porc = (n) => (100 * n / soma).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';
let x = 70, g = texto(70, 112, 'Linguagens', { t: 66, p: 700, f: 'T' }) + texto(70, 160, `${num(Math.round(soma / 1024))} KB de código, sem framework nas páginas.`, { t: 30, cor: C.cinza }), col = 70; const util = W - 140 - 6 * (lista.length - 1);
g += `<clipPath id="b"><path d="${corte(70, 214, W - 140, 76, 24)}"/></clipPath><g clip-path="url(#b)">`; for (const [l, n] of lista) { const w = util * n / soma; g += `<rect x="${x}" y="214" width="${w}" height="76" fill="${COR[l]}"/>`; x += w + 6; } g += '</g>';
for (const [l, n] of lista) { g += `<path d="${corte(col, 338, 30, 30, 8)}" fill="${COR[l]}"/>` + texto(col + 46, 364, l, { t: 32, p: 700 }) + texto(col + 46, 408, `${porc(n)}, ${num(Math.max(1, Math.round(n / 1024)))} KB`, { t: 28, cor: C.cinza }); col += (W - 140) / lista.length; }
writeFileSync(join(saida, 'linguagens.svg'), quadro(462, 'Linguagens', lista.map(([l, n]) => `${l}: ${porc(n)}`).join('; ') + '.', g));
console.log(membros.map((m) => `${m.nome} ${m.total}`).join(', '), '|', repos.map((r) => `${r.nome} ${r.n}`).join(', '), '|', lista.map(([l, n]) => `${l} ${porc(n)}`).join(', '));
