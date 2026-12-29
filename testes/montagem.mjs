/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE.
   Liga banco, contas e Stripe de teste. Os pacotes ficam fora do projeto: diga a pasta em --banca= ou na variável NUVRIX_BANCA */
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'; import { join, resolve } from 'node:path'; import { randomBytes } from 'node:crypto'; import { existsSync, readFileSync } from 'node:fs'; import { identityFalso, stripeFalsa } from './falsos.mjs';
const raiz = resolve(import.meta.dirname, '..'), onde = process.argv.find((a) => a.startsWith('--banca='))?.slice(8) || process.env.NUVRIX_BANCA || raiz, pede = createRequire(join(onde, 'x.js')), traz = async (n) => import(pathToFileURL(pede.resolve(n)).href);
export async function monta({ base, precos = {}, demora = 0 }) {
  const { NetlifyDB } = await import(pathToFileURL(join(onde, 'node_modules/@netlify/database-dev/dist/main.js')).href), { getDatabase } = await traz('@netlify/database'), { default: Stripe } = await traz('stripe');
  const pg = new NetlifyDB({ logger: () => {} }), endereco = await pg.start(); await pg.applyMigrations(join(raiz, 'netlify/database/migrations'));
  const { pool: db } = getDatabase({ connectionString: endereco }); db.options.max = 1; for (const [id, c] of Object.entries(precos)) await db.query('update produtos set preco_centavos = $2, a_venda = true where id = $1', [id, c]);
  const contas = await identityFalso(), loja = await stripeFalsa((o) => `${new URL(o.success_url).origin}/_teste/stripe/${o.id}`), segredo = 'whsec_' + randomBytes(24).toString('hex'), stripe = new Stripe('rk_test_' + randomBytes(12).toString('hex'), { apiVersion: '2026-12-16.endive', host: '127.0.0.1', port: loja.porta, protocol: 'http', maxNetworkRetries: 0 });
  const p = { db, stripe, segredo, sal: 'teste', ip: '10.0.0.1', demora, base, identity: contas.url, cofre: async (n) => { const f = join(raiz, 'cofre', n); return existsSync(f) ? readFileSync(f) : null; } };
  return { p, pg, contas, loja, stripe, segredo, fecha: async () => { await db.end(); await pg.stop(); contas.s.close(); loja.s.close(); } };
}
