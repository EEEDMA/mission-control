import { useState } from 'react';
import './App.css';
import { AGENTS, INITIAL_APPROVALS, INITIAL_CALENDAR_EVENTS, OFFICE_POSITIONS } from './data';

// ——— Helpers ———
function getDateLabel(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset * 7);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}
function isoToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function dayOffset(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target - today) / 86400000);
}

// ——— Team Screen ———
function TeamScreen({ agents, onStatusChange, onTaskChange, onSoulChange }) {
  return (
    <div className="screen-container">
      <div className="screen-header">
        <h2>👥 Team Structure</h2>
        <p className="screen-subtitle">Our organization's agents and their current status</p>
      </div>
      <div className="agent-grid">
        {agents.map(agent => (
          <div key={agent.id} className="agent-card" style={{ '--agent-color': agent.color }}>
            <div className="agent-card-header">
              <span className="agent-avatar">{agent.emoji}</span>
              <div className="agent-title">
                <span className="agent-name">{agent.name}</span>
                <span className="agent-role">{agent.role}</span>
                {agent.master && <span className="master-badge">⭐ MASTER</span>}
              </div>
              <select
                className="status-select"
                value={agent.status}
                onChange={e => onStatusChange(agent.id, e.target.value)}
              >
                <option value="working">🟢 Working</option>
                <option value="idle">🔵 Idle</option>
                <option value="done">✅ Done</option>
              </select>
            </div>

            <div className="agent-info">
              <div className="info-row">
                <span className="info-label">Model:</span>
                <span className="info-value">{agent.model}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Soul:</span>
                <textarea
                  className="soul-input"
                  value={agent.mission}
                  onChange={e => onSoulChange(agent.id, e.target.value)}
                  rows={2}
                />
              </div>
              <div className="info-row">
                <span className="info-label">Responsibilities:</span>
                <ul className="resp-list">
                  {agent.responsibilities.map(r => <li key={r}>{r}</li>)}
                </ul>
              </div>
              <div className="info-row">
                <span className="info-label">Current Task:</span>
                <input
                  className="task-input"
                  type="text"
                  value={agent.currentTask}
                  onChange={e => onTaskChange(agent.id, e.target.value)}
                  placeholder="What are they working on?"
                />
              </div>
              <div className="info-row">
                <span className="info-label">Status:</span>
                <span className={`status-badge status-${agent.status}`}>{agent.status.toUpperCase()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ——— Calendar Screen ———
function CalendarScreen({ agents, events, approvals, onToggleApproval }) {
  const today = isoToday();
  const weeks = [-1, 0, 1].map(w => {
    const base = new Date();
    base.setDate(base.getDate() + w * 7);
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(base);
      d.setDate(d.getDate() + i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      days.push({ iso, label: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) });
    }
    return { label: getDateLabel(w), days };
  });

  const agentMap = Object.fromEntries(agents.map(a => [a.id, a]));

  const getEventsForDate = (dateIso) =>
    events.filter(e => e.date === dateIso);

  const pendingApprovals = approvals.filter(a => !a.approved);

  return (
    <div className="screen-container">
      <div className="screen-header">
        <h2>📅 Calendar — 3 Week View</h2>
        <p className="screen-subtitle">Team schedules, tasks, and approvals</p>
      </div>

      {/* Pending Approvals */}
      {pendingApprovals.length > 0 && (
        <div className="approvals-section">
          <h3>🔔 Pending Approvals — Next Day Actions</h3>
          <div className="approval-list">
            {pendingApprovals.map(ap => {
              const ag = agentMap[ap.agent];
              return (
                <div key={ap.id} className="approval-item">
                  <span className="approval-agent">{ag?.emoji} {ag?.name}</span>
                  <span className="approval-text">{ap.text}</span>
                  <span className="approval-day">📅 {ap.day}</span>
                  <button
                    className={`approve-btn ${ap.approved ? 'approved' : ''}`}
                    onClick={() => onToggleApproval(ap.id)}
                  >
                    {ap.approved ? '✅ Approved' : '☐ Approve'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3-Week Calendar Grid */}
      <div className="calendar-grid">
        {weeks.map((week, wi) => (
          <div key={wi} className="calendar-week">
            <div className="week-label">{week.label}</div>
            <div className="week-days">
              {week.days.map(day => {
                const dayEvents = getEventsForDate(day.iso);
                const isToday = day.iso === today;
                return (
                  <div key={day.iso} className={`calendar-day ${isToday ? 'today' : ''}`}>
                    <div className="day-label">{day.label}</div>
                    <div className="day-events">
                      {dayEvents.length === 0 && <span className="no-events">—</span>}
                      {dayEvents.map((ev, idx) => {
                        const ag = agentMap[ev.agent];
                        return (
                          <div key={idx} className={`event event-${ev.type}`} title={ev.task}>
                            <span className="event-emoji">{ag?.emoji}</span>
                            <span className="event-text">{ev.task}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ——— Office Screen (Pixel Art) ———
const ROOM_COLS = 7;
const ROOM_ROWS = 4;

function OfficeScreen({ agents }) {
  // Build pixel grid
  const cells = Array.from({ length: ROOM_ROWS * ROOM_COLS }, () => null);
  const agentMap = Object.fromEntries(agents.map(a => [a.id, a]));
  const posMap = OFFICE_POSITIONS;

  Object.entries(posMap).forEach(([agentId, pos]) => {
    const idx = pos.y * ROOM_COLS + pos.x;
    if (idx < cells.length) cells[idx] = { agentId, ...pos };
  });

  return (
    <div className="screen-container">
      <div className="screen-header">
        <h2>🏢 Office View — Live Agents</h2>
        <p className="screen-subtitle">Pixel art representation of our team at work</p>
      </div>
      <div className="office-wrapper">
        <div className="office-grid">
          {cells.map((cell, idx) => {
            const row = Math.floor(idx / ROOM_COLS);
            const col = idx % ROOM_COLS;
            return (
              <div key={idx} className="office-cell">
                {cell ? (() => {
                  const ag = agentMap[cell.agentId];
                  return (
                    <div className="office-agent" title={ag?.currentTask}>
                      <div className="agent-pixel">{ag?.emoji}</div>
                      <div className="agent-thought">
                        {ag?.currentTask || 'Idle...'}
                      </div>
                      <div className="agent-status-dot" data-status={ag?.status}></div>
                    </div>
                  );
                })() : (
                  <div className="office-empty"></div>
                )}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="office-legend">
          {agents.map(ag => (
            <div key={ag.id} className="legend-item">
              <span className="legend-emoji">{ag.emoji}</span>
              <span className="legend-name">{ag.name}</span>
              <span className={`legend-status status-${ag.status}`}>{ag.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ——— Main App ———
export default function App() {
  const [agents, setAgents] = useState(AGENTS);
  const [approvals, setApprovals] = useState(INITIAL_APPROVALS);
  const [events] = useState(INITIAL_CALENDAR_EVENTS);
  const [tab, setTab] = useState('team');

  const handleStatusChange = (id, status) =>
    setAgents(prev => prev.map(a => a.id === id ? { ...a, status } : a));

  const handleTaskChange = (id, task) =>
    setAgents(prev => prev.map(a => a.id === id ? { ...a, currentTask: task } : a));

  const handleSoulChange = (id, mission) =>
    setAgents(prev => prev.map(a => a.id === id ? { ...a, mission } : a));

  const handleToggleApproval = (id) =>
    setApprovals(prev => prev.map(a => a.id === id ? { ...a, approved: !a.approved } : a));

  return (
    <div className="app">
      {/* Top Nav */}
      <nav className="top-nav">
        <div className="nav-brand">🏢 MISSION CONTROL</div>
        <div className="nav-tabs">
          <button className={`nav-tab ${tab === 'team' ? 'active' : ''}`} onClick={() => setTab('team')}>👥 Team</button>
          <button className={`nav-tab ${tab === 'calendar' ? 'active' : ''}`} onClick={() => setTab('calendar')}>📅 Calendar</button>
          <button className={`nav-tab ${tab === 'office' ? 'active' : ''}`} onClick={() => setTab('office')}>🏢 Office</button>
        </div>
        <div className="nav-time">{new Date().toLocaleString()}</div>
      </nav>

      {/* Content */}
      <main className="main-content">
        {tab === 'team' && (
          <TeamScreen
            agents={agents}
            onStatusChange={handleStatusChange}
            onTaskChange={handleTaskChange}
            onSoulChange={handleSoulChange}
          />
        )}
        {tab === 'calendar' && (
          <CalendarScreen
            agents={agents}
            events={events}
            approvals={approvals}
            onToggleApproval={handleToggleApproval}
          />
        )}
        {tab === 'office' && (
          <OfficeScreen agents={agents} />
        )}
      </main>
    </div>
  );
}