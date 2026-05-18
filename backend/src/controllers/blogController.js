const db = require('../config/db');

// Get all published blogs
exports.getBlogs = async (req, res) => {
    try {
        const [blogs] = await db.query(`
            SELECT b.id, b.title, b.content, b.author_id, u.name as author_name, b.status, b.created_at
            FROM blogs b
            JOIN users u ON b.author_id = u.id
            WHERE b.status = 'published'
            ORDER BY b.created_at DESC
        `);
        res.status(200).json(blogs);
    } catch (err) {
        console.error('GetBlogs Error:', err);
        res.status(500).json({ message: 'Server error retrieving blogs.', error: err.message });
    }
};

// Get single blog
exports.getBlogById = async (req, res) => {
    try {
        const { id } = req.params;
        const [blogs] = await db.query(`
            SELECT b.id, b.title, b.content, b.author_id, u.name as author_name, b.status, b.created_at
            FROM blogs b
            JOIN users u ON b.author_id = u.id
            WHERE b.id = ?
        `, [id]);

        if (blogs.length === 0) {
            return res.status(404).json({ message: 'Blog post not found.' });
        }

        res.status(200).json(blogs[0]);
    } catch (err) {
        console.error('GetBlogById Error:', err);
        res.status(500).json({ message: 'Server error retrieving blog.', error: err.message });
    }
};

// Create Blog (Staff or Admin only)
exports.createBlog = async (req, res) => {
    try {
        const { title, content } = req.body;
        const userId = req.user.id;

        if (!title || !content) {
            return res.status(400).json({ message: 'Title and content are required.' });
        }

        const [result] = await db.query(
            'INSERT INTO blogs (title, content, author_id, status) VALUES (?, ?, ?, ?)',
            [title, content, userId, 'published']
        );

        res.status(201).json({
            message: 'Blog post published successfully.',
            blogId: result.insertId
        });
    } catch (err) {
        console.error('CreateBlog Error:', err);
        res.status(500).json({ message: 'Server error creating blog post.', error: err.message });
    }
};

// Update Blog (Author or Staff or Admin)
exports.updateBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content, status } = req.body;

        const [existing] = await db.query('SELECT * FROM blogs WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ message: 'Blog post not found.' });
        }

        const userRoleId = parseInt(req.user.role_id, 10);
        const userId = req.user.id;

        // Restriction: Staff/Admin can edit any blog, others only their own
        if (existing[0].author_id !== userId && ![1, 2].includes(userRoleId)) {
            return res.status(403).json({ message: 'Unauthorized. You do not own this blog post.' });
        }

        await db.query(`
            UPDATE blogs 
            SET title = ?, content = ?, status = ?
            WHERE id = ?
        `, [
            title || existing[0].title,
            content || existing[0].content,
            status || existing[0].status,
            id
        ]);

        res.status(200).json({ message: 'Blog post updated successfully.' });
    } catch (err) {
        console.error('UpdateBlog Error:', err);
        res.status(500).json({ message: 'Server error updating blog post.', error: err.message });
    }
};

// Delete Blog
exports.deleteBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const [existing] = await db.query('SELECT * FROM blogs WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ message: 'Blog post not found.' });
        }

        const userRoleId = parseInt(req.user.role_id, 10);
        const userId = req.user.id;

        if (existing[0].author_id !== userId && ![1, 2].includes(userRoleId)) {
            return res.status(403).json({ message: 'Unauthorized. You do not own this blog post.' });
        }

        await db.query('DELETE FROM blogs WHERE id = ?', [id]);
        res.status(200).json({ message: 'Blog post deleted successfully.' });
    } catch (err) {
        console.error('DeleteBlog Error:', err);
        res.status(500).json({ message: 'Server error deleting blog post.', error: err.message });
    }
};
