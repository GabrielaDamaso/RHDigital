# Guia de commits

> 25 commits pequenos, um por funcionalidade. Cada arquivo entra em **um** commit só.
> Os comandos funcionam no PowerShell e no Git Bash. Rode na raiz do repositório.

## Antes de começar
- [ ] Repositório/branch definidos (ver [CHECKLIST_ENTREGA.md](CHECKLIST_ENTREGA.md), passos 1 e 2)
- [ ] `npm test` e `npm run build` passando na raiz
- [ ] **Nunca** use `git add .`. Adicione só os caminhos listados (o `backend/.env` tem a chave e é ignorado, mas não arrisque)
- [ ] Os PDFs dos slides **não** entram (têm o e-mail do professor; os `.md` cobrem o conteúdo)

## Commits

### 1. docs: enunciado e plano
```bash
git add docAtv/doc.txt docAtv/encontro1_desafio_devops.md docAtv/encontro2_desafio_devops.md docAtv/PLANO_DE_MELHORIA.md
git commit -m "docs: adiciona enunciado do desafio e plano de melhoria"
```

### 2. docs: PRD
```bash
git add docs/PRD_ASSISTENTE.md
git commit -m "docs: adiciona PRD do assistente de RH com IA"
```

### 3. chore(backend): dependências e lint
```bash
git add backend/package.json backend/package-lock.json backend/eslint.config.js
git commit -m "chore(backend): adiciona dependências de IA e testes e corrige lint"
```

### 4. fix(backend): férias em UTC
```bash
git add backend/src/services/vacationService.ts
git commit -m "fix(backend): calcula data final das férias em UTC"
```

### 5. fix(backend): contatos protegidos
```bash
git add backend/src/routes/contactRoutes.ts landingpage/README.md
git commit -m "fix(backend): exige login para gerenciar contatos"
```

### 6. feat(backend): configuração
```bash
git add backend/src/config.ts backend/.env.example
git commit -m "feat(backend): variáveis de IA e JWT_SECRET obrigatório em produção"
```

### 7. feat(backend): banco
```bash
git add backend/src/database/db.ts
git commit -m "feat(backend): tabela de histórico do assistente e SQLite em memória"
```

### 8. feat(backend): cliente Gemini
```bash
git add backend/src/ai/aiClient.ts backend/src/ai/geminiClient.ts
git commit -m "feat(backend): cliente Gemini isolado pela interface AiClient"
```

### 9. feat(backend): prompt
```bash
git add backend/src/assistant/policies.ts backend/src/assistant/promptBuilder.ts
git commit -m "feat(backend): prompt com contexto do servidor e políticas de RH"
```

### 10. feat(backend): endpoints do assistente
```bash
git add backend/src/types/assistant.ts backend/src/repositories/assistantRepository.ts backend/src/services/assistantService.ts backend/src/controllers/assistantController.ts backend/src/routes/assistantRoutes.ts
git commit -m "feat(backend): endpoints do assistente com histórico e rate limit"
```

### 11. refactor(backend): app.ts
```bash
git add backend/src/app.ts backend/src/server.ts
git commit -m "refactor(backend): separa app.ts do server.ts e serve o frontend em produção"
```

### 12. docs(api): OpenAPI
```bash
git add backend/src/docs/openapi.ts
git commit -m "docs(api): documenta o assistente no OpenAPI"
```

### 13. test(backend): configuração
```bash
git add backend/vitest.config.ts backend/scripts/vitest.mjs backend/test/helpers.ts backend/test/health.test.ts
git commit -m "test(backend): configura Vitest com banco em memória"
```

### 14. test(backend): auth, férias e aprovações
```bash
git add backend/test/auth.test.ts backend/test/vacation.test.ts backend/test/vacationService.test.ts
git commit -m "test(backend): cobre autenticação, férias e aprovações"
```

### 15. test(backend): contatos e produção
```bash
git add backend/test/contact.test.ts backend/test/production.test.ts
git commit -m "test(backend): cobre contatos e modo produção"
```

### 16. test(backend): assistente
```bash
git add backend/test/assistant.test.ts backend/test/promptBuilder.test.ts backend/test/geminiClient.test.ts
git commit -m "test(backend): testa o assistente com Gemini mockado"
```

### 17. fix(frontend): build
```bash
git add frontend/src/vite-env.d.ts frontend/src/pages/Aprovacoes.tsx
git commit -m "fix(frontend): corrige build e rótulo do período em aprovações"
```

### 18. feat(frontend): cliente da API
```bash
git add frontend/src/services/api.ts frontend/src/types/assistant.ts frontend/.env.example
git commit -m "feat(frontend): cliente da API do assistente e base /api"
```

### 19. feat(frontend): página do assistente
```bash
git add frontend/src/pages/Assistente.tsx frontend/src/pages/assistente.css frontend/src/App.tsx frontend/src/components/Layout.tsx frontend/src/pages/Dashboard.tsx
git commit -m "feat(frontend): página do Assistente IA"
```

### 20. test(frontend): testes básicos
`vite.config.ts` também traz o proxy `/api` do dev.
```bash
git add frontend/package.json frontend/package-lock.json frontend/eslint.config.js frontend/vite.config.ts frontend/scripts/vitest.mjs frontend/src/test/setup.ts frontend/src/services/api.test.ts frontend/src/pages/Assistente.test.tsx frontend/src/pages/Aprovacoes.test.tsx
git commit -m "test(frontend): adiciona Vitest e testes básicos"
```

### 21. build: Docker
```bash
git add Dockerfile .dockerignore
git commit -m "build: adiciona Dockerfile multi-stage"
```

### 22. ci: GitHub Actions
```bash
git add .github/workflows/ci.yml package.json
git commit -m "ci: adiciona GitHub Actions com lint, testes e build"
```

### 23. docs: README
```bash
git add README.md
git commit -m "docs: atualiza README com assistente, testes e Docker"
```

### 24. docs: registro e checklist
```bash
git add docAtv/REGISTRO.md docAtv/CHECKLIST_ENTREGA.md docAtv/COMMITS.md
git commit -m "docs: adiciona registro de implementação e checklist de entrega"
```

### 25. docs: roteiro e contexto
```bash
git add docAtv/ROTEIRO_APRESENTACAO.md docAtv/CONTEXTO.md
git commit -m "docs: adiciona roteiro de apresentação e contexto da entrega"
```

## Depois
- [ ] `git status`: devem sobrar só os PDFs (e nada de `.env`)
- [ ] `git log --oneline`: 25 commits novos
- [ ] Push → conferir o CI na aba Actions (ele valida o último commit; alguns intermediários não compilam sozinhos, e isso é esperado)
- [ ] Se algum arquivo mudar depois deste guia, faça um commit extra com mensagem própria
