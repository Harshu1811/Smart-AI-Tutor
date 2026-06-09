import { useState } from 'react';
import api from '../lib/api';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import { CheckCircle, XCircle, RefreshCcw, Send, Brain, Trophy, Rocket } from 'lucide-react';

const TOPICS = [
  'Mathematics', 'Physics', 'Chemistry', 'Programming',
  'Data Structures & Algorithms', 'Database Systems',
  'Computer Networks', 'Operating Systems', 'Software Engineering',
  'AI & Machine Learning', 'Cyber Security', 'Web Development',
  'Cloud Computing', 'Electronics & Communication',
  'Thermodynamics', 'Fluid Mechanics', 'Engineering Mechanics'
];
const LEVELS = ['beginner', 'intermediate', 'advanced'];

export default function QuizPage() {
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState('beginner');
  const [numQ, setNumQ] = useState(5);
  const [questions, setQuestions] = useState([]);
  const [selected, setSelected] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [loadingGen, setLoadingGen] = useState(false);
  const [loadingSub, setLoadingSub] = useState(false);

  const generateQuiz = async () => {
    if (!topic) return toast.error('Please select a topic first');
    setLoadingGen(true);
    setQuestions([]);
    setSelected({});
    setSubmitted(false);
    setResult(null);
    try {
      const res = await api.post('/quiz/generate', { topic, level, num_questions: numQ });
      setQuestions(res.data.questions);
      toast.success(`${res.data.questions.length} questions generated! 🎯`);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to generate quiz');
    } finally {
      setLoadingGen(false);
    }
  };

  const submitQuiz = async () => {
    const answered = Object.keys(selected).length;
    if (answered < questions.length) {
      return toast.error(`Please answer all ${questions.length} questions (${questions.length - answered} remaining)`);
    }
    setLoadingSub(true);
    try {
      const answers = Object.entries(selected).map(([qid, ans]) => ({
        question_id: parseInt(qid),
        selected_answer: ans
      }));
      const res = await api.post('/quiz/submit', { topic, level, answers, questions });
      setResult(res.data);
      setSubmitted(true);
      toast.success('Quiz submitted! 🏆');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Submission failed');
    } finally {
      setLoadingSub(false);
    }
  };

  const reset = () => {
    setQuestions([]);
    setSelected({});
    setSubmitted(false);
    setResult(null);
  };

  const progress = questions.length > 0 ? (Object.keys(selected).length / questions.length) * 100 : 0;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>🎯 Quiz Arena</h1>
        <p>Test your knowledge with AI-generated adaptive quizzes</p>
      </div>

      {/* Config Panel */}
      {!questions.length && (
        <div className="glass-card stagger-1" style={{ maxWidth: 720, margin: '0 auto 1.5rem' }}>
          <h2 style={{
            fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.5rem',
            display: 'flex', alignItems: 'center', gap: '0.6rem',
            fontFamily: 'Outfit, sans-serif',
          }}>
            <Rocket size={18} color="var(--text-secondary)" />
            Configure Your Quiz
          </h2>

          <div className="form-group">
            <label className="form-label">Topic</label>
            <select className="form-select" value={topic} onChange={e => setTopic(e.target.value)}>
              <option value="">— Select a topic —</option>
              {TOPICS.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Difficulty Level</label>
            <div className="level-selector">
              {LEVELS.map(l => (
                <button key={l} className={`level-btn${level === l ? ' active' : ''}`} onClick={() => setLevel(l)}>
                  {l === 'beginner' ? '🌱' : l === 'intermediate' ? '🔥' : '⚡'} {l}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              Number of Questions: <strong style={{ color: 'var(--text-primary)' }}>{numQ}</strong>
            </label>
            <input type="range" min={3} max={15} value={numQ}
              onChange={e => setNumQ(Number(e.target.value))} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              <span>3</span><span>15</span>
            </div>
          </div>

          <button className="btn btn-primary btn-full" onClick={generateQuiz} disabled={loadingGen}
            style={{ marginTop: '0.5rem' }}>
            {loadingGen ? (
              <div className="typing-dots" style={{ padding: 0, justifyContent: 'center' }}>
                <span /><span /><span />
              </div>
            ) : (
              <><Rocket size={16} /> Generate Quiz</>
            )}
          </button>
        </div>
      )}

      {/* Quiz Questions */}
      {questions.length > 0 && !submitted && (
        <div className="stagger-1">
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem',
          }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span className="badge badge-primary">{topic}</span>
              <span className={`badge badge-${level === 'beginner' ? 'success' : level === 'intermediate' ? 'warning' : 'danger'}`}>{level}</span>
            </div>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              {Object.keys(selected).length}/{questions.length} answered
            </span>
          </div>
          <div className="quiz-progress-bar">
            <div className="quiz-progress-fill" style={{ width: `${progress}%` }} />
          </div>

          {questions.map((q, qi) => {
            const sel = selected[q.id];
            return (
              <div key={q.id} className={`quiz-question-card stagger-${Math.min(qi + 1, 5)}`}>
                <div className="quiz-question-number">Question {q.id} of {questions.length}</div>
                <div className="quiz-question-text">{q.question}</div>
                <div className="quiz-options">
                  {q.options.map((opt) => (
                    <button
                      key={opt.key}
                      className={`quiz-option${sel === opt.key ? ' selected' : ''}`}
                      onClick={() => setSelected(prev => ({ ...prev, [q.id]: opt.key }))}
                    >
                      <span className="option-key">{opt.key}</span>
                      {opt.value}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}

          <div style={{ display: 'flex', gap: '0.85rem', marginTop: '1.25rem' }}>
            <button className="btn btn-secondary" onClick={reset}>
              <RefreshCcw size={16} /> Retake
            </button>
            <button className="btn btn-primary" onClick={submitQuiz} disabled={loadingSub}
              style={{ flex: 1 }}>
              {loadingSub ? (
                <div className="typing-dots" style={{ padding: 0, justifyContent: 'center' }}>
                  <span /><span /><span />
                </div>
              ) : (
                <><Send size={16} /> Submit Quiz</>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Results */}
      {submitted && result && (
        <div className="fade-in">
          {/* Score Card */}
          <div className="score-display" style={{
            background: result.percentage >= 70
              ? 'linear-gradient(145deg, rgba(200,230,200,0.06) 0%, rgba(200,230,200,0.02) 100%)'
              : result.percentage >= 40
              ? 'linear-gradient(145deg, rgba(255,240,200,0.06) 0%, rgba(255,240,200,0.02) 100%)'
              : 'linear-gradient(145deg, rgba(230,200,200,0.06) 0%, rgba(230,200,200,0.02) 100%)',
            border: `1px solid ${result.percentage >= 70 ? 'rgba(200,230,200,0.15)' : result.percentage >= 40 ? 'rgba(255,240,200,0.15)' : 'rgba(230,200,200,0.15)'}`,
          }}>
            <span className="score-emoji">
              {result.percentage >= 70 ? '🏆' : result.percentage >= 40 ? '💪' : '📚'}
            </span>
            <div className="score-value">{result.percentage}%</div>
            <div style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginTop: '0.4rem', fontWeight: 500 }}>
              {result.score} / {result.total} correct
            </div>
          </div>

          {/* AI Feedback */}
          <div className="glass-card stagger-1" style={{ marginBottom: '1.25rem' }}>
            <h3 style={{
              marginBottom: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.6rem',
              fontFamily: 'Outfit, sans-serif', fontSize: '1rem',
            }}>
              <Brain size={20} color="var(--text-secondary)" /> AI Feedback
            </h3>
            <div style={{ color: 'var(--text-secondary)', lineHeight: 1.85, fontSize: '0.92rem' }}>
              <ReactMarkdown>{result.feedback}</ReactMarkdown>
            </div>
          </div>

          {/* Recommendations */}
          {result.recommendations?.length > 0 && (
            <div className="glass-card stagger-2" style={{ marginBottom: '1.25rem' }}>
              <h3 style={{
                marginBottom: '0.85rem',
                fontFamily: 'Outfit, sans-serif', fontSize: '1rem',
              }}>📚 Study Recommendations</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {result.recommendations.map((r, i) => (
                  <div key={i} className="recommendation-card">
                    <div className="rec-icon">💡</div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.65, flex: 1 }}>
                      <ReactMarkdown components={{ p: 'span' }}>{r}</ReactMarkdown>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Answer Review */}
          <div className="glass-card stagger-3" style={{ marginBottom: '1.25rem' }}>
            <h3 style={{
              marginBottom: '1.1rem',
              fontFamily: 'Outfit, sans-serif', fontSize: '1rem',
            }}>🔍 Answer Review</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {result.answers_review.map((a, i) => (
                <div key={i} className={`answer-review-item ${a.is_correct ? 'correct' : 'incorrect'}`}
                  style={{
                    border: `1px solid ${a.is_correct ? 'rgba(200,230,200,0.15)' : 'rgba(230,200,200,0.15)'}`,
                    background: a.is_correct ? 'rgba(200,230,200,0.03)' : 'rgba(230,200,200,0.03)',
                  }}>
                  <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    {a.is_correct
                      ? <CheckCircle size={18} color="var(--accent-success)" style={{ flexShrink: 0, marginTop: 2 }} />
                      : <XCircle size={18} color="var(--accent-danger)" style={{ flexShrink: 0, marginTop: 2 }} />}
                    <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{a.question}</span>
                  </div>
                  {!a.is_correct && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', paddingLeft: '1.75rem' }}>
                      Your answer: <strong style={{ color: 'var(--accent-danger)' }}>{a.selected}</strong> · Correct: <strong style={{ color: 'var(--accent-success)' }}>{a.correct_answer}</strong>
                    </div>
                  )}
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', paddingLeft: '1.75rem', marginTop: '0.35rem', lineHeight: 1.6 }}>
                    {a.explanation}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.85rem' }}>
            <button className="btn btn-secondary" onClick={reset}><RefreshCcw size={16} /> New Quiz</button>
            <button className="btn btn-primary" onClick={() => { setSubmitted(false); setSelected({}); }}>🔄 Retry Same Quiz</button>
          </div>
        </div>
      )}
    </div>
  );
}
