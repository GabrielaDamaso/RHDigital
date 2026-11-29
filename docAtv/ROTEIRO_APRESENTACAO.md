# Roteiro de apresentação (vídeo de 5 a 8 min)

> Grave a tela com narração, em MP4. Publique como "não listado" e libere o link. **Use a URL de produção, não localhost.**

| Tempo | Etapa | Mostrar | Falar |
|---|---|---|---|
| 0:00–0:45 | **Apresentação** | Landing page | Nome · problema: servidores sem resposta rápida para dúvidas de férias · IA porque entende linguagem natural e responde com os dados da pessoa |
| 0:45–3:00 | **Demo em produção** | Login → Férias (criar solicitação) → **Assistente IA** → 2 perguntas → recarregar (histórico mantido) | "A resposta cita meu protocolo, status e datas, que vêm do banco" |
| 3:00–4:30 | **Código e segurança** | Pastas `backend/` e `frontend/` · `promptBuilder.ts` · `geminiClient.ts` · `.env.example` · `.gitignore` · `git log --oneline` | Só os dados do usuário logado entram no prompt · chave só em variável de ambiente · contatos agora exigem login · um commit por funcionalidade |
| 4:30–6:30 | **Testes e pipeline** | `npm run test:coverage` (≥ 70%) · `vi.mock` em `assistant.test.ts` · aba Actions verde · badge no README | IA e banco mockados: os testes não precisam de chave · o CI roda lint, testes, build e Docker |
| 6:30–8:00 | **Decisões** | `DECISOES.md` | Stack e porquê · maior dificuldade · o que faria diferente |

## Perguntas para a demo
1. "Qual o status das minhas férias e quando elas terminam?"
2. "Posso editar essa solicitação? E se ela já tivesse sido aprovada?"

## Falas de apoio (decisões)
- **Stack:** Node, Express e TypeScript no back; React e Vite no front; SQLite; Gemini (`@google/genai`); Vitest; Docker no Railway.
- **Por quê:** reaproveitei o RH Digital e evoluí com IA em vez de começar do zero (ver [CONTEXTO.md](CONTEXTO.md)).
- **Dificuldade:** modelos do Gemini (o 2.5 estava indisponível para chaves novas e o 3.8 dava timeout; ficou o 3.5-flash) · tornar o servidor testável (`app.ts`) · Vitest no Windows.
- **Faria diferente:** perfis servidor × SGP, Postgres, testes E2E, resposta em streaming.

## Antes de gravar
- [ ] Produção no ar, com 1 solicitação de férias criada
- [ ] As 2 perguntas testadas em produção
- [ ] CI verde e badge no README
- [ ] Terminal com a cobertura já rodada · VS Code com os arquivos abertos

> Apresentação ao vivo (10 min, slides do Encontro 2): problema (2 min) → demo (4 min) → decisões (2 min) → testes e pipeline (2 min).
