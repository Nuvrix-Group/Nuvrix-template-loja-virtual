# Para ligar as vendas

Faça tudo com a Stripe no modo de teste. As chaves de verdade só entram no último passo.

1. Crie o projeto na Netlify. O banco nasce na primeira publicação. Os ZIPs ficam na pasta `cofre`, que não vai para o GitHub, então publique do seu computador com ela cheia ou de um repositório privado que tenha os ZIPs.
2. Ligue o Identity, com cadastro aberto e confirmação por e-mail.
3. Na Stripe, ative cartão e Pix e crie uma chave restrita que só possa escrever em Checkout Sessions.
4. Crie também um webhook, que é o aviso de pagamento, para `https://ENDERECO-DA-LOJA/api/stripe`, com estes eventos:

   ```text
   checkout.session.completed
   checkout.session.async_payment_succeeded
   checkout.session.async_payment_failed
   checkout.session.expired
   charge.refunded
   charge.dispute.created
   charge.dispute.closed
   ```

5. Nas variáveis do projeto na Netlify, ponha a chave em `STRIPE_SECRET_KEY` e o segredo do webhook em `STRIPE_WEBHOOK_SECRET`. Nenhum dos dois vai no código nem por mensagem.
6. Ponha o preço de cada site no banco, em centavos, no lugar do zero:

   ```sql
   update produtos
   set preco_centavos = 0, a_venda = true
   where id = 'joias';
   ```

   O banco não aceita menos de 100, que é R$ 1,00. Enquanto não tiver preço, a loja mostra R$ 00,00 e não deixa comprar.
7. Ponha no rodapé, em `scripts/montar.mjs`, o nome da empresa, o CNPJ ou CPF, o endereço e o contato. A lei pede isso em loja online. Depois rode `npm run montar` e publique de novo.
8. Com a loja no ar, crie uma conta, confirme o e-mail, compre, baixe, devolva o dinheiro e tente abrir a compra com outra conta.
9. Se deu tudo certo, repita os passos 3, 4 e 5 fora do modo de teste e publique de novo.
