/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE.
   Monta o ZIP de cada site a partir do que está publicado (o último commit), com a licença de compra e o guia para pôr no ar.
   Os ZIPs ficam em cofre/, que não vai para o GitHub nem para a pasta pública. Uso: node scripts/empacotar.mjs */
import { execFileSync } from 'node:child_process'; import { mkdirSync, readFileSync, statSync, writeFileSync, rmSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { join, resolve } from 'node:path';
const raiz = resolve(import.meta.dirname, '..'), lps = process.env.PASTA_LPS || resolve(raiz, '../lps-demonstrativos'), cofre = join(raiz, 'cofre'), temp = join(cofre, '.temp');
const git = (...a) => execFileSync('git', ['-C', lps, ...a], { maxBuffer: 1 << 28 }), sites = JSON.parse(readFileSync(join(raiz, 'conteudo/sites.json'), 'utf8')), fatos = {};
mkdirSync(temp, { recursive: true });
for (const s of sites) {
  const pasta = 'lp-' + s.id, licenca = join(temp, 'LICENSE'), guia = join(temp, 'COMO-COLOCAR-NO-AR.txt'), zip = join(cofre, pasta + '.zip');
  writeFileSync(licenca, readFileSync(join(raiz, 'conteudo/licenca-de-compra.txt'), 'utf8').replaceAll('{{NOME}}', s.nome)); writeFileSync(guia, readFileSync(join(raiz, 'conteudo/como-colocar-no-ar.txt'), 'utf8').replaceAll('{{NOME}}', s.nome).replace('{{FOTOS}}', s.fotos === 'unsplash' ? 'As fotos de exemplo são do Unsplash e abrem pelo endereço delas. A lista está no fotos.json.' : 'As imagens de exemplo foram desenhadas pela Nuvrix, sem marca de ninguém.'));
  /* com a data do último commit da pasta e sem trocar o fim de linha, o mesmo commit dá sempre o mesmo ZIP */
  const quando = git('log', '-1', '--format=%cI', 'HEAD', '--', pasta).toString('utf8').trim();
  git('-c', 'core.autocrlf=false', 'archive', '--format=zip', '-9', `--mtime=${quando}`, `--prefix=${pasta}/`, `--add-file=${licenca}`, `--add-file=${guia}`, '-o', zip, `HEAD:${pasta}`);
  const lista = git('ls-tree', '-r', '-l', `HEAD:${pasta}`).toString('utf8').trim().split('\n').map((l) => { const [m, nome] = l.split('\t'); return { nome, bytes: +m.trim().split(/\s+/)[3] }; }), topo = [...new Set(lista.map((f) => (f.nome.includes('/') ? f.nome.split('/')[0] + '/' : f.nome)))];
  fatos[s.id] = { arquivo: pasta + '.zip', arquivos: lista.length + 2, zip: statSync(zip).size, sha256: createHash('sha256').update(readFileSync(zip)).digest('hex'), topo: [...topo, 'LICENSE', 'COMO-COLOCAR-NO-AR.txt'] };
  console.log(pasta, fatos[s.id].arquivos, 'arquivos', Math.round(fatos[s.id].zip / 1024), 'KB');
}
rmSync(temp, { recursive: true, force: true }); writeFileSync(join(raiz, 'conteudo/arquivos.json'), JSON.stringify(fatos, null, 1) + '\n');
