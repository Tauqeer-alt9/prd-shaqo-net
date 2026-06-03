<?php
// backend-php/controllers/AuthController.php
require_once 'config/database.php';
require_once 'vendor/autoload.php';
use \Firebase\JWT\JWT;

class AuthController {
    private $conn;
    private $secret_key = "shaqonet-jwt-secret-key-2024-super-long"; // Should match Node.js for easy migration

    public function __construct() {
        $db = new Database();
        $this->conn = $db->getConnection();
    }

    public function register($data) {
        if (empty($data->email) || empty($data->password) || empty($data->role)) {
            http_response_code(400);
            return json_encode(["message" => "Email, password, and role are required."]);
        }

        // Phase 1 MVP Roles mapping
        $role_id = ($data->role === 'recruiter') ? 9 : 3;

        try {
            $this->conn->beginTransaction();

            $query = "INSERT INTO users (email, password, role_id) VALUES (?, ?, ?)";
            $stmt = $this->conn->prepare($query);
            
            $password_hash = password_hash($data->password, PASSWORD_BCRYPT);
            $stmt->execute([$data->email, $password_hash, $role_id]);
            
            $user_id = $this->conn->lastInsertId();

            // Auto-create profile based on role
            if ($role_id == 3 || $data->role === 'candidate') {
                $prof = $this->conn->prepare("INSERT INTO job_seekers (user_id) VALUES (?)");
                $prof->execute([$user_id]);
                // Update users table with name
                $upd = $this->conn->prepare("UPDATE users SET name = ? WHERE id = ?");
                $upd->execute([$data->name ?? "New Candidate", $user_id]);
            } elseif ($role_id == 9 || $data->role === 'recruiter') {
                $comp = $this->conn->prepare("INSERT INTO companies (company_name) VALUES (?)");
                $comp->execute([$data->name ?? "New Company"]);
                $company_id = $this->conn->lastInsertId();
                
                $rec = $this->conn->prepare("INSERT INTO recruiters (user_id, company_id) VALUES (?, ?)");
                $rec->execute([$user_id, $company_id]);
            }

            $this->conn->commit();

            return $this->generateTokenResponse($user_id, $data->email, $data->role, $role_id);

        } catch (Exception $e) {
            if ($this->conn->inTransaction()) {
                $this->conn->rollBack();
            }
            http_response_code(500);
            return json_encode(["message" => "Registration failed.", "error" => $e->getMessage()]);
        }
    }

    public function login($data) {
        if (empty($data->email) || empty($data->password)) {
            http_response_code(400);
            return json_encode(["message" => "Email and password are required."]);
        }

        $query = "SELECT id, email, password, role_id FROM users WHERE email = ? LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$data->email]);
        
        if ($stmt->rowCount() > 0) {
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            if (password_verify($data->password, $user['password'])) {
                $role = ($user['role_id'] == 9) ? 'recruiter' : 'candidate';
                return $this->generateTokenResponse($user['id'], $user['email'], $role, $user['role_id']);
            }
        }

        http_response_code(401);
        return json_encode(["message" => "Invalid email or password."]);
    }

    private function generateTokenResponse($user_id, $email, $role, $role_id) {
        $issued_at = time();
        $expiration_time = $issued_at + (60 * 60 * 24); // 24 hours
        
        $payload = [
            "iat" => $issued_at,
            "exp" => $expiration_time,
            "data" => [
                "id" => $user_id,
                "email" => $email,
                "role" => $role,
                "role_id" => $role_id
            ]
        ];

        $jwt = JWT::encode($payload, $this->secret_key, 'HS256');
        
        http_response_code(200);
        return json_encode([
            "message" => "Success",
            "token" => $jwt,
            "user" => $payload["data"]
        ]);
    }
}
?>
