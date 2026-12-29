/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE.
   Versão da loja para o GitHub Pages, que só entrega páginas: a vitrine funciona inteira, conta e pagamento avisam que ainda não abriram.
   Uso: node scripts/vitrine.mjs pasta-de-saida [endereço] */
import { execFileSync } from 'node:child_process'; import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'; import { basename, extname, join, resolve } from 'node:path';
const raiz = resolve(import.meta.dirname, '..'), saida = resolve(process.argv[2] || ''), CASA = (process.argv[3] || 'https://nuvrix-group.github.io/Nuvrix-template-loja-virtual').replace(/\/$/, ''), BASE = new URL(CASA).pathname.replace(/\/$/, '');
if (!process.argv[2] || (existsSync(saida) && readdirSync(saida).some((n) => n !== '.git'))) throw new Error('Diga uma pasta de saída vazia.');
cpSync(join(raiz, 'publico'), saida, { recursive: true, filter: (p) => !['_headers', 'robots.txt', 'sitemap.xml'].includes(basename(p)) });
execFileSync(process.execPath, [join(raiz, 'scripts/montar.mjs')], { env: { ...process.env, URL: CASA, SAIDA: saida }, stdio: 'inherit' });
for (const n of ['robots.txt', 'sitemap.xml']) rmSync(join(saida, n), { force: true });

/* sem servidor não há cabeçalho: a parte da política de segurança que vale em página vai no HTML, e aqui nem a própria loja recebe dado */
const politica = readFileSync(join(raiz, 'publico/_headers'), 'utf8').match(/Content-Security-Policy: (.+)/)[1].replace(/ frame-ancestors[^;]+;/, '').replace("connect-src 'self'", "connect-src 'none'").replace("form-action 'self'", "form-action 'none'").replace('; upgrade-insecure-requests', '').trim();
const uma = (t, de, para, onde) => { if (t.split(de).length !== 2) throw new Error(`${onde}: esperava achar uma vez "${de.slice(0, 50)}"`); return t.replace(de, () => para); };
const html = (t, p) => { t = uma(t, '<meta name="viewport"', `<meta http-equiv="Content-Security-Policy" content="${politica}">\n<meta name="viewport"`, p); if (!t.includes('content="noindex"')) t = uma(t, '<meta property="og:type"', '<meta name="robots" content="noindex">\n<meta property="og:type"', p); return t.replace(/((?:href|src|action|srcset)=")\/(?!\/)/g, `$1${BASE}/`).replace(/, \/img\//g, `, ${BASE}/img/`); };
const js = (t) => t.replace(/(['"`])\/(?=(?:api|css|img|js|sites|entrar|minhas-compras|obrigado|licenca|privacidade|#sites)\b|#|\1)/g, `$1${BASE}/`);
const FECHADA = `/* sem servidor: responde aqui mesmo, sem mandar nada para lugar nenhum */
export async function pede(url) {
  if (url.includes('/api/precos')) return { ok: true, status: 200, precos: {} }; if (/\\/api\\/(compras|pedido)/.test(url)) return { ok: false, status: 401 };
  return { ok: false, status: 503, erro: url.includes('/api/comprar') ? 'As vendas ainda não abriram. Escreva para nuvrixgroup.contato@gmail.com.' : 'As contas abrem junto com as vendas. Nada do que você escreveu foi enviado.' };
}
`;
const muda = (p) => {
  const x = extname(p); if (!['.html', '.js'].includes(x)) return; let t = readFileSync(p, 'utf8');
  if (basename(p) === 'loja.js') { const i = t.indexOf('export async function pede('), f = t.indexOf('/* o preço de verdade'); if (i < 0 || f < i) throw new Error('loja.js mudou: ajuste scripts/vitrine.mjs'); t = t.slice(0, i) + FECHADA + t.slice(f); }
  if (p.endsWith(join('entrar', 'index.html'))) t = uma(t, '<p class="levando" data-texto-levando hidden></p>', '<p class="levando" data-texto-levando hidden></p><p class="levando">As contas ainda não abriram. Dá para ver as telas, mas nada é enviado.</p>', p);
  writeFileSync(p, x === '.html' ? html(t, p) : js(t));
};
for (const e of readdirSync(saida, { recursive: true, withFileTypes: true })) if (e.isFile() && !e.parentPath.includes('.git')) muda(join(e.parentPath, e.name));
writeFileSync(join(saida, '.nojekyll'), ''); cpSync(join(raiz, 'LICENSE'), join(saida, 'LICENSE'));
console.log('vitrine pronta em', saida, 'para', CASA);
