import os
import glob

def sanitize_html():
    files = glob.glob('/home/azureuser/project/shaqonet/frontend-web/*.html')
    
    for f in files:
        with open(f, 'r', encoding='utf-8') as file:
            content = file.read()
            
        original = content
        
        # Replace shadows
        content = content.replace('shadow-[4px_4px_0_0_#000]', 'shadow-sm hover:shadow-md transition-shadow duration-300')
        content = content.replace('shadow-[8px_8px_0_0_#000]', 'shadow-md')
        content = content.replace('shadow-[2px_2px_0_0_#000]', 'shadow-sm')
        
        # Replace borders
        content = content.replace('border-4', 'border')
        content = content.replace('border-on-surface', 'border-outline-variant')
        
        # Fix specific hover states
        content = content.replace('hover:translate-y-[-4px]', 'hover:-translate-y-1 hover:scale-[1.02]')
        
        # We need to make sure panels have rounded corners now
        content = content.replace('bg-surface-container-lowest border border-outline-variant', 'bg-surface-container-lowest border border-outline-variant rounded-xl')
        content = content.replace('bg-surface-container border border-outline-variant', 'bg-surface-container border border-outline-variant rounded-xl')
        
        if content != original:
            with open(f, 'w', encoding='utf-8') as file:
                file.write(content)
                
if __name__ == '__main__':
    sanitize_html()
