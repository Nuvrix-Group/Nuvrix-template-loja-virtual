# Template de loja virtual da Nuvrix

<a href="https://nuvrix-group.github.io/Nuvrix-template-loja-virtual/"><img src="docs/capa.svg" width="100%" alt="Os dez sites à venda passando na tela do computador e do celular"></a>

Essa é a loja onde a gente vende os sites prontos da Nuvrix. O cliente escolhe um, paga pela Stripe e baixa o ZIP na conta dele.

Para ver: https://nuvrix-group.github.io/Nuvrix-template-loja-virtual/

Por enquanto só a vitrine está no ar. Criar conta e comprar depende de um servidor, e o nosso ainda não foi ligado. Os passos para ligar estão no [VENDAS.md](VENDAS.md).

Só quem é da Nuvrix pode usar este código. Quem é de fora não pode copiar nada daqui, nem o estilo, nem as cores. As regras estão na [LICENSE](LICENSE).

Dá para mexer em cada site antes de comprar, no tamanho do computador ou do celular:

<img src="docs/pagina-do-site.webp" width="100%" alt="Página da LP Salão de Beleza, com o site funcionando à esquerda e o botão Comprar à direita">

## Como a compra funciona

O cliente entra na conta e paga na página da Stripe, com cartão ou Pix. O download só abre quando a Stripe avisa a loja que o dinheiro caiu. Quem digitar o endereço da página de obrigado não recebe nada.

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/compra.svg">
    <img src="docs/compra-claro.svg" width="560" alt="O cliente clica em Comprar, entra na conta e paga na Stripe. A Stripe avisa a loja, que confere a assinatura, o pedido e o valor antes de liberar o download">
  </picture>
</p>

Se a loja devolver o dinheiro todo ou o cliente contestar a compra no cartão, o download fecha. Depois de uma contestação, ele só volta se a loja ganhar.

<details>
<summary>Ver as situações do pedido, o sistema e o banco</summary>

O download só fica aberto enquanto o pedido está em pago:

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/pedido.svg">
    <img src="docs/pedido-claro.svg" width="560" alt="Aguardando vira pago, processando ou expirado. Processando vira pago ou falhou. Pago pode virar contestado ou reembolsado">
  </picture>
</p>

As páginas, o servidor, as contas, o banco e os ZIPs ficam na Netlify:

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/sistema.svg">
    <img src="docs/sistema-claro.svg" width="560" alt="O navegador do cliente fala com as páginas, com o servidor e com a Stripe. O servidor usa as contas, o banco e os ZIPs">
  </picture>
</p>

O banco recusa sozinho um preço menor que R$&nbsp;1,00 e uma segunda cobrança aberta do mesmo site para o mesmo cliente:

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/banco.svg">
    <img src="docs/banco-claro.svg" width="560" alt="As sete tabelas e como elas se ligam: clientes, produtos, pedidos, liberacoes, downloads, avisos_stripe e tentativas">
  </picture>
</p>

</details>

## Para mexer no código

Dá para usar esta loja como base de outra do grupo. A conta e o pagamento já estão prontos, e você troca os produtos, as cores e os textos.

Precisa do Git e do Node 22 ou mais novo. Os ZIPs são montados com as LPs, então baixe os dois repositórios na mesma pasta:

```bash
git clone https://github.com/Nuvrix-Group/lps-demonstrativos.git
git clone https://github.com/Nuvrix-Group/Nuvrix-template-loja-virtual.git
cd Nuvrix-template-loja-virtual
npm ci
npm run empacotar
npm run abrir
```

Abra http://127.0.0.1:4452 e faça uma compra. O e-mail e o pagamento ali são de mentira, nenhum dinheiro sai, e tudo some quando você fecha. A mensagem para confirmar a conta aparece em http://127.0.0.1:4452/_teste/correio.

Nessa loja de teste todo site custa R$&nbsp;1,00. Depois de pagar, ele fica em Minhas compras:

<img src="docs/minhas-compras.webp" width="100%" alt="Minhas compras com a LP Joias e o botão Baixar o ZIP">

