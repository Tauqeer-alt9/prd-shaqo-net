const getApiBase = () => {
    const port = window.location.port;
    if (port && port !== '80' && port !== '443') {
        return `${window.location.protocol}//${window.location.hostname}:5000/api`;
    }
    return '/api';
};
const API_URL = `${getApiBase()}/admin/users`;

function getAuthHeaders() {
    const userStr = localStorage.getItem('user');
    let token = '';
    
    // We assume the token is stored alongside the user or in localStorage directly.
    // Given our auth.js modifications, we will store the token in localStorage.
    // If not, we'll try to find it.
    token = localStorage.getItem('token');
    
    // As a fallback if the token was stored inside the user object
    if (!token && userStr) {
        try {
            const user = JSON.parse(userStr);
            if (user.token) token = user.token;
        } catch (e) {}
    }

    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
}

document.addEventListener('DOMContentLoaded', () => {
    fetchUsers();

    document.getElementById('user-form').addEventListener('submit', handleAddUser);
    document.getElementById('edit-form').addEventListener('submit', handleEditUser);
});

async function fetchUsers() {
    const tbody = document.getElementById('user-table-body');
    try {
        const response = await fetch(API_URL, { headers: getAuthHeaders() });
        if (!response.ok) {
            if (response.status === 401 || response.status === 403) {
                tbody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-red-500 font-bold uppercase tracking-widest">Access Denied. Super Admin only.</td></tr>`;
                return;
            }
            throw new Error('Failed to fetch users');
        }
        const users = await response.json();
        
        tbody.innerHTML = '';
        if (users.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-on-surface-variant">No users found.</td></tr>`;
            return;
        }

        users.forEach(user => {
            const tr = document.createElement('tr');
            tr.className = "hover:bg-surface-container-high transition-colors";
            tr.innerHTML = `
                <td class="p-4 text-sm font-medium border-t-2 border-on-surface">${user.id}</td>
                <td class="p-4 text-sm font-medium border-t-2 border-on-surface">${user.email}</td>
                <td class="p-4 text-sm font-black uppercase tracking-widest text-primary border-t-2 border-on-surface">${user.role}</td>
                <td class="p-4 text-sm font-medium border-t-2 border-on-surface">
                    <span class="px-2 py-1 text-[10px] font-black uppercase tracking-widest ${user.is_active ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'} border-2 ${user.is_active ? 'border-green-500' : 'border-red-500'}">
                        ${user.is_active ? 'Active' : 'Inactive'}
                    </span>
                </td>
                <td class="p-4 text-sm font-medium border-t-2 border-on-surface text-on-surface-variant">${new Date(user.created_at).toLocaleDateString()}</td>
                <td class="p-4 text-sm font-medium border-t-2 border-on-surface text-right">
                    <button onclick="openEditModal(${user.id}, '${user.role}', ${user.is_active})" class="text-on-surface-variant hover:text-primary transition-colors p-2" title="Edit Role/Status">
                        <span class="material-symbols-outlined text-lg">edit</span>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        tbody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-red-500 uppercase font-black">Error loading users</td></tr>`;
    }
}

async function handleAddUser(e) {
    e.preventDefault();
    const email = document.getElementById('user-email').value;
    const password = document.getElementById('user-password').value;
    const role = document.getElementById('user-role').value;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ email, password, role })
        });

        if (response.ok) {
            closeModal('add-modal');
            document.getElementById('user-form').reset();
            fetchUsers();
        } else {
            const data = await response.json();
            alert('Error adding user: ' + (data.message || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to connect to server');
    }
}

function openEditModal(id, currentRole, isActive) {
    document.getElementById('edit-user-id').value = id;
    document.getElementById('edit-user-role').value = currentRole;
    document.getElementById('edit-user-status').checked = isActive;
    openModal('edit-modal');
}

async function handleEditUser(e) {
    e.preventDefault();
    const id = document.getElementById('edit-user-id').value;
    const role = document.getElementById('edit-user-role').value;
    const isActive = document.getElementById('edit-user-status').checked;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ role: role, is_active: isActive })
        });

        if (response.ok) {
            closeModal('edit-modal');
            fetchUsers();
        } else {
            const data = await response.json();
            alert('Error updating user: ' + (data.message || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to connect to server');
    }
}

function openModal(id) {
    const modal = document.getElementById(id);
    modal.classList.remove('hidden');
    // small delay to allow display block to apply before animating opacity if we had one
}

function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
}
