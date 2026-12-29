/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE.
   Monta as páginas em publico/ a partir de conteudo/. Não precisa instalar nada. Uso: node scripts/montar.mjs */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { dirname, join, resolve } from 'node:path';
const raiz = resolve(import.meta.dirname, '..'), le = (p) => readFileSync(join(raiz, p), 'utf8'), sites = JSON.parse(le('conteudo/sites.json')), fatos = JSON.parse(le('conteudo/arquivos.json')), CASA = (process.env.URL || '').replace(/\/$/, ''), AVISO = '<!-- © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. -->';
const DEMO = 'https://nuvrix-group.github.io/lps-demonstrativos/lp-', EMAIL = 'nuvrixgroup.contato@gmail.com', SAIDA = resolve(raiz, process.env.SAIDA || 'publico'), DIREITOS = 'https://github.com/Nuvrix-Group/Nuvrix-template-loja-virtual/blob/main/LICENSE';
const h = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'), ico = (n, c = '') => `<svg class="ico ${c}" aria-hidden="true"><use href="/img/marca.svg#${n}"/></svg>`;
const mb = (b) => (b > 1e6 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.round(b / 1024) + ' KB');
const topo = (atual) => `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo"><a class="marca" href="/" aria-label="Loja da Nuvrix, início"><svg class="simbolo" aria-hidden="true"><use href="/img/marca.svg#simbolo"/></svg><svg class="nome" aria-hidden="true"><use href="/img/marca.svg#nome"/></svg></a>
<nav aria-label="Principal"><a href="/#sites">Sites</a><a href="/#como">Como funciona</a></nav><a class="conta" href="/entrar/" data-conta${atual === 'conta' ? ' aria-current="page"' : ''}><span>Entrar</span></a></header>`;
const rodape = `<footer class="rodape"><div class="dentro"><a class="marca" href="/" aria-label="Loja da Nuvrix, início"><svg class="simbolo" aria-hidden="true"><use href="/img/marca.svg#simbolo"/></svg><svg class="nome" aria-hidden="true"><use href="/img/marca.svg#nome"/></svg></a>
<ul><li><a href="mailto:${EMAIL}">${EMAIL}</a></li><li><a href="https://nuvrix-group.github.io/">Conheça a Nuvrix Group</a></li></ul><ul><li><a href="/licenca/">Licença de uso</a></li><li><a href="/privacidade/">Privacidade</a></li></ul><p>© 2026 Nuvrix Group. <a href="${DIREITOS}">Proibido copiar o site, o código ou o visual.</a></p></div></footer>`;
const pagina = ({ url, titulo, desc, corpo, atual = '', js = [], classe = '', indexa = true, og = '/img/compartilhar.jpg' }) => `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
${AVISO}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${h(titulo)}</title>
<meta name="description" content="${h(desc)}">
<meta name="theme-color" content="#111115">
<meta name="color-scheme" content="dark">
${indexa ? '' : '<meta name="robots" content="noindex">\n'}<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:title" content="${h(titulo)}"><meta property="og:description" content="${h(desc)}"><meta property="og:image" content="${CASA}${og}">${CASA && indexa ? `<meta property="og:url" content="${CASA}${url}"><link rel="canonical" href="${CASA}${url}">` : ''}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&amp;family=Tomorrow:wght@600;700&amp;display=swap">
<link rel="stylesheet" href="/css/loja.css"><link rel="stylesheet" href="/css/sites.css">
<script type="module" src="/js/loja.js"></script>${js.map((j) => `<script type="module" src="/js/${j}.js"></script>`).join('')}
</head>
<body class="${classe}">
${topo(atual)}
<main id="conteudo" tabindex="-1">
${corpo}
</main>
${rodape}
</body>
</html>
`;
const grava = (p, t) => { const f = join(SAIDA, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, t); };
const PRECO = (id) => `<span class="preco" data-preco="${id}">R$&nbsp;00,00</span>`;
const LARG = ['l7', 'l5', 'l4', 'l4', 'l4', 'l5', 'l7', 'l4', 'l4', 'l4'];
const cartao = (s, c = '') => `<article class="site ${c}" data-site="${s.id}" data-busca="${h((s.ramo + ' ' + s.busca).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase())}"${s.tres ? ' data-tres' : ''}><a href="/sites/${s.id}/"><span class="moldura"><span class="janela s-${s.id}"><img src="/img/sites/${s.id}-longa.webp" alt="" width="900" height="3300" loading="lazy" decoding="async"></span><span class="encaixe">${ico('seta')}</span></span><span class="ficha"><h3>${s.nome}</h3><span class="resumo">${s.resumo}</span>${PRECO(s.id)}</span></a></article>`;

