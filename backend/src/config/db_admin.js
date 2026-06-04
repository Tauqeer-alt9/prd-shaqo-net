
const mysql = require('mysql2/promise');
require('dotenv').config({ path: __dirname + '/../../.env' });

async function runAdminMigration() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'db',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'shaqonet_2026_secure',
            database: process.env.DB_NAME || 'shaqonet',
        });
        
        await connection.query(`
            CREATE TABLE IF NOT EXISTS reports (
                id INT AUTO_INCREMENT PRIMARY KEY,
                reporter_id INT NOT NULL,
                target_type VARCHAR(50) NOT NULL,
                target_id INT NOT NULL,
                reason TEXT NOT NULL,
                status VARCHAR(50) DEFAULT 'Pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        await connection.query(`
            CREATE TABLE IF NOT EXISTS system_settings (
                id INT AUTO_INCREMENT PRIMARY KEY,
                setting_key VARCHAR(100) UNIQUE NOT NULL,
                setting_value VARCHAR(255) NOT NULL
            )
        `);
        
        await connection.query(`
            INSERT IGNORE INTO system_settings (setting_key, setting_value) VALUES 
            ('platform_name', 'Shaqonet'),
            ('contact_email', 'admin@shaqonet.com'),
            ('default_job_expiry', '30'),
            ('maintenance_mode', 'false')
        `);
        
        // Ensure company status exists if it doesn't
        try { await connection.query('ALTER TABLE companies ADD COLUMN status VARCHAR(50) DEFAULT "Active"'); } catch(e){}
        
        console.log('Admin DB Migration Completed.');
        process.exit(0);
    } catch(e) { console.error(e); process.exit(1); }
}
runAdminMigration();