As cores e as letras estão no começo de `publico/css/loja.css`. Se trocar de letra, mude também o link do Google Fonts em `scripts/montar.mjs`, o mesmo arquivo que tem os textos das páginas. A licença de quem compra está em `conteudo/licenca.txt`, que vira página, e em `conteudo/licenca-de-compra.txt`, que vai no ZIP. Mude as duas juntas.

Mudou um texto, rode `npm run montar`. Mudou uma LP, faça o commit nela e rode `npm run empacotar`. Para atualizar a vitrine que está no ar, rode `npm run vitrine -- pasta`, com uma pasta vazia, e mande o que sair para o ramo `gh-pages`.

### Para vender mais um site

1. Ponha a pasta dele no repositório das LPs e faça o commit. O nome é `lp-` mais o `id` que ele vai ter na loja, como `lp-joias`.
2. Copie um item do `conteudo/sites.json` e troque os dados. `tres` diz se ele tem 3D, `fotos` é `unsplash` ou `nossas`, e `busca` guarda outras palavras que levam até ele.
3. Ponha as cinco fotos dele em `publico/img/sites`. Os nomes seguem os das outras, como `joias-tela.webp` e `joias-fone.webp`.
4. Acerte a lista `LARG` em `scripts/montar.mjs`. Ela tem a largura de cada cartão da vitrine, `l4`, `l5` ou `l7`, e cada linha precisa somar 12 para não sobrar buraco. Com onze sites, troque os três últimos `l4` por `l7`, `l5`, `l5` e `l7`.
5. Crie um arquivo em `netlify/database/migrations` como o `20261228230000_materiais.sql`.
6. Rode `npm run empacotar`.

## O que já foi testado

São 46 testes, e `npm run teste` roda todos. A frase embaixo de cada assunto é o nome de um deles.

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/testes.svg">
    <img src="docs/testes-claro.svg" width="560" alt="11 testes de pagamento, 9 de conta e senha, 7 de preço e pedido, 6 de pedido estranho, 5 de sessão, 4 de download e 4 de reembolso">
  </picture>
</p>

Neles a Stripe e as contas são imitadas. O [SEGURANCA.md](SEGURANCA.md) diz como cada parte é protegida e em qual arquivo.

A velocidade foi medida no site publicado, em 28 de dezembro de 2026, com um celular simulado em 4G lenta. Foram sete medidas de cada página, e vale a do meio. No início, a mais lenta passou de 2,4 segundos.

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/velocidade.svg">
    <img src="docs/velocidade-claro.svg" width="560" alt="O início leva 1,4 segundo para aparecer, a página de um site 1,8 e a tela de entrar 0,8. O Google considera bom até 2,5">
  </picture>
</p>

## Membros e linguagens

Este gráfico se atualiza sozinho todo dia. Se você é do grupo e não aparece, veja se o e-mail dos seus commits é o mesmo da sua conta no GitHub.

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://github.com/Nuvrix-Group/Nuvrix-template-loja-virtual/raw/graficos/membros.svg">
    <img src="https://github.com/Nuvrix-Group/Nuvrix-template-loja-virtual/raw/graficos/membros-claro.svg" width="560" alt="Commits de cada membro da Nuvrix nas últimas oito semanas e o total de cada repositório público">
  </picture>
</p>

As páginas não usam framework, e o servidor é em Node:

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://github.com/Nuvrix-Group/Nuvrix-template-loja-virtual/raw/graficos/linguagens.svg">
    <img src="https://github.com/Nuvrix-Group/Nuvrix-template-loja-virtual/raw/graficos/linguagens-claro.svg" width="560" alt="Quanto do código é HTML, JavaScript, CSS e SQL">
  </picture>
</p>

## Quem pode usar

O código é da Nuvrix Group e só quem faz parte dela pode usar, nos trabalhos da Nuvrix. Para vender ou passar adiante, até quem é do grupo precisa de autorização por escrito.

Quem é de fora pode ver, mas não pode copiar, mudar, publicar nem refazer o visual. Para pedir autorização, escreva para nuvrixgroup.contato@gmail.com.

© 2026 Nuvrix Group. Todos os direitos reservados.
