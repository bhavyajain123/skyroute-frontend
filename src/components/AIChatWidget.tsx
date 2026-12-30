import './AIChatWidget.css';
import { useState } from 'react';
import { Bot, X, Send, Sparkles } from 'lucide-react';
import { getTravelAnswer, type AssistantTurn } from '../services/aiService';
export default function AIChatWidget() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [messages, setMessages] = useState<AssistantTurn[]>([
    {
      role: 'assistant',
      text: 'Hi! I’m Sky, your AI travel companion. Where would you like to go?',
    },
  ]);
  const [busy, setBusy] = useState(false);
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim() || busy) return;
    const s = q;
    setMessages((p) => [...p, { role: 'user', text: s }]);
    setQ('');
    setBusy(true);
    let answer: string;
    try {
      answer = await getTravelAnswer(s, messages.slice(1));
    } catch (error) {
      answer = error instanceof Error ? error.message : 'Sky AI is not available right now.';
    } finally {
      setBusy(false);
    }
    setMessages((p) => [...p, { role: 'assistant', text: answer }]);
  };
  return (
    <>
      <button className="chat-launch" onClick={() => setOpen(!open)}>
        {open ? <X /> : <Sparkles />} Ask Sky AI
      </button>
      {open && (
        <div className="chat-box">
          <div className="chat-head">
            <Bot /> <b>Sky AI</b>
            <button onClick={() => setOpen(false)}>
              <X />
            </button>
          </div>
          <div className="chat-messages">
            {messages.map((m, i) => (
              <p className={m.role} key={i} style={{ whiteSpace: 'pre-line' }}>
                {m.text}
              </p>
            ))}
            {busy && <p className="assistant">Sky is thinking...</p>}
          </div>
          <form onSubmit={send}>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Ask about your next trip..."
            />
            <button disabled={busy} aria-label="Send message">
              <Send />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
