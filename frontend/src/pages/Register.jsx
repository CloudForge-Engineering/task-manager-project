
import { useState } from 'react';
import { apiRequest } from '../services/api';

function Register({ onNavigate }) {
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: ''
    });

    const [message, setMessage] = useState('');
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

        setMessage('');
        setError('');

        try {
            setLoading(true);

            const data = await apiRequest(
                '/api/auth/register',
                {
                    method: 'POST',
                    body: JSON.stringify(form)
                }
            );

            setMessage(data.message);

            setForm({
                name: '',
                email: '',
                password: ''
            });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1>Create Account</h1>

                <p>
                    Register for the Three-Tier Task Manager
                </p>

                <form onSubmit={handleSubmit}>
                    <label>Name</label>

                    <input
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                    />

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
                            ? 'Registering...'
                            : 'Register'}
                    </button>
                </form>

                {message && (
                    <p className="success">
                        {message}
                    </p>
                )}

                {error && (
                    <p className="error">
                        {error}
                    </p>
                )}

                <p className="switch">
                    Already have an account?
                </p>

                <button
                    className="link-btn"
                    onClick={() => onNavigate('login')}
                >
                    Login
                </button>
            </div>
        </div>
    );
}

export default Register;
