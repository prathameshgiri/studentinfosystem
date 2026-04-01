const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 5000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '../student/public')));

const dataPath = path.join(__dirname, '../data');
const readData = (file) => JSON.parse(fs.readFileSync(path.join(dataPath, file), 'utf8'));
const writeData = (file, data) => fs.writeFileSync(path.join(dataPath, file), JSON.stringify(data, null, 2));

// Login
app.post('/api/student/login', (req, res) => {
  const { email, password } = req.body;
  const students = readData('students.json');
  const student = students.find(s => s.email === email && s.password === password);
  if (student) {
    const { password: _, ...safeStudent } = student;
    res.json({ success: true, student: safeStudent });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

// Get all students (for auto-fill)
app.get('/api/students/credentials', (req, res) => {
  const students = readData('students.json');
  res.json(students.map(s => ({ email: s.email, password: s.password, name: s.name })));
});

// Get student by ID
app.get('/api/student/:id', (req, res) => {
  const students = readData('students.json');
  const student = students.find(s => s.id === req.params.id);
  if (student) {
    const { password: _, ...safe } = student;
    res.json(safe);
  } else res.status(404).json({ message: 'Not found' });
});

// Get attendance for student
app.get('/api/student/:id/attendance', (req, res) => {
  const students = readData('students.json');
  const student = students.find(s => s.id === req.params.id);
  res.json({ attendance: student ? student.attendance : 0, present: 22, total: 26 });
});

// Get results for student
app.get('/api/student/:id/results', (req, res) => {
  const results = readData('results.json');
  const result = results.find(r => r.studentId === req.params.id);
  res.json(result || { studentId: req.params.id, subjects: [], cgpa: 0 });
});

// Get assignments for student based on class
app.get('/api/student/:id/assignments', (req, res) => {
  const students = readData('students.json');
  const student = students.find(s => s.id === req.params.id);
  if (!student) return res.json([]);
  const assignments = readData('assignments.json');
  const relevant = assignments.filter(a => a.targetClass === student.class || a.targetClass === 'all');
  res.json(relevant);
});

// Get notifications
app.get('/api/notifications', (req, res) => {
  const notifications = readData('notifications.json');
  res.json(notifications);
});

// Get fee status for student
app.get('/api/student/:id/fees', (req, res) => {
  const fees = readData('fees.json');
  const fee = fees.find(f => f.studentId === req.params.id);
  if (fee) res.json(fee);
  else {
    const students = readData('students.json');
    const student = students.find(s => s.id === req.params.id);
    res.json({ studentId: req.params.id, studentName: student ? student.name : '', totalFee: 125000, paid: 0, pending: 125000, transactions: [] });
  }
});

// Serve student login page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../student/public/index.html'));
});

const server = app.listen(PORT, () => {
  console.log(`✅ Student Server running at http://localhost:${PORT}`);
});
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') console.error(`❌ Port ${PORT} is already in use. Stop all node processes then run: node start.js`);
  else console.error('Student server error:', err);
});
