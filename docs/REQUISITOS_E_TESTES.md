# Requisitos atendidos e roteiro de validação

Este documento relaciona o MVP implementado aos assuntos apresentados nas aulas 2, 3 e 4 do Projeto Integrador Extensionista II.

## Aula 2 — estrutura e planejamento

- Frontend separado da API Express.
- Projeto versionável com Git e preparado para publicação no GitHub.
- Organização em `src/` para interface e `server/` para regras, validações e acesso ao banco.
- Modelo de dados com usuários, doadores, categorias, itens, doações e itens da doação.

## Aula 3 — banco de dados e integração

- Banco MySQL/MariaDB configurado por variáveis de ambiente.
- `database/schema.sql` cria o banco e as tabelas.
- `database/seed.sql` insere dados iniciais para demonstração.
- API consulta e grava informações no banco.
- Frontend consome a API usando JSON e o proxy `/api`.
- Cadastro, consulta, edição, busca e inativação de doadores.
- Cadastro de categorias e itens.
- Registro de doações com vários itens e quantidades.
- Consulta do histórico e detalhes das doações.

## Aula 4 — autenticação e autorização

- Login por e-mail e senha.
- Senhas armazenadas como hash bcrypt.
- JWT com validade padrão de oito horas.
- Middleware valida o token nas rotas protegidas.
- Rotas públicas: `GET /api/health` e `POST /api/auth/login`.
- Rotas protegidas retornam `401` sem token válido.
- Controle de permissões por perfil: `admin`, `gerente` e `voluntario`.
- Token e usuário ficam no `localStorage` do navegador; ao expirar, o usuário precisa entrar novamente.

## Roteiro de testes manuais

1. Abrir `http://localhost:3000/api/health` e conferir `status: ok` e `database: connected`.
2. Abrir `http://localhost:5173` e entrar com `voluntario@exemplo.com` / `conectadoa123`.
3. Na área Doadores, cadastrar um doador com CPF válido.
4. Tentar cadastrar um CPF inválido e conferir a mensagem de validação.
5. Pesquisar o doador pelo nome ou CPF e editar seus dados.
6. Sair e entrar como gerente: `gerente@exemplo.com` / `gerente123`.
7. Como gerente, cadastrar uma categoria e um item; depois inativar um item.
8. Como voluntário, registrar uma doação com um doador e mais de um item.
9. Conferir a doação no histórico e abrir seus detalhes.
10. Fazer uma chamada protegida sem o cabeçalho `Authorization` e conferir a resposta HTTP `401`.
11. Conferir no banco que as tabelas receberam os registros e que a senha de cada usuário está armazenada como hash.

## Pontos para validar no ambiente local

- A conexão com o MySQL/MariaDB depende dos dados reais preenchidos no `.env`.
- Os comandos de instalação e execução dependem do Node.js, pnpm e Vite+ instalados na máquina.
- A interface e as rotas foram revisadas estaticamente; a validação final integrada depende de executar os serviços com o banco local configurado.
