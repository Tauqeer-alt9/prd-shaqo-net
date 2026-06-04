const API_BASE = '/api';

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
};

document.addEventListener('DOMContentLoaded', () => {
    initStats();
    initTableBrowser();
    initLogsConsole();
});

// 1. Fetch System statistics
async function initStats() {
    const statsContainer = {
        users: document.getElementById('stat-users'),
        profiles: document.getElementById('stat-profiles'),
        companies: document.getElementById('stat-companies'),
        jobs: document.getElementById('stat-jobs'),
        applications: document.getElementById('stat-applications'),
        employees: document.getElementById('stat-employees'),
    };

    try {
        const res = await fetch(`${API_BASE}/users/stats`, {
            headers: getAuthHeaders()
        });
        if (!res.ok) throw new Error('Stats endpoint failed');
        const data = await res.json();
        
        // Write stats to UI counters
        statsContainer.users.textContent = data.users !== undefined ? data.users : 0;
        statsContainer.profiles.textContent = data.profiles !== undefined ? data.profiles : 0;
        statsContainer.companies.textContent = data.companies !== undefined ? data.companies : 0;
        statsContainer.jobs.textContent = data.jobs !== undefined ? data.jobs : 0;
        statsContainer.applications.textContent = data.applications !== undefined ? data.applications : 0;
        statsContainer.employees.textContent = data.employees !== undefined ? data.employees : 0;
    } catch (err) {
        console.error('Error fetching admin statistics:', err);
        Object.values(statsContainer).forEach(elem => {
            elem.textContent = 'Err';
            elem.classList.add('text-red-500');
        });
    }
}

// 2. Interactive Database Browser mapping 33 MySQL tables
function initTableBrowser() {
    const selector = document.getElementById('table-selector');
    const headersRow = document.getElementById('table-headers');
    const bodyContainer = document.getElementById('table-body');

    async function loadTableData(tableName) {
        headersRow.innerHTML = '<th class="p-4">Loading headers...</th>';
        bodyContainer.innerHTML = '<tr><td class="p-8 text-center text-gray-400">Fetching live records from MySQL...</td></tr>';

        try {
            const res = await fetch(`${API_BASE}/users/table/${tableName}`, {
                headers: getAuthHeaders()
            });
            if (!res.ok) throw new Error(`Failed to load database table: ${tableName}`);
            const data = await res.json();

            const columns = data.columns || [];
            const rows = data.rows || [];

            // 1. Render Table Headers
            if (columns.length === 0) {
                headersRow.innerHTML = '<th class="p-4 text-gray-400">Empty Table Schema</th>';
                bodyContainer.innerHTML = '<tr><td class="p-8 text-center text-gray-500">No columns defined or found inside this table.</td></tr>';
                return;
            }

            headersRow.innerHTML = '';
            columns.forEach(col => {
                const th = document.createElement('th');
                th.className = 'p-4 border-b border-[#151D30] font-black uppercase tracking-widest text-[10px]';
                th.textContent = col;
                headersRow.appendChild(th);
            });

            // 2. Render Table Rows
            if (rows.length === 0) {
                bodyContainer.innerHTML = `<tr><td colspan="${columns.length}" class="p-8 text-center text-gray-400 italic">No records present inside table "${tableName}".</td></tr>`;
                return;
            }

            bodyContainer.innerHTML = '';
            rows.forEach(row => {
                const tr = document.createElement('tr');
                tr.className = 'hover:bg-black/20 transition-all divide-x divide-[#0B0F19]';
                columns.forEach(col => {
                    const td = document.createElement('td');
                    td.className = 'p-4 text-xs max-w-xs truncate font-mono text-gray-300';
                    const cellVal = row[col];
                    td.textContent = cellVal !== null && cellVal !== undefined ? cellVal : 'NULL';
                    if (cellVal === null || cellVal === undefined) {
                        td.classList.add('text-gray-600', 'italic');
                    }
                    tr.appendChild(td);
                });
                bodyContainer.appendChild(tr);
            });

        } catch (err) {
            console.error(err);
            headersRow.innerHTML = '<th class="p-4 text-red-500">Error Loading Schema</th>';
            bodyContainer.innerHTML = `<tr><td class="p-8 text-center text-red-500 font-bold">Could not fetch data: ${err.message}</td></tr>`;
        }
    }

    // Trigger loading of default selected table 'users'
    loadTableData(selector.value);

    // Reload table contents on selector dropdown change
    selector.addEventListener('change', (e) => {
        loadTableData(e.target.value);
    });
}

// 3. Live Flask Console Log Terminal emulator
function initLogsConsole() {
    const consoleBox = document.getElementById('log-console');
    const refreshBtn = document.getElementById('refresh-logs-btn');
    const autoCheckbox = document.getElementById('log-auto-refresh');

    async function fetchConsoleLogs() {
        try {
            const res = await fetch(`${API_BASE}/admin/logs`);
            if (!res.ok) throw new Error('Logs API failed');
            const data = await res.json();
            
            // Render logs and auto scroll to bottom
            consoleBox.textContent = data.logs || 'Console is clean.';
            consoleBox.scrollTop = consoleBox.scrollHeight;
        } catch (err) {
            consoleBox.textContent = `Error syncing server logs: ${err.message}`;
            consoleBox.classList.add('text-red-500');
        }
    }

    // Manual Refresh click handler
    refreshBtn.addEventListener('click', () => {
        fetchConsoleLogs();
    });

    // Run first logs fetch
    fetchConsoleLogs();

    // Auto update interval cycle (polled every 10 seconds if checkbox is checked)
    setInterval(() => {
        if (autoCheckbox.checked) {
            fetchConsoleLogs();
        }
    }, 10000);
}
