import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { assistantApi } from '../services/api';
import type { AssistantMessage } from '../types/assistant';
import './pages.css';
import './assistente.css';

const MAX_LENGTH = 500;
const SUGGESTIONS = [
  'Qual o status das minhas férias?',
  'Quando terminam as férias que solicitei?',
  'Posso dividir minhas férias em 15 + 15 dias?',
  'Posso editar uma solicitação já aprovada?',
];

// O SQLite grava em UTC no formato "AAAA-MM-DD HH:MM:SS".
function formatTime(value: string) {
  const date = new Date(`${value.replace(' ', 'T')}Z`);
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(date);
}

export function Assistente() {
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [question, setQuestion] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    assistantApi
      .history()
      .then(setMessages)
      .catch((err) => setError(err instanceof Error ? err.message : 'Não foi possível carregar o histórico.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, pending]);

  async function send(text: string) {
    const pergunta = text.trim();
    if (pergunta.length < 3 || pending) return;
    setError('');
    setPending(pergunta);
    setQuestion('');
    try {
      const message = await assistantApi.ask(pergunta);
      setMessages((current) => [...current, message]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'O assistente não conseguiu responder.');
      setQuestion(pergunta);
    } finally {
      setPending(null);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void send(question);
  }

  // Enter envia; Shift+Enter quebra linha.
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void send(question);
    }
  }

  const empty = !loading && messages.length === 0 && !pending;

  return <div className="page">
    <div className="page-heading">
      <div><h1>Assistente de RH</h1><p>Tire dúvidas sobre férias e regras de RH. As respostas consideram as suas solicitações.</p></div>
    </div>

    <section className="card chat-card">
      <div className="chat-log" aria-live="polite">
        {loading && <p className="chat-empty">Carregando conversa...</p>}
        {empty && <div className="chat-empty">
          <strong>Como posso ajudar?</strong>
          <p>Escolha uma sugestão ou escreva sua pergunta.</p>
        </div>}
        {messages.map((message) => <div key={message.id} className="chat-pair">
          <div className="chat-bubble chat-user">{message.pergunta}</div>
          <div className="chat-bubble chat-bot">
            {message.resposta}
            <time dateTime={message.criadoEm}>{formatTime(message.criadoEm)}</time>
          </div>
        </div>)}
        {pending && <div className="chat-pair">
          <div className="chat-bubble chat-user">{pending}</div>
          <div className="chat-bubble chat-bot chat-typing" role="status">Pensando<span>.</span><span>.</span><span>.</span></div>
        </div>}
        <div ref={endRef} />
      </div>

      <div className="chat-suggestions">
        {SUGGESTIONS.map((suggestion) => <button key={suggestion} type="button" onClick={() => void send(suggestion)} disabled={pending !== null}>{suggestion}</button>)}
      </div>

      {error && <div className="error" role="alert">{error}</div>}

      <form className="chat-form" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="pergunta">Sua pergunta</label>
        <textarea
          id="pergunta"
          rows={2}
          maxLength={MAX_LENGTH}
          placeholder="Ex.: Quantos dias de férias eu ainda posso pedir?"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={handleKeyDown}
          disabled={pending !== null}
        />
        <div className="chat-form-footer">
          <small>{question.length}/{MAX_LENGTH} · Enter envia, Shift+Enter quebra linha</small>
          <button className="primary-button" disabled={pending !== null || question.trim().length < 3}>{pending ? 'Enviando...' : 'Perguntar'}</button>
        </div>
      </form>

      <p className="chat-disclaimer">Respostas geradas por IA (Gemini) podem conter erros. Confirme informações importantes com o SGP.</p>
    </section>
  </div>;
}
