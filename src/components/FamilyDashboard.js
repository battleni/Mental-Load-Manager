import React from 'react';
import { useApp } from '../store/AppContext';

export default function FamilyDashboard() {
    const { state } = useApp();

    const getMemberTasks = (memberName) => {
        return state.tasks.filter(
            (t) => t.assignedTo === memberName && t.status === 'pending'
        );
    };

    const getCompletedCount = (memberName) => {
        return state.tasks.filter(
            (t) => t.assignedTo === memberName && t.status === 'completed'
        ).length;
    };

    const unassignedTasks = state.tasks.filter(
        (t) => !t.assignedTo && t.status === 'pending'
    );

    if (state.familyMembers.length === 0) {
        return (
            <div className="family-dashboard">
                <div className="page-header">
                    <h1>👨‍👩‍👧‍👦 Family Dashboard</h1>
                    <p className="subtitle">See who's doing what at a glance.</p>
                </div>
                <div className="empty-state">
                    <p>No family members added yet. Go to <strong>Settings</strong> to add your household members.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="family-dashboard">
            <div className="page-header">
                <h1>👨‍👩‍👧‍👦 Family Dashboard</h1>
                <p className="subtitle">See who's doing what at a glance.</p>
            </div>

            <div className="family-grid">
                {state.familyMembers.map((member) => {
                    const tasks = getMemberTasks(member.name);
                    const completed = getCompletedCount(member.name);
                    return (
                        <div key={member.id} className="member-card">
                            <div className="member-header">
                                <div className="member-avatar">
                                    {member.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h3>{member.name}</h3>
                                    <span className="member-age">Age {member.age}</span>
                                </div>
                            </div>

                            <div className="member-stats">
                                <div className="stat">
                                    <span className="stat-number">{tasks.length}</span>
                                    <span className="stat-label">Pending</span>
                                </div>
                                <div className="stat">
                                    <span className="stat-number">{completed}</span>
                                    <span className="stat-label">Done</span>
                                </div>
                            </div>

                            {tasks.length > 0 ? (
                                <ul className="member-task-list">
                                    {tasks.slice(0, 5).map((task) => (
                                        <li key={task.id} className={`member-task priority-${task.priority}`}>
                                            <span className="task-dot"></span>
                                            {task.title}
                                            {task.dueDate && (
                                                <span className="task-due">
                                                    {new Date(task.dueDate).toLocaleDateString()}
                                                </span>
                                            )}
                                        </li>
                                    ))}
                                    {tasks.length > 5 && (
                                        <li className="more-tasks">+{tasks.length - 5} more</li>
                                    )}
                                </ul>
                            ) : (
                                <p className="no-tasks">No pending tasks 🎉</p>
                            )}

                            {member.capabilities.length > 0 && (
                                <div className="member-capabilities">
                                    {member.capabilities.slice(0, 3).map((cap, i) => (
                                        <span key={i} className="cap-tag">{cap}</span>
                                    ))}
                                    {member.capabilities.length > 3 && (
                                        <span className="cap-tag more">+{member.capabilities.length - 3}</span>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {unassignedTasks.length > 0 && (
                <div className="unassigned-section">
                    <h2>⚠️ Unassigned Tasks ({unassignedTasks.length})</h2>
                    <ul className="unassigned-list">
                        {unassignedTasks.map((task) => (
                            <li key={task.id}>{task.title}</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
