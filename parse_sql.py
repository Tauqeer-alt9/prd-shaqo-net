import re

def parse_sql(filename):
    with open(filename, 'r') as f:
        sql = f.read()

    # Find all CREATE TABLE statements
    tables = re.findall(r'CREATE TABLE `(.*?)` \((.*?)\) ENGINE=InnoDB', sql, re.DOTALL)
    
    md = "# Complete Database Data Dictionary (37 Tables)\n\n"
    md += "This document contains the exact schema of every single table currently in the `shaqonet` database, pulled directly from MySQL.\n\n"
    
    for table_name, columns_str in tables:
        md += f"## 🗄 Table: `{table_name}`\n"
        md += "| Column Name | Data Type | Constraints |\n"
        md += "|---|---|---|\n"
        
        lines = columns_str.split('\n')
        for line in lines:
            line = line.strip()
            if not line or line.startswith('/*') or line.startswith('--'):
                continue
            
            if line.startswith('PRIMARY KEY'):
                keys = re.search(r'\((.*?)\)', line)
                if keys:
                    md += f"| **PRIMARY KEY** | | {keys.group(1)} |\n"
            elif line.startswith('UNIQUE KEY'):
                keys = re.search(r'\((.*?)\)', line)
                name = re.search(r'`(.*?)`', line)
                if keys and name:
                    md += f"| **UNIQUE KEY** | `{name.group(1)}` | {keys.group(1)} |\n"
            elif line.startswith('KEY'):
                keys = re.search(r'\((.*?)\)', line)
                name = re.search(r'`(.*?)`', line)
                if keys and name:
                    md += f"| *INDEX* | `{name.group(1)}` | {keys.group(1)} |\n"
            elif line.startswith('CONSTRAINT'):
                # Foreign keys
                fk = re.search(r'FOREIGN KEY \(`(.*?)`\) REFERENCES `(.*?)` \(`(.*?)`\)', line)
                if fk:
                    md += f"| **FOREIGN KEY** | `{fk.group(1)}` | → `{fk.group(2)}`.`{fk.group(3)}` |\n"
            elif line.startswith('`'):
                # Regular column
                parts = line.split(' ', 2)
                col_name = parts[0].replace('`', '')
                col_type = parts[1]
                constraints = parts[2].rstrip(',') if len(parts) > 2 else ""
                md += f"| `{col_name}` | `{col_type}` | {constraints} |\n"
                
        md += "\n---\n\n"
        
    with open('/home/azureuser/project/prototype-web/full_database_dictionary_table.md', 'w') as f:
        f.write(md)

parse_sql('/home/azureuser/project/prototype-web/full_schema_dump.sql')
