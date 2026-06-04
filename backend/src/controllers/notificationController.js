
const db = require('../config/db');

exports.getNotifications = async (req, res) => {
    try {
        const userId = req.user.id;
        const [notifs] = await db.query('SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC', [userId]);
        res.json(notifs);
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.markRead = async (req, res) => {
    try {
        const userId = req.user.id;
        await db.query('UPDATE notifications SET read_status=TRUE WHERE id=? AND user_id=?', [req.params.id, userId]);
        res.json({message: 'Read'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.markAllRead = async (req, res) => {
    try {
        const userId = req.user.id;
        await db.query('UPDATE notifications SET read_status=TRUE WHERE user_id=?', [userId]);
        res.json({message: 'All Read'});
    } catch(err) { res.status(500).json({error: err.message}); }
};
