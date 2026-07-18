const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const cors = require("cors");
const bcrypt = require("bcrypt");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "login_db"
});

// REGISTER
app.post("/register", async (req, res) => {
    const { email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const check = "SELECT * FROM users WHERE email=?";
    db.query(check, [email], (err, result) => {
        if (result.length > 0) {
            return res.send("User already exists");
        }

        const sql = "INSERT INTO users (email, password) VALUES (?, ?)";
        db.query(sql, [email, hashedPassword], (err) => {
            if (err) return res.send(err);
            res.send("Registration successful");
        });
    });
});

// LOGIN 
app.post("/login", (req, res) => {
    const { email, password } = req.body;

    const sql = "SELECT * FROM users WHERE email=?";
    db.query(sql, [email], async (err, result) => {
        if (result.length > 0) {
            const match = await bcrypt.compare(password, result[0].password);

            if (match) {
                res.send("Login successful");
            } else {
                res.send("Wrong password ");
            }
        } else {
            res.send("User not found ");
        }
    });
});

app.listen(3000, () => console.log("Server running 🚀"));