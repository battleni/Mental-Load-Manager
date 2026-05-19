import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { processBrainDump } from '../services/ai';

export default function BrainDump() {
    const { state, dispatch } = useApp();
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!text.trim()) return;

        setLoading(true);
        setError('');

        try {
            const tasks = await processBrainDump({
                text,
                apiKey: state.preferences.apiKey,
                familyMembers: state.familyMembers,
                feedback: state.feedback,
                preferences: state.preferences,
            });
            dispatch({ type: 'ADD_TASKS', payload: tasks });
            setText('');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleQuickAdd = (e) => {
        e.preventDefault();
        if (!text.trim()) return;
        // Quick add without AI — just split by newlines
        const lines = text.split('\n').filter((l) => l.trim());
        const tasks = lines.map((line) => ({ title: line.trim() }));
        dispatch({ type: 'ADD_TASKS', payload: tasks });
        setText('');
    };

    return (
        <div className="brain-dump">
            <div className="page-header">
                <h1>🧠 Brain Dump</h1>
                <p className="subtitle">Get it all out of your head. Type everything — the AI will sort it out.</p>
            </div>

            <form className="dump-form" onSubmit={handleSubmit}>
                <textarea
                    className="dump-input"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type everything on your mind...&#10;&#10;e.g., Pick up kids at 3pm, grocery shopping - need milk eggs bread, schedule dentist appointment for Thursday, someone needs to mow the lawn, dust the living room, drive Tyler to soccer practice Saturday at 9am..."
                    rows={8}
                />

                {error && <div className="error-message">{error}</div>}

                <div className="dump-actions">
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading || !text.trim()}
                    >
                        {loading ? '🤖 AI is thinking...' : '✨ Sort with AI'}
                    </button>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={handleQuickAdd}
                        disabled={loading || !text.trim()}
                    >
                        ⚡ Quick Add (no AI)
                    </button>
                </div>
            </form>

            {!state.preferences.apiKey && (
                <div className="info-banner">
                    💡 Add your OpenAI API key in <strong>Settings</strong> to enable AI sorting and smart delegation.
                    You can still use Quick Add without an API key.
                </div>
            )}

            {state.familyMembers.length === 0 && (
                <div className="info-banner">
                    👨‍👩‍👧‍👦 Add your family members in <strong>Settings</strong> so the AI can assign tasks appropriately.
                </div>
            )}
        </div>
    );
}
