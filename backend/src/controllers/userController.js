const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'shaqonet_jwt_secret_key_2026_xyz!';

// User Registration
exports.register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required.' });
        }

        // Check if user exists
        const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ message: 'Email is already registered.' });
        }

        // Hash password
        const hashedPassword = bcrypt.hashSync(password, 10);
        
        // Fetch role_id by role_name
        let roleName = 'candidate';
        if (role === 'employer') roleName = 'employer';
        const [rolesQuery] = await db.query('SELECT id FROM user_roles WHERE role_name = ?', [roleName]);
        const finalRoleId = rolesQuery[0] ? rolesQuery[0].id : 10; // Fallback

        // Insert user
        const [result] = await db.query(
            'INSERT INTO users (name, email, password, role_id, status) VALUES (?, ?, ?, ?, ?)',
            [name || null, email, hashedPassword, finalRoleId, 'active']
        );

        if (roleName === 'employer') {
            await db.query(
                'INSERT INTO companies (name, created_by) VALUES (?, ?)',
                [name || 'New Company', result.insertId]
            );
        }

        const token = jwt.sign(
            { id: result.insertId, email, role_id: finalRoleId, role_name: roleName },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({
            message: 'Registration successful',
            token,
            user: { id: result.insertId, name, email, role_id: finalRoleId, role: roleName }
        });
    } catch (err) {
        console.error('Registration Error:', err);
        res.status(500).json({ message: 'Server error during registration.', error: err.message });
    }
};

// User Login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required.' });
        }

        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        const user = users[0];

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        // Compare password
        const isMatch = bcrypt.compareSync(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        // Fetch role name
        const [roles] = await db.query('SELECT role_name FROM user_roles WHERE id = ?', [user.role_id]);
        const roleName = roles[0] ? roles[0].role_name : 'Candidate';

        const token = jwt.sign(
            { id: user.id, email: user.email, role_id: user.role_id, role_name: roleName },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(200).json({
            message: 'Login successful',
            token,
            user: { id: user.id, name: user.name, email: user.email, role_id: user.role_id, role: roleName }
        });
    } catch (err) {
        console.error('Login Error:', err);
        res.status(500).json({ message: 'Server error during login.', error: err.message });
    }
};

// Retrieve All Users (Super Admin Only)
exports.getUsers = async (req, res) => {
    try {
        const [users] = await db.query('SELECT id, name, email, role_id, status, created_at FROM users');
        res.status(200).json(users);
    } catch (err) {
        console.error('Fetch Users Error:', err);
        res.status(500).json({ message: 'Server error fetching users.', error: err.message });
    }
};

// Dynamic Table Fetcher for admin.html UI
exports.getTableData = async (req, res) => {
    try {
        const { tableName } = req.params;
        
        // Allowed tables security check
        const allowedTables = ['users', 'roles', 'permissions', 'role_permissions', 'jobs', 'companies', 'applications', 'tenders', 'blogs', 'products', 'product_images'];
        if (!allowedTables.includes(tableName)) {
            return res.status(403).json({ message: 'Access denied or table does not exist.' });
        }
        
        const [rows] = await db.query(`SELECT * FROM ${tableName} LIMIT 50`);
        const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
        
        res.status(200).json({ columns, rows });
    } catch (err) {
        console.error(`Fetch Table Error (${req.params.tableName}):`, err);
        res.status(500).json({ message: 'Server error fetching table data.', error: err.message });
    }
};

// Delete Table Record (Super Admin Only)
exports.deleteTableRecord = async (req, res) => {
    try {
        const { tableName, id } = req.params;
        
        const allowedTables = ['users', 'roles', 'permissions', 'role_permissions', 'jobs', 'companies', 'applications', 'tenders', 'blogs', 'products', 'product_images'];
        if (!allowedTables.includes(tableName)) {
            return res.status(403).json({ message: 'Access denied or table does not exist.' });
        }
        
        const [result] = await db.query(`DELETE FROM ${tableName} WHERE id = ?`, [id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: `Record with ID ${id} not found in "${tableName}".` });
        }
        
        res.status(200).json({ message: `Record ${id} successfully removed from table "${tableName}".` });
    } catch (err) {
        console.error(`Delete Table Record Error (${req.params.tableName}):`, err);
        res.status(500).json({ message: 'Server error deleting table record.', error: err.message });
    }
};

// Create User (Super Admin Only)
exports.createUser = async (req, res) => {
    try {
        const { name, email, password, role_id } = req.body;

        if (!email || !password || !role_id) {
            return res.status(400).json({ message: 'Email, password, and role are required.' });
        }

        const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ message: 'Email already exists.' });
        }

        const hashedPassword = bcrypt.hashSync(password, 10);

        const [result] = await db.query(
            'INSERT INTO users (name, email, password, role_id, status) VALUES (?, ?, ?, ?, ?)',
            [name || null, email, hashedPassword, role_id, 'active']
        );

        res.status(201).json({
            message: 'User created successfully',
            userId: result.insertId
        });
    } catch (err) {
        console.error('CreateUser Admin Error:', err);
        res.status(500).json({ message: 'Server error creating user.', error: err.message });
    }
};

