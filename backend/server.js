const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const jwt = require("jsonwebtoken");
const SECRET = "mysecretkey";
const app = express();
app.use(cors());
app.use(express.json());
const db = new sqlite3.Database('ecommerce.db');
db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    price INTEGER,
    quantity INTEGER,
    user_id INTEGER
)`);

db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT,
    password TEXT,
    role TEXT DEFAULT 'user'
)`, () => {
    db.run(`ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user'`, (err) => {
        if (err) {
            
        }
    });
});


const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: "No token provided" });
    }

    jwt.verify(token, SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ message: "Invalid or expired token" });
        }
        req.user = user;
        next();
    });
};


const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ message: "Access denied: Unauthorized role" });
        }
        next();
    };
};


app.listen(5000, () => {
    console.log("Server is running on port 5000");
});

app.post("/api/products/create", authenticateToken, (req, res) => {
    const { name, price, quantity, user_id } = req.body;
    db.run('INSERT INTO products (name, price, quantity,user_id) VALUES (?, ?, ?,?)', [name, price, quantity, user_id],
        function () {
            res.json({ id: this.lastID });
        });
});

app.post("/api/users/register", (req, res) => {
    const { name, email, password, role } = req.body;
    const userRole = role || 'user'; 
    db.run('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', [name, email, password, userRole], (err) => {
        if (err) {
            res.status(500).send("Error registering user");
        } else {
            res.send("User registered successfully");
        }
    });
});

app.post("/api/users/login", (req, res) => {
    const { email, password } = req.body;
    db.get('SELECT * FROM users WHERE email = ? AND password = ?', [email, password], (err, row) => {
        if (row) {
            const token = jwt.sign({ id: row.id, role: row.role }, SECRET, { expiresIn: "1h" });
            res.json({ status: "success", token: token, name: row.name, role: row.role, id: row.id });
        } else {
            res.status(401).json({ status: "fail" });
        }
    });
});

app.get("/api/users/test", authenticateToken, authorizeRoles('admin'), (req, res) => {
    db.all('SELECT * FROM users', [], (err, rows) => {
        res.json(rows);
    });
});


app.get("/api/products/read/:userId", authenticateToken, (req, res) => {
    const userId = req.params.userId;
    db.all('SELECT * FROM products WHERE user_id=?', [userId], (err, rows) => {
        if (err) {
            console.log(err);
            res.status(500).json([]);
        }
        else {
            res.json(rows);
        }
    });
});

app.put("/api/products/update/:id", authenticateToken, (req, res) => {
    const { name, price, quantity } = req.body;
    db.run('UPDATE products SET name = ?, price = ?, quantity = ? WHERE id = ?', [name, price, quantity, req.params.id],
        () => {
            res.send("Product updated successfully");
        });
});

app.delete("/api/products/delete/:id", authenticateToken, authorizeRoles('admin'), (req, res) => {
    db.run('DELETE FROM products WHERE id = ?', [req.params.id],
        function(err) {
            if (err) {
                res.status(500).send("Error deleting product");
            }
            else{
                res.json({ message : "Product deleted successfully"});
            }
    });
});

