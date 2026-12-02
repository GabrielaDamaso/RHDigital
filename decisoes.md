# Decisões técnicas e aprendizados

## Por que escolhi esta stack

O RH Digital já tinha um fluxo funcional de login, solicitação e aprovação de férias. Por isso, decidi evoluir o sistema existente em vez de reescrevê-lo: essa escolha preservou o trabalho feito e permitiu concentrar o esforço no assistente com IA, nos testes e na entrega em produção.

Mantive **Node.js, Express e TypeScript** no backend porque já formavam a base da API e das regras de negócio. TypeScript também é usado no frontend, o que facilita compartilhar tipos e manter consistência entre as partes. A organização em rotas, controllers, services e repositories ajudou a adicionar o assistente sem misturar HTTP, regras de negócio, persistência e integração externa. Separei a criação do Express (`app.ts`) da inicialização do servidor (`server.ts`) para testar as rotas sem abrir uma porta real.

No frontend, mantive **React e Vite**: React atende às telas do portal e do chat, enquanto o Vite oferece um ciclo de desenvolvimento simples e rápido. Para persistência, mantive **SQLite**, que atende ao escopo de um MVP e dispensa um serviço de banco separado. Em produção, o arquivo precisa ficar em um volume persistente. Para um sistema com mais usuários e requisitos de disponibilidade, eu avaliaria migrar para PostgreSQL.

Usei o **Gemini** por sua integração por API e disponibilidade de um modelo Flash adequado ao protótipo. Isolei o provedor atrás de uma interface `AiClient`, deixando a integração substituível. O prompt combina políticas de RH com os dados de férias do usuário autenticado; a chave fica em variável de ambiente e há limite de requisições por usuário. Assim, o assistente responde perguntas do contexto do portal em vez de funcionar como um chat genérico.

Escolhi **Vitest e Supertest** para testar os módulos e endpoints. A IA é simulada nos testes, então não preciso de chave, internet ou chamadas pagas para verificar o comportamento da aplicação. O **Docker** empacota frontend e backend, e o GitHub Actions automatiza lint, testes, builds e construção da imagem. Servir o frontend pelo Express em produção simplifica a publicação em uma única URL.

## O que aprendi

Aprendi que uma integração com IA exige mais do que enviar uma pergunta ao modelo: é preciso limitar o contexto aos dados da pessoa autenticada, definir instruções claras, tratar indisponibilidade e não apresentar a resposta como fonte infalível. Também aprendi que testar o sistema fica muito mais simples quando a aplicação pode ser criada sem iniciar o servidor e quando serviços externos podem ser substituídos por mocks.

A evolução revelou cuidados que eu não havia considerado no fluxo inicial: proteger a consulta e a edição de contatos com autenticação, exigir um `JWT_SECRET` seguro em produção e calcular datas em UTC para evitar diferenças de fuso. A configuração de modelos também trouxe uma lição prática: nomes e disponibilidade mudam, e chamadas podem exceder o tempo limite. Manter o modelo configurável e definir timeout torna essa dependência mais controlável.

Por fim, aprendi que CI, Docker e documentação fazem parte do produto: ajudam a repetir a instalação, encontrar falhas antes da publicação e explicar como operar o sistema. Como próximos passos, eu implementaria perfis distintos para servidor e SGP, testes ponta a ponta, uma interface de banco adequada a maior escala e, se a experiência justificar, respostas em streaming. O escopo atual é um MVP acadêmico; regras de acesso e saldo de férias ainda são demonstrativas e precisam evoluir antes de um uso institucional.
