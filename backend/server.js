const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, "data", "students.json");

const allowedOrigin = process.env.FRONTEND_ORIGIN;
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || !allowedOrigin || origin === allowedOrigin) return callback(null, true);
    return callback(new Error("Origin not allowed by CORS"));
  }
}));
app.use(express.json());

function readStudents() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
      fs.writeFileSync(DATA_FILE, "[]");
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch (error) {
    console.error("Could not read student data:", error);
    return [];
  }
}
function writeStudents(students) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(students, null, 2));
}
function validateStudent(body) {
  const fields = ["name", "rollNo", "email", "course", "year"];
  for (const field of fields) {
    if (!body[field] || typeof body[field] !== "string" || !body[field].trim()) {
      return `${field} is required`;
    }
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) return "Enter a valid email address";
  return null;
}

app.get("/api/health", (_req, res) => res.json({ status: "ok", message: "Student Management API is running" }));

app.get("/api/students", (req, res) => {
  const q = (req.query.search || "").toLowerCase().trim();
  const students = readStudents().filter(s =>
    [s.name, s.rollNo, s.email, s.course, s.year].some(v => String(v).toLowerCase().includes(q))
  );
  res.json(students);
});

app.get("/api/students/:id", (req, res) => {
  const student = readStudents().find(s => s.id === req.params.id);
  if (!student) return res.status(404).json({ error: "Student not found" });
  res.json(student);
});

app.post("/api/students", (req, res) => {
  const error = validateStudent(req.body);
  if (error) return res.status(400).json({ error });
  const students = readStudents();
  const rollNo = req.body.rollNo.trim();
  if (students.some(s => s.rollNo.toLowerCase() === rollNo.toLowerCase())) {
    return res.status(409).json({ error: "Roll number already exists" });
  }
  const student = {
    id: crypto.randomUUID(),
    name: req.body.name.trim(),
    rollNo,
    email: req.body.email.trim(),
    course: req.body.course.trim(),
    year: req.body.year.trim(),
    createdAt: new Date().toISOString()
  };
  students.unshift(student);
  writeStudents(students);
  res.status(201).json(student);
});

app.put("/api/students/:id", (req, res) => {
  const error = validateStudent(req.body);
  if (error) return res.status(400).json({ error });
  const students = readStudents();
  const index = students.findIndex(s => s.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Student not found" });
  const rollNo = req.body.rollNo.trim();
  if (students.some((s, i) => i !== index && s.rollNo.toLowerCase() === rollNo.toLowerCase())) {
    return res.status(409).json({ error: "Roll number already exists" });
  }
  students[index] = { ...students[index], name: req.body.name.trim(), rollNo,
    email: req.body.email.trim(), course: req.body.course.trim(), year: req.body.year.trim() };
  writeStudents(students);
  res.json(students[index]);
});

app.delete("/api/students/:id", (req, res) => {
  const students = readStudents();
  const remaining = students.filter(s => s.id !== req.params.id);
  if (remaining.length === students.length) return res.status(404).json({ error: "Student not found" });
  writeStudents(remaining);
  res.json({ message: "Student deleted successfully" });
});

app.use((err, _req, res, _next) => {
  console.error(err.message);
  res.status(500).json({ error: "Server error. Check backend logs." });
});

app.listen(PORT, () => console.log(`Student Management API listening on port ${PORT}`));
