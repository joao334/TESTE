# Husky Confeiteiro Suite

Sistema empresarial completo, elegante e funcional para controle geral de uma empresa.

## Módulos incluídos

- Dashboard Executivo
- Caixa / PDV
- Pedidos
- Produtos & Serviços
- Estoque
- Precificação
- Financeiro
- CRM Clientes
- Fornecedores
- Compras
- Marketing
- Instagram & Posts
- Equipe / RH
- Projetos & Tarefas
- Relatórios BI
- Configurações

## Tecnologias usadas

- HTML
- CSS
- JavaScript
- Node.js
- JSON
- SQL
- TypeScript

## Abrir sem terminal

Clique duas vezes no arquivo:

```text
index.html
```

Nesse modo, os dados ficam salvos no navegador.

## Abrir com Node.js

No terminal dentro da pasta:

```bash
node server.js
```

Depois abra no navegador:

```text
http://localhost:3000
```

Nesse modo, os dados são salvos em:

```text
data/db.json
```

## Evolução futura

O arquivo `schema.sql` permite migrar para Supabase/PostgreSQL, com estrutura para multiusuário e empresa real.


## Atualização — Relatórios completos

O módulo **Relatórios BI** agora inclui:

- Filtro por período;
- Faturamento bruto;
- Despesas operacionais;
- Compras e fornecedores;
- Gastos totais;
- Lucro líquido estimado;
- Retirada pessoal automática de 50%;
- Reinvestimento automático de 50%;
- Ticket médio;
- Ponto de equilíbrio;
- Meta mensal e valor restante para bater meta;
- DRE simplificada;
- Vendas por canal;
- Formas de pagamento;
- Produtos com faturamento, custo e lucro bruto;
- Gastos por categoria;
- Marketing e ROI;
- Operação geral;
- Plano de reinvestimento sugerido;
- Exportação CSV do relatório.


## Atualização — Login e app do cliente

Esta versão inclui:

### Login administrativo

Acesso padrão:

```text
E-mail: admin@empresa.com
Senha: admin123
```

### App do cliente

Arquivo:

```text
cliente.html
```

O cliente consegue:

- ver produtos ativos;
- adicionar ao carrinho;
- informar nome, telefone e endereço;
- escolher retirada/entrega;
- escolher forma de pagamento;
- enviar pedido.

### Atualização em tempo real

Rodando com Node.js:

```bash
node server.js
```

O pedido feito em `cliente.html` entra em:

```text
Pedidos > Aguardando pagamento
```

O painel administrativo atualiza automaticamente a cada poucos segundos.

Esta é uma simulação funcional de tempo real com Node.js + JSON. A evolução profissional é trocar por Supabase Realtime.


## Atualização — Som de pedidos e temas de cores

### Som de novo pedido

Quando o cliente fizer um pedido pelo `cliente.html`, o painel administrativo toca um som curto e elegante.

Para funcionar melhor, acesse o painel, faça login e mantenha a aba aberta. O botão **Som: ligado/desligado** fica no topo.

### Temas de cores

Foram adicionados temas visuais em:

```text
Configurações > Temas de cores
```

Temas disponíveis:

- Executive
- Clean
- Rust
- Dark

Depois podemos personalizar as cores finais com base na identidade visual desejada.


## Atualização — Identidade Husky Confeiteiro

Esta versão foi personalizada com a identidade da Husky:

### Paleta aplicada

- Azul principal: `#3b6da6`
- Azul apoio: `#577fac`
- Bege: `#edd8ab`
- Branco/off-white: `#f5f5f0`
- Marrom kraft: `#5f442e`

### Personalizações

- Nome do sistema alterado para **Husky Confeiteiro Suite**;
- Login personalizado;
- Tema padrão **Husky**;
- Tema **Kraft** adicionado;
- App do cliente com textos da Husky;
- Produtos reais da Husky:
  - Lambe Lambe Brigadeiro;
  - Abana Rabo;
  - Uivo de Prestígio;
  - Pata Crocante;
- Dados financeiros, posts, campanhas e tarefas adaptados para confeitaria;
- Elementos visuais com husky, confeitaria e patinhas.

### Login padrão

```text
E-mail: admin@husky.com
Senha: husky123
```

O login antigo `admin@empresa.com / admin123` continua funcionando como reserva.


## Atualização — Cliente Plus

O app do cliente foi melhorado com:

- Perfil do cliente;
- Salvamento de nome, telefone e endereço no navegador;
- Área **Meus pedidos**;
- Acompanhamento de status:
  - Aguardando pagamento;
  - Em produção;
  - Separação;
  - Saiu para entrega;
  - Entregue;
- Atualização automática dos pedidos;
- Nova rota `GET /api/client-orders?phone=...`;
- Imagens SVG da Husky e dos bolos;
- Pattern de patinhas;
- Visual mais personalizado para a Husky Confeiteiro.

### Observação sobre imagens reais

A pasta `assets/` contém imagens SVG temporárias. Para usar o mascote 3D real da Husky, substitua:

```text
assets/husky-logo.svg
```

E, para fotos reais dos bolos, substitua:

```text
assets/bolo-brigadeiro.svg
assets/bolo-maracuja.svg
assets/bolo-prestigio.svg
assets/bolo-oreo.svg
```

Mantendo os mesmos nomes, o sistema atualiza automaticamente.


## Versão corrigida para Vercel

Esta versão corrige o erro:

```text
This Serverless Function has crashed
FUNCTION_INVOCATION_FAILED
```

O erro acontecia porque o sistema anterior usava `server.js` como servidor local contínuo. Isso funciona no computador, mas não é o formato correto para o Vercel.

Agora o projeto tem:

```text
api/data.js
api/client-order.js
api/client-orders.js
vercel.json
supabase-schema.sql
```

### Como publicar no Vercel

1. Suba esta pasta para o GitHub ou arraste para o Vercel.
2. A página principal será:
   `/index.html`
3. O app do cliente será:
   `/cliente.html`

### Para pedidos funcionarem online de verdade

Configure o Supabase e adicione no Vercel as variáveis:

```text
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
```

Depois rode o SQL do arquivo:

```text
supabase-schema.sql
```

no Supabase SQL Editor.

Sem Supabase, a página abre e não quebra, mas os pedidos ficam em modo demonstração.


## Correção do Vercel — Runtime

Foi removida a configuração:

```json
"functions": {
  "api/*.js": {
    "runtime": "nodejs20.x"
  }
}
```

O Vercel detecta automaticamente as funções dentro da pasta `/api`.
Essa alteração corrige o erro:

```text
Function Runtimes must have a valid version
```


## Versão Vercel Static — sem Serverless Function

Esta versão remove totalmente a pasta `/api`.

Isso evita o erro:

```text
This Serverless Function has crashed
500 INTERNAL_SERVER_ERROR
FUNCTION_INVOCATION_FAILED
```

### Como publicar

Suba esta pasta no Vercel normalmente.

Links:

```text
/
```

```text
/cliente.html
```

ou

```text
/cliente
```

### Importante

Esta versão é para o sistema **abrir no Vercel sem quebrar**.

Ela fica em modo demonstração/local. Para pedidos de clientes aparecerem online no painel em tempo real, o próximo passo é ligar o Supabase direto no navegador usando:

```text
husky-config.js
```

A próxima versão pode ser Supabase Direct, sem Serverless Function, para evitar esses erros no Vercel.
