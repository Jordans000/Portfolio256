const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'], allowedHeaders: ['Content-Type'] }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// === ROUTES (MOVED UP) ===
app.use('/api/contact', require('./routes/contact'));
app.use('/api/projects', require('./routes/projects'));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Portfolio API is running' });
});

// Security: Block access to backend files
app.use((req, res, next) => {
    const blocked = [
        '/server.js',
        '/package.json',
        '/package-lock.json',
        '/database/db.js' // Add other sensitive paths as needed
    ];
    if (blocked.includes(req.path) || req.path.startsWith('/node_modules') || req.path.startsWith('/routes')) {
        return res.status(403).send('Forbidden');
    }
    next();
});

app.use(express.static(__dirname));

// Catch-all 404
app.use('/api/*', (req, res) => {
    res.status(404).json({ success: false, error: 'Endpoint not found' });
});

async function startServer() {
    try {
        const { initDatabase } = require('./database/db');
        await initDatabase();
        app.listen(PORT, () => {
            console.log(`\n🚀 SERVER RUNNING on http://localhost:${PORT}\n`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
    }
}
startServer();
module.exports = app;