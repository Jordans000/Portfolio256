// ============================================================
// DATABASE CONNECTION - db.js
// ============================================================
// This file sets up the SQLite database using sql.js
// sql.js is a pure JavaScript implementation of SQLite
// It doesn't require any compilation or build tools!
// 
// KEY CONCEPTS:
// - SQLite: A lightweight, file-based database
// - sql.js: Pure JS SQLite that works anywhere Node.js runs
// ============================================================

const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

// Database file path
const dbPath = path.join(__dirname, 'portfolio.db');

// Database instance (will be set after initialization)
let db = null;

// ============================================================
// Initialize Database
// ============================================================
async function initDatabase() {
    // Load sql.js
    const SQL = await initSqlJs();

    // Check if database file exists
    if (fs.existsSync(dbPath)) {
        // Load existing database
        const fileBuffer = fs.readFileSync(dbPath);
        db = new SQL.Database(fileBuffer);
        console.log('✅ Loaded existing database');
    } else {
        // Create new database
        db = new SQL.Database();
        console.log('✅ Created new database');
    }

    // Create tables if they don't exist
    db.run(`
        CREATE TABLE IF NOT EXISTS contacts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            is_read INTEGER DEFAULT 0
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS projects (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            image_url TEXT,
            demo_url TEXT,
            github_url TEXT,
            tags TEXT,
            featured INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Check if we need to add sample projects
    const result = db.exec('SELECT COUNT(*) as count FROM projects');
    const count = result.length > 0 ? result[0].values[0][0] : 0;

    if (count === 0) {
        // Insert sample projects
        db.run(`
            INSERT INTO projects (title, description, tags, featured)
            VALUES 
            ('Educational Robot Kit', 'An affordable robotics kit designed for students to learn programming and electronics fundamentals.', 'Arduino,C++,Education', 1),
            ('Student Learning Portal', 'A web-based platform for students to access course materials, submit assignments, and track progress.', 'React,Node.js,MongoDB', 1),
            ('Smart Agriculture System', 'IoT-based soil monitoring and automated irrigation system for local farmers.', 'IoT,Python,Sensors', 1)
        `);
        console.log('✅ Sample projects added');
    }

    // Save to file
    saveDatabase();

    console.log('✅ Database tables ready');
    return db;
}

// ============================================================
// Save Database to File
// ============================================================
function saveDatabase() {
    if (db) {
        const data = db.export();
        const buffer = Buffer.from(data);
        fs.writeFileSync(dbPath, buffer);
    }
}

// ============================================================
// Database Helper Functions
// ============================================================
function runQuery(sql, params = []) {
    try {
        db.run(sql, params);
        saveDatabase();
        return { success: true, lastInsertRowid: db.exec('SELECT last_insert_rowid()')[0].values[0][0] };
    } catch (error) {
        console.error('Query error:', error);
        throw error;
    }
}

function getAll(sql, params = []) {
    try {
        const stmt = db.prepare(sql);
        if (params.length > 0) {
            stmt.bind(params);
        }

        const results = [];
        while (stmt.step()) {
            const row = stmt.getAsObject();
            results.push(row);
        }
        stmt.free();
        return results;
    } catch (error) {
        console.error('Query error:', error);
        throw error;
    }
}

function getOne(sql, params = []) {
    const results = getAll(sql, params);
    return results.length > 0 ? results[0] : null;
}

function deleteRow(sql, params = []) {
    try {
        db.run(sql, params);
        saveDatabase();
        const changes = db.getRowsModified();
        return { success: true, changes };
    } catch (error) {
        console.error('Delete error:', error);
        throw error;
    }
}

// Export functions
module.exports = {
    initDatabase,
    runQuery,
    getAll,
    getOne,
    deleteRow,
    saveDatabase
};
