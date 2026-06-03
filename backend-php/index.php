<?php
// backend-php/index.php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: OPTIONS,GET,POST,PUT,DELETE");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit();
}

require_once 'controllers/AuthController.php';
require_once 'controllers/JobController.php';
require_once 'controllers/ApplicationController.php';
require_once 'middleware/AuthMiddleware.php';

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$uri = explode( '/', $uri );

if ($uri[1] !== 'api') {
    http_response_code(404);
    echo json_encode(["message" => "Endpoint not found."]);
    exit();
}

$requestMethod = $_SERVER["REQUEST_METHOD"];
$data = json_decode(file_get_contents("php://input"));

switch ($uri[2]) {
    case 'auth':
        $auth = new AuthController();
        if ($uri[3] === 'login' && $requestMethod === 'POST') {
            echo $auth->login($data);
        } elseif ($uri[3] === 'register' && $requestMethod === 'POST') {
            echo $auth->register($data);
        }
        break;
        
    case 'jobs':
        $jobController = new JobController();
        $appController = new ApplicationController();
        
        if ($requestMethod === 'GET') {
            echo $jobController->getJobs($_GET);
        } elseif ($requestMethod === 'POST') {
            if (isset($uri[3]) && $uri[4] === 'apply') {
                $user = AuthMiddleware::authenticate();
                if ($user) {
                    echo $appController->applyForJob($uri[3], $user);
                }
            } else {
                $user = AuthMiddleware::authenticate();
                if ($user) {
                    echo $jobController->createJob($data, $user);
                }
            }
        }
        break;
        
    case 'applications':
        if ($requestMethod === 'GET' && isset($uri[3]) && $uri[3] === 'mine') {
            $user = AuthMiddleware::authenticate();
            if ($user) {
                $appController = new ApplicationController();
                echo $appController->getMyApplications($user);
            }
        } elseif ($requestMethod === 'PUT') {
            $user = AuthMiddleware::authenticate();
            if ($user) {
                $appController = new ApplicationController();
                if (isset($uri[4]) && $uri[4] === 'withdraw') {
                    echo $appController->withdrawApplication($uri[3], $user);
                } else {
                    echo $appController->updateApplicationStatus($uri[3], $data, $user);
                }
            }
        }
        break;
        
    case 'recruiter':
        if ($uri[3] === 'jobs' && isset($uri[4]) && $uri[5] === 'applicants' && $requestMethod === 'GET') {
            $user = AuthMiddleware::authenticate();
            if ($user) {
                $appController = new ApplicationController();
                echo $appController->getApplicantsForJob($uri[4], $user);
            }
        } elseif ($uri[3] === 'applicants' && $requestMethod === 'GET') {
            $user = AuthMiddleware::authenticate();
            if ($user) {
                $appController = new ApplicationController();
                echo $appController->getAllApplicantsForRecruiter($user);
            }
        } elseif ($uri[3] === 'dashboard' && $requestMethod === 'GET') {
            $user = AuthMiddleware::authenticate();
            if ($user) {
                $jobController = new JobController();
                echo $jobController->getDashboardStats($user);
            }
        }
        break;
        
    default:
        http_response_code(404);
        echo json_encode(["message" => "API Route not found."]);
        break;
}
?>
