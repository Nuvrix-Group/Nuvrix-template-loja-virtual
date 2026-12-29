# Template de loja virtual da Nuvrix

<a href="https://nuvrix-group.github.io/Nuvrix-template-loja-virtual/"><img src="docs/capa.svg" width="100%" alt="Capa animada: os nove sites à venda passam um por um na tela do computador e do celular"></a>

Uma loja que vende arquivo. A pessoa vê o produto funcionando, entra na conta, paga na página da Stripe e o download abre sozinho na conta dela. Aqui ela vende os sites prontos da Nuvrix, e quem é do grupo pode trocar os produtos, as cores e os textos para montar outra.

**[Abrir a loja](https://nuvrix-group.github.io/Nuvrix-template-loja-virtual/)** | [Usar o template](#usar-o-template) | [Segurança](SEGURANCA.md) | [Licença](LICENSE)

> [!IMPORTANT]
> Este template é só para quem faz parte da Nuvrix Group. Ninguém de fora pode copiar, modificar ou imitar o site, o código, o estilo ou as cores. As regras estão na [LICENSE](LICENSE).

No link acima a vitrine funciona inteira. Conta e pagamento precisam de servidor, então ali os botões avisam que as vendas ainda não abriram.

## As telas

<img src="docs/telas.webp" width="100%" alt="Quatro telas da loja: início no computador, início no celular, página de um site e vitrine com procura por ramo">

| Parte | O que ela faz |
|---|---|
| Início | Os sites passam sozinhos na tela. Dá para pausar, escolher um e ver o preço |
| Vitrine | Procura por ramo e filtro para ver só os sites com 3D |
| Página do site | O site abre ali dentro, no tamanho de computador ou de celular, e a lista mostra o que vem no ZIP |
| Conta | Cadastro com e-mail confirmado, entrada, saída e troca de senha |
| Minhas compras | Cada site comprado, com a situação do pagamento e o botão de baixar |

## Quem faz

<img src="https://github.com/Nuvrix-Group/Nuvrix-template-loja-virtual/raw/graficos/membros.svg" width="100%" alt="Gráfico dos membros da Nuvrix com os commits de cada um e de cada repositório público">

O gráfico lê os repositórios públicos da Nuvrix e se refaz a cada envio. Para entrar nele, basta fazer commit com o e-mail que está na sua conta do GitHub.

## Linguagens

<img src="https://github.com/Nuvrix-Group/Nuvrix-template-loja-virtual/raw/graficos/linguagens.svg" width="100%" alt="Gráfico das linguagens deste repositório: JavaScript, HTML, CSS e SQL">

| Para quê | O que usamos |
|---|---|
| Páginas | HTML, CSS e JavaScript, sem framework |
| Servidor | Node, em Netlify Functions |
| Banco de dados | Postgres, no Netlify Database |
| Contas | Netlify Identity |
| Pagamento | Stripe Checkout, que cuida de cartão e Pix |
| Arquivos vendidos | Netlify Blobs, sem endereço público |
| Testes | O testador do próprio Node, com um Postgres na memória |

## Como a compra anda

<p align="center"><img src="docs/1-fluxograma.png" width="640" alt="Fluxograma: a pessoa escolhe o site, entra na conta, paga na Stripe, a Stripe avisa a loja e o arquivo é liberado"></p>

Voltar da Stripe para a página de obrigado não libera nada. Quem libera é o aviso que a Stripe manda direto para o servidor, com uma assinatura que a loja confere junto com o pedido e o valor.

<img src="docs/4-vida-do-pedido.png" width="100%" alt="As situações de um pedido: aguardando, processando, pago, expirado, falhou, contestado e reembolsado">

## Por dentro

<img src="docs/2-diagrama-do-sistema.png" width="100%" alt="Diagrama do sistema: navegador, páginas, servidor, contas, banco de dados, cofre de arquivos e Stripe">

O banco tem sete tabelas. As regras que não podem falhar ficam nele também: uma cobrança aberta por cliente em cada site, uma liberação por compra e preço sempre maior que zero.

<img src="docs/3-diagrama-do-banco.png" width="100%" alt="Diagrama do banco: clientes, tentativas, pedidos, produtos, liberações, downloads e avisos da Stripe">

## Segurança

<img src="docs/testes.webp" width="100%" alt="46 testes: 11 de pagamento, 9 de conta e senha, 7 de preço e pedido, 6 de pedido estranho, 5 de sessão, 4 de download e 4 de reembolso">

- O navegador só diz qual site a pessoa quer. O preço sai do banco.
- O número do cartão é digitado na Stripe e não passa pela loja.
- O cookie da sessão não pode ser lido pela página.
- Cada download confere de novo quem está na conta, e para em 10 por dia.
- Com reembolso ou contestação, o download fecha.

O que protege cada parte, com o arquivo onde está, fica em [SEGURANCA.md](SEGURANCA.md).

## Velocidade

<img src="docs/velocidade.webp" width="100%" alt="Velocidade no celular com 4G lenta: início em 1,7 segundo, página de um site em 2,2 segundos e entrar em 1,1 segundo">

Medido em 28 de dezembro de 2026. O início pesa mais porque já busca as fotos dos primeiros sites da vitrine, que são longas para rolar dentro do cartão.

## O visual

<img src="docs/visual.webp" width="100%" alt="Ficha do visual: símbolo N com a inclinação de 34,6 graus, as cinco cores e as letras Tomorrow e Figtree">

A inclinação das faixas do N aparece na troca de telas do início e no brilho dos botões. Os cantos cortados também vêm dele. As cores ficam no começo de [`publico/css/loja.css`](publico/css/loja.css).

## Usar o template

Esta parte é para quem é da Nuvrix. Precisa do Node 22 ou mais novo.

```bash
git clone https://github.com/Nuvrix-Group/lps-demonstrativos.git
git clone https://github.com/Nuvrix-Group/Nuvrix-template-loja-virtual.git
cd Nuvrix-template-loja-virtual
npm ci
npm run empacotar
npm run abrir
```

A loja abre em `http://127.0.0.1:4452` com banco, e-mail e pagamento de teste. O e-mail de confirmação cai em `/_teste/correio` e nenhum dinheiro sai. O `empacotar` monta os ZIPs a partir das LPs; eles ficam na pasta `cofre` e não vão para o GitHub.

### Onde mexer

| Para trocar | Mexa em |
|---|---|
| Produtos à venda | `conteudo/sites.json` e a tabela `produtos` em `netlify/database/migrations` |
| Fotos dos produtos | `publico/img/sites` |
| Cores e letras | o começo de `publico/css/loja.css` |
| Textos e páginas | `scripts/montar.mjs` |
| Licença de quem compra | `conteudo/licenca.txt` e `conteudo/licenca-de-compra.txt` |

Um produto é um item assim:

```json
{
  "id": "joias",
  "ramo": "Joias",
  "nome": "LP Joias",
  "cor": "#EDF0F4",
  "tres": false,
  "fotos": "unsplash",
  "resumo": "Anéis, alianças, brincos, colares e pulseiras sobre azul de safira.",
  "tem": ["Vitrine com 12 peças"],
  "busca": "joalheria anel alianca brinco colar"
}
```

### Comandos

| Comando | O que faz |
|---|---|
| `npm run abrir` | Abre a loja no computador |
| `npm run montar` | Refaz as páginas depois de mudar conteúdo ou texto |
| `npm run empacotar` | Refaz os ZIPs e as páginas quando uma LP muda |
| `npm run teste` | Roda os 46 testes |
| `npm run vitrine -- pasta` | Monta a versão que roda no GitHub Pages |

### Pastas

```text
conteudo/    produtos, licenças e aviso de privacidade
docs/        diagramas e imagens deste README
netlify/     entrada do servidor e criação do banco
publico/     as páginas prontas, com estilo, script e imagens
scripts/     o que monta páginas, ZIPs e gráficos
servidor/    conta, compra, aviso da Stripe e download
testes/      os testes e a loja de teste
```

## Ligar as vendas

1. **Netlify.** Crie o projeto. O banco nasce na primeira publicação. Os ZIPs não estão neste repositório, então publique do computador, com a pasta `cofre` cheia, ou a partir de um repositório privado que tenha os ZIPs.
2. **Contas.** Ligue o Identity, com cadastro aberto e confirmação por e-mail obrigatória.
3. **Stripe.** Ligue cartão e Pix e gere uma chave restrita, com escrita só em Checkout Sessions.
4. **Aviso de pagamento.** Na Stripe, crie um webhook para `https://ENDERECO-DA-LOJA/api/stripe` com os eventos `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded`, `charge.dispute.created` e `charge.dispute.closed`.
5. **Chaves.** Ponha `STRIPE_SECRET_KEY` e `STRIPE_WEBHOOK_SECRET` nas variáveis do projeto na Netlify. Nunca no código nem em mensagem.
6. **Preços.** No banco, em centavos. Sem preço, a loja mostra R$ 00,00 e recusa a compra.

   ```sql
   update produtos set preco_centavos = 0, a_venda = true where id = 'joias';
   ```

   O zero do exemplo é de propósito: o banco só aceita quando você põe o preço.
7. **Dados da empresa.** A lei pede nome, CNPJ ou CPF, endereço e contato na loja.

Comece no modo de teste da Stripe. Troque pelas chaves de verdade só depois de uma compra de teste dar certo.

## Licença

© 2026 Nuvrix Group. Todos os direitos reservados. Este código não é aberto.

| | Quem é da Nuvrix | Quem não é |
|---|:---:|:---:|
| Usar em trabalho da Nuvrix | pode | não pode |
| Modificar o template | pode, em trabalho da Nuvrix | não pode |
| Copiar o código ou as páginas | pode, em trabalho da Nuvrix | não pode |
| Imitar o estilo, as cores ou as animações | não se aplica | não pode |
| Vender ou passar adiante | só com autorização por escrito | não pode |

O texto completo está na [LICENSE](LICENSE). Pedidos de autorização: nuvrixgroup.contato@gmail.com
