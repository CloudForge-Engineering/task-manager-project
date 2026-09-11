
function TaskList({
    tasks,
    onEdit,
    onDelete
}) {
    if (!tasks.length) {
        return (
            <div className="empty-state">
                <h3>No tasks yet</h3>
                <p>Create your first personalized task.</p>
            </div>
        );
    }

    return (
        <div className="task-list">
            {tasks.map((task) => (
                <div
                    key={task.id}
                    className="task-card"
                >
                    <div className="task-header">
                        <h3>{task.title}</h3>

                        <span
                            className={`status ${task.status}`}
                        >
                            {task.status}
                        </span>
                    </div>

                    <p>{task.description}</p>

                    <small>
                        Created:{' '}
                        {new Date(
                            task.created_at
                        ).toLocaleString()}
                    </small>

                    <div className="task-actions">
                        <button
                            onClick={() => onEdit(task)}
                        >
                            Edit
                        </button>

                        <button
                            className="delete-btn"
                            onClick={() =>
                                onDelete(task.id)
                            }
                        >
                            Delete
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default TaskList;
