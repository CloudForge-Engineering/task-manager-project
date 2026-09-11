const pool = require('../config/database');
const ALLOWED_STATUSES = [
    'pending',
    'in-progress',
    'completed',
    'cancelled'
];



async function getTasks(req, res) {
    try {
        const userId = req.user.userId;

        const [tasks] = await pool.query(
            `SELECT id, user_id, title, description, status, created_at, updated_at
             FROM tasks
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [userId]
        );

        res.status(200).json({
            tasks
        });
    } catch (error) {
        console.error('Get tasks error:', error.message);

        res.status(500).json({
            error: 'Internal server error'
        });
    }
}

async function createTask(req, res) {
    try {
        const userId = req.user.userId;

        const {
            title,
            description
        } = req.body;

        if (!title) {
            return res.status(400).json({
                error: 'Task title is required'
            });
        }

        const [result] = await pool.query(
            `INSERT INTO tasks (
                user_id,
                title,
                description,
                status
            )
            VALUES (?, ?, ?, ?)`,
            [
                userId,
                title,
                description || null,
                'pending'
            ]
        );

        const [tasks] = await pool.query(
            `SELECT id, user_id, title, description, status, created_at, updated_at
             FROM tasks
             WHERE id = ? AND user_id = ?`,
            [result.insertId, userId]
        );

        res.status(201).json({
            message: 'Task created successfully',
            task: tasks[0]
        });

    } catch (error) {
        console.error('Create task error:', error.message);

        res.status(500).json({
            error: 'Internal server error'
        });
    }
}

async function getTaskById(req, res) {
    try {
        const userId = req.user.userId;
        const taskId = req.params.id;

        const [tasks] = await pool.query(
            `SELECT id, user_id, title, description, status, created_at, updated_at
             FROM tasks
             WHERE id = ? AND user_id = ?`,
            [taskId, userId]
        );

        if (tasks.length === 0) {
            return res.status(404).json({
                error: 'Task not found'
            });
        }

        res.status(200).json({
            task: tasks[0]
        });

    } catch (error) {
        console.error('Get task error:', error.message);

        res.status(500).json({
            error: 'Internal server error'
        });
    }
}


async function updateTask(req, res) {
    try {
        const userId = req.user.userId;
        const taskId = req.params.id;

        const {
            title,
            description,
            status
        } = req.body;
	if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
		return res.status(400).json({
			error: 'Invalid status',
			allowed: ALLOWED_STATUSES
		});
	}

        if (!title && !description && !status) {
            return res.status(400).json({
                error: 'At least one field is required'
            });
        }

        const [result] = await pool.query(
            `UPDATE tasks
             SET
                 title = COALESCE(?, title),
                 description = COALESCE(?, description),
                 status = COALESCE(?, status)
             WHERE id = ?
             AND user_id = ?`,
            [
                title || null,
                description || null,
                status || null,
                taskId,
                userId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: 'Task not found'
            });
        }

        const [tasks] = await pool.query(
            `SELECT id, user_id, title, description, status, created_at, updated_at
             FROM tasks
             WHERE id = ?
             AND user_id = ?`,
            [taskId, userId]
        );

        res.status(200).json({
            message: 'Task updated successfully',
            task: tasks[0]
        });

    } catch (error) {
        console.error('Update task error:', error.message);

        res.status(500).json({
            error: 'Internal server error'
        });
    }
}


async function deleteTask(req, res) {
    try {
        const userId = req.user.userId;
        const taskId = req.params.id;

        const [result] = await pool.query(
            `DELETE FROM tasks
             WHERE id = ?
             AND user_id = ?`,
            [taskId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: 'Task not found'
            });
        }

        res.status(200).json({
            message: 'Task deleted successfully'
        });

    } catch (error) {
        console.error('Delete task error:', error.message);

        res.status(500).json({
            error: 'Internal server error'
        });
    }
}

module.exports = {
    getTasks, createTask, getTaskById, updateTask, deleteTask
};
