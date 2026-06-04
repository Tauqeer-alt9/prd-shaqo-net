
const mysql = require('mysql2/promise');
require('dotenv').config({ path: __dirname + '/../../.env' });

async function migratePhase2() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'db',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'shaqonet_2026_secure',
            database: process.env.DB_NAME || 'shaqonet',
        });
        
        await connection.query(`
            CREATE TABLE IF NOT EXISTS interviews (
                id INT AUTO_INCREMENT PRIMARY KEY,
                recruiter_id INT NOT NULL,
                candidate_id INT NOT NULL,
                job_id INT NOT NULL,
                interview_date DATETIME NOT NULL,
                meeting_link VARCHAR(255),
                notes TEXT,
                status VARCHAR(50) DEFAULT 'Scheduled',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('Phase 2 DB migration done.');
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
migratePhase2();
