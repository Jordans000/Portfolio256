// ============================================================
// CONTACT ROUTES - contact.js
// ============================================================
// API endpoints for the contact form
// Updated to work with sql.js database
// ============================================================

const express = require('express');
const router = express.Router();
const { runQuery, getAll, deleteRow } = require('../database/db');

// ============================================================
// POST /api/contact - Submit a new contact message
// ============================================================
router.post('/', (req, res) => {
    try {
        const { name, email, message } = req.body;

        // Validate required fields
        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                error: 'Please provide name, email, and message'
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                error: 'Please provide a valid email address'
            });
        }

        // Insert into database
        const result = runQuery(
            'INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)',
            [name, email, message]
        );

        res.status(201).json({
            success: true,
            message: 'Thank you! Your message has been received.',
            id: result.lastInsertRowid
        });

        console.log(`📧 New contact from: ${name} (${email})`);

    } catch (error) {
        console.error('Error saving contact:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to save message. Please try again.'
        });
    }
});

// ============================================================
// GET /api/contact - Get all contact messages
// ============================================================
router.get('/', (req, res) => {
    try {
        const messages = getAll('SELECT * FROM contacts ORDER BY created_at DESC');

        res.json({
            success: true,
            count: messages.length,
            data: messages
        });

    } catch (error) {
        console.error('Error fetching contacts:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch messages'
        });
    }
});

// ============================================================
// DELETE /api/contact/:id - Delete a contact message
// ============================================================
router.delete('/:id', (req, res) => {
    try {
        const { id } = req.params;

        const result = deleteRow('DELETE FROM contacts WHERE id = ?', [id]);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                error: 'Message not found'
            });
        }

        res.json({
            success: true,
            message: 'Message deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting contact:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete message'
        });
    }
});

module.exports = router;
