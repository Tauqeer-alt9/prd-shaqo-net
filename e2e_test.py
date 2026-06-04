import urllib.request
import json
import time

BASE = "http://localhost/api"
pass_count = 0
fail_count = 0

def log(msg):
    print(msg)

def test(name, func):
    global pass_count, fail_count
    try:
        func()
        log(f"[PASS] {name}")
        pass_count += 1
    except Exception as e:
        log(f"[FAIL] {name} - {str(e)}")
        fail_count += 1

def request(method, path, body=None, token=None):
    req = urllib.request.Request(f"{BASE}{path}", method=method)
    if body:
        req.add_header('Content-Type', 'application/json')
        data = json.dumps(body).encode('utf-8')
    else:
        data = None
    if token:
        req.add_header('Authorization', f'Bearer {token}')
        
    try:
        with urllib.request.urlopen(req, data=data) as response:
            status = response.getcode()
            res_body = response.read().decode('utf-8')
            try:
                return status, json.loads(res_body)
            except:
                return status, res_body
    except urllib.error.HTTPError as e:
        res_body = e.read().decode('utf-8')
        try:
            return e.code, json.loads(res_body)
        except:
            return e.code, res_body

state = {}

def run_tests():
    # 1. Recruiter Registration
    def t1():
        st, d = request('POST', '/users/register', {
            'name': 'Test Recruiter', 'email': f'recruiter_{time.time()}@test.com',
            'password': 'pwd', 'role': 'employer'
        })
        if st != 201: raise Exception(f"Status {st}: {d}")
        state['rToken'] = d['token']
        state['rId'] = d['user']['id']
    test('Recruiter Register', t1)

    # 2. Recruiter Dashboard Routing
    def t2():
        st, d = request('GET', '/recruiter/dashboard', token=state.get('rToken'))
        if st != 200: raise Exception(f"Routing failed. Status {st}: {d}")
        if 'active_jobs' not in d: raise Exception("Bad response")
    test('Recruiter Dashboard Routing', t2)

    # 3. Recruiter Post Job
    def t3():
        st, d = request('POST', '/jobs', {
            'title': 'Test SWE', 'description': 'desc', 'location': 'rem',
            'type': 'FT', 'salary': '100k', 'deadline': '2026-12-31'
        }, token=state.get('rToken'))
        if st != 201: raise Exception(f"Status {st}: {d}")
        state['jobId'] = d.get('jobId') or d.get('id') or d.get('job_id')
        if not state['jobId']: raise Exception('No job ID returned')
        if not state['jobId']: raise Exception("No job ID returned")
    test('Recruiter Post Job', t3)

    # Candidate Registration
    def t4():
        st, d = request('POST', '/users/register', {
            'name': 'Test Candidate', 'email': f'candidate_{time.time()}@test.com',
            'password': 'pwd', 'role': 'candidate'
        })
        if st != 201: raise Exception(f"Status {st}: {d}")
        state['cToken'] = d['token']
        state['cId'] = d['user']['id']
    test('Candidate Register', t4)

    # Admin DB Hack to approve job so Candidate can apply
    def t5():
        import subprocess
        subprocess.check_call(f"sudo docker compose exec node-backend node -e \"require('./src/config/db').query('UPDATE jobs SET status=\\'approved\\' WHERE id={state['jobId']}').then(()=>process.exit(0))\"", shell=True)
    test('Approve Job for test', t5)

    # Candidate Apply Job
    def t6():
        st, d = request('POST', f"/jobs/{state['jobId']}/apply", {
            'cv_url': 'http://test.com/cv.pdf'
        }, token=state.get('cToken'))
        if st != 201: raise Exception(f"Status {st}: {d}")
        state['appId'] = d.get('applicationId')
    test('Candidate Apply Job', t6)

    # Recruiter View Applicants
    def t7():
        st, d = request('GET', '/recruiter/applicants', token=state.get('rToken'))
        if st != 200 or len(d) == 0: raise Exception(f"Status {st}: {d}")
    test('Recruiter View Applicants', t7)

    # Recruiter Shortlist
    def t8():
        st, d = request('PUT', f"/recruiter/applications/{state.get('appId')}/status", {
            'status': 'Shortlisted'
        }, token=state.get('rToken'))
        if st != 200: raise Exception(f"Status {st}: {d}")
    test('Recruiter Shortlist', t8)

    # Recruiter Send Message
    def t9():
        st, d = request('POST', '/messages/send', {
            'receiver_id': state.get('cId'), 'message': 'Hello!'
        }, token=state.get('rToken'))
        if st != 200 and st != 201: raise Exception(f"Status {st}: {d}")
    test('Recruiter Send Message', t9)

    # Candidate View Message
    def t10():
        st, d = request('GET', f"/messages/{state.get('rId')}", token=state.get('cToken'))
        if st != 200 or not len(d): raise Exception(f"Status {st}: {d}")
    test('Candidate Receive Message', t10)

    # Admin Flow
    def t11():
        st, d = request('POST', '/users/register', {
            'name': 'Admin', 'email': f'admin_{time.time()}@test.com',
            'password': 'pwd', 'role': 'admin' # Exploiting Role Escalation
        })
        st2, d2 = request('GET', '/admin/users', token=d['token'])
        if st2 == 200: raise Exception(f"Admin fetch succeeded. Role Escalation Vulnerability Exists!")
    test('Admin Role Escalation + Dashboard', t11)

    log(f"\\nFINAL: {pass_count} Passed | {fail_count} Failed")

run_tests()
