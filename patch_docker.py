import os

filepath = '/home/azureuser/project/shaqonet/docker-compose.yml'

with open(filepath, 'r') as f:
    lines = f.readlines()

out_lines = []
skip_next = False
for line in lines:
    if skip_next:
        skip_next = False
        continue
    
    if "ports:" in line and "nginx" not in "".join(out_lines[-4:]):
        # We need to ensure we don't delete nginx ports
        # But looking back 4 lines is flaky. Let's do it safer.
        pass

# It's better to just do string replacements.
with open(filepath, 'r') as f:
    content = f.read()

# Remove ports block for db
content = content.replace("""    ports:
      - "3306:3306\"""", "")

# Remove ports block for flask
content = content.replace("""    ports:
      - "5000:5000\"""", "")

# Remove ports block for node
content = content.replace("""    ports:
      - "5001:5001\"""", "")

# Remove ports block for php
content = content.replace("""    ports:
      - "8000:80\"""", "")

# Remove ports block for phpmyadmin
content = content.replace("""    ports:
      - "8081:80\"""", "")

with open(filepath, 'w') as f:
    f.write(content)

print("Ports removed from docker-compose.yml")
