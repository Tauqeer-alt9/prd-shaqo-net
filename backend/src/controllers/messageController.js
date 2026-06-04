
const db = require('../config/db');

exports.getConversations = async (req, res) => {
    try {
        const userId = req.user.id;
        const [users] = await db.query(`
            SELECT DISTINCT u.id, u.name, u.email 
            FROM messages m
            JOIN users u ON (m.sender_id = u.id OR m.receiver_id = u.id)
            WHERE (m.sender_id = ? OR m.receiver_id = ?) AND u.id != ?
        `, [userId, userId, userId]);
        
        // Append unread counts and last message
        for(let u of users) {
            const [last] = await db.query('SELECT message_text as message, sent_at as created_at FROM messages WHERE (sender_id=? AND receiver_id=?) OR (sender_id=? AND receiver_id=?) ORDER BY sent_at DESC LIMIT 1', [userId, u.id, u.id, userId]);
            u.last_message = last.length ? last[0] : null;
            
            const [unread] = await db.query('SELECT count(*) as count FROM messages WHERE sender_id=? AND receiver_id=? AND read_status=0', [u.id, userId]);
            u.unread = unread[0].count;
        }
        res.json(users);
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.getMessages = async (req, res) => {
    try {
        const userId = req.user.id;
        const otherId = req.params.userId;
        const [msgs] = await db.query(`
            SELECT id, sender_id, receiver_id, message_text as message, read_status, is_edited, is_deleted, sent_at as created_at FROM messages 
            WHERE (sender_id=? AND receiver_id=?) OR (sender_id=? AND receiver_id=?)
            ORDER BY sent_at ASC
        `, [userId, otherId, otherId, userId]);
        res.json(msgs);
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.sendMessage = async (req, res) => {
    try {
        const senderId = req.user.id;
        const { receiver_id, message } = req.body;
        if(!message || !message.trim()) return res.status(400).json({message:'Empty message'});
        if(message.length > 2000) return res.status(400).json({message:'Message exceeds 2000 characters'});
        await db.query('INSERT INTO messages (sender_id, receiver_id, message_text, sent_at) VALUES (?, ?, ?, NOW())', [senderId, receiver_id, message]);
        
        // Auto-notify receiver
        await db.query('INSERT INTO notifications (user_id, content, created_at) VALUES (?, ?, NOW())', 
            [receiver_id, 'New Message', `You received a new message from ${req.user.name}`]);
            
        res.json({message: 'Sent'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.markRead = async (req, res) => {
    try {
        const userId = req.user.id;
        const msgId = req.params.id;
        await db.query('UPDATE messages SET read_status=1 WHERE id=? AND receiver_id=?', [msgId, userId]);
        res.json({message: 'Read'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.editMessage = async (req, res) => {
    try {
        const userId = req.user.id;
        const msgId = req.params.id;
        const { message } = req.body;
        if(!message || !message.trim()) return res.status(400).json({message:'Empty message'});
        
        const [msgs] = await db.query('SELECT sender_id, is_deleted, TIMESTAMPDIFF(MINUTE, sent_at, NOW()) AS diff_minutes FROM messages WHERE id=?', [msgId]);
        if(!msgs.length) return res.status(404).json({error: 'Not found'});
        if(msgs[0].sender_id !== userId) return res.status(403).json({error: 'Unauthorized'});
        if(msgs[0].is_deleted) return res.status(400).json({error: 'Message deleted'});
        
        if(msgs[0].diff_minutes > 15) return res.status(400).json({error: 'Edit time expired (15 mins)'});
        
        await db.query('UPDATE messages SET message_text=?, is_edited=1 WHERE id=?', [message, msgId]);
        res.json({message: 'Edited'});
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.deleteMessage = async (req, res) => {
    try {
        const userId = req.user.id;
        const msgId = req.params.id;
        
        const [msgs] = await db.query('SELECT sender_id, TIMESTAMPDIFF(MINUTE, sent_at, NOW()) AS diff_minutes FROM messages WHERE id=?', [msgId]);
        if(!msgs.length) return res.status(404).json({error: 'Not found'});
        if(msgs[0].sender_id !== userId) return res.status(403).json({error: 'Unauthorized'});
        
        if(msgs[0].diff_minutes > 120) return res.status(400).json({error: 'Delete time expired (2 hours)'});
        
        await db.query('UPDATE messages SET message_text="This message was deleted", is_deleted=1 WHERE id=?', [msgId]);
        res.json({message: 'Deleted'});
    } catch(err) { res.status(500).json({error: err.message}); }
};
