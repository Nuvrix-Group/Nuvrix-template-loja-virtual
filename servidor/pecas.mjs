/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. */
/* junta banco, cofre, Stripe e contas. Só este arquivo conhece as chaves, e elas vêm do painel da Netlify */
import { getDatabase } from '@netlify/database'; import { getDeployStore } from '@netlify/blobs'; import Stripe from 'stripe';
let stripe, db; const env = (n) => globalThis.Netlify?.env.get(n) || process.env[n] || '';
export function pecas(req, context) {
  const loja = new URL(context.site?.url || env('URL')).origin, aqui = new URL(req.url).origin, nome = context.site?.name || env('SITE_NAME'), previa = nome && new RegExp(`^https://[a-z0-9-]+--${nome.replace(/[^a-z0-9-]/g, '')}[.]netlify[.]app$`).test(aqui), chave = env('STRIPE_SECRET_KEY'), segredo = env('STRIPE_WEBHOOK_SECRET');
  db ||= getDatabase().pool; if (chave) stripe ||= new Stripe(chave, { apiVersion: '2026-12-16.endive', maxNetworkRetries: 2, timeout: 10000 });
  return { db, stripe, segredo, sal: segredo || env('SITE_ID'), ip: context.ip || '', demora: 1200, base: previa ? aqui : loja, identity: loja + '/.netlify/identity', cofre: (nomeDoArquivo) => getDeployStore().get(nomeDoArquivo, { type: 'stream' }) };
}
