# Registro de implementação

> Diário sucinto das mudanças, por etapa. Nada foi commitado. Referência: [PRD_ASSISTENTE.md](../docs/PRD_ASSISTENTE.md) · Entrega: [CHECKLIST_ENTREGA.md](CHECKLIST_ENTREGA.md).

## Etapa 0 — Documentação
- `docAtv/*.md`: slides convertidos de PDF.
- `docs/PRD_ASSISTENTE.md`: PRD das mudanças.

## Etapa 1 — Backend testável + correções
- `src/app.ts` (novo): `createApp()` com tudo que estava no `server.ts`; `server.ts` só faz `listen`.
- `config.ts`: novas variáveis (`GEMINI_*`, `NODE_ENV`, `FRONTEND_DIST`); falha ao subir em produção com `JWT_SECRET` padrão.
- `db.ts`: aceita `DATABASE_FILE=:memory:`; tabela `assistant_messages`.
- `app.ts`: `express.json` limitado a 10 kb; 404 em JSON para `/api/*`; erros 4xx do body-parser não viram 500.
- Contatos: `GET/PATCH/DELETE` agora exigem JWT (antes eram públicos). `POST` continua público.
- `vacationService.addDays`: cálculo em UTC.
- Lint: `eslint.config.js` com `typescript-eslint` (antes vazio).

## Etapa 2 — Assistente com IA (backend)
- `src/ai/aiClient.ts`: interface `AiClient` + `AiNotConfiguredError`.
- `src/ai/geminiClient.ts`: `@google/genai` v3, timeout de 20 s, `temperature` 0.3, raciocínio desligado em modelos `flash`.
- `src/assistant/policies.ts`: base de políticas de RH (texto editável).
- `src/assistant/promptBuilder.ts`: prompt de sistema + contexto do usuário logado + pergunta delimitada.
- Rotas `POST /api/assistente/perguntar` (10/min por usuário) e `GET /api/assistente/historico`.
- Erros: 400 inválida · 401 · 404 usuário · 429 limite · 502 falha da IA · 503 sem chave.
- `GET /api/health` → `{ status, ia: "configurada" | "ausente" }`.
- OpenAPI: assistente documentado; contatos marcados como protegidos; `servers: '/'`.
- `.env.example` atualizado.

## Etapa 3 — Testes (backend)
- Vitest + Supertest + coverage v8; thresholds de 70%. Banco `:memory:` por arquivo de teste.
- Mock da IA: `vi.mock('../src/ai/geminiClient.js')` (rotas) e `vi.mock('@google/genai')` (cliente).
- 9 arquivos, **59 testes, cobertura de 98,7% das linhas**.
- `scripts/vitest.mjs`: wrapper que normaliza `c:\` → `C:\`. Sem ele, o Vitest falha no Windows quando o cwd usa drive minúsculo ("failed to find the runner").
- Comandos: `npm test` · `npm run test:coverage` · `npm run lint` · `npm run build`.

## Etapa 4 — Chat no frontend
- `pages/Assistente.tsx` + `assistente.css`: histórico, sugestões clicáveis, "Pensando...", erro amigável (a pergunta volta para a caixa), Enter envia, contador de 500 caracteres, aviso de IA. A resposta é exibida como texto puro.
- Rota `/assistente`, link "Assistente IA" na barra lateral, card de atalho no Dashboard.
- `api.ts`: `assistantApi`; `API_URL` padrão `/api`. `vite.config.ts`: proxy `/api → :3333`.
- Aprovações: coluna Período com rótulo legível.
- **Corrigido (já quebrava antes):** `npm run build` do frontend falhava. Faltava `src/vite-env.d.ts` e o tipo de `approvalApi.list` não incluía `userName`.

## Etapa 5 — Produção, Docker e CI
- Em `NODE_ENV=production`, o backend serve `frontend/dist` com fallback de SPA; `/api/*` inexistente → 404 JSON.
- `Dockerfile` multi-stage (node:22-slim, usuário `node`, SQLite em `/data`) + `.dockerignore`.
- `.github/workflows/ci.yml`: jobs backend (lint, typecheck, cobertura, build), frontend (lint, build) e docker (build da imagem). Job de deploy no Railway deixado comentado.
- `package.json` da raiz: `build`, `test`, `test:coverage`, `lint`.
- README e `landingpage/README.md` atualizados.

## Validado localmente
| Verificação | Resultado |
|---|---|
| `npm test` / `test:coverage` | 59 testes ✅ · 98,7% linhas |
| `npm run lint` (back + front) | ✅ (1 aviso antigo em `useAuth.tsx`) |
| `npm run build` (back + front) | ✅ |
| Produção local (porta única) | `/`, `/assistente` (SPA), `/api/health`, login, férias, 401 em contatos, 503 sem chave, Swagger ✅ |
| `npm run dev` + proxy do Vite | ✅ |
| `docker build` + `docker run` | ✅ imagem de 416 MB, volume `/data`, IA real respondendo |
| Chat com chave real do Gemini | ✅ ~3 s por resposta, cita protocolo/status/datas do usuário |
| Visual (Playwright + Chrome) | ✅ desktop ok, sem erros no console · ⚠️ mobile: sidebar fixa espreme o portal (problema antigo) |

## Etapa 6 — Validação com IA real, Docker e testes de frontend
- **Modelo:** `gemini-2.5-flash` → 404 (indisponível para chaves novas); `gemini-3.8-flash` → 504 (timeout até em chamada mínima). Padrão definido como **`gemini-3.5-flash`** (2–4 s).
- `geminiClient.ts`: `thinkingConfigFor(model)`. Gemini 2.5 usa `thinkingBudget: 0`; Gemini 3+ usa `thinkingLevel: LOW` (o `MINIMAL` foi recusado pelo modelo). Timeout de 30 s.
- Testes de frontend (subagente): Vitest + Testing Library + jsdom, wrapper `frontend/scripts/vitest.mjs`, 3 arquivos e 8 testes (`api.ts`, `Assistente`, `Aprovacoes`). Cobertura de ~23% (só o básico, sem threshold).
- CI: o job frontend passou a rodar `test:coverage`; `npm test` na raiz roda os dois lados.
- Docker: imagem construída e validada com uma pergunta real.
- Visual: roteiro Playwright (`playwright-core` + Chrome do sistema, fora do projeto) cobrindo landing → login → férias → assistente (2 perguntas) → mobile → aprovações.

## Pendências
- [ ] Deploy (Railway): variáveis + volume em `/data`; descomentar o job `deploy`.
- [ ] Trocar `<usuario>/<repo>` do badge e a URL de produção no README.
- [ ] `DECISOES.md` (≥ 200 palavras, escrito por você).

## Commits
Guia com 25 commits, arquivos e mensagens: [COMMITS.md](COMMITS.md).
