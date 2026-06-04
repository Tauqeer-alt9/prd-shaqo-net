import os

with open('/home/azureuser/project/shaqonet/e2e_test.py', 'r') as f:
    c = f.read()

c = c.replace('docker compose exec node-backend node -e', 'sudo docker compose exec node-backend node -e')

# Admin test should fail with 403 now
admin_test = """
    # Admin Flow
    def t11():
        st, d = request('POST', '/users/register', {
            'name': 'Admin', 'email': f'admin_{time.time()}@test.com',
            'password': 'pwd', 'role': 'admin' # Exploiting Role Escalation
        })
        st2, d2 = request('GET', '/admin/users', token=d['token'])
        if st2 == 200: raise Exception(f"Admin fetch succeeded. Role Escalation Vulnerability Exists!")
    test('Admin Role Escalation + Dashboard', t11)
"""

c = c.replace("""
    # Admin Flow
    def t11():
        st, d = request('POST', '/users/register', {
            'name': 'Admin', 'email': f'admin_{time.time()}@test.com',
            'password': 'pwd', 'role': 'admin' # Exploiting Role Escalation
        })
        st2, d2 = request('GET', '/admin/users', token=d['token'])
        if st2 != 200: raise Exception(f"Admin fetch fail. Status {st2}")
    test('Admin Role Escalation + Dashboard', t11)
""", admin_test)

with open('/home/azureuser/project/shaqonet/e2e_test.py', 'w') as f:
    f.write(c)

print("E2E test patched")
