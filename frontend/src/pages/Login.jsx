
import { useState } from 'react';
import { apiRequest } from '../services/api';

function Login({ onLogin, onNavigate }) {
    const [form, setForm] = useState({
        email: '',
        password: ''
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();

        setError('');

        try {
            setLoading(true);

            const data = await apiRequest(
                '/api/auth/login',
                {
                    method: 'POST',
                    body: JSON.stringify(form)
                }
            );

            localStorage.setItem('token', data.token);
            localStorage.setItem(
                'user',
                JSON.stringify(data.user)
            );

            onLogin(data.user);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1>Login</h1>

                <p>
                    Access your personalized tasks
                </p>

                <form onSubmit={handleSubmit}>
                    <label>Email</label>

                    <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <label>Password</label>

                    <input
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        required
                    />

                    <button disabled={loading}>
                        {loading
                            ? 'Logging in...'
                            : 'Login'}
                    </button>
                </form>

                {error && (
                    <p className="error">
                        {error}
                    </p>
                )}

                <p className="switch">
                    Don't have an account?
                </p>

                <button
                    className="link-btn"
                    onClick={() => onNavigate('register')}
                >
                    Register
                </button>
            </div>
        </div>
    );
}

export default Login;
