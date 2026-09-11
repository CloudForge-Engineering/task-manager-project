import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';

function Home() {
    const [backendStatus, setBackendStatus] = useState('Checking...');
    const [error, setError] = useState('');

    useEffect(() => {
        async function checkBackend() {
            try {
                const data = await apiRequest('/health');

                setBackendStatus(
                    `${data.status} - ${data.service}`
                );
            } catch (err) {
                setError(err.message);
                setBackendStatus('Unavailable');
            }
        }

        checkBackend();
    }, []);

    return (
        <div>
            <h1>Three-Tier Task Manager</h1>

            <h2>System Status</h2>

            <p>
                Backend:{' '}
                <strong>{backendStatus}</strong>
            </p>

            {error && (
                <p>
                    Error: {error}
                </p>
            )}
        </div>
    );
}

export default Home;
