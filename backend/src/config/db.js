const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'db',
    user: process.env.DB_USER || 'shaqo_admin',
    password: process.env.DB_PASSWORD || 'shaqonetpwd123!',
    database: process.env.DB_NAME || 'shaqonet',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Fallback configuration if running locally outside Docker
const localDbConfig = {
    ...dbConfig,
    host: '127.0.0.1'
};

let pool;

const getPool = async () => {
    if (pool) return pool;

    try {
        console.log(`Connecting to MySQL database at ${dbConfig.host}...`);
        pool = mysql.createPool(dbConfig);
        // Test connection
        const conn = await pool.getConnection();
        conn.release();
        console.log('MySQL Connection established successfully.');
        return pool;
    } catch (err) {
        console.warn(`Failed to connect to ${dbConfig.host}. Retrying with local address 127.0.0.1...`);
        try {
            pool = mysql.createPool(localDbConfig);
            const conn = await pool.getConnection();
            conn.release();
            console.log('MySQL Connection established successfully on local address.');
            return pool;
        } catch (localErr) {
            console.error('All MySQL connection attempts failed.', localErr);
            throw localErr;
        }
    }
};

// Initialize Database Tables and Seeding
const initializeDatabase = async () => {
    const activePool = await getPool();
    const connection = await activePool.getConnection();

    try {
        // Disable foreign key checks for seeding resilience
        await connection.query('SET FOREIGN_KEY_CHECKS = 0;');
        console.log('Verifying relational database tables schema...');

        // 1. Roles Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS roles (
                id INT AUTO_INCREMENT PRIMARY KEY,
                role_name VARCHAR(50) UNIQUE NOT NULL
            )
        `);

        // 2. Permissions Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS permissions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                permission_name VARCHAR(50) UNIQUE NOT NULL
            )
        `);

        // 3. Role Permissions Join Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS role_permissions (
                role_id INT NOT NULL,
                permission_id INT NOT NULL,
                PRIMARY KEY (role_id, permission_id)
            )
        `);

        // 4. Users Table (Aligned with schema requirements)
        await connection.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role_id INT NOT NULL,
                status VARCHAR(50) DEFAULT 'active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 5. Jobs Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS jobs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                company_name VARCHAR(255) NOT NULL,
                location VARCHAR(255) NOT NULL,
                salary VARCHAR(255) NULL,
                type VARCHAR(100) NOT NULL,
                status VARCHAR(50) DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                created_by INT NULL
            )
        `);

        // 6. Applications Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS applications (
                id INT AUTO_INCREMENT PRIMARY KEY,
                job_id INT NOT NULL,
                user_id INT NOT NULL,
                status VARCHAR(50) DEFAULT 'applied',
                cv_url VARCHAR(255) NULL,
                applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 7. Companies Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS companies (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                description TEXT NULL,
                website VARCHAR(255) NULL,
                logo VARCHAR(255) NULL,
                created_by INT NOT NULL
            )
        `);

        // 8. Blogs Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS blogs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                content TEXT NOT NULL,
                author_id INT NOT NULL,
                status VARCHAR(50) DEFAULT 'published',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 9. Tenders Table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS tenders (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                deadline DATE NOT NULL,
                status VARCHAR(50) DEFAULT 'active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                created_by INT NOT NULL
            )
        `);

        console.log('All relational tables verified successfully.');

        // Seed Roles if empty
        const [rolesCount] = await connection.query('SELECT COUNT(*) as count FROM roles');
        if (rolesCount[0].count === 0) {
            console.log('Seeding initial system roles...');
            await connection.query("INSERT INTO roles (id, role_name) VALUES (1, 'Super Admin'), (2, 'Staff'), (3, 'Employer'), (4, 'Candidate')");
        }

        // Seed Permissions if empty
        const [permissionsCount] = await connection.query('SELECT COUNT(*) as count FROM permissions');
        if (permissionsCount[0].count === 0) {
            console.log('Seeding initial platform permissions...');
            await connection.query(`
                INSERT INTO permissions (id, permission_name) VALUES 
                (1, 'manage_users'),
                (2, 'manage_jobs'),
                (3, 'moderate_content'),
                (4, 'post_jobs'),
                (5, 'apply_jobs')
            `);

            // Seed Role-Permissions mappings
            await connection.query(`
                INSERT INTO role_permissions (role_id, permission_id) VALUES 
                (1, 1), (1, 2), (1, 3), (1, 4), (1, 5), -- Super Admin (All)
                (2, 2), (2, 3),                         -- Staff (Moderate)
                (3, 4),                                 -- Employer (Post)
                (4, 5)                                  -- Candidate (Apply)
            `);
        }

        // Seed Default Users if empty
        const [usersCount] = await connection.query('SELECT COUNT(*) as count FROM users');
        if (usersCount[0].count === 0) {
            console.log('Seeding initial platform users...');
            const hashedPwd = bcrypt.hashSync('password123', 10);

            await connection.query(`
                INSERT INTO users (name, email, password, role_id, status) VALUES 
                ('Ayan Ahmed', 'admin@shaqo.com', ?, 1, 'active'),
                ('Liban Farah', 'staff@shaqo.com', ?, 2, 'active'),
                ('Acme Tech Corp', 'employer@shaqo.com', ?, 3, 'active'),
                ('Mustafe Omar', 'candidate@shaqo.com', ?, 4, 'active')
            `, [hashedPwd, hashedPwd, hashedPwd, hashedPwd]);
        }

        // Seed initial Jobs, Companies, Blogs, Tenders if empty
        const [jobsCount] = await connection.query('SELECT COUNT(*) as count FROM jobs');
        if (jobsCount[0].count < 9) {
            console.log('Seeding initial careers database entities...');
            await connection.query('DELETE FROM jobs');
            await connection.execute(`
                INSERT INTO jobs (id, title, description, company_name, location, salary, type, status, created_by) VALUES
                (1, 'Cloud Infra Lead', 'Your Kubernetes expertise aligns with their new cloud billing and Mogadishu regional core gateway upgrades.', 'Somali Telecom', 'Mogadishu', '$95k - $130k', 'Engineering & Infra', 'approved', 1),
                (2, 'React/Next.js Dev', 'Your front-end portfolio fits their strategic goal of shipping zero-noise transaction tools across the Somali region.', 'SomaliPay Fintech', 'Hargeisa', '$75k - $110k', 'Fintech & Banking', 'approved', 1),
                (3, 'Security Director', 'Strong operational match for managing secure logistic systems and encrypted databases along cross-border hubs.', 'East Africa Trade', 'Nairobi', '$140k - $190k', 'Engineering & Infra', 'approved', 1),
                (4, 'Director of AI', 'Your LLM architecture and previous NLP deployment experience place you as a top strategic executive candidate.', 'Aether Intelligence', 'London (Remote)', '$180k - $250k', 'Engineering & Infra', 'approved', 1),
                (5, 'Quant Research Head', 'High compatibility with your mathematical risk model projects and emerging liquidity forecasting structures.', 'Bancroft Global', 'New York City', '$320k - $410k', 'Fintech & Banking', 'approved', 1),
                (6, 'Systems Architect', 'High-performance system constraints match your distributed ledgers and multi-threaded systems architecture.', 'Neuralink Systems', 'San Francisco', '$220k - $310k', 'Engineering & Infra', 'approved', 1),
                (7, 'Logistics Systems Lead', 'Direct experience with heavy payload transaction APIs and queue scheduling perfectly fits port automation.', 'Djibouti Port Auth', 'Djibouti City', '$110k - $145k', 'Product & Design', 'approved', 1),
                (8, 'Full-Stack Engineer', 'Your municipal database and ledger integrations make you an elite asset for regional ledger rollouts.', 'Garowe Smart City Project', 'Garowe', '$80k - $115k', 'Engineering & Infra', 'approved', 1),
                (9, 'Lead UX Architect', 'High alignment with mobile money wallet redesigns and robust, localized East African usability layouts.', 'Telesom Systems', 'Hargeisa', '$70k - $95k', 'Product & Design', 'approved', 1)
            `);

            await connection.execute(`
                INSERT IGNORE INTO companies (name, description, website, created_by) VALUES
                ('Acme Tech Corp', 'Leading fintech and software services company.', 'https://acmetech.com', 3)
            `);

            await connection.execute(`
                INSERT IGNORE INTO blogs (title, content, author_id, status) VALUES
                ('The Future of Tech Careers', 'The global digital revolution is creating unprecedented pipelines for React and MySQL skilled specialists...', 1, 'published'),
                ('Interview Tips for 2024', 'How to stand out in the competitive landscape of software engineering...', 2, 'published')
            `);

            await connection.query(`
                INSERT INTO tenders (title, description, deadline, created_by) VALUES 
                ('Mogadishu Smart Port Digitization Project', 'Supply and deploy comprehensive automated warehouse logging systems.', '2026-12-31', 1),
                ('Garowe E-Governance Infrastructure Supply', 'Procure modular server units and relational clusters.', '2026-08-15', 2)
            `);

            // Seed 1 mock application
            await connection.query(`
                INSERT INTO applications (job_id, user_id, status, cv_url) VALUES 
                (1, 4, 'applied', 'https://shaqo.net/cv/mustafe_cv.pdf')
            `);
        }

        console.log('Database verification and seeding completed.');
    } catch (err) {
        console.error('Failed to verify or seed database tables:', err);
    } finally {
        await connection.query('SET FOREIGN_KEY_CHECKS = 1;').catch(() => {});
        connection.release();
    }
};

// Auto-run initialization asynchronously
initializeDatabase().catch(err => console.error('Database setup exception:', err));

module.exports = {
    query: async (sql, params) => {
        const activePool = await getPool();
        return activePool.query(sql, params);
    },
    execute: async (sql, params) => {
        const activePool = await getPool();
        return activePool.execute(sql, params);
    }
};
