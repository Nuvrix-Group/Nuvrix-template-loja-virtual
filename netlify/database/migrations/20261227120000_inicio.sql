-- © 2026 Nuvrix Group. Uso reservado: veja a LICENSE.
-- Banco da loja. Dinheiro sempre em centavos inteiros. As regras que não podem falhar ficam aqui, não só no código.

create table clientes (
  id uuid primary key,                          -- o mesmo id da conta no Netlify Identity
  email text,                                   -- vazio quando a pessoa pede para apagar os dados
  criado_em timestamptz not null default now()
);
create unique index clientes_email on clientes (lower(email));

create table produtos (
  id text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  nome text not null,
  preco_centavos integer check (preco_centavos between 100 and 10000000),
  a_venda boolean not null default false,
  arquivo text not null unique check (arquivo ~ '^[a-z0-9.-]{3,80}[.]zip$'),
  check (not a_venda or preco_centavos is not null)
);

create table pedidos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references clientes,
  produto_id text not null references produtos,
  valor_centavos integer not null check (valor_centavos > 0),
  situacao text not null default 'aguardando'
    check (situacao in ('aguardando', 'processando', 'pago', 'expirado', 'falhou', 'reembolsado', 'contestado')),
  stripe_sessao text unique,
  stripe_pagamento text unique,
  criado_em timestamptz not null default now(),
  pago_em timestamptz,
  unique (id, cliente_id, produto_id),
  check (situacao <> 'pago' or (pago_em is not null and stripe_sessao is not null))
);
-- dois cliques em Comprar não viram duas cobranças
create unique index pedidos_um_aberto on pedidos (cliente_id, produto_id) where situacao in ('aguardando', 'processando');
create index pedidos_cliente on pedidos (cliente_id, criado_em desc);

create table liberacoes (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null unique,
  cliente_id uuid not null,
  produto_id text not null,
  ativa boolean not null default true,
  liberado_em timestamptz not null default now(),
  -- a liberação é sempre do mesmo cliente e do mesmo site do pedido
  foreign key (pedido_id, cliente_id, produto_id) references pedidos (id, cliente_id, produto_id)
);
create unique index liberacoes_uma_ativa on liberacoes (cliente_id, produto_id) where ativa;

create table downloads (
  id bigint generated always as identity primary key,
  liberacao_id uuid not null references liberacoes,
  baixado_em timestamptz not null default now()
);
create index downloads_liberacao on downloads (liberacao_id, baixado_em desc);

-- cada aviso da Stripe entra uma vez só: repetido não libera de novo
create table avisos_stripe (
  id text primary key,
  pedido_id uuid references pedidos,
  tipo text not null,
  resultado text not null,
  recebido_em timestamptz not null default now()
);

-- freio de tentativas. A chave é embaralhada: não dá para ler o e-mail nem o endereço de internet
create table tentativas (
  chave text primary key,
  quantas integer not null,
  ate timestamptz not null
);
create index tentativas_ate on tentativas (ate);

insert into produtos (id, nome, arquivo) values
  ('calcados', 'LP Calçados', 'lp-calcados.zip'),
  ('salao-de-beleza', 'LP Salão de Beleza', 'lp-salao-de-beleza.zip'),
  ('celulares', 'LP Celulares', 'lp-celulares.zip'),
  ('joias', 'LP Joias', 'lp-joias.zip'),
  ('suplementos', 'LP Suplementos', 'lp-suplementos.zip'),
  ('acai', 'LP Açaí', 'lp-acai.zip'),
  ('beleza', 'LP Beleza', 'lp-beleza.zip'),
  ('farmacia', 'LP Farmácia', 'lp-farmacia.zip'),
  ('pet-shop', 'LP Pet Shop', 'lp-pet-shop.zip');
