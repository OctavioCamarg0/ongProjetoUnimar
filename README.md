# ONG Projeto Unimar

Projeto desenvolvido para a Atividade 1 de Projeto Integrador Extensionista II.

## Tecnologias utilizadas

- Vite+
- JavaScript
- Node.js
- Express
- Git

## Instalação

Execute:

```bash
pnpm install
```

Crie um arquivo `.env` na raiz do projeto com:

```env
PORT=3000
```

## Como executar

Abra dois terminais.

Terminal 1 - API:

```bash
pnpm api
```

Terminal 2 - Aplicação:

```bash
pnpm dev
```

Acesse: http://localhost:5173

## API

Rota: GET /api/health

Resposta esperada:

```json
{
  "status": "ok",
  "timestamp": "data e hora"
}
```

## Variáveis de ambiente

O arquivo `.env` não deve ser publicado no GitHub. Utilize `.env.example` como referência.