/* ---------- início ---------- */
const p0 = sites[0];
grava('index.html', pagina({ url: '/', titulo: 'Loja da Nuvrix: sites prontos com o código', desc: 'Sites prontos para loja de calçados, salão, celulares, joias e outros ramos. Veja funcionando, compre e baixe o código.', classe: 'inicio', js: ['palco', 'vitrine'], corpo: `<section class="palco" aria-label="Sites à venda" data-palco>
<p class="gigante" aria-hidden="true"><span>${p0.ramo}</span></p>
<div class="chamada"><h1>Sites prontos, com o código <em>na sua mão.</em></h1><p>Veja cada um funcionando. Depois do pagamento, o arquivo fica na sua conta.</p><a class="botao" href="#sites">Ver os sites</a></div>
<div class="cena"><div class="mira" aria-hidden="true"><i></i><i></i><i></i><i></i></div><a class="tela s-${p0.id}" href="/sites/${p0.id}/" data-tela tabindex="-1" aria-hidden="true"><img class="base" src="/img/sites/${p0.id}-tela.webp" srcset="/img/sites/${p0.id}-tela-m.webp 800w, /img/sites/${p0.id}-tela.webp 1440w" sizes="(min-width: 1000px) 58vw, 92vw" alt="" width="1440" height="900" fetchpriority="high"></a><span class="fone s-${p0.id}" data-fone aria-hidden="true"><img src="/img/sites/${p0.id}-fone.webp" alt="" width="480" height="1039"></span></div>
<div class="agora" data-agora><h2>${p0.nome}</h2>${PRECO(p0.id)}<a class="botao vazado" href="/sites/${p0.id}/">Ver o site</a></div>
<div class="fila"><button class="toca" type="button" data-toca aria-pressed="false" hidden><span class="so-leitor">Pausar a troca de sites</span>${ico('pausa')}${ico('toca')}</button><ul data-fila>${sites.map((s, i) => `<li><button type="button" class="mini" data-vai="${s.id}" aria-pressed="${!i}"><img src="/img/sites/${s.id}-mini.webp" alt="" width="280" height="175" decoding="async"><span class="so-leitor">Mostrar ${s.nome}</span></button></li>`).join('')}</ul></div>
</section>
<section class="vitrine" id="sites" aria-labelledby="t-sites"><div class="cabeca"><h2 id="t-sites">Sites</h2><form class="procura" role="search" action="/" data-procura><label><span class="so-leitor">Procurar por ramo</span>${ico('busca')}<input type="search" name="q" placeholder="Procurar por ramo" autocomplete="off" enterkeyhint="search"></label><label class="marca-3d"><input type="checkbox" name="tres" value="1"><span>Só com 3D</span></label></form></div>
<p class="so-leitor" role="status" data-conta-sites></p>
<div class="grade" data-grade>${sites.map((s, i) => cartao(s, LARG[i])).join('\n')}</div>
<div class="nada" data-nada hidden><p>Ainda não temos site pronto para <b data-termo></b>.</p><a class="botao" href="mailto:${EMAIL}" data-pede>Pedir por e-mail</a></div></section>
<section class="como" id="como" aria-labelledby="t-como"><div class="dentro"><h2 id="t-como">Como funciona</h2><ol><li><h3>Veja funcionando</h3><p>Abra o site no tamanho do celular e do computador e mexa em tudo.</p></li><li><h3>Entre na sua conta</h3><p>Só pedimos e-mail e senha. É nela que o arquivo vai ficar.</p></li><li><h3>Pague na Stripe</h3><p>O pagamento é na página da Stripe. O número do cartão não passa pela nossa loja.</p></li><li><h3>Baixe o arquivo</h3><p>Quando a Stripe confirma, o ZIP aparece em Minhas compras.</p></li></ol></div></section>` }));

