/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. */
/* conta do cliente. Quem guarda a senha é o Netlify Identity: ela passa por aqui e não é gravada.
   O pacote oficial grava a sessão em cookie que o JavaScript da página consegue ler. Aqui a conversa com o
   Identity é direta, para a sessão ficar em cookie que só o servidor lê (HttpOnly). */
import { Recusa, anota } from './http.mjs'; import { freio, juntos } from './banco.mjs';
const PASSE = '__Host-nuvrix', RENOVA = '__Host-nuvrix-renova', TROCA = '__Host-nuvrix-troca', DIAS14 = 1209600;
const cookie = (nome, valor, seg) => `${nome}=${valor}; Path=/; Max-Age=${seg}; HttpOnly; Secure; SameSite=Lax`, apaga = (nome) => cookie(nome, '', 0);
const leCookie = (req, nome) => { for (const p of (req.headers.get('cookie') || '').split(/; */)) if (p.startsWith(nome + '=')) { const v = p.slice(nome.length + 1); return /^[\w.~+/=-]{8,4096}$/.test(v) ? v : null; } return null; };
const NAO_CONFERE = 'E-mail ou senha não conferem. Se a conta é nova, abra antes o link que mandamos por e-mail.', FORA = 'O serviço de contas não respondeu. Tente de novo em um minuto.';

async function identity(p, caminho, { metodo = 'POST', corpo, formulario, passe } = {}) {
  const headers = {}; if (passe) headers.authorization = 'Bearer ' + passe; let body; if (formulario) { headers['content-type'] = 'application/x-www-form-urlencoded'; body = new URLSearchParams(formulario).toString(); } else if (corpo) { headers['content-type'] = 'application/json'; body = JSON.stringify(corpo); }
  let r; try { r = await fetch(p.identity + caminho, { method: metodo, headers, body, redirect: 'error', signal: AbortSignal.timeout(8000) }); } catch { anota('identity-fora', { caminho }); throw new Recusa(503, FORA); }
  let d = {}; try { d = await r.json(); } catch {} if (r.status >= 500) { anota('identity-erro', { caminho, status: r.status }); throw new Recusa(503, FORA); } return { ok: r.ok, status: r.status, d };
}
const temPasse = (r) => r.ok && typeof r.d.access_token === 'string' && typeof r.d.refresh_token === 'string';
const sessao = (d) => [cookie(PASSE, d.access_token, DIAS14), cookie(RENOVA, d.refresh_token, DIAS14), apaga(TROCA)];
export const foraDaConta = () => [apaga(PASSE), apaga(RENOVA), apaga(TROCA)];
const vence = (passe) => { try { return JSON.parse(Buffer.from(passe.split('.')[1], 'base64url').toString()).exp * 1000; } catch { return 0; } };

/* quem está pedindo? A resposta vem sempre do Identity, nunca do que o navegador diz. Devolve a conta e os cookies renovados */
export async function quem(p, req) {
  let passe = leCookie(req, PASSE), cookies = []; const renova = leCookie(req, RENOVA);
  if (!passe || vence(passe) < Date.now() + 60000) { if (!renova) return { conta: null, cookies }; const r = await identity(p, '/token', { formulario: { grant_type: 'refresh_token', refresh_token: renova } }); if (!temPasse(r)) return { conta: null, cookies: foraDaConta() }; passe = r.d.access_token; cookies = sessao(r.d); }
  const u = await identity(p, '/user', { metodo: 'GET', passe }); if (!u.ok || !u.d.id || !u.d.confirmed_at) return { conta: null, cookies: foraDaConta() };
  return { conta: { id: u.d.id, email: String(u.d.email).toLowerCase() }, cookies };
}
export async function guardaCliente(db, conta) { await juntos(db, async (c) => { await c.query('update clientes set email = null where lower(email) = $2 and id <> $1', [conta.id, conta.email]); await c.query('insert into clientes (id, email) values ($1, $2) on conflict (id) do update set email = excluded.email', [conta.id, conta.email]); }); }

