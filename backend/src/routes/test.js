const express = require('express');
const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/protected', authenticateToken, (req, res) => {
    res.status(200).json({
        message: 'You have accessed a protected endpoint',
        user: req.user
    });
});

module.exports = router;
