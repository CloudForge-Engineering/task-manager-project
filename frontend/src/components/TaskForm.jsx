
import { useState, useEffect } from 'react';

function TaskForm({
    onCreate,
    editingTask,
    onUpdate,
    onCancel
}) {
    const [title, setTitle] = useState(
        editingTask?.title || ''
    );

    const [description, setDescription] = useState(
        editingTask?.description || ''
    );

    const [status, setStatus] = useState(
        editingTask?.status || 'pending'
    );

    useEffect(() => {
        if (editingTask) {
            setTitle(editingTask.title);
            setDescription(editingTask.description);
            setStatus(editingTask.status);
        } else {
            setTitle('');
            setDescription('');
            setStatus('pending');
        }
    }, [editingTask]);

    function handleSubmit(e) {
        e.preventDefault();

        const task = {
            title,
            description,
            status
        };

        if (editingTask) {
            onUpdate(task);
        } else {
            onCreate(task);
        }

        setTitle('');
        setDescription('');
        setStatus('pending');
    }

    return (
        <div className="task-form-card">
            <h2>
                {editingTask
                    ? 'Edit Task'
                    : 'Create New Task'}
            </h2>

            <form onSubmit={handleSubmit}>
                <label>Title</label>

                <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <label>Description</label>

                <textarea
                    rows="4"
                    value={description}
                    onChange={(e) =>
                        setDescription(e.target.value)
                    }
                />

                <label>Status</label>

                <select
                    value={status}
                    onChange={(e) =>
                        setStatus(e.target.value)
                    }
                >
                    <option value="pending">
                        Pending
                    </option>

                    <option value="in-progress">
                        In Progress
                    </option>

                    <option value="completed">
                        Completed
                    </option>
                </select>

                <div className="form-actions">
                    <button type="submit">
                        {editingTask
                            ? 'Update Task'
                            : 'Create Task'}
                    </button>

                    {editingTask && (
                        <button
                            type="button"
                            className="secondary"
                            onClick={onCancel}
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}

export default TaskForm;
