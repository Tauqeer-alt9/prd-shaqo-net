const db = require('../config/db');

// Get all tenders
exports.getTenders = async (req, res) => {
    try {
        const [tenders] = await db.query('SELECT * FROM tenders ORDER BY created_at DESC');
        res.status(200).json(tenders);
    } catch (err) {
        console.error('GetTenders Error:', err);
        res.status(500).json({ message: 'Server error retrieving tenders.', error: err.message });
    }
};

// Get single tender
exports.getTenderById = async (req, res) => {
    try {
        const { id } = req.params;
        const [tenders] = await db.query('SELECT * FROM tenders WHERE id = ?', [id]);

        if (tenders.length === 0) {
            return res.status(404).json({ message: 'Tender not found.' });
        }

        res.status(200).json(tenders[0]);
    } catch (err) {
        console.error('GetTenderById Error:', err);
        res.status(500).json({ message: 'Server error retrieving tender.', error: err.message });
    }
};

// Create Tender (Staff or Admin only)
exports.createTender = async (req, res) => {
    try {
        const { title, description, deadline } = req.body;
        const userId = req.user.id;

        if (!title || !description || !deadline) {
            return res.status(400).json({ message: 'Title, description, and deadline date are required.' });
        }

        const [result] = await db.query(
            'INSERT INTO tenders (title, description, deadline, status, created_by) VALUES (?, ?, ?, ?, ?)',
            [title, description, deadline, 'active', userId]
        );

        res.status(201).json({
            message: 'Tender posting created successfully.',
            tenderId: result.insertId
        });
    } catch (err) {
        console.error('CreateTender Error:', err);
        res.status(500).json({ message: 'Server error creating tender.', error: err.message });
    }
};

// Update Tender (Staff or Admin only)
exports.updateTender = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, deadline, status } = req.body;

        const [existing] = await db.query('SELECT * FROM tenders WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ message: 'Tender not found.' });
        }

        await db.query(`
            UPDATE tenders 
            SET title = ?, description = ?, deadline = ?, status = ?
            WHERE id = ?
        `, [
            title || existing[0].title,
            description || existing[0].description,
            deadline || existing[0].deadline,
            status || existing[0].status,
            id
        ]);

        res.status(200).json({ message: 'Tender updated successfully.' });
    } catch (err) {
        console.error('UpdateTender Error:', err);
        res.status(500).json({ message: 'Server error updating tender.', error: err.message });
    }
};

// Delete Tender (Staff or Admin only)
exports.deleteTender = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await db.query('DELETE FROM tenders WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Tender not found.' });
        }

        res.status(200).json({ message: 'Tender deleted successfully.' });
    } catch (err) {
        console.error('DeleteTender Error:', err);
        res.status(500).json({ message: 'Server error deleting tender.', error: err.message });
    }
};
