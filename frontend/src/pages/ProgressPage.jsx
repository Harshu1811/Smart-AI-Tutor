import { useState, useEffect } from 'react';
import api from '../lib/api';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
  BarChart, Bar, CartesianGrid, Cell
} from 'recharts';

export default function ProgressPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/progress/').then(res => setData(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSkeleton />;

  if (!data || data.recent_results.length === 0) {
    return (
      <div className="fade-in">
        <div className="page-header"><h1>📊 Analytics Dashboard</h1><p>Track your learning journey</p></div>
        <div className="empty-state">
          <div className="empty-state-icon">📈</div>
          <h3>No data yet</h3>
          <p>Complete a quiz to see your progress analytics here!</p>
        </div>
      </div>
    );
  }

  // Prepare chart data
  const trendData = [...data.recent_results].reverse().map((r, i) => ({
    name: `Q${i + 1}`,
    score: r.percentage,
    topic: r.topic,
    date: new Date(r.date).toLocaleDateString(),
  }));

  const topicData = data.topic_stats.map(t => ({
    topic: t.topic.length > 12 ? t.topic.slice(0, 12) + '…' : t.topic,
    avg: t.average_score,
    attempts: t.attempt_count,
  }));

  const radarData = data.topic_stats.slice(0, 8).map(t => ({
    subject: t.topic.length > 10 ? t.topic.slice(0, 10) + '…' : t.topic,
    score: t.average_score,
  }));

  const totalAttempts = data.recent_results.length;
  const avgScore = totalAttempts > 0
    ? Math.round(data.recent_results.reduce((a, r) => a + r.percentage, 0) / totalAttempts)
    : 0;
  const bestScore = Math.max(...data.recent_results.map(r => r.percentage));

  const CHART_STROKE = '#b0b0b0';
  const CHART_FILL = 'rgba(255,255,255,0.15)';

  return (
    <div className="fade-in">
      <div className="page-header"><h1>📊 Analytics Dashboard</h1><p>Your personalized learning insights</p></div>

      {/* Summary Stats */}
      <div className="stats-grid" style={{ marginBottom: '1.75rem' }}>
        {[
          { icon: '📝', label: 'Total Quizzes', value: totalAttempts },
          { icon: '🎯', label: 'Average Score', value: `${avgScore}%` },
          { icon: '🏆', label: 'Best Score', value: `${bestScore}%` },
          { icon: '💪', label: 'Topics Studied', value: data.topic_stats.length },
        ].map((s, i) => (
          <div key={s.label} className={`stat-card stagger-${i + 1}`}>
            <div className="stat-icon" style={{ background: 'rgba(255,255,255,0.06)', fontSize: '1.3rem' }}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Score Trend */}
      <div className="chart-wrapper stagger-2" style={{ marginBottom: '1.35rem' }}>
        <div className="chart-title">📈 Quiz Score Trend</div>
        <ResponsiveContainer width="100%" height={230}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="name" tick={{ fill: '#888', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} tick={{ fill: '#888', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{
                background: 'rgba(18,18,18,0.95)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 12, backdropFilter: 'blur(10px)', boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
              }}
              labelStyle={{ color: 'var(--text-secondary)' }}
              itemStyle={{ color: 'var(--text-primary)' }}
              formatter={(v, n, p) => [`${v}%`, p.payload.topic]}
            />
            <Line type="monotone" dataKey="score" stroke={CHART_STROKE} strokeWidth={2.5}
              dot={{ fill: '#fff', r: 4, strokeWidth: 2, stroke: '#888' }}
              activeDot={{ r: 6, fill: '#fff', stroke: '#fff', strokeWidth: 2 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Topic Avg Bar + Radar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.35rem', marginBottom: '1.35rem' }}>
        <div className="chart-wrapper stagger-3">
          <div className="chart-title">📚 Topic Performance</div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={topicData} layout="vertical">
              <XAxis type="number" domain={[0, 100]} tick={{ fill: '#888', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="topic" tick={{ fill: '#999', fontSize: 11 }} axisLine={false} tickLine={false} width={95} />
              <Tooltip
                contentStyle={{
                  background: 'rgba(18,18,18,0.95)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 12, backdropFilter: 'blur(10px)',
                }}
                formatter={v => [`${v}%`, 'Avg Score']}
              />
              <Bar dataKey="avg" radius={[0, 8, 8, 0]}>
                {topicData.map((_, i) => (
                  <Cell key={i} fill={`rgba(255,255,255,${0.12 + (i * 0.06)})`}
                    stroke="rgba(255,255,255,0.2)" strokeWidth={1} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {radarData.length >= 3 && (
          <div className="chart-wrapper stagger-4">
            <div className="chart-title">🕸️ Skill Radar</div>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#999', fontSize: 11 }} />
                <Radar name="Score" dataKey="score" stroke={CHART_STROKE} fill={CHART_FILL} fillOpacity={0.3} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Weak Topics */}
      {data.weak_topics?.length > 0 && (
        <div className="glass-card stagger-4" style={{ marginBottom: '1.35rem' }}>
          <h3 style={{ marginBottom: '0.85rem', fontFamily: 'Outfit, sans-serif', fontSize: '1rem' }}>
            ⚠️ Areas Needing Improvement
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {data.weak_topics.map((t, i) => (
              <span key={i} className="badge badge-warning" style={{ fontSize: '0.82rem', padding: '0.35rem 0.85rem' }}>
                ⚠️ {t.slice(0, 50)}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Recent Results Table */}
      <div className="glass-card stagger-5">
        <h3 style={{ marginBottom: '1.1rem', fontFamily: 'Outfit, sans-serif', fontSize: '1rem' }}>
          📋 Recent Quiz Activity
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                {['Topic', 'Level', 'Score', 'Date'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.recent_results.slice(0, 10).map((r, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>{r.topic}</td>
                  <td>
                    <span className={`badge badge-${r.level === 'beginner' ? 'success' : r.level === 'intermediate' ? 'warning' : 'danger'}`}>{r.level}</span>
                  </td>
                  <td>
                    <span style={{ fontWeight: 700 }}>{r.percentage}%</span>
                    <span style={{ color: 'var(--text-muted)', marginLeft: '0.4rem', fontSize: '0.78rem' }}>
                      ({r.score}/{r.total})
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {new Date(r.date).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="fade-in">
      <div className="page-header"><h1>📊 Analytics Dashboard</h1></div>
      <div className="stats-grid">
        {[1,2,3,4].map(i => (
          <div key={i} className="skeleton" style={{ height: 110, borderRadius: 'var(--radius-lg)' }} />
        ))}
      </div>
      <div className="skeleton" style={{ height: 250, borderRadius: 'var(--radius-lg)', marginTop: '1.25rem' }} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginTop: '1.25rem' }}>
        <div className="skeleton" style={{ height: 260, borderRadius: 'var(--radius-lg)' }} />
        <div className="skeleton" style={{ height: 260, borderRadius: 'var(--radius-lg)' }} />
      </div>
    </div>
  );
}
