# GanhaCLT | Gerador de Curriculo A4

Aplicacao para criar curriculos editaveis em uma folha A4, com conta de usuario, templates, paletas prontas, preview em tempo real e exportacao em PDF.

## Stack

- React + TypeScript + Vite
- Tailwind CSS + componentes locais
- API Node/Express
- PostgreSQL
- Docker Compose para rodar tudo localmente

## Rodar localmente com Docker Desktop

Esse e o caminho recomendado para qualquer pessoa testar a aplicacao depois de clonar o repositorio.
Com o Docker Desktop aberto, basta entrar na pasta do projeto e rodar:

```bash
docker compose up --build -d
```

Depois abra:

```text
http://localhost:48917
```

Para conferir se a API respondeu:

```text
http://localhost:48917/api/health
```

Portas usadas por padrao:

- App: `48917`
- PostgreSQL local: `45432`

Essas portas foram escolhidas para evitar as mais comuns como `3000`, `5173`, `5432` e `8080`.

Para parar:

```bash
docker compose down
```

Para apagar tambem os dados locais do PostgreSQL:

```bash
docker compose down -v
```

Para acompanhar os logs:

```bash
docker compose logs -f app
```

## Variaveis de ambiente

Nao precisa criar `.env` para o fluxo padrao com Docker. O `docker-compose.yml` ja sobe a aplicacao com valores locais padrao.

Se quiser trocar portas, credenciais locais ou `JWT_SECRET`, use `.env.example` como base:

```bash
cp .env.example .env
```

No Docker local, o Compose ja possui valores padrao seguros para desenvolvimento. Em producao, sempre defina um `JWT_SECRET` forte e senhas proprias.

## Desenvolvimento sem Docker para o app

Se quiser rodar a API e o Vite direto na maquina:

```bash
pnpm install
cp .env.example .env
docker compose up -d postgres
pnpm dev:api
pnpm dev
```

Portas locais de desenvolvimento:

- Vite: `http://localhost:48673`
- API: `http://localhost:48787/api`
- PostgreSQL: `127.0.0.1:45432`

Sem `DATABASE_URL`, a API usa um arquivo local em `server/.data/db.json`. Isso e apenas para teste rapido.

## Deploy Hostinger/VPS

1. Configure as variaveis `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `JWT_SECRET`, `PORT` e `APP_PORT`.
2. Suba o stack:

```bash
docker compose -f docker-compose.vps.yml up -d --build
```

A API tambem serve a pasta `dist`, entao o mesmo processo Node atende o site e os endpoints `/api`.

## Testes

```bash
pnpm lint
pnpm test
pnpm build
pnpm e2e
```
