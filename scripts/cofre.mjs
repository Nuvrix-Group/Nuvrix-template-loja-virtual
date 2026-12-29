/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE.
   Na hora de publicar, confere os ZIPs e põe no Netlify Blobs, que não tem endereço público. Uso: node scripts/cofre.mjs */
import { createHash } from 'node:crypto'; import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'; import { join, resolve } from 'node:path';
const raiz = resolve(import.meta.dirname, '..'), fatos = JSON.parse(readFileSync(join(raiz, 'conteudo/arquivos.json'), 'utf8')), para = join(raiz, '.netlify/blobs/deploy'); mkdirSync(para, { recursive: true });
for (const f of Object.values(fatos)) { const de = join(raiz, 'cofre', f.arquivo); if (!existsSync(de)) throw new Error(`Falta ${f.arquivo} na pasta cofre. Rode node scripts/empacotar.mjs`); if (createHash('sha256').update(readFileSync(de)).digest('hex') !== f.sha256) throw new Error(`${f.arquivo} mudou depois de empacotado. Rode node scripts/empacotar.mjs`); copyFileSync(de, join(para, f.arquivo)); }
console.log('ZIPs conferidos e guardados:', Object.keys(fatos).length);
