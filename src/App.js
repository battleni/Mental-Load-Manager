import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './store/AppContext';
import Navigation from './components/Navigation';
import BrainDump from './components/BrainDump';
import TaskBoard from './components/TaskBoard';
import FamilyDashboard from './components/FamilyDashboard';
import Settings from './components/Settings';
import './App.css';

function App() {
  return (
    <AppProvider>
      <Router>
        <div className="app">
          <Navigation />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<BrainDump />} />
              <Route path="/tasks" element={<TaskBoard />} />
              <Route path="/family" element={<FamilyDashboard />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;
