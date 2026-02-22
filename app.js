const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static("views"));

// MySQL connection
const db = mysql.createConnection({
  host: process.env.DB_HOST || "mysql-db",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "rootpass",
  database: process.env.DB_NAME || "mydb"
});

db.connect((err) => {
  if (err) {
    console.error("Database connection failed:", err);
    return;
  }
  console.log("Connected to MySQL");
});

// Create table if not exists
db.query(`
  CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100)
  )
`);

// Route to serve form
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/views/index.html");
});

// Handle form submission
app.post("/submit", (req, res) => {
  const { name, email } = req.body;

  db.query(
    "INSERT INTO users (name, email) VALUES (?, ?)",
    [name, email],
    (err, result) => {
      if (err) {
        return res.send("Error inserting data");
      }
      res.send("Data saved successfully!");
    }
  );
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
