# Contexto da entrega

## O que foi pedido
Desafio D.A 4 (PUCPR, trilha DevOps e IA Generativa): um sistema web com **IA generativa (Gemini ou ChatGPT)**, back-end com banco, front-end, **testes com cobertura ≥ 70% e IA mockada**, **CI/CD no GitHub Actions** e **deploy em URL pública**. Enunciado: [doc.txt](doc.txt) e slides ([Encontro 1](encontro1_desafio_devops.md), [Encontro 2](encontro2_desafio_devops.md)).

## Ponto de partida
O **RH Digital** é um projeto desenvolvido anteriormente em outra disciplina: portal de Gestão de Pessoas com login, solicitação e aprovação de férias, landing page e contatos (React, Express e SQLite).
<!-- Créditos do projeto original: [preencher integrantes/disciplina] -->

## Por que aproveitar em vez de começar do zero
- O sistema já tinha um **problema real e dados próprios**, então a IA responde com base nas solicitações da pessoa, e não como um chat genérico.
- Dá para **escalar** o que existia em vez de refazer CRUD e autenticação, e concentrar o esforço no que a disciplina avalia: IA, testes, CI/CD e deploy.
- Mostra um fluxo de trabalho real: evoluir um produto existente **sem reescrever**, só adicionando módulos no mesmo padrão.

## O que esta entrega acrescentou
| Antes | Agora |
|---|---|
| Sem IA | Assistente de RH com Gemini, contextualizado e com histórico |
| Sem testes | 60 testes no back (~98% de cobertura) e 8 no front, IA mockada |
| Sem CI/CD | GitHub Actions (lint, testes, build, Docker) + deploy |
| Só local | Dockerfile e publicação no Railway |
| Contatos expostos sem login, build do front quebrado | Corrigidos |

Detalhes: [PRD_ASSISTENTE.md](../docs/PRD_ASSISTENTE.md) · [REGISTRO.md](REGISTRO.md).
