import os

BACKEND_DIR = '/home/azureuser/project/shaqonet/backend/src'

def patch_file(filepath, replacements):
    with open(filepath, 'r') as f:
        content = f.read()
    for old, new in replacements:
        content = content.replace(old, new)
    with open(filepath, 'w') as f:
        f.write(content)

# 1. MESSAGE CONTROLLER FIXES (Notifications and Messages)
patch_file(os.path.join(BACKEND_DIR, 'controllers', 'messageController.js'), [
    ("INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?, NOW())", "INSERT INTO notifications (user_id, content, created_at) VALUES (?, ?, NOW())"),
    ("['New Message', `You received a new message from ${req.user.name}`]", "[`You received a new message from ${req.user.name}`]"),
    ("read_status=TRUE", "read_status=1"),
    ("read_status=FALSE", "read_status=0"),
    ("AND read_status=0", "AND (read_status=0 OR read_status IS NULL)"),
])

# 2. RECRUITER CONTROLLER FIXES (Profiles missing columns and Notifications schema)
patch_file(os.path.join(BACKEND_DIR, 'controllers', 'recruiterController.js'), [
    ("p.avatar_url as resume_url, p.location", "p.avatar_url as resume_url, p.domain_preference as location"),
    ("p.skills, p.bio, p.location", "p.stream_preference as skills, p.domain_preference as bio, p.domain_preference as location"),
    ("p.skills, p.bio", "p.stream_preference as skills, p.domain_preference as bio"),
    ("message=?", "content=?"),
    ("INSERT INTO notifications (user_id, title, message)", "INSERT INTO notifications (user_id, content)"),
    ("?, ?, ?", "?, ?"),
    ("[uId, 'Application Status Updated', notifMsg]", "[uId, notifMsg]")
])

print("Final patch applied.")
