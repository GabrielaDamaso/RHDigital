# Checklist de entrega — D.A 4

> Detalhes: [REGISTRO.md](REGISTRO.md) · [COMMITS.md](COMMITS.md) · [PLANO_DE_MELHORIA.md](PLANO_DE_MELHORIA.md) · [PRD_ASSISTENTE.md](../docs/PRD_ASSISTENTE.md)

## ✅ Pronto (local)
- [x] Chat com Gemini no portal (`/assistente`) + API `POST /api/assistente/perguntar`, `GET /api/assistente/historico`
- [x] Testes com a IA mockada: backend com 60 testes e ~98,7% de cobertura; frontend com 8 testes básicos
- [x] Workflow de CI (`.github/workflows/ci.yml`)
- [x] Dockerfile (API + frontend numa porta só), build e run validados
- [x] `.env.example`, `.gitignore`, sem chaves no histórico
- [x] README atualizado
- [x] Chat testado com a chave real (modelo `gemini-3.5-flash`), local e no Docker
- [x] Visual conferido (desktop)

## ⏳ Opcional
- [ ] Portal no celular: a sidebar fixa espreme o conteúdo (problema antigo do layout)
- [ ] Revogar a chave temporária do Gemini e gerar uma definitiva para o deploy

## 📋 Fazer
1. [ ] **Confirmar com o professor a autoria/repositório** (o repositório atual é de outras pessoas e a entrega é individual)
2. [ ] Criar ou definir o repositório **público**
3. [ ] Commits separados por funcionalidade: seguir o [COMMITS.md](COMMITS.md) (25 commits, comandos prontos)
4. [ ] Push → CI verde na aba Actions
5. [ ] Trocar `<usuario>/<repo>` do badge no README
6. [ ] Railway: serviço pelo Dockerfile, variáveis (`NODE_ENV=production`, `JWT_SECRET`, `GEMINI_API_KEY`), volume em `/data`, domínio público
7. [ ] Deploy automático: descomentar o job `deploy` no CI (secret `RAILWAY_TOKEN`) **ou** ligar o auto-deploy do Railway
8. [ ] URL de produção no README → testar em aba anônima
9. [ ] `DECISOES.md` (≥ 200 palavras, escrito por você; roteiro na seção 9 do plano)
10. [ ] Opcional: Issues no GitHub com as tarefas
11. [ ] Vídeo de 5 a 8 min, MP4, não listado: [ROTEIRO_APRESENTACAO.md](ROTEIRO_APRESENTACAO.md)
12. [ ] Enviar no portal PUCPR: link do repositório + URL de produção + link do vídeo

## 🎥 Antes de gravar
- [ ] Saber explicar `promptBuilder.ts`, `geminiClient.ts` e o mock em `assistant.test.ts`
- [ ] Ter 2 perguntas testadas em produção
- [ ] Mostrar: cobertura ≥ 70%, Actions verde, badge, `.env.example`, `git log`
