// ============================================================
// PROJECTS ROUTES - projects.js
// ============================================================
// CRUD API endpoints for projects
// Updated to work with sql.js database
// ============================================================

const express = require('express');
const router = express.Router();
const { runQuery, getAll, getOne, deleteRow } = require('../database/db');

// ============================================================
// GET /api/projects - Get all projects
// ============================================================
router.get('/', (req, res) => {
    try {
        const { featured } = req.query;

        let query = 'SELECT * FROM projects ORDER BY created_at DESC';
        if (featured === 'true') {
            query = 'SELECT * FROM projects WHERE featured = 1 ORDER BY created_at DESC';
        }

        const projects = getAll(query);

        // Parse tags from comma-separated string to array
        const projectsWithTags = projects.map(project => ({
            ...project,
            tags: project.tags ? project.tags.split(',') : []
        }));

        res.json({
            success: true,
            count: projectsWithTags.length,
            data: projectsWithTags
        });

    } catch (error) {
        console.error('Error fetching projects:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch projects'
        });
    }
});

// ============================================================
// GET /api/projects/:id - Get a single project
// ============================================================
router.get('/:id', (req, res) => {
    try {
        const { id } = req.params;

        const project = getOne('SELECT * FROM projects WHERE id = ?', [id]);

        if (!project) {
            return res.status(404).json({
                success: false,
                error: 'Project not found'
            });
        }

        project.tags = project.tags ? project.tags.split(',') : [];

        res.json({
            success: true,
            data: project
        });

    } catch (error) {
        console.error('Error fetching project:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch project'
        });
    }
});

// ============================================================
// POST /api/projects - Create a new project
// ============================================================
router.post('/', (req, res) => {
    try {
        const { title, description, image_url, demo_url, github_url, tags, featured } = req.body;

        if (!title || !description) {
            return res.status(400).json({
                success: false,
                error: 'Title and description are required'
            });
        }

        const tagsString = Array.isArray(tags) ? tags.join(',') : tags || '';

        const result = runQuery(
            'INSERT INTO projects (title, description, image_url, demo_url, github_url, tags, featured) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [title, description, image_url || null, demo_url || null, github_url || null, tagsString, featured ? 1 : 0]
        );

        res.status(201).json({
            success: true,
            message: 'Project created successfully',
            id: result.lastInsertRowid
        });

        console.log(`📁 New project added: ${title}`);

    } catch (error) {
        console.error('Error creating project:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create project'
        });
    }
});

// ============================================================
// PUT /api/projects/:id - Update a project
// ============================================================
router.put('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, image_url, demo_url, github_url, tags, featured } = req.body;

        const existing = getOne('SELECT * FROM projects WHERE id = ?', [id]);
        if (!existing) {
            return res.status(404).json({
                success: false,
                error: 'Project not found'
            });
        }

        const tagsString = Array.isArray(tags) ? tags.join(',') : tags || existing.tags;

        runQuery(
            'UPDATE projects SET title = ?, description = ?, image_url = ?, demo_url = ?, github_url = ?, tags = ?, featured = ? WHERE id = ?',
            [
                title || existing.title,
                description || existing.description,
                image_url !== undefined ? image_url : existing.image_url,
                demo_url !== undefined ? demo_url : existing.demo_url,
                github_url !== undefined ? github_url : existing.github_url,
                tagsString,
                featured !== undefined ? (featured ? 1 : 0) : existing.featured,
                id
            ]
        );

        res.json({
            success: true,
            message: 'Project updated successfully'
        });

        console.log(`✏️ Project updated: ${title || existing.title}`);

    } catch (error) {
        console.error('Error updating project:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update project'
        });
    }
});

// ============================================================
// DELETE /api/projects/:id - Delete a project
// ============================================================
router.delete('/:id', (req, res) => {
    try {
        const { id } = req.params;

        const result = deleteRow('DELETE FROM projects WHERE id = ?', [id]);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                error: 'Project not found'
            });
        }

        res.json({
            success: true,
            message: 'Project deleted successfully'
        });

        console.log(`🗑️ Project deleted: ID ${id}`);

    } catch (error) {
        console.error('Error deleting project:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete project'
        });
    }
});

module.exports = router;
