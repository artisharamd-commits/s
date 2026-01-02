const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const path = require('path');

const app = express();
const db = new sqlite3.Database('./users.db');

// Middleware to read form data
app.use(express.urlencoded({ extended: true }));

// Initialize Database Table
db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT, 
    name TEXT, 
    email TEXT UNIQUE, 
    password TEXT
)`);

// Route: Show Signup Page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Route: Handle Signup
app.post('/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);

        const query = `INSERT INTO users (name, email, password) VALUES (?, ?, ?)`;
        db.run(query, [name, email, hashedPassword], function(err) {
            if (err) return res.send("<h1>Error</h1><p>Email already exists.</p><a href='/'>Try again</a>");
            res.send(`<h1>Success!</h1><p>User ${name} saved.</p><a href='/view-data'>View Database</a>`);
        });
    } catch (e) {
        res.status(500).send("Server Error");
    }
});

// Route: View Data (To check your saved users)
app.get('/view-data', (req, res) => {
    db.all("SELECT id, name, email FROM users", [], (err, rows) => {
        if (err) return res.send("Database error");
        let table = "<h1>Registered Users</h1><table border='1'><tr><th>ID</th><th>Name</th><th>Email</th></tr>";
        rows.forEach(user => {
            table += `<tr><td>${user.id}</td><td>${user.name}</td><td>${user.email}</td></tr>`;
        });
        res.send(table + "</table><br><a href='/'>Back to Signup</a>");
    });
});

// Use Cloud Port or 3000 for local
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));