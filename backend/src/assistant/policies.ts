/**
 * Base de conhecimento do assistente (fictícia, derivada do PRD).
 * Para ensinar algo novo à IA, edite este texto.
 */
export const RH_POLICIES = `
- O RH Digital é o portal de Gestão de Pessoas do servidor.
- Férias podem ser solicitadas em três formatos: 30 dias corridos; 20 dias + 10 dias; 15 dias + 15 dias.
- No sistema, cada solicitação registra o primeiro período do formato escolhido (30, 20 ou 15 dias). A data final é calculada automaticamente a partir da data de início.
- Toda solicitação recebe um protocolo único no formato FER-AAAA-NNNNNN.
- Status possíveis: PENDENTE (aguardando análise), APROVADA ou NEGADA.
- Fluxo: o servidor solicita na tela Férias → o SGP (Setor de Gestão de Pessoas) analisa na tela Aprovações → a solicitação fica APROVADA ou NEGADA.
- Apenas solicitações PENDENTES podem ser editadas ou excluídas pelo servidor. Depois de aprovadas ou negadas, não podem mais ser alteradas.
- O saldo exibido no portal é demonstrativo: 30 dias por período aquisitivo.
- Para casos não previstos, o servidor deve procurar o SGP ou enviar uma mensagem pelo formulário de contato da página inicial.
`.trim();
