import db from "./database/db.js";
import express from "express"
const app = express()

app.get("/api/users", (req, res) => {
  const users = db.prepare("SELECT id, username, email FROM users").all()
  res.json(users)
})
console.log(db.prepare("SELECT * FROM users").all());
app.listen(3000, () => console.log("http://localhost:3000"))