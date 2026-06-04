const mysql = require('mysql2/promise');
require('dotenv').config({ path: __dirname + '/../../.env' });

async function initDB() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'db',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'shaqonet_2026_secure',
            database: process.env.DB_NAME || 'shaqonet',
        });

        console.log('Connected to DB for audit.');

        // Update companies table
        await connection.query(`
            ALTER TABLE companies 
            ADD COLUMN IF NOT EXISTS cover_image VARCHAR(255) NULL,
            ADD COLUMN IF NOT EXISTS industry VARCHAR(100) NULL,
            ADD COLUMN IF NOT EXISTS email VARCHAR(255) NULL,
            ADD COLUMN IF NOT EXISTS phone VARCHAR(50) NULL,
            ADD COLUMN IF NOT EXISTS address VARCHAR(255) NULL,
            ADD COLUMN IF NOT EXISTS company_size VARCHAR(50) NULL,
            ADD COLUMN IF NOT EXISTS founded_year INT NULL
        `);

        // Update jobs table
        await connection.query(`
            ALTER TABLE jobs 
            ADD COLUMN IF NOT EXISTS deadline DATE NULL,
            ADD COLUMN IF NOT EXISTS views INT DEFAULT 0
        `);

        // Create saved_candidates table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS saved_candidates (
                id INT AUTO_INCREMENT PRIMARY KEY,
                company_id INT NOT NULL,
                candidate_id INT NOT NULL,
                saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE KEY unique_save (company_id, candidate_id)
            )
        `);

        // Create messages table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS messages (
                id INT AUTO_INCREMENT PRIMARY KEY,
                sender_id INT NOT NULL,
                receiver_id INT NOT NULL,
                message TEXT NOT NULL,
                read_status BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Create notifications table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS notifications (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                title VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                read_status BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log('Database audit and migrations complete.');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
}

initDB();
