import { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { Send, User as UserIcon, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api';
import toast from 'react-hot-toast';

const TOPICS = [
  'Mathematics', 'Physics', 'Chemistry', 'Programming',
  'Data Structures & Algorithms', 'Database Systems',
  'Computer Networks', 'Operating Systems', 'Software Engineering',
  'AI & Machine Learning', 'Cyber Security', 'Web Development',
  'Cloud Computing', 'Electronics & Communication',
  'Thermodynamics', 'Fluid Mechanics', 'Engineering Mechanics'
];
const LEVELS = ['beginner', 'intermediate', 'advanced'];

const WELCOME_MSG = {
  role: 'assistant',
  content: `# Welcome to your AI Tutor! 🎓

I'm here to help you understand any topic at your own pace. Here's how to get started:

- 🔍 **Pick a topic** from the selector above
- 📊 **Choose your level** — Beginner, Intermediate, or Advanced
- 💬 **Ask any question** and I'll give you a personalised explanation

What would you like to learn today?`,
  follow_up_questions: ['Explain Newton\'s Laws of Motion', 'What is Machine Learning?', 'How does recursion work in programming?']
};

export default function ChatPage() {
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [input, setInput] = useState('');
  const [topic, setTopic] = useState(searchParams.get('topic') || 'Mathematics');
  const [level, setLevel] = useState('beginner');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text = input) => {
    const msg = text.trim();
    if (!msg || loading) return;
    setInput('');

    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setLoading(true);

    try {
      const res = await api.post('/chat/ask', { message: msg, topic, level });
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: res.data.response,
        follow_up_questions: res.data.follow_up_questions || []
      }]);
    } catch (err) {
      toast.error('Failed to get response. Check your connection.');
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 5rem)', gap: 0 }}>
      {/* Topbar */}
      <div className="chat-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flex: 1 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 'var(--radius-xs)',
            background: 'var(--gradient-hero)',
            display: 'grid', placeItems: 'center',
            boxShadow: '0 0 15px rgba(255,255,255,0.08)',
          }}>
            <Sparkles size={16} color="#000" />
          </div>
          <div>
            <span style={{ fontWeight: 700, fontSize: '0.95rem', letterSpacing: '-0.01em' }}>AI Tutor Chat</span>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '0.05rem' }}>
              Powered by Generative AI
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            className="form-select"
            style={{ width: 'auto', padding: '0.45rem 2.2rem 0.45rem 0.85rem', fontSize: '0.82rem' }}
            value={topic}
            onChange={e => setTopic(e.target.value)}
          >
            {TOPICS.map(t => <option key={t}>{t}</option>)}
          </select>

          <div className="level-selector">
            {LEVELS.map(l => (
              <button key={l} className={`level-btn${level === l ? ' active' : ''}`} onClick={() => setLevel(l)}>
                {l.charAt(0).toUpperCase() + l.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="chat-messages" style={{ borderRadius: 0, flex: 1 }}>
        {messages.map((msg, i) => (
          <div key={i}>
            <div className={`chat-bubble-wrapper${msg.role === 'user' ? ' user' : ''}`}>
              <div className={`chat-avatar ${msg.role === 'user' ? 'user' : 'ai'}`}>
                {msg.role === 'user' ? <UserIcon size={16} /> : '🤖'}
              </div>
              <div className={`chat-bubble ${msg.role === 'user' ? 'user' : 'ai'}`}>
                <div className="markdown-body">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              </div>
            </div>
            {msg.follow_up_questions?.length > 0 && (
              <div className="follow-up-chips">
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginRight: '0.4rem', fontWeight: 500 }}>
                  💡 Try:
                </span>
                {msg.follow_up_questions.map((q, qi) => (
                  <button key={qi} className="follow-up-chip" onClick={() => sendMessage(q)}>{q}</button>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="chat-bubble-wrapper">
            <div className="chat-avatar ai">🤖</div>
            <div className="chat-bubble ai">
              <div className="typing-dots">
                <span /><span /><span />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="chat-input-bar">
        <textarea
          ref={textareaRef}
          placeholder={`Ask about ${topic}…  (Shift+Enter for new line)`}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          rows={1}
          style={{ lineHeight: 1.5 }}
        />
        <button
          className="btn btn-primary btn-icon"
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
          style={{
            height: 46, width: 46, padding: 0,
            borderRadius: 'var(--radius-md)',
            flexShrink: 0,
          }}
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
