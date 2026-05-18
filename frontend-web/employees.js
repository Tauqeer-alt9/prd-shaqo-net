const getApiBase = () => {
    const port = window.location.port;
    if (port && port !== '80' && port !== '443') {
        return `${window.location.protocol}//${window.location.hostname}:5000/api`;
    }
    return '/api';
};
const API_BASE_URL = `${getApiBase()}/employees`;
let employeeToDelete = null;

document.addEventListener('DOMContentLoaded', () => {
    fetchEmployees();

    document.getElementById('employee-form').addEventListener('submit', handleFormSubmit);
});

// Fetch all employees (Read)
async function fetchEmployees() {
    try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error('Network response was not ok');
        const employees = await response.json();
        renderEmployees(employees);
    } catch (error) {
        console.error('Failed to fetch employees:', error);
        document.getElementById('employee-table-body').innerHTML = `
            <tr>
                <td colspan="4" class="p-8 text-center text-red-500 font-bold">Error loading data. Is the Flask backend running?</td>
            </tr>
        `;
    }
}

// Render the table rows
function renderEmployees(employees) {
    const tbody = document.getElementById('employee-table-body');
    tbody.innerHTML = '';

    if (employees.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="p-8 text-center text-on-surface-variant italic">No employees found. Add one!</td>
            </tr>
        `;
        return;
    }

    employees.forEach(emp => {
        const row = document.createElement('tr');
        row.className = 'border-b border-outline-variant hover:bg-surface-container-low transition-colors';
        row.innerHTML = `
            <td class="p-4 text-sm font-medium text-on-surface-variant">#${emp.id}</td>
            <td class="p-4 text-sm font-black text-primary">${emp.name}</td>
            <td class="p-4 text-sm font-bold text-on-surface">${emp.age}</td>
            <td class="p-4 text-right">
                <button onclick="editEmployee(${emp.id}, '${emp.name.replace(/'/g, "\\'")}', ${emp.age})" class="text-tertiary hover:text-primary transition-colors mr-3" title="Edit">
                    <span class="material-symbols-outlined text-lg">edit</span>
                </button>
                <button onclick="openDeleteModal(${emp.id})" class="text-red-500 hover:text-red-700 transition-colors" title="Delete">
                    <span class="material-symbols-outlined text-lg">delete</span>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Handle Form Submit (Create / Update)
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('emp-id').value;
    const name = document.getElementById('emp-name').value;
    const age = parseInt(document.getElementById('emp-age').value, 10);

    const payload = { name, age };
    
    try {
        let response;
        if (id) {
            // Update existing
            response = await fetch(`${API_BASE_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        } else {
            // Create new
            response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        }

        if (response.ok) {
            closeModal('add-modal');
            fetchEmployees();
        } else {
            alert('Failed to save employee.');
        }
    } catch (error) {
        console.error('Error saving:', error);
        alert('Failed to communicate with API.');
    }
}

// Open Modal for Editing
function editEmployee(id, name, age) {
    document.getElementById('modal-title').textContent = 'Edit Employee';
    document.getElementById('emp-id').value = id;
    document.getElementById('emp-name').value = name;
    document.getElementById('emp-age').value = age;
    openModal('add-modal');
}

// Modal Management
function openModal(modalId) {
    if (modalId === 'add-modal') {
        // Clear form if it's not pre-filled by editEmployee
        if(document.getElementById('modal-title').textContent !== 'Edit Employee') {
            document.getElementById('employee-form').reset();
            document.getElementById('emp-id').value = '';
            document.getElementById('modal-title').textContent = 'Add Employee';
        }
    }
    const modal = document.getElementById(modalId);
    modal.classList.remove('hidden');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.add('hidden');
    // Reset form state on close
    if (modalId === 'add-modal') {
        setTimeout(() => {
            document.getElementById('employee-form').reset();
            document.getElementById('emp-id').value = '';
            document.getElementById('modal-title').textContent = 'Add Employee';
        }, 300);
    }
}

// Delete Logic
function openDeleteModal(id) {
    employeeToDelete = id;
    openModal('delete-modal');
}

async function confirmDelete() {
    if (!employeeToDelete) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/${employeeToDelete}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            closeModal('delete-modal');
            fetchEmployees();
        } else {
            alert('Failed to delete employee.');
        }
    } catch (error) {
        console.error('Error deleting:', error);
        alert('Failed to communicate with API.');
    } finally {
        employeeToDelete = null;
    }
}
