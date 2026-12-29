# Template de loja virtual da Nuvrix

<a href="https://nuvrix-group.github.io/Nuvrix-template-loja-virtual/"><img src="docs/capa.svg" width="100%" alt="Capa animada: os dez sites à venda passam um por um na tela do computador e do celular"></a>

Esta é a loja onde a Nuvrix vende os sites que já deixou prontos. A pessoa usa o site antes de comprar, cria uma conta, paga na Stripe e baixa o ZIP em Minhas compras. Ninguém da equipe precisa mandar arquivo.

O código também serve de base para outras lojas do grupo. Dá para trocar os produtos, as cores e os textos sem refazer a parte de conta e pagamento.

**[Abrir a loja](https://nuvrix-group.github.io/Nuvrix-template-loja-virtual/)** | [Usar o template](#usar-o-template) | [Segurança](SEGURANCA.md) | [Licença](LICENSE)

> [!IMPORTANT]
> Só membros da Nuvrix Group podem usar este template. Quem é de fora não pode copiar nem modificar o site ou o código, nem imitar o estilo e as cores. As regras completas estão na [LICENSE](LICENSE).

O link acima abre a versão do GitHub Pages. Nela dá para ver e usar os dez sites. O cadastro e a compra estão fechados, porque precisam de um servidor que ainda não foi ligado.

## As telas

<img src="docs/telas.webp" width="100%" alt="Quatro telas da loja: início no computador, início no celular, página de um site e vitrine com procura por ramo">

No início, os sites vão passando e a pessoa pode pausar ou escolher um. Logo abaixo fica a vitrine, com busca por ramo e um filtro que mostra só os sites com 3D.

Cada site tem a própria página. Ele abre ali dentro, no tamanho de computador ou de celular, junto do preço e da lista de arquivos que vêm no ZIP.

Para comprar, o cliente cria uma conta e confirma o e-mail. Depois do pagamento, Minhas compras mostra a situação do pedido e o botão de baixar. Quem esquece a senha pede um link para trocar.

## Membros e commits

<img src="https://github.com/Nuvrix-Group/Nuvrix-template-loja-virtual/raw/graficos/membros.svg" width="100%" alt="Gráfico dos membros da Nuvrix com os commits de cada um e de cada repositório público">

O gráfico soma os commits dos repositórios públicos da Nuvrix. Ele é refeito a cada envio para a `main` deste repositório e uma vez por dia, quando entram os commits dos outros.

Se você é do grupo e não aparece aqui, veja se o e-mail dos seus commits é o mesmo da sua conta no GitHub.

## Linguagens e serviços

<img src="https://github.com/Nuvrix-Group/Nuvrix-template-loja-virtual/raw/graficos/linguagens.svg" width="100%" alt="Gráfico das linguagens deste repositório: JavaScript, HTML, CSS e SQL">

As páginas são HTML, CSS e JavaScript puros, então não há framework para aprender antes de mexer. O resto se divide assim:

| Parte | Feita com |
|---|---|
| Servidor | Node, em Netlify Functions |
| Banco de dados | Postgres, no Netlify Database |
| Contas | Netlify Identity |
| Pagamento | Stripe Checkout, com cartão e Pix |
| Arquivos vendidos | Netlify Blobs, sem endereço público |
| Testes | `node --test`, com um Postgres na memória |

## Da escolha ao download

<p align="center"><img src="docs/1-fluxograma.png" width="640" alt="Fluxograma: a pessoa escolhe o site, entra na conta, paga na Stripe, a Stripe avisa a loja e o arquivo é liberado"></p>

Chegar à página de obrigado não libera o arquivo, já que qualquer pessoa pode digitar aquele endereço. O download só abre quando a Stripe avisa o servidor que o dinheiro entrou. Antes de liberar, a loja confere a assinatura do aviso, o pedido e o valor.

O pedido está sempre em uma destas sete situações:

<img src="docs/4-vida-do-pedido.png" width="100%" alt="As situações de um pedido: aguardando, processando, pago, expirado, falhou, contestado e reembolsado">

## Sistema e banco de dados

<img src="docs/2-diagrama-do-sistema.png" width="100%" alt="Diagrama do sistema: navegador, páginas, servidor, contas, banco de dados, cofre de arquivos e Stripe">

O banco tem sete tabelas e guarda algumas regras por conta própria, para que um erro no código não passe por cima delas. Um cliente só pode ter uma cobrança aberta por site, cada compra gera uma única liberação e nenhum preço fica abaixo de R$ 1,00.

<img src="docs/3-diagrama-do-banco.png" width="100%" alt="Diagrama do banco: clientes, tentativas, pedidos, produtos, liberações, downloads e avisos da Stripe">

## Segurança

<img src="docs/testes.webp" width="100%" alt="46 testes: 11 de pagamento, 9 de conta e senha, 7 de preço e pedido, 6 de pedido estranho, 5 de sessão, 4 de download e 4 de reembolso">

Os testes fazem o que um golpista tentaria: mudar o preço pelo navegador, mandar um aviso de pagamento falso, baixar a compra de outra pessoa. Para rodar todos, use `npm run teste`.

O preço sempre sai do banco, e o navegador só informa qual site foi escolhido. O cartão é digitado na página da Stripe e não passa pela loja. A sessão fica em um cookie que o JavaScript da página não consegue ler.

A cada download, a loja confere de novo se a compra é daquela conta. São até 10 downloads por dia em cada compra, e um reembolso total ou uma contestação fecha o acesso.

O arquivo [SEGURANCA.md](SEGURANCA.md) lista cada proteção e onde ela está no código.

## Velocidade

<img src="docs/velocidade.webp" width="100%" alt="Velocidade no celular com 4G lenta: início em 1,4 segundo, página de um site em 1,8 segundo e entrar em 0,8 segundo">

Medido em 28 de dezembro de 2026. O início é a página mais pesada porque já carrega as fotos dos primeiros cartões da vitrine, que são compridas e rolam dentro do cartão.

## Símbolo, cores e letras

<img src="docs/visual.webp" width="100%" alt="Ficha do visual: símbolo N com a inclinação de 34,6 graus, as cinco cores e as letras Tomorrow e Figtree">

As faixas do N têm 34,6° de inclinação. A troca de telas do início e o brilho dos botões usam o mesmo ângulo, e os cantos cortados seguem o desenho do símbolo. Para mudar as cores, edite o começo de [`publico/css/loja.css`](publico/css/loja.css).

## Usar o template

Você precisa do Git e do Node 22 ou mais novo. Baixe também o repositório das LPs, porque os ZIPs são montados a partir dele.

```bash
git clone https://github.com/Nuvrix-Group/lps-demonstrativos.git
git clone https://github.com/Nuvrix-Group/Nuvrix-template-loja-virtual.git
cd Nuvrix-template-loja-virtual
npm ci
npm run empacotar
npm run abrir
```

Depois do último comando, abra `http://127.0.0.1:4452`. Banco, e-mail e pagamento são de teste, então você pode fazer uma compra inteira sem gastar nada. O e-mail de confirmação aparece em `/_teste/correio`.

Os ZIPs ficam na pasta `cofre` e não vão para o GitHub.

### Onde mexer

| Para mudar | Edite |
|---|---|
| Produtos à venda | `conteudo/sites.json`, mais uma migração nova em `netlify/database/migrations` |
| Fotos dos produtos | `publico/img/sites` |
| Cores e letras | o começo de `publico/css/loja.css` |
| Textos e páginas | `scripts/montar.mjs` |
| Licença de quem compra | `conteudo/licenca.txt` e `conteudo/licenca-de-compra.txt` |

Cada produto é um item do `sites.json`. O campo `tres` diz se o site tem 3D, e `busca` guarda outras palavras que levam até ele:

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
| `npm run montar` | Refaz as páginas; rode depois de mudar conteúdo ou texto |
| `npm run empacotar` | Refaz os ZIPs e as páginas; rode quando uma LP mudar |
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

1. Crie o projeto na Netlify. O banco nasce na primeira publicação. Como os ZIPs não estão neste repositório, publique do computador com a pasta `cofre` cheia ou use um repositório privado que tenha os ZIPs.
2. Ligue o Identity com cadastro aberto e confirmação por e-mail obrigatória.
3. Na Stripe, ative cartão e Pix e gere uma chave restrita que só possa escrever em Checkout Sessions.
4. Ainda na Stripe, crie um webhook, que é o aviso de pagamento, para `https://ENDERECO-DA-LOJA/api/stripe` com estes eventos:

   ```text
   checkout.session.completed
   checkout.session.async_payment_succeeded
   checkout.session.async_payment_failed
   checkout.session.expired
   charge.refunded
   charge.dispute.created
   charge.dispute.closed
   ```

5. Guarde `STRIPE_SECRET_KEY` e `STRIPE_WEBHOOK_SECRET` nas variáveis do projeto na Netlify. Não ponha essas chaves no código nem mande por mensagem.
6. Ponha o preço de cada site no banco, em centavos. Enquanto não houver preço, a loja mostra R$ 00,00 e recusa a compra.

   ```sql
   update produtos set preco_centavos = 0, a_venda = true where id = 'joias';
   ```

   Troque o zero pelo preço. O banco recusa qualquer valor abaixo de 100, que é R$ 1,00.
7. Ponha no rodapé, em `scripts/montar.mjs`, o nome da empresa, o CNPJ ou CPF, o endereço e o contato. A lei exige esses dados em loja online.

Faça tudo primeiro no modo de teste da Stripe e troque pelas chaves de verdade quando uma compra de teste funcionar.

## Licença

© 2026 Nuvrix Group. Todos os direitos reservados. O código está visível no GitHub, mas não é aberto.

| | Quem é da Nuvrix | Quem não é |
|---|:---:|:---:|
| Usar em trabalho da Nuvrix | pode | não pode |
| Modificar o template | pode, em trabalho da Nuvrix | não pode |
| Copiar o código ou as páginas | pode, em trabalho da Nuvrix | não pode |
| Imitar o estilo, as cores ou as animações | não se aplica | não pode |
| Vender ou passar adiante | só com autorização por escrito | não pode |

O texto completo está na [LICENSE](LICENSE). Para pedir autorização, escreva para nuvrixgroup.contato@gmail.com.
