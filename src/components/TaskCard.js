import React, { useState } from 'react';
import { useApp } from '../store/AppContext';

export default function TaskCard({ task }) {
    const { state, dispatch } = useApp();
    const [showFeedback, setShowFeedback] = useState(false);
    const [feedbackText, setFeedbackText] = useState('');
    const [editing, setEditing] = useState(false);
    const [editData, setEditData] = useState(task);

    const priorityColors = {
        high: '#ef4444',
        medium: '#f59e0b',
        low: '#22c55e',
    };

    const handleComplete = () => {
        dispatch({
            type: 'UPDATE_TASK',
            payload: { id: task.id, status: task.status === 'completed' ? 'pending' : 'completed' },
        });
    };

    const handleDelete = () => {
        dispatch({ type: 'DELETE_TASK', payload: task.id });
    };

    const handleReassign = (memberName) => {
        dispatch({
            type: 'UPDATE_TASK',
            payload: { id: task.id, assignedTo: memberName },
        });
        dispatch({
            type: 'ADD_FEEDBACK',
            payload: {
                taskId: task.id,
                feedbackType: 'reassign',
                content: `User reassigned "${task.title}" from ${task.assignedTo || 'unassigned'} to ${memberName}`,
            },
        });
    };

    const handleFeedbackSubmit = () => {
        if (!feedbackText.trim()) return;
        dispatch({
            type: 'ADD_FEEDBACK',
            payload: {
                taskId: task.id,
                feedbackType: 'correction',
                content: feedbackText,
            },
        });
        setFeedbackText('');
        setShowFeedback(false);
    };

    const handleEditSave = () => {
        dispatch({ type: 'UPDATE_TASK', payload: editData });
        setEditing(false);
    };

    if (editing) {
        return (
            <div className="task-card editing">
                <input
                    value={editData.title}
                    onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                    className="edit-input"
                />
                <input
                    type="date"
                    value={editData.dueDate ? editData.dueDate.split('T')[0] : ''}
                    onChange={(e) => setEditData({ ...editData, dueDate: e.target.value })}
                    className="edit-input"
                />
                <select
                    value={editData.priority}
                    onChange={(e) => setEditData({ ...editData, priority: e.target.value })}
                    className="edit-input"
                >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                </select>
                <div className="edit-actions">
                    <button className="btn btn-small btn-primary" onClick={handleEditSave}>Save</button>
                    <button className="btn btn-small btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
                </div>
            </div>
        );
    }

    return (
        <div className={`task-card ${task.status === 'completed' ? 'completed' : ''}`}>
            <div className="task-card-header">
                <button
                    className={`check-btn ${task.status === 'completed' ? 'checked' : ''}`}
                    onClick={handleComplete}
                    aria-label="Toggle complete"
                >
                    {task.status === 'completed' ? '✓' : '○'}
                </button>
                <div className="task-info">
                    <h3 className="task-title">{task.title}</h3>
                    {task.description && <p className="task-desc">{task.description}</p>}
                </div>
                <span
                    className="priority-badge"
                    style={{ backgroundColor: priorityColors[task.priority] || priorityColors.medium }}
                >
                    {task.priority}
                </span>
            </div>

            <div className="task-meta">
                {task.dueDate && (
                    <span className="meta-item">📅 {new Date(task.dueDate).toLocaleDateString()}</span>
                )}
                {task.category && <span className="meta-item">🏷️ {task.category}</span>}
                <span className="meta-item assigned">
                    👤 {task.assignedTo || 'Unassigned'}
                </span>
            </div>

            <div className="task-actions">
                <button className="btn btn-tiny" onClick={() => setEditing(true)}>✏️ Edit</button>
                <div className="reassign-dropdown">
                    <select
                        value={task.assignedTo || ''}
                        onChange={(e) => handleReassign(e.target.value)}
                        className="reassign-select"
                    >
                        <option value="">Reassign to...</option>
                        {state.familyMembers.map((m) => (
                            <option key={m.id} value={m.name}>{m.name}</option>
                        ))}
                    </select>
                </div>
                <button className="btn btn-tiny" onClick={() => setShowFeedback(!showFeedback)}>
                    💬 Feedback
                </button>
                <button className="btn btn-tiny btn-danger" onClick={handleDelete}>🗑️</button>
            </div>

            {showFeedback && (
                <div className="feedback-section">
                    <input
                        value={feedbackText}
                        onChange={(e) => setFeedbackText(e.target.value)}
                        placeholder="e.g., This should be higher priority / assign to someone else..."
                        className="feedback-input"
                    />
                    <button className="btn btn-small btn-primary" onClick={handleFeedbackSubmit}>
                        Send Feedback
                    </button>
                </div>
            )}
        </div>
    );
}
