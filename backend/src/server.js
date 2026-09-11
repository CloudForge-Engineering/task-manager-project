const express = require('express');
const cors = require('cors');

const pool = require('./config/database');
const authRoutes = require('./routes/auth');
const testRoutes = require('./routes/test');
const taskRoutes = require('./routes/tasks');


const app = express();
const PORT = process.env.PORT || 3000;
// const allowedOrigin = process.env.FRONTEND_URL.split(',').map(origin => origin.trim());
// const allowedOrigin =[process.env.FRONTEND_URL, "http://127.0.0.1:5173"].filter(Boolean)

/* const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
};
*/

/* app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  }
}));
*/
/* app.use(cors({
  origin: process.env.CORS_ORIGIN
}));*/

app.use(cors())
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api', testRoutes);
app.use('/api', taskRoutes);

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'healthy',
        service: 'three-tier-task-manager-backend'
    });
});

app.get('/health/db', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT 1 AS database_connection');

        res.status(200).json({
            status: 'healthy',
            database: rows[0].database_connection === 1
        });
    } catch (error) {
        console.error('Database health check failed:', error.message);

        res.status(503).json({
            status: 'unhealthy',
            database: false
        });
    }
});




app.listen(PORT, () => {
    console.log(`Backend API running on port ${PORT}`);
});
