const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '../../data.json');

const getData = () => {
    try {
        const data = fs.readFileSync(DATA_PATH, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return { users: [] };
    }
};

const saveData = (data) => {
    fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
};

module.exports = {
    execute: async (query, params) => {
        // Simple mock of db.execute for common queries
        const data = getData();
        
        if (query.includes('SELECT * FROM users WHERE email = ?')) {
            const user = data.users.find(u => u.email === params[0]);
            return [user ? [user] : []];
        }
        
        if (query.includes('SELECT id, name, email, role, location, skills, cv_url FROM users WHERE id = ?')) {
            const user = data.users.find(u => u.id === params[0]);
            return [user ? [user] : []];
        }

        if (query.includes('UPDATE users SET')) {
            const id = params[params.length - 1];
            const userIndex = data.users.findIndex(u => u.id === id);
            if (userIndex !== -1) {
                // Mock update logic (simplified)
                // In a real mock we'd parse the SET clause, but here we'll just handle it in controller or let it pass
                return [{ affectedRows: 1 }];
            }
        }

        return [[]];
    },
    // Adding helper methods for the controller to use directly
    getUsers: () => getData().users,
    saveUser: (user) => {
        const data = getData();
        const index = data.users.findIndex(u => u.id === user.id);
        if (index !== -1) {
            data.users[index] = { ...data.users[index], ...user };
        } else {
            data.users.push(user);
        }
        saveData(data);
    }
};
