-- Create Database
CREATE DATABASE IF NOT EXISTS shaqo_db;
USE shaqo_db;

-- Create Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample Data
INSERT INTO users (email, password) VALUES 
('test@example.com', '$2a$10$7R/9W6n5zP6mK8z6.v8.m.x0v6R6l6O6W6E6B6E6R6S6T6A6K6I'), -- password: 'password123' (hashed)
('admin@shaqo.com', '$2a$10$7R/9W6n5zP6mK8z6.v8.m.x0v6R6l6O6W6E6B6E6R6S6T6A6K6I');
