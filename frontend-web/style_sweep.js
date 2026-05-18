const fs = require('fs');
const files = ['admin.html', 'staff.html', 'employer.html', 'candidate.html'];
files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    const newHead = `<!DOCTYPE html>
<html class="light" lang="en">
<head>
    <meta charset="utf-8"/>
    <meta content="width=device-width, initial-scale=1.0" name="viewport"/>
    <title>WorkMate Pro - Dashboard</title>
    <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
    <script src="tailwind-config.js"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet"/>
    <link rel="stylesheet" href="style.css">
    <script src="guard.js"></script>
</head>
<body class="font-body-md text-on-surface bg-background antialiased overflow-x-hidden">
<header class="fixed top-0 right-0 left-0 z-40 h-20 bg-surface-bright dark:bg-surface-dim border-b-2 border-on-surface flex justify-between items-center px-4 md:px-lg glass-header">
    <a href="landing.html" class="flex items-center gap-4 group">
        <div class="w-10 h-10 bg-primary border-2 border-on-surface rounded-none flex items-center justify-center group-hover:bg-on-surface transition-colors">
            <span class="material-symbols-outlined text-white" style="font-variation-settings: 'FILL' 1;">work</span>
        </div>
        <div>
            <h2 class="font-h2 text-xl font-black text-on-surface uppercase tracking-tighter leading-none group-hover:text-primary transition-colors">WorkMate Pro</h2>
        </div>
    </a>
    <nav class="hidden xl:flex items-center gap-1 mx-auto">
        <a class="flex items-center gap-2 px-3 py-2 rounded-none text-primary dark:text-inverse-primary font-bold bg-surface-container-high dark:bg-primary-container transition-colors duration-200" href="#">
            <span class="material-symbols-outlined text-[20px]">dashboard</span>
            <span class="text-body-sm whitespace-nowrap">Dashboard Analytics</span>
        </a>
    </nav>
    <div class="flex items-center gap-4">
        <button onclick="localStorage.removeItem('token'); window.location.href='login.html'" class="text-on-surface-variant hover:text-red-600 transition-colors ease-in-out duration-200" title="Logout">
            <span class="material-symbols-outlined">logout</span>
        </button>
    </div>
</header>
<main class="ml-0 min-h-screen flex flex-col pt-32 px-4 md:px-lg pb-32 gap-lg max-w-7xl mx-auto">`;
    content = content.replace(/<!DOCTYPE html>[\s\S]*?<main[^>]*>/i, newHead);
    content = content.replace(/bg-\[#0B0F19\]/g, 'bg-surface-container-lowest');
    content = content.replace(/bg-surface/g, 'bg-white boxy-shadow');
    content = content.replace(/border-\[#151D30\]/g, 'border-on-surface');
    content = content.replace(/text-gray-400/g, 'text-on-surface-variant');
    content = content.replace(/text-gray-300/g, 'text-on-surface');
    content = content.replace(/text-gray-500/g, 'text-on-surface-variant');
    content = content.replace(/text-gray-600/g, 'text-on-surface-variant');
    content = content.replace(/text-white/g, 'text-on-surface');
    content = content.replace(/bg-black\/20/g, 'bg-surface-variant');
    content = content.replace(/bg-black\/40/g, 'bg-surface');
    content = content.replace(/<span class="text-xs font-black uppercase tracking-widest text-primary ml-2">Live Flask Console Stream<\/span>/g, '<span class="text-xs font-black uppercase tracking-widest text-primary ml-2">Live Node.js Console Stream</span>');
    fs.writeFileSync(file, content, 'utf8');
});
