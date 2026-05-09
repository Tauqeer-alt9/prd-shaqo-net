const db = require('../config/db');
const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '../../data.json');

const getData = () => {
    try {
        const data = fs.readFileSync(DATA_PATH, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return { users: [], tenders: [] };
    }
};

exports.getTenders = async (req, res) => {
    try {
        const data = getData();
        res.status(200).json(data.tenders || []);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getTenderById = async (req, res) => {
    try {
        const { id } = req.params;
        const data = getData();
        const tender = data.tenders.find(t => t.id === id);
        if (!tender) return res.status(404).json({ message: 'Tender not found' });
        res.status(200).json(tender);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
