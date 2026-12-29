/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. */
import { createHmac } from 'node:crypto'; import { Recusa } from './http.mjs';
/* tudo ou nada: se um passo falha, nenhum fica gravado */
export async function juntos(db, faz) { const c = await db.connect(); try { await c.query('begin'); const r = await faz(c); await c.query('commit'); return r; } catch (e) { try { await c.query('rollback'); } catch {} throw e; } finally { c.release(); } }

/* conta tentativas por chave dentro de uma janela de minutos e recusa quando passa do limite */
export async function freio({ db, sal }, regras) {
  for (const [nome, valor, limite, minutos] of regras) {
    const chave = createHmac('sha256', 'freio:' + sal).update(nome + '|' + valor).digest('base64url');
    const { rows: [t] } = await db.query(`insert into tentativas as t (chave, quantas, ate) values ($1, 1, now() + make_interval(mins => $2))
      on conflict (chave) do update set quantas = case when t.ate < now() then 1 else t.quantas + 1 end, ate = case when t.ate < now() then excluded.ate else t.ate end returning quantas`, [chave, minutos]);
    if (t.quantas === 1) await db.query("delete from tentativas where ate < now() - interval '1 day'");
    if (t.quantas > limite) throw new Recusa(429, 'Foram muitas tentativas. Espere alguns minutos e tente de novo.');
  }
}
