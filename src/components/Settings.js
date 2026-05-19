import React, { useState } from 'react';
import { useApp } from '../store/AppContext';

export default function Settings() {
    const { state, dispatch } = useApp();
    const [newMember, setNewMember] = useState({ name: '', age: '', capabilities: '', restrictions: '' });
    const [editingId, setEditingId] = useState(null);
    const [editMember, setEditMember] = useState(null);

    const handleAddMember = (e) => {
        e.preventDefault();
        if (!newMember.name || !newMember.age) return;
        dispatch({
            type: 'ADD_FAMILY_MEMBER',
            payload: {
                name: newMember.name,
                age: parseInt(newMember.age, 10),
                capabilities: newMember.capabilities.split(',').map((s) => s.trim()).filter(Boolean),
                restrictions: newMember.restrictions.split(',').map((s) => s.trim()).filter(Boolean),
            },
        });
        setNewMember({ name: '', age: '', capabilities: '', restrictions: '' });
    };

    const handleDeleteMember = (id) => {
        dispatch({ type: 'DELETE_FAMILY_MEMBER', payload: id });
    };

    const handleEditStart = (member) => {
        setEditingId(member.id);
        setEditMember({
            ...member,
            capabilities: member.capabilities.join(', '),
            restrictions: member.restrictions.join(', '),
        });
    };

    const handleEditSave = () => {
        dispatch({
            type: 'UPDATE_FAMILY_MEMBER',
            payload: {
                id: editMember.id,
                name: editMember.name,
                age: parseInt(editMember.age, 10),
                capabilities: editMember.capabilities.split(',').map((s) => s.trim()).filter(Boolean),
                restrictions: editMember.restrictions.split(',').map((s) => s.trim()).filter(Boolean),
            },
        });
        setEditingId(null);
        setEditMember(null);
    };

    const handlePrefsChange = (key, value) => {
        dispatch({ type: 'UPDATE_PREFERENCES', payload: { [key]: value } });
    };

    return (
        <div className="settings">
            <div className="page-header">
                <h1>⚙️ Settings</h1>
                <p className="subtitle">Configure your family and AI preferences.</p>
            </div>

            {/* AI Configuration */}
            <section className="settings-section">
                <h2>🤖 AI Configuration</h2>
                <div className="form-group">
                    <label>OpenAI API Key</label>
                    <input
                        type="password"
                        value={state.preferences.apiKey}
                        onChange={(e) => handlePrefsChange('apiKey', e.target.value)}
                        placeholder="sk-..."
                        className="form-input"
                    />
                    <p className="form-help">
                        Your key is stored locally in your browser and never sent anywhere except OpenAI.
                    </p>
                </div>
                <div className="form-group">
                    <label>Custom Rules for AI</label>
                    <textarea
                        value={state.preferences.customRules}
                        onChange={(e) => handlePrefsChange('customRules', e.target.value)}
                        placeholder="e.g., No screen-related tasks for kids on weekdays. Dad handles all car maintenance. Grocery shopping is always high priority..."
                        className="form-textarea"
                        rows={4}
                    />
                    <p className="form-help">
                        These rules will be included in every AI request to guide sorting and delegation.
                    </p>
                </div>
            </section>

            {/* Family Members */}
            <section className="settings-section">
                <h2>👨‍👩‍👧‍👦 Family Members</h2>

                {state.familyMembers.length > 0 && (
                    <div className="member-list">
                        {state.familyMembers.map((member) => (
                            <div key={member.id} className="member-row">
                                {editingId === member.id ? (
                                    <div className="member-edit-form">
                                        <input
                                            value={editMember.name}
                                            onChange={(e) => setEditMember({ ...editMember, name: e.target.value })}
                                            className="form-input"
                                        />
                                        <input
                                            type="number"
                                            value={editMember.age}
                                            onChange={(e) => setEditMember({ ...editMember, age: e.target.value })}
                                            className="form-input small"
                                        />
                                        <input
                                            value={editMember.capabilities}
                                            onChange={(e) => setEditMember({ ...editMember, capabilities: e.target.value })}
                                            className="form-input"
                                            placeholder="Capabilities (comma-separated)"
                                        />
                                        <input
                                            value={editMember.restrictions}
                                            onChange={(e) => setEditMember({ ...editMember, restrictions: e.target.value })}
                                            className="form-input"
                                            placeholder="Restrictions (comma-separated)"
                                        />
                                        <div className="member-edit-actions">
                                            <button className="btn btn-small btn-primary" onClick={handleEditSave}>Save</button>
                                            <button className="btn btn-small btn-secondary" onClick={() => setEditingId(null)}>Cancel</button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="member-info">
                                            <strong>{member.name}</strong> (age {member.age})
                                            {member.capabilities.length > 0 && (
                                                <div className="member-caps">
                                                    Can: {member.capabilities.join(', ')}
                                                </div>
                                            )}
                                            {member.restrictions.length > 0 && (
                                                <div className="member-restrictions">
                                                    Can't: {member.restrictions.join(', ')}
                                                </div>
                                            )}
                                        </div>
                                        <div className="member-actions">
                                            <button className="btn btn-tiny" onClick={() => handleEditStart(member)}>✏️</button>
                                            <button className="btn btn-tiny btn-danger" onClick={() => handleDeleteMember(member.id)}>🗑️</button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                <form className="add-member-form" onSubmit={handleAddMember}>
                    <h3>Add Family Member</h3>
                    <div className="form-row">
                        <input
                            value={newMember.name}
                            onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                            placeholder="Name"
                            className="form-input"
                            required
                        />
                        <input
                            type="number"
                            value={newMember.age}
                            onChange={(e) => setNewMember({ ...newMember, age: e.target.value })}
                            placeholder="Age"
                            className="form-input small"
                            required
                            min="1"
                            max="120"
                        />
                    </div>
                    <input
                        value={newMember.capabilities}
                        onChange={(e) => setNewMember({ ...newMember, capabilities: e.target.value })}
                        placeholder="Capabilities (comma-separated): drive, cook, do laundry, mow lawn..."
                        className="form-input"
                    />
                    <input
                        value={newMember.restrictions}
                        onChange={(e) => setNewMember({ ...newMember, restrictions: e.target.value })}
                        placeholder="Restrictions (comma-separated): can't drive, no heavy lifting..."
                        className="form-input"
                    />
                    <button type="submit" className="btn btn-primary">
                        ➕ Add Member
                    </button>
                </form>
            </section>

            {/* Feedback History */}
            <section className="settings-section">
                <h2>📝 AI Learning History</h2>
                <p className="form-help">
                    The AI uses your past feedback to improve. Here's what it has learned:
                </p>
                {state.feedback.length === 0 ? (
                    <p className="empty-state-small">No feedback yet. Use the task board to provide corrections.</p>
                ) : (
                    <div className="feedback-history">
                        {state.feedback.slice(-20).reverse().map((fb) => (
                            <div key={fb.id} className="feedback-item">
                                <span className="feedback-type">{fb.feedbackType}</span>
                                <span className="feedback-content">{fb.content}</span>
                                <span className="feedback-time">
                                    {new Date(fb.timestamp).toLocaleDateString()}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Data Management */}
            <section className="settings-section">
                <h2>💾 Data</h2>
                <p className="form-help">All data is stored locally in your browser.</p>
                <div className="data-actions">
                    <button
                        className="btn btn-secondary"
                        onClick={() => {
                            const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = 'mental-load-backup.json';
                            a.click();
                            URL.revokeObjectURL(url);
                        }}
                    >
                        📥 Export Data
                    </button>
                    <button
                        className="btn btn-danger"
                        onClick={() => {
                            if (window.confirm('Are you sure? This will delete all tasks, family members, and feedback.')) {
                                localStorage.removeItem('mental-load-manager');
                                window.location.reload();
                            }
                        }}
                    >
                        🗑️ Reset All Data
                    </button>
                </div>
            </section>
        </div>
    );
}
