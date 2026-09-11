const pool = require('../config/database');
const {
    hashPassword,
    verifyPassword,
    generateToken
} = require('../services/authService');


async function register(req, res) {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                error: 'Name, email, and password are required'
            });
        }

	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

	if (!emailRegex.test(email)) {
    	   return res.status(400).json({
        	error: 'Invalid email format'
    	   });
	}

        if (password.length < 12) {
            return res.status(400).json({
                error: 'Password must be at least 12 characters'
            });
        }

        const [existingUsers] = await pool.query(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                error: 'User already exists'
            });
        }

        const passwordHash = await hashPassword(password);

        const [result] = await pool.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES (?, ?, ?)`,
            [name, email, passwordHash]
        );

        return res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: result.insertId,
                name,
                email
            }
        });
    } catch (error) {
        console.error('Registration error:', error.message);

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
}

async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: 'Email and password are required'
            });
        }

        const [users] = await pool.query(
            `SELECT id, name, email, password_hash
             FROM users
             WHERE email = ?`,
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        const user = users[0];

        const passwordValid = await verifyPassword(
            password,
            user.password_hash
        );

        if (!passwordValid) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Login error:', error.message);

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
}

module.exports = {
    register, login
};
