const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 6500;

app.use(express.json());
app.use(express.static(path.join(__dirname, '../teacher/public')));

const dataPath = path.join(__dirname, '../data');
const readData = (file) => JSON.parse(fs.readFileSync(path.join(dataPath, file), 'utf8'));
const writeData = (file, data) => fs.writeFileSync(path.join(dataPath, file), JSON.stringify(data, null, 2));

// Teacher Login
app.post('/api/teacher/login', (req, res) => {
  const { email, password } = req.body;
  const teachers = readData('teachers.json');
  const teacher = teachers.find(t => t.email === email && t.password === password);
  if (teacher) {
    const { password: _, ...safe } = teacher;
    res.json({ success: true, teacher: safe });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

// Get teacher credentials (for auto-fill)
app.get('/api/teachers/credentials', (req, res) => {
  const teachers = readData('teachers.json');
  res.json(teachers.map(t => ({ email: t.email, password: t.password, name: t.name })));
});

// Get all students
app.get('/api/students', (req, res) => {
  const students = readData('students.json');
  res.json(students.map(s => { const { password: _, ...safe } = s; return safe; }));
});

// Add student
app.post('/api/students', (req, res) => {
  const students = readData('students.json');
  const newStudent = { ...req.body, id: `STU${String(students.length + 1).padStart(3, '0')}`, password: `pass${String(students.length + 1).padStart(3, '0')}` };
  students.push(newStudent);
  writeData('students.json', students);
  res.json({ success: true, student: newStudent });
});

// Edit student
app.put('/api/students/:id', (req, res) => {
  const students = readData('students.json');
  const idx = students.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Not found' });
  students[idx] = { ...students[idx], ...req.body };
  writeData('students.json', students);
  res.json({ success: true, student: students[idx] });
});

// Delete student
app.delete('/api/students/:id', (req, res) => {
  let students = readData('students.json');
  students = students.filter(s => s.id !== req.params.id);
  writeData('students.json', students);
  res.json({ success: true });
});

// Get all assignments
app.get('/api/assignments', (req, res) => res.json(readData('assignments.json')));

// Add assignment
app.post('/api/assignments', (req, res) => {
  const assignments = readData('assignments.json');
  const newAssignment = { ...req.body, id: `ASGN${String(assignments.length + 1).padStart(3, '0')}`, submissions: [] };
  assignments.push(newAssignment);
  writeData('assignments.json', assignments);
  res.json({ success: true, assignment: newAssignment });
});

// Edit assignment
app.put('/api/assignments/:id', (req, res) => {
  const assignments = readData('assignments.json');
  const idx = assignments.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Not found' });
  assignments[idx] = { ...assignments[idx], ...req.body };
  writeData('assignments.json', assignments);
  res.json({ success: true });
});

// Delete assignment
app.delete('/api/assignments/:id', (req, res) => {
  let assignments = readData('assignments.json');
  assignments = assignments.filter(a => a.id !== req.params.id);
  writeData('assignments.json', assignments);
  res.json({ success: true });
});

// Get courses
app.get('/api/courses', (req, res) => res.json(readData('courses.json')));

// Get notifications
app.get('/api/notifications', (req, res) => res.json(readData('notifications.json')));

// Add notification
app.post('/api/notifications', (req, res) => {
  const notifications = readData('notifications.json');
  const newNotif = { ...req.body, id: `N${String(notifications.length + 1).padStart(3, '0')}`, date: new Date().toISOString().split('T')[0] };
  notifications.unshift(newNotif);
  writeData('notifications.json', notifications);
  res.json({ success: true });
});

// Get attendance summary
app.get('/api/attendance/summary', (req, res) => {
  const students = readData('students.json');
  res.json(students.map(s => ({ id: s.id, name: s.name, rollNo: s.rollNo, class: s.class, attendance: s.attendance })));
});

// Update attendance
app.put('/api/attendance/:studentId', (req, res) => {
  const students = readData('students.json');
  const idx = students.findIndex(s => s.id === req.params.studentId);
  if (idx !== -1) { students[idx].attendance = req.body.attendance; writeData('students.json', students); }
  res.json({ success: true });
});

// Get results
app.get('/api/results', (req, res) => res.json(readData('results.json')));

// Update results
app.post('/api/results', (req, res) => {
  const results = readData('results.json');
  const idx = results.findIndex(r => r.studentId === req.body.studentId);
  if (idx !== -1) results[idx] = { ...results[idx], ...req.body };
  else results.push(req.body);
  writeData('results.json', results);
  res.json({ success: true });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../teacher/public/index.html'));
});

const server = app.listen(PORT, () => {
  console.log(`✅ Teacher Server running at http://localhost:${PORT}`);
});
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') console.error(`❌ Port ${PORT} is already in use. Stop all node processes then run: node start.js`);
  else console.error('Teacher server error:', err);
});

module.exports = app;
