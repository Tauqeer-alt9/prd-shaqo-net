import os

BACKEND_DIR = '/home/azureuser/project/shaqonet/backend/src'
FRONTEND_DIR = '/home/azureuser/project/shaqonet/frontend-web'

def patch_file(filepath, replacements):
    with open(filepath, 'r') as f:
        content = f.read()
    for old, new in replacements:
        content = content.replace(old, new)
    with open(filepath, 'w') as f:
        f.write(content)

# 1. MESSAGE SCHEMA ALIGNMENT
patch_file(os.path.join(BACKEND_DIR, 'controllers', 'messageController.js'), [
    ("SELECT message, created_at", "SELECT message_text as message, sent_at as created_at"),
    ("ORDER BY created_at", "ORDER BY sent_at"),
    ("SELECT * FROM messages", "SELECT id, sender_id, receiver_id, message_text as message, read_status, sent_at as created_at FROM messages"),
    ("INSERT INTO messages (sender_id, receiver_id, message)", "INSERT INTO messages (sender_id, receiver_id, message_text, sent_at)"),
    ("VALUES (?, ?, ?)", "VALUES (?, ?, ?, NOW())")
])

# 2. AUTHENTICATION SECURITY FIX (ROLE ESCALATION)
patch_file(os.path.join(BACKEND_DIR, 'controllers', 'userController.js'), [
    ("const roleName = role || 'candidate';", "let roleName = 'candidate';\\n        if (role === 'employer') roleName = 'employer';")
])

# 3. FIX E2E TEST TO MATCH FRONTEND (post-job uses /api/jobs, so test should too)
patch_file('/home/azureuser/project/shaqonet/e2e_test.py', [
    ("request('POST', '/recruiter/jobs'", "request('POST', '/jobs'"),
    ("state['jobId'] = d.get('jobId') or d.get('id') or d.get('job_id')", "state['jobId'] = d.get('jobId') or d.get('id') or d.get('job_id')\\n        if not state['jobId']: raise Exception('No job ID returned')")
])

# 4. FIX APPLICATION STATUS NOTIFICATION SCHEMA (missing column "message" -> use "message_text" ? No, notifications table has message column. We checked messages table)
# Notifications table: we checked DESCRIBE messages. What about notifications?
# The previous query `INSERT INTO notifications (user_id, title, message)` failed?
# In the test, it said: `Candidate Receive Message - Status 500: {'error': "Unknown column 'created_at' in 'order clause'"}`
# And `Recruiter Send Message - Status 500: {'error': "Unknown column 'message' in 'field list'"}`
# Both are from messageController.js. So Notifications table was NOT the cause of the failure.

print("Patch applied successfully.")
