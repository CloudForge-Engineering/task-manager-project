import { useState } from 'react';

import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

import './App.css';

function App() {
    const storedUser = localStorage.getItem('user');

    const [user, setUser] = useState(
        storedUser ? JSON.parse(storedUser) : null
    );

    const [page, setPage] = useState(
        user ? 'dashboard' : 'login'
    );

    function handleLogin(userData) {
        setUser(userData);
        setPage('dashboard');
    }

    function handleLogout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        setUser(null);
        setPage('login');
    }

    if (page === 'register') {
        return (
            <Register
                onNavigate={setPage}
            />
        );
    }

    if (page === 'login') {
        return (
            <Login
                onLogin={handleLogin}
                onNavigate={setPage}
            />
        );
    }

    return (
        <Dashboard
            user={user}
            onLogout={handleLogout}
        />
    );
}

export default App;
