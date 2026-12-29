# Segurança da loja

O que protege cada parte e onde está no código.

| Risco | O que a loja faz | Onde |
|---|---|---|
| Mudar o preço no navegador | O navegador só manda o nome do site. O preço sai do banco e é conferido de novo quando a Stripe avisa | `servidor/loja.mjs`, `servidor/avisos.mjs` |
| Fingir que pagou | Só o aviso assinado pela Stripe libera. A página de obrigado não libera nada | `servidor/avisos.mjs` |
| Aviso repetido | Cada aviso entra uma vez no banco | tabela `avisos_stripe` |
| Baixar a compra de outra pessoa | O dono faz parte da busca. Compra de outro responde igual a compra que não existe | `servidor/loja.mjs` |
| Pegar o ZIP direto | Os ZIPs ficam no Netlify Blobs, sem endereço público | `scripts/cofre.mjs` |
| Passar o link do ZIP adiante | O download pede a conta e para em 10 por dia | tabela `downloads` |
| Roubar a sessão | Cookie que a página não lê, só em HTTPS | `servidor/conta.mjs` |
| Adivinhar senha | Limite de tentativas por e-mail e por endereço, e senha de 12 ou mais | `servidor/banco.mjs`, `servidor/conta.mjs` |
| Descobrir quem tem conta | A resposta é a mesma com ou sem conta | `servidor/conta.mjs` |
| Outro site agir pela pessoa | Só aceita pedido vindo da própria loja | `servidor/http.mjs` |
| Código estranho na página | A política de conteúdo barra script e estilo de fora, e a loja não monta HTML com texto | `publico/_headers` |
| Comando no meio do texto (SQL) | Todo valor vai separado do comando | `servidor/` |
| Reembolso ou contestação | O download fecha sozinho | `servidor/avisos.mjs` |

O número do cartão nunca passa pela loja. A senha passa pelo servidor e vai para o Netlify Identity, sem ser gravada nem registrada.

## O que os testes não provam

Os testes usam um Postgres de verdade na memória, mas a Stripe e o Identity são imitações. Antes de vender, repetir no ar, em modo de teste: criar conta, confirmar, pagar, baixar, reembolsar e tentar abrir a compra com outra conta.

Quem estiver com a sessão aberta quando a senha for trocada ainda entra por até uma hora, que é a validade do passe do Identity.

## Rotina

- `npm audit` todo mês e antes de publicar.
- Verificação em duas etapas na Stripe, na Netlify, no GitHub e no e-mail da Nuvrix.
- Se uma chave vazar: gerar outra na Stripe, trocar na Netlify e apagar a antiga.
