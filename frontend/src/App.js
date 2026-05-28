import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await fetch(`${API_URL}/api/tasks/`);
      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError('Failed to load tasks. Make sure the API is running.');
    } finally {
      setLoading(false);
    }
  };

  const addTask = async () => {
    if (!title.trim()) return;
    setAdding(true);
    setError('');
    try {
      const response = await fetch(`${API_URL}/api/tasks/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), is_completed: false }),
      });
      if (!response.ok) throw new Error('Failed to add task');
      const newTask = await response.json();
      setTasks(prev => [newTask, ...prev]);
      setTitle('');
    } catch (err) {
      setError('Failed to add task. Please try again.');
    } finally {
      setAdding(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') addTask();
  };

  const completedCount = tasks.filter(t => t.is_completed).length;

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-mark">T</span>
            <span className="logo-text">askr</span>
          </div>
          <div className="stats">
            <span className="stat-badge">{tasks.length} total</span>
            <span className="stat-badge accent">{completedCount} done</span>
          </div>
        </div>
      </header>

      <main className="main">
        <div className="container">
          <div className="hero">
            <h1 className="title">Your Tasks</h1>
            <p className="subtitle">Stay on top of everything that matters.</p>
          </div>

          <div className="input-section">
            <div className="input-row">
              <input
                className="task-input"
                type="text"
                placeholder="What needs to be done?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={adding}
              />
              <button
                className="add-btn"
                onClick={addTask}
                disabled={adding || !title.trim()}
              >
                {adding ? (
                  <span className="spinner" />
                ) : (
                  <>
                    <span className="btn-icon">+</span>
                    <span>Add Task</span>
                  </>
                )}
              </button>
            </div>
            {error && <p className="error-msg">{error}</p>}
          </div>

          <div className="task-list-section">
            {loading ? (
              <div className="loading-state">
                <div className="loading-dots">
                  <span /><span /><span />
                </div>
                <p>Loading tasks...</p>
              </div>
            ) : tasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">✦</div>
                <p>No tasks yet. Add one above!</p>
              </div>
            ) : (
              <ul className="task-list">
                {tasks.map((task, i) => (
                  <li
                    key={task.id}
                    className={`task-item ${task.is_completed ? 'completed' : ''}`}
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    <div className="task-status">
                      {task.is_completed ? (
                        <span className="check-icon">✓</span>
                      ) : (
                        <span className="pending-icon" />
                      )}
                    </div>
                    <span className="task-title">{task.title}</span>
                    <span className={`task-badge ${task.is_completed ? 'badge-done' : 'badge-pending'}`}>
                      {task.is_completed ? 'Done' : 'Pending'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>

      <footer className="footer">
        <p>Task Manager · Django REST + React</p>
      </footer>
    </div>
  );
}

export default App;
