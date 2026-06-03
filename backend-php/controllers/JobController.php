<?php
// backend-php/controllers/JobController.php
require_once 'config/database.php';

class JobController {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->getConnection();
    }

    public function createJob($data, $user) {
        if ($user->role !== 'recruiter') {
            http_response_code(403);
            return json_encode(["message" => "Only recruiters can post jobs."]);
        }

        if (empty($data->title) || empty($data->description) || empty($data->job_type)) {
            http_response_code(400);
            return json_encode(["message" => "Title, description, and job type are required."]);
        }

        try {
            $this->conn->beginTransaction();

            // Find company_id for this recruiter
            $stmt = $this->conn->prepare("SELECT company_id as id FROM recruiters WHERE user_id = ?");
            $stmt->execute([$user->id]);
            $company = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$company) {
                throw new Exception("Company profile not found for this recruiter.");
            }

            $query = "INSERT INTO jobs (employer_id, company_name, title, description, location, salary, status) 
                      VALUES (?, ?, ?, ?, ?, ?, ?)";
            
            $stmt = $this->conn->prepare($query);
            $salary = isset($data->salary_min) ? "$ " . $data->salary_min . " - $ " . ($data->salary_max ?? "") : null;
            $stmt->execute([
                $user->id,
                $data->company_name ?? "Company", // We could fetch from companies/recruiters if needed, but for MVP let's just use what's given or a default
                $data->title,
                $data->description,
                $data->location ?? 'Remote',
                $salary,
                'Active'
            ]);

            $job_id = $this->conn->lastInsertId();
            $this->conn->commit();
            http_response_code(201);
            return json_encode(["message" => "Job posted successfully.", "job_id" => $job_id]);

        } catch (Exception $e) {
            if ($this->conn->inTransaction()) {
                $this->conn->rollBack();
            }
            http_response_code(500);
            return json_encode(["message" => "Failed to post job.", "error" => $e->getMessage()]);
        }
    }

    public function getJobs($filters = []) {
        $query = "SELECT j.*, 'default-logo.png' as logo 
                  FROM jobs j 
                  WHERE j.status = 'Active'";
        
        // Basic filtering for MVP
        if (isset($filters['location'])) {
            $query .= " AND j.location LIKE '%" . htmlspecialchars($filters['location']) . "%'";
        }
        if (isset($filters['job_type'])) {
            $query .= " AND j.job_type = '" . htmlspecialchars($filters['job_type']) . "'";
        }

        $query .= " ORDER BY j.created_at DESC";

        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        
        $jobs = $stmt->fetchAll(PDO::FETCH_ASSOC);
        http_response_code(200);
        return json_encode($jobs);
    }

    public function getDashboardStats($user) {
        if ($user->role !== 'recruiter') {
            http_response_code(403);
            return json_encode(["message" => "Access denied."]);
        }

        // Get company ID
        $stmt = $this->conn->prepare("SELECT company_id as id FROM recruiters WHERE user_id = ?");
        $stmt->execute([$user->id]);
        $company = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$company) {
            http_response_code(404);
            return json_encode(["message" => "Company not found."]);
        }

        $company_id = $company['id'];

        $stats = [
            "active_jobs" => 0,
            "total_applicants" => 0,
            "interviews" => 0,
            "hires" => 0
        ];

        // Active jobs count
        $stmt = $this->conn->prepare("SELECT COUNT(*) as count FROM jobs WHERE employer_id = ? AND status = 'Active'");
        $stmt->execute([$user->id]);
        $stats['active_jobs'] = $stmt->fetch(PDO::FETCH_ASSOC)['count'];

        // Total applicants for all jobs belonging to employer
        $stmt = $this->conn->prepare("
            SELECT COUNT(*) as count 
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            WHERE j.employer_id = ?
        ");
        $stmt->execute([$user->id]);
        $stats['total_applicants'] = $stmt->fetch(PDO::FETCH_ASSOC)['count'];

        // Interviews (status = Shortlisted/Interview)
        $stmt = $this->conn->prepare("
            SELECT COUNT(*) as count 
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            WHERE j.employer_id = ? AND a.status IN ('Shortlisted', 'Interview')
        ");
        $stmt->execute([$user->id]);
        $stats['interviews'] = $stmt->fetch(PDO::FETCH_ASSOC)['count'];

        // Hires
        $stats['hires'] = 0;

        http_response_code(200);
        return json_encode($stats);
    }
}
?>