/* ---------- página de cada site ---------- */
const OQUE = { 'index.html': 'a página que o cliente vê', 'gerencia.html': 'a área da loja', 'css/': 'cores, letras e tamanhos', 'js/': 'movimento e botões', 'img/': 'imagens', 'modelo/': 'peças do 3D', 'fonts/': 'letras', 'fotos.json': 'lista das fotos de exemplo', 'favicon.svg': 'ícone da aba', 'README.md': 'como o site foi feito', LICENSE: 'o que você pode fazer com o código', 'COMO-COLOCAR-NO-AR.txt': 'passo a passo' };
const ORDEM = Object.keys(OQUE);
for (const [i, s] of sites.entries()) { const f = fatos[s.id], demo = DEMO + s.id + '/', topoArq = [...f.topo].sort((a, b) => (ORDEM.indexOf(a) + 99) % 99 - (ORDEM.indexOf(b) + 99) % 99), outros = [1, 2, 3].map((n) => sites[(i + n) % sites.length]);
  grava(`sites/${s.id}/index.html`, pagina({ url: `/sites/${s.id}/`, titulo: `${s.nome}: site pronto com o código`, desc: s.resumo, classe: 'produto', js: ['produto'], og: `/img/sites/${s.id}-tela.webp`, corpo: `<div class="mesa" data-produto="${s.id}" data-demo="${demo}">
<a class="volta" href="/#sites">Todos os sites</a>
<section class="prova" aria-label="${s.nome} funcionando"><div class="mira" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="visor" data-visor data-modo="computador"><span class="tela s-${s.id}"><img src="/img/sites/${s.id}-tela.webp" srcset="/img/sites/${s.id}-tela-m.webp 800w, /img/sites/${s.id}-tela.webp 1440w" sizes="(min-width: 1000px) 62vw, 92vw" alt="Primeira tela da ${s.nome} no computador" width="1440" height="900" fetchpriority="high"></span><span class="fone s-${s.id}"><img src="/img/sites/${s.id}-fone.webp" alt="Primeira tela da ${s.nome} no celular" width="480" height="1039"></span><button class="botao liga" type="button" data-liga hidden>Usar o site aqui</button></div>
<div class="comandos"><div class="modos" role="group" aria-label="Tamanho da tela" data-modos hidden><button type="button" data-modo="computador" aria-pressed="true">${ico('computador')}Computador</button><button type="button" data-modo="celular" aria-pressed="false">${ico('celular')}Celular</button></div><a href="${demo}" target="_blank" rel="noopener">Abrir em outra aba${ico('seta')}</a><a href="${demo}gerencia.html" target="_blank" rel="noopener">Ver a área da loja${ico('seta')}</a></div></section>
<section class="compra" aria-labelledby="t-nome"><h1 id="t-nome">${s.nome}</h1><p class="resumo">${s.resumo}</p><div class="caixa"><p class="valor">${PRECO(s.id)}<span>pagamento único</span></p><button class="botao cheio" type="button" data-comprar>Comprar</button><p class="recado" role="status" data-recado>Você entra na conta, paga na página da Stripe e baixa o ZIP.</p></div>
<ul class="tem">${s.tem.map((t) => `<li>${t}</li>`).join('')}<li>Botões do WhatsApp com a mensagem pronta</li><li>Área da loja para mudar preço, foto e produto</li></ul></section></div>
<section class="arquivo" aria-labelledby="t-arq"><div class="dentro"><div><h2 id="t-arq">O que vem no arquivo</h2><p class="peso"><b>${f.arquivo}</b>${mb(f.zip)}, ${f.arquivos} arquivos em HTML, CSS e JavaScript, sem nada para instalar.</p></div><ul class="arvore">${topoArq.map((a) => `<li>${ico(a.endsWith('/') ? 'pasta' : 'folha')}<b>${a}</b><span>${OQUE[a] || ''}</span></li>`).join('')}</ul>
<div class="falta"><h2>O que você troca</h2><ul><li><b>Nome, preços e WhatsApp.</b> Hoje estão com valores de exemplo.</li><li><b>Fotos.</b> ${s.fotos === 'unsplash' ? 'As de exemplo são do Unsplash. Use as da sua loja.' : 'As de exemplo foram desenhadas por nós. Use as da sua loja.'}</li><li><b>Mapa.</b> Ponha o link da sua loja no Google Maps.</li></ul><p>A área da loja salva só no aparelho de quem mexeu. Para valer para todo mundo, precisa de banco de dados com login, que é combinado à parte por <a href="mailto:${EMAIL}?subject=${encodeURIComponent('Banco de dados para a ' + s.nome)}">e-mail</a>.</p></div></div></section>
<section class="vitrine outros" aria-labelledby="t-outros"><div class="cabeca"><h2 id="t-outros">Outros sites</h2></div><div class="grade">${outros.map((o) => cartao(o, 'l4')).join('\n')}</div></section>
<div class="barra-compra" data-barra><b>${s.nome}</b>${PRECO(s.id)}<button class="botao" type="button" data-comprar>Comprar</button></div>` })); }

