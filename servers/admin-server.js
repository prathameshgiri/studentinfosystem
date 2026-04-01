const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 7000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '../admin/public')));

const dataPath = path.join(__dirname, '../data');
const readData = (file) => JSON.parse(fs.readFileSync(path.join(dataPath, file), 'utf8'));
const writeData = (file, data) => fs.writeFileSync(path.join(dataPath, file), JSON.stringify(data, null, 2));

// Admin Login
app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body;
  const admin = readData('admin.json');
  if (email === admin.email && password === admin.password) {
    res.json({ success: true, admin: { name: admin.name, role: admin.role, avatar: admin.avatar } });
  } else {
    res.status(401).json({ success: false, message: 'Invalid admin credentials' });
  }
});

// ── STUDENTS ──
app.get('/api/students', (req, res) => {
  const students = readData('students.json');
  res.json(students.map(s => { const { password: _, ...safe } = s; return safe; }));
});

app.post('/api/students', (req, res) => {
  const students = readData('students.json');
  const newId = `STU${String(students.length + 1).padStart(3, '0')}`;
  const newStudent = { ...req.body, id: newId, password: `pass${String(students.length + 1).padStart(3, '0')}`, avatar: req.body.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() };
  students.push(newStudent);
  writeData('students.json', students);
  res.json({ success: true, student: newStudent });
});

app.put('/api/students/:id', (req, res) => {
  const students = readData('students.json');
  const idx = students.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Not found' });
  students[idx] = { ...students[idx], ...req.body };
  writeData('students.json', students);
  res.json({ success: true });
});

app.delete('/api/students/:id', (req, res) => {
  let students = readData('students.json');
  students = students.filter(s => s.id !== req.params.id);
  writeData('students.json', students);
  res.json({ success: true });
});

// ── TEACHERS ──
app.get('/api/teachers', (req, res) => {
  const teachers = readData('teachers.json');
  res.json(teachers.map(t => { const { password: _, ...safe } = t; return safe; }));
});

app.post('/api/teachers', (req, res) => {
  const teachers = readData('teachers.json');
  const newId = `TCH${String(teachers.length + 1).padStart(3, '0')}`;
  const newTeacher = { ...req.body, id: newId, password: `tpass${String(teachers.length + 1).padStart(3, '0')}`, avatar: req.body.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() };
  teachers.push(newTeacher);
  writeData('teachers.json', teachers);
  res.json({ success: true, teacher: newTeacher });
});

app.put('/api/teachers/:id', (req, res) => {
  const teachers = readData('teachers.json');
  const idx = teachers.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Not found' });
  teachers[idx] = { ...teachers[idx], ...req.body };
  writeData('teachers.json', teachers);
  res.json({ success: true });
});

app.delete('/api/teachers/:id', (req, res) => {
  let teachers = readData('teachers.json');
  teachers = teachers.filter(t => t.id !== req.params.id);
  writeData('teachers.json', teachers);
  res.json({ success: true });
});

// ── COURSES ──
app.get('/api/courses', (req, res) => res.json(readData('courses.json')));

app.post('/api/courses', (req, res) => {
  const courses = readData('courses.json');
  const newCourse = { ...req.body, id: `C${String(courses.length + 1).padStart(3, '0')}` };
  courses.push(newCourse);
  writeData('courses.json', courses);
  res.json({ success: true, course: newCourse });
});

app.put('/api/courses/:id', (req, res) => {
  const courses = readData('courses.json');
  const idx = courses.findIndex(c => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Not found' });
  courses[idx] = { ...courses[idx], ...req.body };
  writeData('courses.json', courses);
  res.json({ success: true });
});

app.delete('/api/courses/:id', (req, res) => {
  let courses = readData('courses.json');
  courses = courses.filter(c => c.id !== req.params.id);
  writeData('courses.json', courses);
  res.json({ success: true });
});

// ── ANALYTICS ──
app.get('/api/analytics', (req, res) => {
  const students = readData('students.json');
  const teachers = readData('teachers.json');
  const courses = readData('courses.json');
  const fees = readData('fees.json');
  const totalFeeCollected = fees.reduce((sum, f) => sum + f.paid, 0);
  const totalFeePending = fees.reduce((sum, f) => sum + f.pending, 0);
  const deptBreakdown = {};
  students.forEach(s => { deptBreakdown[s.department] = (deptBreakdown[s.department] || 0) + 1; });
  const avgAttendance = Math.round(students.reduce((sum, s) => sum + s.attendance, 0) / students.length);
  const avgCgpa = (students.reduce((sum, s) => sum + s.cgpa, 0) / students.length).toFixed(2);
  res.json({ totalStudents: students.length, totalTeachers: teachers.length, totalCourses: courses.length, totalFeeCollected, totalFeePending, deptBreakdown, avgAttendance, avgCgpa });
});

// ── FEES ──
app.get('/api/fees', (req, res) => res.json(readData('fees.json')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../admin/public/index.html'));
});

const server = app.listen(PORT, () => {
  console.log(`✅ Admin Server running at http://localhost:${PORT}`);
});
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') console.error(`❌ Port ${PORT} is already in use. Stop all node processes then run: node start.js`);
  else console.error('Admin server error:', err);
});

module.exports = app;
