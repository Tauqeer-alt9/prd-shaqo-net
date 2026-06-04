const fs = require('fs');

async function runTests() {
    const BASE = 'http://localhost:5001/api'; // inside container
    const log = (msg) => console.log(msg);
    let pass = 0, fail = 0;

    const test = async (name, fn) => {
        try {
            await fn();
            log(`[PASS] ${name}`);
            pass++;
        } catch(e) {
            log(`[FAIL] ${name} - ${e.message}`);
            fail++;
        }
    };

    let recruiterToken, candidateToken, adminToken;
    let recruiterId, candidateId, companyId, jobId, applicationId, msgId, interviewId;

    // 1. RECRUITER REGISTRATION & LOGIN
    await test('Recruiter Register', async () => {
        const r = await fetch(`${BASE}/users/register`, {
            method: 'POST', headers: {'Content-Type':'application/json'},
            body: JSON.stringify({name: 'Recruiter Test', email: `recruiter_${Date.now()}@test.com`, password: 'pwd', role: 'employer'})
        });
        const d = await r.json();
        if(r.status !== 201) throw new Error(`Status ${r.status}: ${JSON.stringify(d)}`);
        recruiterToken = d.token;
        recruiterId = d.user.id;
    });

    // 2. RECRUITER DASHBOARD (Verify routing)
    await test('Recruiter Dashboard Routing', async () => {
        const r = await fetch(`${BASE}/recruiter/dashboard`, {
            headers: {'Authorization': `Bearer ${recruiterToken}`}
        });
        if(r.status !== 200) throw new Error(`Routing failed. Status ${r.status}`);
        const d = await r.json();
        if(typeof d.active_jobs === 'undefined') throw new Error('Bad response structure');
    });

    // 3. RECRUITER POST JOB
    await test('Recruiter Post Job', async () => {
        const payload = {
            title: 'Test Software Engineer',
            description: 'Test Description',
            location: 'Remote',
            type: 'Full-time',
            salary: '100k',
            deadline: '2026-12-31'
        };
        const r = await fetch(`${BASE}/recruiter/jobs`, {
            method: 'POST', headers: {'Content-Type':'application/json', 'Authorization': `Bearer ${recruiterToken}`},
            body: JSON.stringify(payload)
        });
        const d = await r.json();
        if(r.status !== 201) throw new Error(`Status ${r.status}: ${JSON.stringify(d)}`);
        jobId = d.jobId || d.id || d.job_id;
        if(!jobId) throw new Error(`No jobId returned: ${JSON.stringify(d)}`);
    });

    // Force job to approved so candidate can apply
    await test('Approve Job (Admin Bypass)', async () => {
        const db = require('./config/db');
        await db.query('UPDATE jobs SET status="approved" WHERE id=?', [jobId]);
    });

    // 4. CANDIDATE REGISTRATION
    await test('Candidate Register', async () => {
        const r = await fetch(`${BASE}/users/register`, {
            method: 'POST', headers: {'Content-Type':'application/json'},
            body: JSON.stringify({name: 'Candidate Test', email: `candidate_${Date.now()}@test.com`, password: 'pwd', role: 'candidate'})
        });
        const d = await r.json();
        if(r.status !== 201) throw new Error(`Status ${r.status}: ${JSON.stringify(d)}`);
        candidateToken = d.token;
        candidateId = d.user.id;
    });

    // 5. CANDIDATE APPLY JOB
    await test('Candidate Apply Job', async () => {
        const r = await fetch(`${BASE}/jobs/${jobId}/apply`, {
            method: 'POST', headers: {'Content-Type':'application/json', 'Authorization': `Bearer ${candidateToken}`},
            body: JSON.stringify({cv_url: 'http://test.com/cv.pdf'})
        });
        const d = await r.json();
        if(r.status !== 201) throw new Error(`Apply failed. Status ${r.status}: ${JSON.stringify(d)}`);
        applicationId = d.applicationId;
    });

    // 6. RECRUITER VIEW APPLICATIONS
    await test('Recruiter View Applicants', async () => {
        const r = await fetch(`${BASE}/recruiter/applicants`, {
            headers: {'Authorization': `Bearer ${recruiterToken}`}
        });
        const d = await r.json();
        if(r.status !== 200 || !d.length) throw new Error(`Failed to load applicants: ${JSON.stringify(d)}`);
    });

    // 7. RECRUITER SHORTLIST
    await test('Recruiter Shortlist', async () => {
        const r = await fetch(`${BASE}/recruiter/applications/${applicationId}/status`, {
            method: 'PUT', headers: {'Content-Type':'application/json', 'Authorization': `Bearer ${recruiterToken}`},
            body: JSON.stringify({status: 'Shortlisted'})
        });
        const d = await r.json();
        if(r.status !== 200) throw new Error(`Failed to shortlist: ${JSON.stringify(d)}`);
    });

    // 8. RECRUITER SEND MESSAGE
    await test('Recruiter Send Message', async () => {
        const r = await fetch(`${BASE}/messages/send`, {
            method: 'POST', headers: {'Content-Type':'application/json', 'Authorization': `Bearer ${recruiterToken}`},
            body: JSON.stringify({receiver_id: candidateId, message: 'Hello Candidate!'})
        });
        const d = await r.json();
        if(r.status !== 201) throw new Error(`Message failed: ${JSON.stringify(d)}`);
    });

    // 9. CANDIDATE RECEIVE MESSAGE
    await test('Candidate Receive Message', async () => {
        const r = await fetch(`${BASE}/messages/${recruiterId}`, {
            headers: {'Authorization': `Bearer ${candidateToken}`}
        });
        const d = await r.json();
        if(r.status !== 200 || !d.length || d[0].message !== 'Hello Candidate!') throw new Error(`Failed to read msg: ${JSON.stringify(d)}`);
    });

    // 10. RECRUITER SCHEDULE INTERVIEW
    await test('Recruiter Schedule Interview', async () => {
        const r = await fetch(`${BASE}/interviews/schedule`, {
            method: 'POST', headers: {'Content-Type':'application/json', 'Authorization': `Bearer ${recruiterToken}`},
            body: JSON.stringify({candidate_id: candidateId, job_id: jobId, interview_date: '2026-12-01 10:00:00', meeting_link: 'http://zoom'})
        });
        const d = await r.json();
        if(r.status !== 201) throw new Error(`Schedule failed: ${JSON.stringify(d)}`);
    });

    // 11. CANDIDATE GET NOTIFICATIONS
    await test('Candidate View Notifications', async () => {
        const r = await fetch(`${BASE}/notifications`, {
            headers: {'Authorization': `Bearer ${candidateToken}`}
        });
        const d = await r.json();
        if(r.status !== 200 || d.length < 2) throw new Error(`Missing notifs: ${JSON.stringify(d)}`);
    });

    // 12. ADMIN LOGIN AND ACTION
    await test('Admin Actions', async () => {
        // Register Admin
        const r1 = await fetch(`${BASE}/users/register`, {
            method: 'POST', headers: {'Content-Type':'application/json'},
            body: JSON.stringify({name: 'Admin Test', email: `admin_${Date.now()}@test.com`, password: 'pwd', role: 'admin'})
        });
        const d1 = await r1.json();
        adminToken = d1.token;

        // Fetch Users
        const r2 = await fetch(`${BASE}/admin/users`, {
            headers: {'Authorization': `Bearer ${adminToken}`}
        });
        const d2 = await r2.json();
        if(r2.status !== 200) throw new Error(`Admin fetch failed: ${JSON.stringify(d2)}`);
    });

    log(`\nResults: ${pass} Passed | ${fail} Failed`);
    process.exit(fail > 0 ? 1 : 0);
}

runTests();
