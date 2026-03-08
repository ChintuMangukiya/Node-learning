const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');

const app = express();
const PORT = 3000;

// 1️⃣ Create Sequelize connection
const sequelize = new Sequelize('testdb', 'springstudent', 'springstudent', {
    host: 'localhost',
    dialect: 'mysql'
});

// 2️⃣ Define model
const User = sequelize.define('User', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING
    },
    email: {
        type: DataTypes.STRING
    }
}, {
    tableName: 'users',
    timestamps: false
});

// 3️⃣ Create API route
app.get('/users', async (req, res) => {
    try {
        await sequelize.authenticate(); // connect to DB
        const users = await User.findAll();
        res.json(users); // send as JSON response
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// 4️⃣ Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});