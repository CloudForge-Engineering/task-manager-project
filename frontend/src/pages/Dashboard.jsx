
import { useEffect, useState } from 'react';

import Header from '../components/Header';
import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';

import { apiRequest } from '../services/api';

function Dashboard({ user, onLogout }) {
    const [tasks, setTasks] = useState([]);
    const [editingTask, setEditingTask] = useState(null);

    const [health, setHealth] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    async function loadTasks() {
        try {
            setLoading(true);

            const data = await apiRequest('/api/tasks');

            setTasks(data.tasks || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function loadHealth() {
        try {
            const data = await apiRequest('/health');

            setHealth(
                `${data.status} - ${data.service}`
            );
        } catch {
            setHealth('Unavailable');
        }
    }

    useEffect(() => {
        loadTasks();
        loadHealth();
    }, []);

    async function createTask(task) {
        try {
            await apiRequest('/api/tasks', {
                method: 'POST',
                body: JSON.stringify(task)
            });

            await loadTasks();
        } catch (err) {
            setError(err.message);
        }
    }

    async function updateTask(task) {
        try {
            await apiRequest(
                `/api/tasks/${editingTask.id}`,
                {
                    method: 'PATCH',
                    body: JSON.stringify(task)
                }
            );

            setEditingTask(null);

            await loadTasks();
        } catch (err) {
            setError(err.message);
        }
    }

    async function deleteTask(id) {
        const confirmed = window.confirm(
            'Delete this task?'
        );

        if (!confirmed) return;

        try {
            await apiRequest(`/api/tasks/${id}`, {
                method: 'DELETE'
            });

            await loadTasks();
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <>
            <Header
                user={user}
                onLogout={onLogout}
            />

            <main className="dashboard">
                <div className="health-banner">
                    Backend Status:
                    <strong>{health}</strong>
                </div>

                {error && (
                    <div className="error">
                        {error}
                    </div>
                )}

                <div className="dashboard-grid">
                    <TaskForm
                        onCreate={createTask}
                        editingTask={editingTask}
                        onUpdate={updateTask}
                        onCancel={() =>
                            setEditingTask(null)
                        }
                    />

                    <div>
                        <h2>My Tasks</h2>

                        {loading ? (
                            <p>Loading tasks...</p>
                        ) : (
                            <TaskList
                                tasks={tasks}
                                onEdit={setEditingTask}
                                onDelete={deleteTask}
                            />
                        )}
                    </div>
                </div>
            </main>
        </>
    );
}

export default Dashboard;
