const express = require('express');
const authenticateToken = require('../middleware/authMiddleware');
const { getTasks, createTask, getTaskById, updateTask, deleteTask } = require('../controllers/taskController');

const router = express.Router();

router.get('/tasks', authenticateToken, getTasks);

router.post('/tasks', authenticateToken, createTask);

router.get('/tasks/:id', authenticateToken, getTaskById);

router.patch('/tasks/:id', authenticateToken, updateTask);

router.delete('/tasks/:id', authenticateToken, deleteTask);


module.exports = router;