// Update User Role/Status (Super Admin Only)
exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { role_id, status } = req.body;

        const [existing] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }

        if (role_id !== undefined && status !== undefined) {
            await db.query('UPDATE users SET role_id = ?, status = ? WHERE id = ?', [role_id, status, id]);
        } else if (role_id !== undefined) {
            await db.query('UPDATE users SET role_id = ? WHERE id = ?', [role_id, id]);
        } else if (status !== undefined) {
            await db.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
        }

        res.status(200).json({ message: 'User updated successfully.' });
    } catch (err) {
        console.error('UpdateUser Admin Error:', err);
        res.status(500).json({ message: 'Server error updating user.', error: err.message });
    }
};

// Delete User (Super Admin Only)
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await db.query('DELETE FROM users WHERE id = ?', [id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }

        res.status(200).json({ message: 'User deleted successfully.' });
    } catch (err) {
        console.error('DeleteUser Error:', err);
        res.status(500).json({ message: 'Server error deleting user.', error: err.message });
    }
};

// Get Dashboard Statistics
exports.getStats = async (req, res) => {
    try {
        const [[usersCount]]       = await db.query('SELECT COUNT(*) as count FROM users');
        const [[employersCount]]   = await db.query('SELECT COUNT(*) as count FROM users WHERE role_id = 3');
        const [[candidatesCount]]  = await db.query('SELECT COUNT(*) as count FROM users WHERE role_id = 4');
        const [[staffCount]]       = await db.query('SELECT COUNT(*) as count FROM users WHERE role_id = 2');
        const [[jobsCount]]        = await db.query('SELECT COUNT(*) as count FROM jobs');
        const [[applicationsCount]]= await db.query('SELECT COUNT(*) as count FROM applications');

        res.status(200).json({
            users:        usersCount.count,
            employers:    employersCount.count,
            candidates:   candidatesCount.count,
            staff:        staffCount.count,
            jobs:         jobsCount.count,
            applications: applicationsCount.count
        });
    } catch (err) {
        console.error('GetStats Error:', err);
        res.status(500).json({ message: 'Server error calculating statistics.', error: err.message });
    }
};

// Get Profile Info
exports.getProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const [users] = await db.query(`
            SELECT u.id, u.name, u.email, u.role_id, r.role_name as role, u.status, u.created_at
            FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE u.id = ?
        `, [id]);

        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }

        res.status(200).json(users[0]);
    } catch (err) {
        console.error('GetProfile Error:', err);
        res.status(500).json({ message: 'Server error retrieving profile.', error: err.message });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { user_id, email, first_name, last_name, phone_number, domain_preference, stream_preference } = req.body;
        
        if (req.user.id !== parseInt(user_id, 10)) return res.status(403).json({ message: 'Unauthorized' });

        // Update profile
        await db.query(`
            INSERT INTO profiles (user_id, first_name, last_name, phone_number, domain_preference, stream_preference)
            VALUES (?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE 
                first_name=VALUES(first_name), 
                last_name=VALUES(last_name), 
                phone_number=VALUES(phone_number), 
                domain_preference=VALUES(domain_preference), 
                stream_preference=VALUES(stream_preference)
        `, [user_id, first_name, last_name, phone_number, domain_preference, stream_preference]);
        
        // Return updated user info
        const [users] = await db.query('SELECT id, name, email, role_id, status FROM users WHERE id = ?', [user_id]);
        const [profiles] = await db.query('SELECT * FROM profiles WHERE user_id = ?', [user_id]);
        const user = users[0];
        user.profile = profiles[0];
        res.json({ message: 'Profile updated', user });
    } catch(err) {
        console.error('UpdateProfile Error:', err);
        res.status(500).json({ error: err.message });
    }
};

// Get Candidates (For Employers)
exports.getCandidates = async (req, res) => {
    try {
        const [candidates] = await db.query(`
            SELECT u.id, u.name, u.email, p.first_name, p.last_name, p.avatar_url, p.domain_preference, js.bio, js.skills_summary
            FROM users u
            LEFT JOIN profiles p ON u.id = p.user_id
            LEFT JOIN job_seekers js ON u.id = js.user_id
            WHERE u.role_id = 10 AND u.status = 'active'
        `);
        res.status(200).json(candidates);
    } catch (err) {
        console.error('GetCandidates Error:', err);
        res.status(500).json({ message: 'Server error fetching candidates.', error: err.message });
    }
};

const crypto = require('crypto');
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const [users] = await db.query('SELECT id FROM users WHERE email=?', [email]);
        if(users.length === 0) return res.json({message: 'If email exists, reset link sent'}); // Avoid enumeration
        
        const token = crypto.randomBytes(32).toString('hex');
        const expires = new Date(Date.now() + 3600000); // 1 hour
        await db.query('UPDATE users SET reset_token=?, reset_token_expires=? WHERE email=?', [token, expires, email]);
        
        // Log it (simulating email send)
        console.log(`Password reset token for ${email}: ${token}`);
        res.json({message: 'If email exists, reset link sent', token_dev: token});
    } catch(err) { res.status(500).json({error: err.message}); }
};

exports.resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;
        const [users] = await db.query('SELECT id FROM users WHERE reset_token=? AND reset_token_expires > NOW()', [token]);
        if(users.length === 0) return res.status(400).json({message: 'Invalid or expired token'});
        
        const hashed = require('bcryptjs').hashSync(newPassword, 10);
        await db.query('UPDATE users SET password=?, reset_token=NULL, reset_token_expires=NULL WHERE id=?', [hashed, users[0].id]);
        res.json({message: 'Password reset successful'});
    } catch(err) { res.status(500).json({error: err.message}); }
};
