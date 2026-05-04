import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Employees from './pages/Employees';
import Departments from './pages/Departments';

const App = () => {
    return (
        <Router>
            <div className="app-container">
                <aside className="sidebar">
                    <h2>EmpDir.</h2>
                    <nav>
                        <NavLink to="/" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                            Dashboard
                        </NavLink>
                        <NavLink to="/tasks" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                            Tasks
                        </NavLink>
                        <NavLink to="/employees" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                            Employees
                        </NavLink>
                        <NavLink to="/departments" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                            Departments
                        </NavLink>
                    </nav>
                </aside>
                <main className="main-content">
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/tasks" element={<Tasks />} />
                        <Route path="/employees" element={<Employees />} />
                        <Route path="/departments" element={<Departments />} />
                    </Routes>
                </main>
            </div>
            <ToastContainer position="top-right" autoClose={3000} theme="dark" />
        </Router>
    );
};

export default App;
