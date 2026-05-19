import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const AppContext = createContext();

const STORAGE_KEY = 'mental-load-manager';

function loadState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw);
    } catch (e) {
        console.error('Failed to load state', e);
    }
    return null;
}

const defaultState = {
    tasks: [],
    familyMembers: [],
    feedback: [],
    preferences: {
        aiProvider: 'openai',
        apiKey: '',
        customRules: '',
    },
};

function appReducer(state, action) {
    switch (action.type) {
        case 'ADD_TASKS': {
            const newTasks = action.payload.map((t) => ({
                id: uuidv4(),
                title: t.title || t,
                description: t.description || '',
                dueDate: t.dueDate || '',
                priority: t.priority || 'medium',
                assignedTo: t.assignedTo || null,
                status: 'pending',
                category: t.category || '',
                createdAt: new Date().toISOString(),
            }));
            return { ...state, tasks: [...state.tasks, ...newTasks] };
        }
        case 'UPDATE_TASK':
            return {
                ...state,
                tasks: state.tasks.map((t) =>
                    t.id === action.payload.id ? { ...t, ...action.payload } : t
                ),
            };
        case 'DELETE_TASK':
            return {
                ...state,
                tasks: state.tasks.filter((t) => t.id !== action.payload),
            };
        case 'SET_TASKS':
            return { ...state, tasks: action.payload };
        case 'ADD_FAMILY_MEMBER': {
            const member = {
                id: uuidv4(),
                name: action.payload.name,
                age: action.payload.age,
                capabilities: action.payload.capabilities || [],
                restrictions: action.payload.restrictions || [],
            };
            return { ...state, familyMembers: [...state.familyMembers, member] };
        }
        case 'UPDATE_FAMILY_MEMBER':
            return {
                ...state,
                familyMembers: state.familyMembers.map((m) =>
                    m.id === action.payload.id ? { ...m, ...action.payload } : m
                ),
            };
        case 'DELETE_FAMILY_MEMBER':
            return {
                ...state,
                familyMembers: state.familyMembers.filter((m) => m.id !== action.payload),
            };
        case 'ADD_FEEDBACK': {
            const fb = {
                id: uuidv4(),
                taskId: action.payload.taskId,
                feedbackType: action.payload.feedbackType,
                content: action.payload.content,
                timestamp: new Date().toISOString(),
            };
            return { ...state, feedback: [...state.feedback, fb] };
        }
        case 'UPDATE_PREFERENCES':
            return {
                ...state,
                preferences: { ...state.preferences, ...action.payload },
            };
        default:
            return state;
    }
}

export function AppProvider({ children }) {
    const [state, dispatch] = useReducer(appReducer, loadState() || defaultState);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }, [state]);

    return (
        <AppContext.Provider value={{ state, dispatch }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const context = useContext(AppContext);
    if (!context) throw new Error('useApp must be used within AppProvider');
    return context;
}
