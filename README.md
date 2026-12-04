# Projeto Social — Gestão de Doações

**Projeto Integrador Extensionista II — Unimar**

Sistema web acadêmico para gerenciamento de doadores, categorias, itens recebidos e doações. A aplicação utiliza frontend separado de uma API REST, banco de dados MySQL/MariaDB e autenticação JWT.

## Funcionalidades implementadas

- Login por e-mail e senha com autenticação JWT.
- Senhas armazenadas com hash bcrypt.
- Middleware para proteção de rotas.
- Perfis de acesso: administrador, gerente e voluntário.
- Cadastro, consulta, edição, busca e filtro de doadores.
- Validação de CPF e e-mail.
- Cadastro e gerenciamento de categorias e itens.
- Registro de doações com múltiplos itens e quantidades.
- Histórico e detalhes das doações.
- Dashboard com indicadores.
- Relatórios e controle de permissões.
- Interface responsiva.
- Comunicação entre frontend e backend por requisições HTTP utilizando JSON.

## Tecnologias utilizadas

- Vite+ / Vite e JavaScript — frontend.
- Node.js e Express — API REST.
- MySQL/MariaDB — banco de dados.
- mysql2 — conexão com o banco.
- bcryptjs — hash de senhas.
- jsonwebtoken — autenticação JWT.
- Git e GitHub — versionamento.

## Estrutura do projeto

```text
ongProjetoUnimar/
├── database/
│   ├── schema.sql
│   └── seed.sql
├── server/
│   ├── middleware/
│   ├── routes/
│   ├── scripts/
│   │   └── seed-demo-user.js
│   ├── db.js
│   ├── index.js
│   └── utils.js
├── src/
│   ├── main.js
│   └── style.css
├── public/
├── .env.example
├── index.html
├── package.json
└── vite.config.ts
```

## Requisitos para execução

- Node.js instalado.
- pnpm instalado.
- MySQL ou MariaDB em execução.
- MySQL Workbench ou outro cliente de gerenciamento SQL.

## 1. Clonar o projeto

```bash
git clone https://github.com/OctavioCamarg0/ongProjetoUnimar.git
cd ongProjetoUnimar
```

Instale as dependências:

```bash
pnpm install
```

## 2. Configurar o banco de dados

Abra o MySQL Workbench e execute os arquivos SQL nesta ordem:

**Primeiro: `database/schema.sql`**

Cria o banco `ong_projeto_unimar` e as tabelas:

- users
- donors
- categories
- items
- donations
- donation_items

**Segundo: `database/seed.sql`**

Insere os dados iniciais:

- Categorias: Alimentos, Higiene, Roupas e Outros.
- Itens de demonstração.
- Doadores fictícios.
- Usuário administrador.

## 3. Configurar as variáveis de ambiente

Copie o arquivo `.env.example` para `.env`:

```powershell
Copy-Item .env.example .env
```

Configure as variáveis de acordo com seu ambiente:

```env
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=sua_senha
DB_NAME=ong_projeto_unimar
JWT_SECRET=sua_chave_aleatoria_com_pelo_menos_24_caracteres
JWT_EXPIRES_IN=8h
```

O arquivo `.env` contém informações privadas e não deve ser enviado ao GitHub.

## 4. Criar usuários de demonstração

O projeto possui dois mecanismos de criação de usuários.

**Administrador**

É criado pelo arquivo `database/seed.sql`, com perfil `admin`.

**Gerente e voluntário**

São criados pelo script:

```bash
pnpm db:seed
```

Esse comando executa `server/scripts/seed-demo-user.js` e cria ou atualiza os usuários de demonstração.

Credenciais:

| Perfil | E-mail | Senha |
|---|---|---|
| Administrador | admin@ong.com | Senha configurada no cadastro |
| Gerente | gerente@exemplo.com | gerente123 |
| Voluntário | voluntario@exemplo.com | conectadoa123 |

As senhas são armazenadas no banco utilizando hash bcrypt.

**Atenção:** executar novamente `pnpm db:seed` redefine as senhas dos usuários de demonstração.

## 5. Executar o sistema

Abra dois terminais na pasta do projeto.

**Terminal 1 — API:**

```bash
pnpm api
```

A API será iniciada em:

`http://localhost:3000`

**Terminal 2 — Frontend:**

```bash
pnpm dev
```

Acesse no navegador:

`http://localhost:5173`

O frontend se comunica com a API por meio do proxy `/api` configurado no Vite.

## 6. Principais rotas da API

As rotas `/api/health` e `/api/auth/login` são públicas. As demais exigem autenticação.

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/health` | Verifica API e conexão com o banco |
| POST | `/api/auth/login` | Realiza autenticação |
| GET | `/api/auth/me` | Consulta usuário autenticado |
| GET / POST | `/api/donors` | Lista e cadastra doadores |
| GET / PUT | `/api/donors/:id` | Consulta e atualiza doador |
| PATCH | `/api/donors/:id/status` | Ativa ou inativa doador |
| GET / POST | `/api/categories` | Lista e cadastra categorias |
| GET / POST | `/api/items` | Lista e cadastra itens |
| PATCH | `/api/items/:id/status` | Ativa ou inativa item |
| GET / POST | `/api/donations` | Lista e registra doações |
| GET | `/api/donations/:id` | Consulta detalhes da doação |
| PATCH | `/api/donations/:id/status` | Atualiza status da doação |
| GET | `/api/reports/summary` | Consulta indicadores do sistema |

As requisições protegidas utilizam o cabeçalho:

```http
Authorization: Bearer <token>
```

## 7. Modelo de dados

O banco de dados possui seis entidades principais:

- **Users:** usuários do sistema.
- **Donors:** doadores cadastrados.
- **Categories:** categorias dos itens.
- **Items:** itens recebidos.
- **Donations:** registros das doações.
- **Donation_items:** relacionamento entre doações e itens.

Relacionamentos:

- Um doador pode realizar várias doações (1:N).
- Uma doação pode possuir vários itens (N:N).
- Uma categoria pode classificar vários itens (1:N).
- Um usuário pode registrar várias doações (1:N).

## 8. Segurança e validações

- Senhas armazenadas com hash bcrypt.
- Autenticação por JWT com validade configurável.
- Middleware de proteção das rotas.
- Controle de permissões por perfil.
- Validação de CPF no backend.
- Validação de e-mail.
- Consultas parametrizadas ao banco de dados.
- Respostas de erro para operações não autorizadas.

## Observações

Este é um projeto acadêmico desenvolvido para fins educacionais no Projeto Integrador Extensionista II da Unimar.

Os dados utilizados para demonstração são fictícios. Para utilização em ambiente real, recomenda-se configurar credenciais fortes, HTTPS e políticas adequadas de privacidade e segurança.
