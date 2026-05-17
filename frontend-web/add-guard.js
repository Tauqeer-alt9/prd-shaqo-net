const fs = require('fs');
const path = require('path');

const dir = __dirname;
const files = fs.readdirSync(dir);

files.forEach(file => {
    if (file.endsWith('.html')) {
        const filePath = path.join(dir, file);
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Check if guard.js is already included
        if (!content.includes('guard.js')) {
            // Find the <head> tag and insert the script
            // Better yet, just insert it before </head>
            if (content.includes('</head>')) {
                content = content.replace('</head>', '    <script src="guard.js"></script>\n</head>');
                fs.writeFileSync(filePath, content, 'utf8');
                console.log(`Added guard.js to ${file}`);
            }
        }
    }
});
