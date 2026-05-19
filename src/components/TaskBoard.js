import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { reprioritizeAndAssign } from '../services/ai';
import TaskCard from './TaskCard';

export default function TaskBoard() {
    const { state, dispatch } = useApp();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('all'); // all, pending, completed

    const filteredTasks = state.tasks.filter((t) => {
        if (filter === 'pending') return t.status === 'pending';
        if (filter === 'completed') return t.status === 'completed';
        return true;
    });

    const priorityOrder = { high: 0, medium: 1, low: 2 };
    const sortedTasks = [...filteredTasks].sort((a, b) => {
        // Sort by priority first, then by due date
        const pDiff = (priorityOrder[a.priority] || 1) - (priorityOrder[b.priority] || 1);
        if (pDiff !== 0) return pDiff;
        if (a.dueDate && b.dueDate) return new Date(a.dueDate) - new Date(b.dueDate);
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return 0;
    });

    const handleReSort = async () => {
        setLoading(true);
        setError('');
        try {
            const updated = await reprioritizeAndAssign({
                tasks: state.tasks,
                apiKey: state.preferences.apiKey,
                familyMembers: state.familyMembers,
                feedback: state.feedback,
                preferences: state.preferences,
            });
            // Merge updated priorities/assignments into existing tasks
            const merged = state.tasks.map((task) => {
                const match = updated.find((u) => u.id === task.id);
                if (match) {
                    return { ...task, priority: match.priority, assignedTo: match.assignedTo };
                }
                return task;
            });
            dispatch({ type: 'SET_TASKS', payload: merged });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="task-board">
            <div className="page-header">
                <h1>📋 Task Board</h1>
                <p className="subtitle">Your prioritized task list, sorted by urgency.</p>
            </div>

            <div className="board-controls">
                <div className="filter-tabs">
                    <button
                        className={`tab ${filter === 'all' ? 'active' : ''}`}
                        onClick={() => setFilter('all')}
                    >
                        All ({state.tasks.length})
                    </button>
                    <button
                        className={`tab ${filter === 'pending' ? 'active' : ''}`}
                        onClick={() => setFilter('pending')}
                    >
                        Pending ({state.tasks.filter((t) => t.status === 'pending').length})
                    </button>
                    <button
                        className={`tab ${filter === 'completed' ? 'active' : ''}`}
                        onClick={() => setFilter('completed')}
                    >
                        Done ({state.tasks.filter((t) => t.status === 'completed').length})
                    </button>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={handleReSort}
                    disabled={loading || !state.preferences.apiKey || state.tasks.length === 0}
                >
                    {loading ? '🤖 Re-sorting...' : '🔄 AI Re-sort & Assign'}
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            {sortedTasks.length === 0 ? (
                <div className="empty-state">
                    <p>No tasks yet. Head to <strong>Brain Dump</strong> to add some!</p>
                </div>
            ) : (
                <div className="task-list">
                    {sortedTasks.map((task) => (
                        <TaskCard key={task.id} task={task} />
                    ))}
                </div>
            )}
        </div>
    );
}
