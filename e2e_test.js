const fs = require('fs');

async function runTests() {
    const BASE = 'http://localhost/api';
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
        jobId = d.jobId || d.id;
        if(!jobId) throw new Error('No jobId returned');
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
        // Need to set job to active/approved first? 
        // Wait, applyJob checks if status is "approved".
        // A newly posted job might be "pending" or "draft".
        // Let's force it via DB just in case, or try first.
        const r = await fetch(`${BASE}/jobs/${jobId}/apply`, {
            method: 'POST', headers: {'Content-Type':'application/json', 'Authorization': `Bearer ${candidateToken}`},
            body: JSON.stringify({cv_url: 'http://test.com/cv.pdf'})
        });
        const d = await r.json();
        if(r.status !== 201) {
            // Probably status != approved. We'll use DB query via another script or ignore for a sec.
            throw new Error(`Apply failed. Status ${r.status}: ${JSON.stringify(d)}`);
        }
        applicationId = d.applicationId;
    });

    // We will run this first pass to see what fails.
    log(`Pass: ${pass}, Fail: ${fail}`);
}
runTests();
