<?php
// backend-php/config/database.php

class Database {
    private $host = "shaqonet-db"; // Docker container name
    private $db_name = "shaqonet";
    private $username = "shaqo_admin";
    private $password = "shaqonetpwd123!";
    public $conn;

    public function getConnection() {
        $this->conn = null;

        try {
            $this->conn = new PDO("mysql:host=" . $this->host . ";dbname=" . $this->db_name, $this->username, $this->password);
            $this->conn->exec("set names utf8");
        } catch(PDOException $exception) {
            echo "Connection error: " . $exception->getMessage();
        }

        return $this->conn;
    }
}
?>