/* ---------- conta ---------- */
const senha = (id, nome, auto, dica = '') => `<div class="campo"><label for="${id}">${nome}</label><span class="com-olho"><input id="${id}" name="senha" type="password" autocomplete="${auto}" required${auto === 'new-password' ? ' minlength="12"' : ''} maxlength="72"${dica ? ` aria-describedby="${id}-d"` : ''}><button type="button" data-olho aria-pressed="false">Mostrar</button></span>${dica ? `<small id="${id}-d">${dica}</small>` : ''}<p class="erro" data-erro="senha" hidden></p></div>`;
const email = (id) => `<div class="campo"><label for="${id}">E-mail</label><input id="${id}" name="email" type="email" autocomplete="email" inputmode="email" required maxlength="254"><p class="erro" data-erro="email" hidden></p></div>`;
grava('entrar/index.html', pagina({ url: '/entrar/', titulo: 'Entrar na conta | Loja da Nuvrix', desc: 'Entre ou crie a conta para comprar e baixar os sites.', indexa: false, atual: 'conta', classe: 'acesso', js: ['entrar'], corpo: `<div class="porta"><div class="lado" aria-hidden="true"><p class="gigante"><span>Conta</span></p><span class="tela" data-levando hidden><img alt="" width="1440" height="900"></span><svg class="simbolo"><use href="/img/marca.svg#simbolo"/></svg></div>
<div class="papel"><p class="levando" data-texto-levando hidden></p>
<section data-parte="entrar"><h1>Entrar</h1><form data-form="entrar" action="/api/conta/entrar" method="post" novalidate>${email('e1')}${senha('s1', 'Senha', 'current-password')}<p class="recado" role="alert" data-recado></p><button class="botao cheio">Entrar</button></form><p class="troca"><a href="#criar">Criar conta</a><a href="#recuperar">Esqueci a senha</a></p></section>
<section data-parte="criar" hidden><h1>Criar conta</h1><form data-form="criar" action="/api/conta/criar" method="post" novalidate>${email('e2')}${senha('s2', 'Senha', 'new-password', 'Pelo menos 12 letras ou números. Uma frase curta serve.')}<label class="pote" aria-hidden="true">Não preencha<input name="site" tabindex="-1" autocomplete="off"></label><p class="recado" role="alert" data-recado></p><button class="botao cheio">Criar conta</button><small>Ao criar a conta, você concorda com o <a href="/privacidade/">aviso de privacidade</a>.</small></form><p class="troca"><a href="#entrar">Já tenho conta</a></p></section>
<section data-parte="recuperar" hidden><h1>Esqueci a senha</h1><form data-form="recuperar" action="/api/conta/recuperar" method="post" novalidate>${email('e3')}<p class="recado" role="alert" data-recado></p><button class="botao cheio">Mandar o link</button></form><p class="troca"><a href="#entrar">Voltar</a></p></section>
<section data-parte="nova" hidden><h1>Nova senha</h1><form data-form="nova" action="/api/conta/nova-senha" method="post" novalidate>${senha('s4', 'Nova senha', 'new-password', 'Pelo menos 12 letras ou números. Uma frase curta serve.')}<p class="recado" role="alert" data-recado></p><button class="botao cheio">Salvar a senha</button></form></section>
<section data-parte="email" hidden><h1>Confira o e-mail</h1><p data-texto-email></p><p class="troca"><a href="#entrar">Já confirmei, entrar</a></p></section>
<section data-parte="espera" hidden><h1>Um instante</h1><p>Estamos conferindo o link do e-mail.</p></section>
<noscript><p>Para entrar, o navegador precisa estar com o JavaScript ligado.</p></noscript></div></div>` }));
grava('minhas-compras/index.html', pagina({ url: '/minhas-compras/', titulo: 'Minhas compras | Loja da Nuvrix', desc: 'Os sites que você comprou, prontos para baixar.', indexa: false, atual: 'conta', classe: 'compras', js: ['compras'], corpo: `<div class="cabeca"><h1>Minhas compras</h1><p class="quem"><span data-email></span><button type="button" class="linha" data-sair>Sair</button></p></div><div data-lista aria-live="polite" aria-busy="true"><p class="esperando">Buscando as suas compras.</p></div>` }));
grava('obrigado/index.html', pagina({ url: '/obrigado/', titulo: 'Pagamento | Loja da Nuvrix', desc: 'Situação do pagamento.', indexa: false, atual: 'conta', classe: 'obrigado', js: ['obrigado'], corpo: `<div class="retorno" data-retorno data-estado="esperando"><svg class="simbolo" viewBox="341 246 575 613" aria-hidden="true"><use href="/img/marca.svg#simbolo" width="575" height="613" x="341" y="246"/></svg><div role="status"><h1 data-titulo>Esperando a Stripe confirmar</h1><p data-texto>Costuma levar alguns segundos. Pode deixar esta página aberta.</p></div><p data-acoes hidden></p></div>` }));
grava('404.html', pagina({ url: '/404', titulo: 'Página não encontrada | Loja da Nuvrix', desc: 'Página não encontrada.', indexa: false, classe: 'obrigado', corpo: `<div class="retorno"><div><h1>Esta página não existe</h1><p>O endereço pode ter mudado. Os sites à venda estão na página inicial.</p></div><p><a class="botao" href="/#sites">Ver os sites</a></p></div>` }));

