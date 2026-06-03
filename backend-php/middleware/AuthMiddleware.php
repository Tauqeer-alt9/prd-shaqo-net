<?php
// backend-php/middleware/AuthMiddleware.php
require_once 'vendor/autoload.php';
use \Firebase\JWT\JWT;
use \Firebase\JWT\Key;

class AuthMiddleware {
    private static $secret_key = "shaqonet-jwt-secret-key-2024-super-long";

    public static function authenticate() {
        $headers = apache_request_headers();
        
        if (isset($headers['Authorization'])) {
            $authHeader = $headers['Authorization'];
            $tokenArr = explode(" ", $authHeader);
            
            if (count($tokenArr) === 2 && strcasecmp($tokenArr[0], 'Bearer') === 0) {
                $token = $tokenArr[1];
                
                try {
                    $decoded = JWT::decode($token, new Key(self::$secret_key, 'HS256'));
                    return $decoded->data;
                } catch (Exception $e) {
                    http_response_code(401);
                    echo json_encode(["message" => "Access denied.", "error" => $e->getMessage()]);
                    exit();
                }
            }
        }
        
        http_response_code(401);
        echo json_encode(["message" => "Access denied. Token missing."]);
        exit();
    }
}
?>
