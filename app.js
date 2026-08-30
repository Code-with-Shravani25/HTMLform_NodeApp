const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");

const app = express();

app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static("views"));

// MySQL connection
const db = mysql.createConnection({
  host: process.env.DB_HOST || "mysql",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "rootpass",
  database: process.env.DB_NAME || "mydb",
  port: 3306
});

// Connect to MySQL with retry
function connectDatabase() {
  db.connect((err) => {
    if (err) {
      console.error("Database connection failed:", err.code);
      console.log("Retrying database connection in 5 seconds...");

      setTimeout(connectDatabase, 5000);
      return;
    }

    console.log("Connected to MySQL");

    // Create table after successful connection
    db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        email VARCHAR(100)
      )
    `, (err) => {
      if (err) {
        console.error("Table creation failed:", err);
      } else {
        console.log("Users table is ready");
      }
    });
  });
}

connectDatabase();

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
        console.error("Insert failed:", err);
        return res.send("Error inserting data");
      }

      console.log("Data inserted:", result.insertId);
      res.send("Data saved successfully!");
    }
  );
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