/* ---------- textos ---------- */
const texto = (p) => le(p).trim().split(/\n\n+/).map((b) => (b.startsWith('## ') ? `<h2>${h(b.slice(3))}</h2>` : b.startsWith('- ') ? `<ul>${b.split('\n').map((l) => `<li>${h(l.slice(2))}</li>`).join('')}</ul>` : `<p>${h(b).replace(/\n/g, ' ')}</p>`)).join('\n').replaceAll(EMAIL, `<a href="mailto:${EMAIL}">${EMAIL}</a>`);
grava('privacidade/index.html', pagina({ url: '/privacidade/', titulo: 'Privacidade | Loja da Nuvrix', desc: 'Que dados a loja guarda, para quê e por quanto tempo.', classe: 'leitura', corpo: `<article><h1>Privacidade</h1>${texto('conteudo/privacidade.txt')}</article>` }));
grava('licenca/index.html', pagina({ url: '/licenca/', titulo: 'Licença de uso | Loja da Nuvrix', desc: 'O que você pode fazer com o site que comprou.', classe: 'leitura', corpo: `<article><h1>Licença de uso</h1>${texto('conteudo/licenca.txt')}</article>` }));

/* cor e nome de transição de cada site, fora do HTML para a política de segurança poder barrar estilo solto */
grava('css/sites.css', '/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. Gerado por scripts/montar.mjs */\n' + sites.map((s) => `.s-${s.id}{--cor:${s.cor}}`).join('\n') + '\n');
grava('js/dados.js', `/* © 2026 Nuvrix Group. Uso reservado: veja a LICENSE. Gerado por scripts/montar.mjs */\nexport const SITES = ${JSON.stringify(sites.map(({ id, nome, ramo }) => ({ id, nome, ramo })))};\n`);
grava('robots.txt', 'User-agent: *\nDisallow: /api/\n' + (CASA ? `Sitemap: ${CASA}/sitemap.xml\n` : ''));
if (CASA) grava('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', ...sites.map((s) => `/sites/${s.id}/`), '/licenca/', '/privacidade/'].map((u) => `<url><loc>${CASA}${u}</loc></url>`).join('')}</urlset>\n`);
console.log('páginas montadas:', 7 + sites.length);