const pegaEmail = (d) => { const e = typeof d.email === 'string' ? d.email.trim().toLowerCase() : ''; if (e.length > 254 || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(e)) throw new Recusa(400, 'Escreva o e-mail completo, como nome@site.com.', 'email'); return e; };
const pegaSenha = (d) => { if (typeof d.senha !== 'string' || !d.senha || d.senha.length > 200) throw new Recusa(400, 'Escreva a senha.', 'senha'); return d.senha; };
/* 72 bytes é o máximo que o embaralhador de senhas do Identity usa */
export function senhaNova(d, email = '') {
  const s = pegaSenha(d), simples = s.toLowerCase(), dono = email.split('@')[0]; if ([...s].length < 12) throw new Recusa(400, 'A senha precisa de pelo menos 12 letras ou números.', 'senha');
  if (Buffer.byteLength(s) > 72) throw new Recusa(400, 'A senha ficou comprida demais. Use até 72 letras.', 'senha');
  if (new Set(simples).size < 5 || /^(0?1234567890?)+\d*$|^(senha|password|qwerty|nuvrix|abc)[\d!@#.]*$/.test(simples) || (dono.length > 3 && simples.replace(/[^a-z]/g, '') === dono.replace(/[^a-z]/g, ''))) throw new Recusa(400, 'Essa senha é fácil de adivinhar. Tente uma frase curta.', 'senha'); return s;
}
/* resposta com a mesma demora existindo ou não a conta */
const demora = (ms, faz) => Promise.all([faz(), new Promise((r) => setTimeout(r, ms))]).then(([x]) => x);

export const ACOES = {
  async entrar(p, req, d) {
    const email = pegaEmail(d), senha = pegaSenha(d); await freio(p, [['entrar-ip', p.ip, 40, 15], ['entrar-par', email + '|' + p.ip, 8, 15], ['entrar-email', email, 40, 60]]);
    const r = await identity(p, '/token', { formulario: { grant_type: 'password', username: email, password: senha } }); if (r.status === 429) throw new Recusa(429, 'Foram muitas tentativas. Espere alguns minutos e tente de novo.'); if (!temPasse(r)) throw new Recusa(401, NAO_CONFERE); return { cookies: sessao(r.d) };
  },
  async criar(p, req, d) {
    if (d.site) return {}; const email = pegaEmail(d), senha = senhaNova(d, email); await freio(p, [['criar-ip', p.ip, 10, 60], ['criar-email', email, 4, 60]]);
    const r = await demora(p.demora, () => identity(p, '/signup', { corpo: { email, password: senha } })); if (r.status === 429) throw new Recusa(429, 'Já mandamos um link há pouco. Espere 15 minutos para pedir outro.');
    if (!r.ok) anota('criar-recusado', { status: r.status }); return {};
  },
  async recuperar(p, req, d) { const email = pegaEmail(d); await freio(p, [['recuperar-ip', p.ip, 10, 60], ['recuperar-email', email, 4, 60]]); const r = await demora(p.demora, () => identity(p, '/recover', { corpo: { email } })); if (!r.ok) anota('recuperar-recusado', { status: r.status }); return {}; },
  async confirmar(p, req, d) {
    if (!['confirmation', 'recovery'].includes(d.tipo) || typeof d.passe !== 'string' || !/^[\w-]{10,200}$/.test(d.passe)) throw new Recusa(400, 'Este link não está completo. Abra de novo pelo e-mail.'); await freio(p, [['confirmar-ip', p.ip, 20, 15]]);
    const r = await identity(p, '/verify', { corpo: { token: d.passe, type: d.tipo === 'recovery' ? 'recovery' : 'signup' } }); if (!temPasse(r)) throw new Recusa(400, 'Este link venceu ou já foi usado.');
    /* o link de trocar a senha só serve para trocar a senha, por 10 minutos */
    return { cookies: d.tipo === 'recovery' ? [apaga(PASSE), apaga(RENOVA), cookie(TROCA, r.d.access_token, 600)] : sessao(r.d) };
  },
  async 'nova-senha'(p, req, d) {
    const passe = leCookie(req, TROCA), velho = 'O tempo para trocar a senha acabou. Peça outro link.'; if (!passe) throw new Recusa(401, velho); await freio(p, [['nova-ip', p.ip, 10, 15]]); const u = await identity(p, '/user', { metodo: 'GET', passe }); if (!u.ok) throw new Recusa(401, velho);
    const senha = senhaNova(d, String(u.d.email)), r = await identity(p, '/user', { metodo: 'PUT', passe, corpo: { password: senha } }); if (!r.ok) throw new Recusa(400, 'O serviço de contas não aceitou essa senha. Tente outra.', 'senha');
    await identity(p, '/logout', { passe }); const n = await identity(p, '/token', { formulario: { grant_type: 'password', username: u.d.email, password: senha } }); return { cookies: temPasse(n) ? sessao(n.d) : foraDaConta() };
  },
  async sair(p, req) { const passe = leCookie(req, PASSE); if (passe) try { await identity(p, '/logout', { passe }); } catch {} return { cookies: foraDaConta() }; }
};
