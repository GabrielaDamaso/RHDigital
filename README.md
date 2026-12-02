# RH Digital

[![CI](https://github.com/GabrielaDamaso/RHDigital/actions/workflows/ci.yml/badge.svg)](https://github.com/GabrielaDamaso/RHDigital/actions/workflows/ci.yml)
[![Testes](https://img.shields.io/github/actions/workflow/status/GabrielaDamaso/RHDigital/ci.yml?branch=main&label=testes)](https://github.com/GabrielaDamaso/RHDigital/actions/workflows/ci.yml)
[![Licença](https://img.shields.io/github/license/GabrielaDamaso/RHDigital)](LICENSE)
[![Produção](https://img.shields.io/website?url=https%3A%2F%2Frhdigital-production.up.railway.app)](https://rhdigital-production.up.railway.app)

MVP acadêmico de uma plataforma digital para Gestão de Pessoas, com uma landing page pública, um portal de RH e um **Assistente de RH com IA (Gemini)** que responde dúvidas usando os dados do próprio servidor.

- Produção: [rhdigital-production.up.railway.app](https://rhdigital-production.up.railway.app)
- Vídeo de apresentação do trabalho: [assista no YouTube](https://youtu.be/Z5mM4ngGwQs)
- PRD do assistente: [`docs/PRD_ASSISTENTE.md`](docs/PRD_ASSISTENTE.md) · registro de implementação: [`docAtv/REGISTRO.md`](docAtv/REGISTRO.md)

## Requisitos

- Node.js 22 ou superior
- npm 10 ou superior

## Instalação

Na raiz do projeto, instale as dependências de cada aplicação:

```bash
npm install --prefix backend
npm install --prefix frontend
```

Crie o arquivo de ambiente do backend a partir do exemplo. No PowerShell:

```powershell
Copy-Item backend/.env.example backend/.env
```

No macOS ou Linux:

```bash
cp backend/.env.example backend/.env
```

Para ativar o assistente, preencha `GEMINI_API_KEY` no `backend/.env` (chave gratuita em <https://aistudio.google.com/apikey>). Sem chave, o restante do sistema funciona e o assistente avisa que não está configurado.

O frontend chama `/api`. No desenvolvimento, o Vite repassa essas chamadas para `http://localhost:3333` (proxy). Para apontar para outra API, crie `frontend/.env` com `VITE_API_URL`.

### Variáveis do backend

| Variável | Padrão | Uso |
|---|---|---|
| `GEMINI_API_KEY` | vazio | Chave da API do Gemini |
| `GEMINI_MODEL` | `gemini-3.5-flash` | Modelo usado pelo assistente |
| `JWT_SECRET` | `dev-secret-change-me` | Assinatura dos tokens; **obrigatório trocar em produção** |
| `DATABASE_FILE` | `./data/rh-digital.db` | Arquivo SQLite (`:memory:` nos testes) |
| `PORT` | `3333` | Porta da API |
| `CORS_ORIGIN` | `http://localhost:5173` | Origem liberada no CORS |
| `NODE_ENV` | `development` | Em `production`, o backend também serve o frontend |
| `FRONTEND_DIST` | `../frontend/dist` | Build do React servido em produção |

## Desenvolvimento

Na raiz do projeto, execute:

```bash
npm run dev
```

Esse comando inicia o backend e o frontend juntos. Encerre os dois processos com `Ctrl+C`.

- Landing page: <http://localhost:5173/>
- Portal de RH: <http://localhost:5173/portal>
- Assistente IA: <http://localhost:5173/assistente>
- API: <http://localhost:3333/api>
- Health check: <http://localhost:3333/api/health>
- Swagger UI: <http://localhost:3333/api/docs>
- OpenAPI JSON: <http://localhost:3333/api/docs/openapi.json>

Também é possível iniciar cada parte separadamente com `npm run dev:backend` ou `npm run dev:frontend`.

## Primeiro acesso

No primeiro início, o backend cria o usuário de demonstração:

- E-mail: `gabriela@rhdigital.local`
- Senha: `123456`

Essas credenciais são para uso acadêmico.

## Assistente com IA

Página **Assistente IA** no portal. A pessoa pergunta (ex.: "Qual o status das minhas férias?") e o backend monta o prompt com:

1. instruções de sistema (responder só sobre RH, não inventar dados, ignorar tentativas de mudar as regras);
2. o nome e as solicitações de férias **do usuário logado** (dados de outros usuários nunca entram);
3. as políticas de RH em [`backend/src/assistant/policies.ts`](backend/src/assistant/policies.ts).

A resposta do Gemini é salva no SQLite (histórico) e exibida no chat. Limite de 10 perguntas por minuto por usuário.

```text
Navegador ──► Express /api/assistente/perguntar ──► promptBuilder ──► geminiClient ──► Gemini
                    │                                  ▲
                    └──► SQLite (histórico) ◄──────────┘ (férias do usuário)
```

## Testes

```bash
npm test                 # na raiz (backend + frontend) ou em cada pasta
npm run test:coverage    # relatório em backend/coverage/index.html (mínimo exigido: 70%)
```

- Vitest + Supertest, banco SQLite em memória por arquivo de teste.
- **A IA é sempre mockada** (`vi.mock` do cliente Gemini e do SDK `@google/genai`). Os testes não precisam de chave e não fazem chamadas externas.
- Frontend: Vitest + Testing Library (jsdom), com `fetch` mockado.
- O CI (`.github/workflows/ci.yml`) roda lint, typecheck, testes com cobertura, os builds e o build da imagem Docker a cada push/PR.

## Produção (local ou Docker)

Em `NODE_ENV=production` o backend serve a API e o build do React na mesma porta.

```bash
npm run build
cd backend
# PowerShell: $env:NODE_ENV="production"; $env:JWT_SECRET="um-segredo-longo"; node dist/server.js
NODE_ENV=production JWT_SECRET=um-segredo-longo node dist/server.js
```

Com Docker:

```bash
docker build -t rh-digital .
docker run -p 3333:3333 -e JWT_SECRET=um-segredo-longo -e GEMINI_API_KEY=... -v rh-data:/data rh-digital
```

## Estrutura

```text
backend/
  src/
    ai/                # cliente Gemini isolado atrás da interface AiClient
    assistant/         # prompt de sistema, montagem do contexto e políticas de RH
    controllers/       # tratamento das requisições HTTP
    repositories/      # acesso ao SQLite
    routes/            # rotas da API
    services/          # regras de negócio
    types/             # tipos específicos dos módulos
    app.ts             # createApp(): middlewares e rotas (usado pelos testes)
    server.ts          # só sobe o servidor
  test/                # testes Vitest + Supertest
frontend/
  src/
    pages/landingpage/ # página pública e estilos
    services/          # comunicação com a API
    types/             # tipos compartilhados da interface
landingpage/           # documentação da integração pública/contatos
scripts/dev.mjs        # inicia e encerra frontend e backend juntos
docs/                  # PRDs e protótipo do sistema
docAtv/                # enunciado do desafio, plano e registro de implementação
Dockerfile             # imagem única (API + frontend)
```

A landing page e o CRUD de contatos fazem parte das aplicações principais. A página fica isolada em seu módulo no frontend; no backend, contatos têm rotas, controller, service, repository e tipos próprios. Ambos usam a API e a instância SQLite do projeto, sem um segundo servidor. A documentação específica está em [`landingpage/README.md`](landingpage/README.md).

## Comandos úteis

```bash
npm run build            # frontend + backend
npm run lint             # backend + frontend
npm run test:coverage
```

Os mesmos comandos podem ser executados dentro de `backend` ou `frontend` com `npm run build`.

## API

A documentação interativa da API está disponível em `/api/docs` enquanto o backend estiver rodando. Use **Authorize** na interface para informar o JWT retornado por `POST /api/auth/login`. Todas as rotas exigem esse token, exceto login, health e o envio de contato (`POST /api/contatos`), usado pela landing page.

- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/ferias`
- `POST /api/ferias`
- `GET /api/ferias/:id`
- `PATCH /api/ferias/:id`
- `DELETE /api/ferias/:id`
- `GET /api/aprovacoes`
- `PATCH /api/aprovacoes/:id`
- `POST /api/contatos` (público)
- `GET /api/contatos`
- `GET /api/contatos/:id`
- `PATCH /api/contatos/:id`
- `DELETE /api/contatos/:id`
- `POST /api/assistente/perguntar`
- `GET /api/assistente/historico`
- `GET /api/health` (público, informa se a IA está configurada)

## Documentação

- [`docs/PRD.md`](docs/PRD.md): requisitos do produto.
- [`docs/PRD_ASSISTENTE.md`](docs/PRD_ASSISTENTE.md): requisitos do assistente com IA e ajustes do desafio.
- [`docs/sistema_rh-prototipo.html`](docs/sistema_rh-prototipo.html): protótipo visual.
- [`landingpage/README.md`](landingpage/README.md): integração da landing page e dos contatos.
