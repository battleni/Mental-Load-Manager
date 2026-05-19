import React from 'react';
import { NavLink } from 'react-router-dom';

export default function Navigation() {
    return (
        <nav className="nav-bar">
            <div className="nav-brand">
                <span className="nav-logo">🧠</span>
                <span className="nav-title">Mental Load Manager</span>
            </div>
            <div className="nav-links">
                <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
                    Brain Dump
                </NavLink>
                <NavLink to="/tasks" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    Tasks
                </NavLink>
                <NavLink to="/family" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    Family
                </NavLink>
                <NavLink to="/settings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    Settings
                </NavLink>
            </div>
        </nav>
    );
}
