with open('/home/azureuser/project/shaqonet/e2e_test.py', 'r') as f:
    c = f.read()

c = c.replace(
    "require('./src/config/db').query('UPDATE jobs SET status=\\\\'approved\\\\' WHERE id={state['jobId']}')",
    "require('./src/config/db').query('UPDATE jobs SET status=\\\\'approved\\\\' WHERE id={state['jobId']}').then(()=>process.exit(0))"
)

with open('/home/azureuser/project/shaqonet/e2e_test.py', 'w') as f:
    f.write(c)
