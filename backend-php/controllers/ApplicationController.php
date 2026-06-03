<?php
// backend-php/controllers/ApplicationController.php
require_once 'config/database.php';

class ApplicationController {
    private $conn;

    public function __construct() {
        $db = new Database();
        $this->conn = $db->getConnection();
    }

    public function applyForJob($job_id, $user) {
        if ($user->role !== 'candidate') {
            http_response_code(403);
            return json_encode(["message" => "Only candidates can apply for jobs."]);
        }

        try {
            $this->conn->beginTransaction();

            // Check if already applied
            $check = $this->conn->prepare("SELECT id FROM applications WHERE job_id = ? AND candidate_id = ?");
            $check->execute([$job_id, $user->id]);
            if ($check->rowCount() > 0) {
                http_response_code(409);
                return json_encode(["message" => "You have already applied for this job."]);
            }

            // Insert Application
            $insert = $this->conn->prepare("INSERT INTO applications (job_id, candidate_id) VALUES (?, ?)");
            $insert->execute([$job_id, $user->id]);

            $this->conn->commit();
            http_response_code(201);
            return json_encode(["message" => "Successfully applied for the job."]);

        } catch (Exception $e) {
            $this->conn->rollBack();
            http_response_code(500);
            return json_encode(["message" => "Failed to apply.", "error" => $e->getMessage()]);
        }
    }

    public function getApplicantsForJob($job_id, $user) {
        if ($user->role !== 'recruiter') {
            http_response_code(403);
            return json_encode(["message" => "Access denied."]);
        }

        // Ensure this recruiter owns the job
        $stmt = $this->conn->prepare("
            SELECT j.id FROM jobs j 
            WHERE j.id = ? AND j.employer_id = ?
        ");
        $stmt->execute([$job_id, $user->id]);
        if ($stmt->rowCount() === 0) {
            http_response_code(403);
            return json_encode(["message" => "You do not have permission to view applicants for this job."]);
        }

        $stmt = $this->conn->prepare("
            SELECT a.id, a.candidate_id, u.name as candidate_name, a.cv_url, a.status, a.created_at as applied_at 
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            JOIN users u ON a.candidate_id = u.id
            WHERE a.job_id = ? AND j.employer_id = ?
            ORDER BY a.created_at DESC
        ");
        $stmt->execute([$job_id, $user->id]);

        http_response_code(200);
        return json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    public function getAllApplicantsForRecruiter($user) {
        if ($user->role !== 'recruiter') {
            http_response_code(403);
            return json_encode(["message" => "Access denied."]);
        }

        $query = "
            SELECT a.id as application_id, a.status, a.applied_at, 
                   js.full_name as name, js.location, js.resume_file as resume_url,
                   j.title as job_title
            FROM applications a
            JOIN job_seekers js ON a.candidate_id = js.id
            JOIN jobs j ON a.job_id = j.id
            JOIN recruiters r ON j.company_id = r.company_id
            WHERE r.user_id = ?
            ORDER BY a.applied_at DESC
        ";
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$user->id]);

        http_response_code(200);
        return json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    }

    public function updateApplicationStatus($app_id, $data, $user) {
        if ($user->role !== 'recruiter') {
            http_response_code(403);
            return json_encode(["message" => "Access denied."]);
        }

        if (empty($data->status)) {
            http_response_code(400);
            return json_encode(["message" => "Status is required."]);
        }

        // Ensure recruiter owns the job associated with this application
        $stmt = $this->conn->prepare("
            SELECT a.id FROM applications a
            JOIN jobs j ON a.job_id = j.id
            WHERE a.id = ? AND j.employer_id = ?
        ");
        $stmt->execute([$app_id, $user->id]);
        if ($stmt->rowCount() === 0) {
            http_response_code(403);
            return json_encode(["message" => "Permission denied."]);
        }

        $update = $this->conn->prepare("UPDATE applications SET status = ? WHERE id = ?");
        if ($update->execute([$data->status, $app_id])) {
            http_response_code(200);
            return json_encode(["message" => "Application status updated successfully."]);
        }
        
        http_response_code(500);
        return json_encode(["message" => "Failed to update status."]);
    }

    public function getMyApplications($user) {
        if ($user->role !== 'candidate') {
            http_response_code(403);
            return json_encode(["message" => "Access denied."]);
        }

        $query = "
            SELECT a.id, a.status, a.created_at as applied_at, 
                   j.title as job_title, j.location as job_location, 
                   'Full-Time' as job_type, j.salary as job_salary,
                   j.company_name
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            WHERE a.candidate_id = ?
            ORDER BY a.created_at DESC
        ";
        $stmt = $this->conn->prepare($query);
        $stmt->execute([$user->id]);
        
        $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Map 'status' from DB to 'stage' expected by frontend
        $mapped = array_map(function($app) {
            $statusMap = [
                'Applied' => 'submitted',
                'Under Review' => 'screening',
                'Shortlisted' => 'interview_scheduled',
                'Rejected' => 'rejected'
            ];
            $app['stage'] = $statusMap[$app['status']] ?? 'submitted';
            return $app;
        }, $results);

        http_response_code(200);
        return json_encode($mapped);
    }

    public function withdrawApplication($app_id, $user) {
        if ($user->role !== 'candidate') {
            http_response_code(403);
            return json_encode(["message" => "Only candidates can withdraw applications."]);
        }

        $stmt = $this->conn->prepare("
            SELECT a.id FROM applications a
            WHERE a.id = ? AND a.candidate_id = ?
        ");
        $stmt->execute([$app_id, $user->id]);
        
        if ($stmt->rowCount() === 0) {
            http_response_code(404);
            return json_encode(["message" => "Application not found or access denied."]);
        }

        // Technically we can delete it, or mark it as 'Rejected' or a new 'Withdrawn' status.
        // The MVP schema has: ENUM('Applied', 'Under Review', 'Shortlisted', 'Rejected')
        // We will just DELETE the application or set it to Rejected for now.
        // Let's delete it so they can apply again if they want, or set it to Rejected.
        // Let's just delete it for simplicity in MVP.
        $del = $this->conn->prepare("DELETE FROM applications WHERE id = ?");
        if ($del->execute([$app_id])) {
            http_response_code(200);
            return json_encode(["message" => "Application withdrawn successfully."]);
        }

        http_response_code(500);
        return json_encode(["message" => "Failed to withdraw application."]);
    }
}
?>
