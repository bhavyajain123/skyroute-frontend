import './AIChatWidget.css';
import { useState } from 'react';
import { Bot, X, Send, Sparkles } from 'lucide-react';
import { getTravelAnswer } from '../services/aiService';
export default function AIChatWidget() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hi! I’m Sky, your AI travel companion. Where would you like to go?',
    },
  ]);
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    const s = q;
    setMessages((p) => [...p, { role: 'user', text: s }]);
    setQ('');
    const a = await getTravelAnswer(s);
    setMessages((p) => [...p, { role: 'assistant', text: a }]);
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
              <p className={m.role} key={i}>
                {m.text}
              </p>
            ))}
          </div>
          <form onSubmit={send}>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Ask about your next trip..."
            />
            <button>
              <Send />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
