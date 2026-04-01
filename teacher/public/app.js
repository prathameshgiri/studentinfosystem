/* Teacher Portal JavaScript */
let currentTeacher = null;
let allStudents = [];

const $ = (id) => document.getElementById(id);
const setText = (id, val) => { const el=$(id); if(el) el.textContent=val; };
const today = () => new Date().toLocaleDateString('en-IN',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
const formatINR = (n) => '₹'+Number(n).toLocaleString('en-IN');

function togglePwd(id, btn) {
  const inp=$(id);
  inp.type = inp.type==='password'?'text':'password';
  btn.textContent = inp.type==='password'?'👁':'🙈';
}

/* AUTO FILL */
async function autoFillTeacher() {
  const res = await fetch('/api/teachers/credentials');
  const teachers = await res.json();
  const rand = teachers[Math.floor(Math.random()*teachers.length)];
  $('login-email').value = rand.email;
  $('login-password').value = rand.password;
}

/* LOGIN */
$('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email=$('login-email').value.trim(), password=$('login-password').value.trim();
  const btn=$('btn-login'); btn.textContent='Logging in…'; btn.disabled=true;
  try {
    const res = await fetch('/api/teacher/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
    const data = await res.json();
    if(data.success) { currentTeacher=data.teacher; showDashboard(); }
    else { $('login-error').classList.remove('hidden'); setTimeout(()=>$('login-error').classList.add('hidden'),3000); }
  } catch(e) { $('login-error').classList.remove('hidden'); }
  finally { btn.textContent='Login to Portal'; btn.disabled=false; }
});

function showDashboard() {
  $('page-login').classList.add('hidden');
  $('page-dashboard').classList.remove('hidden');
  document.body.style.background='#F0FDF4';
  setText('mini-name', currentTeacher.name);
  setText('mini-dept', currentTeacher.department);
  $('mini-avatar').textContent = currentTeacher.avatar || currentTeacher.name.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase();
  $('topbar-avatar').textContent = currentTeacher.avatar || currentTeacher.name.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase();
  setText('welcome-name', currentTeacher.name.split(' ')[0]);
  $('topbar-date').textContent = today();
  loadDashboard();
}

function toggleSidebar() {
  const s=$('sidebar');
  s.classList.toggle(window.innerWidth<=768?'mobile-open':'collapsed');
}

function logout() {
  currentTeacher=null; allStudents=[];
  $('page-dashboard').classList.add('hidden');
  $('page-login').classList.remove('hidden');
  $('login-email').value=''; $('login-password').value='';
  document.body.style.background='';
}

/* SECTION NAV */
function showSection(name, el) {
  event&&event.preventDefault();
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.querySelectorAll('.section').forEach(s=>{s.classList.remove('active');s.classList.add('hidden');});
  if(el) el.classList.add('active');
  const sec=$(`section-${name}`);
  sec.classList.remove('hidden'); sec.classList.add('active');
  sec.style.animation='none'; sec.offsetHeight; sec.style.animation='slideInTop 0.5s ease both';
  setText('page-title', name.charAt(0).toUpperCase()+name.slice(1));
  if(name==='dashboard')     loadDashboard();
  if(name==='students')      loadStudents();
  if(name==='attendance')    loadAttendance();
  if(name==='assignments')   loadAssignments();
  if(name==='results')       loadResults();
  if(name==='notifications') loadNotifications();
  if(name==='courses')       loadCourses();
}

/* DASHBOARD */
async function loadDashboard() {
  try {
    const [sRes, aRes] = await Promise.all([fetch('/api/students'),fetch('/api/assignments')]);
    const students = await sRes.json(); allStudents=students;
    const assignments = await aRes.json();
    setText('dash-students', students.length);
    setText('dash-assignments', assignments.length);
    const myCourses = currentTeacher.subjects ? currentTeacher.subjects.length : 0;
    setText('dash-courses', myCourses);
    // Recent students
    $('recent-students-list').innerHTML = students.slice(0,5).map(s=>`
      <div class="recent-item">
        <div class="recent-avatar">${s.avatar||s.name.substring(0,2).toUpperCase()}</div>
        <div><div class="recent-name">${s.name}</div><div class="recent-sub">${s.rollNo} · ${s.class}</div></div>
        <span style="margin-left:auto;font-size:0.78rem;color:var(--primary);font-weight:600">${s.cgpa} CGPA</span>
      </div>`).join('');
    // Recent assignments
    $('recent-assignments-list').innerHTML = assignments.slice(0,4).map(a=>`
      <div class="recent-item">
        <div class="recent-avatar" style="background:linear-gradient(135deg,#6366F1,#8B5CF6)">📝</div>
        <div><div class="recent-name">${a.title.substring(0,30)}…</div><div class="recent-sub">${a.subject} · Due: ${a.dueDate}</div></div>
      </div>`).join('');
  } catch(e) { console.error(e); }
}

/* STUDENTS */
async function loadStudents() {
  const res = await fetch('/api/students');
  allStudents = await res.json();
  renderStudents(allStudents);
}

function renderStudents(students) {
  $('students-tbody').innerHTML = students.map(s=>`
    <tr>
      <td><strong>${s.rollNo}</strong></td>
      <td><div style="display:flex;align-items:center;gap:0.5rem"><div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--secondary));color:#fff;display:flex;align-items:center;justify-content:center;font-size:0.7rem;font-weight:700">${s.avatar||s.name.substring(0,2).toUpperCase()}</div>${s.name}</div></td>
      <td>${s.department}</td>
      <td>${s.class}</td>
      <td>Year ${s.year}</td>
      <td><strong style="color:var(--primary)">${s.cgpa}</strong></td>
      <td>${s.attendance}%</td>
      <td><button class="btn-edit" onclick="editStudent('${s.id}')">Edit</button> <button class="btn-delete" onclick="deleteStudent('${s.id}')">Delete</button></td>
    </tr>`).join('');
}

function filterStudents() {
  const q=$('student-search').value.toLowerCase();
  const dept=$('student-dept-filter').value;
  const filtered = allStudents.filter(s=>
    (!q || s.name.toLowerCase().includes(q) || s.rollNo.toLowerCase().includes(q)) &&
    (!dept || s.department===dept)
  );
  renderStudents(filtered);
}

function openStudentModal(student=null) {
  setText('student-modal-title', student?'Edit Student':'Add Student');
  if(student) {
    $('s-id').value=student.id; $('s-name').value=student.name;
    $('s-email').value=student.email; $('s-roll').value=student.rollNo;
    $('s-class').value=student.class; $('s-dept').value=student.department;
    $('s-year').value=student.year; $('s-phone').value=student.phone||'';
    $('s-dob').value=student.dob||''; $('s-address').value=student.address||'';
  } else {
    $('student-form').reset(); $('s-id').value='';
  }
  $('student-modal').classList.remove('hidden');
}

function editStudent(id) {
  const s = allStudents.find(s=>s.id===id);
  if(s) openStudentModal(s);
}

async function deleteStudent(id) {
  if(!confirm('Delete this student?')) return;
  await fetch(`/api/students/${id}`,{method:'DELETE'});
  loadStudents();
}

$('student-form').addEventListener('submit', async(e)=>{
  e.preventDefault();
  const id=$('s-id').value;
  const body = { name:$('s-name').value, email:$('s-email').value, rollNo:$('s-roll').value, class:$('s-class').value, department:$('s-dept').value, year:parseInt($('s-year').value), phone:$('s-phone').value, dob:$('s-dob').value, address:$('s-address').value, avatar:$('s-name').value.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase() };
  if(id) { await fetch(`/api/students/${id}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}); }
  else   { await fetch('/api/students',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}); }
  closeModal('student-modal'); loadStudents();
});

/* ATTENDANCE */
async function loadAttendance() {
  const res = await fetch('/api/students');
  const students = await res.json();
  $('attendance-tbody').innerHTML = students.map(s=>`
    <tr>
      <td><strong>${s.rollNo}</strong></td>
      <td>${s.name}</td>
      <td>${s.class}</td>
      <td><span style="font-weight:700;color:${s.attendance>=75?'var(--success)':'var(--danger)'}">${s.attendance}%</span></td>
      <td>
        <input class="att-input" type="number" value="${s.attendance}" min="0" max="100" id="att-${s.id}" />
        <button class="att-update-btn" onclick="updateAttendance('${s.id}')">Update</button>
      </td>
    </tr>`).join('');
}

async function updateAttendance(id) {
  const val = parseInt($(`att-${id}`).value);
  if(isNaN(val)||val<0||val>100) { alert('Enter valid attendance (0-100)'); return; }
  await fetch(`/api/attendance/${id}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({attendance:val})});
  alert('Attendance updated!');
}

function filterAttendance() {
  const q = $('att-search').value.toLowerCase();
  document.querySelectorAll('#attendance-tbody tr').forEach(r=>{
    const text = r.textContent.toLowerCase();
    r.style.display = text.includes(q)?'':'none';
  });
}

/* ASSIGNMENTS */
async function loadAssignments() {
  const res = await fetch('/api/assignments');
  const assignments = await res.json();
  $('teacher-assignments-list').innerHTML = assignments.map(a=>`
    <div class="asgn-card">
      <div class="asgn-title">${a.title}</div>
      <div class="asgn-subject">${a.subject} · Class: ${a.targetClass}</div>
      <div class="asgn-desc">${a.description}</div>
      <div class="asgn-meta">
        <span class="asgn-due">Due: ${a.dueDate}</span>
        <span style="font-size:0.78rem;color:var(--text2)">Max: ${a.maxMarks} marks</span>
      </div>
      <div class="asgn-actions">
        <button class="btn-edit" onclick='editAssignment(${JSON.stringify(a)})'>Edit</button>
        <button class="btn-delete" onclick="deleteAssignment('${a.id}')">Delete</button>
        <span style="margin-left:auto;font-size:0.78rem;color:var(--text2)">${a.submissions.length} submission(s)</span>
      </div>
    </div>`).join('') || '<p style="color:var(--text2)">No assignments yet.</p>';
}

function openAssignmentModal() {
  $('a-id').value=''; $('assignment-form').reset(); $('asgn-modal-title').textContent='New Assignment';
  $('assignment-modal').classList.remove('hidden');
}

function editAssignment(a) {
  $('a-id').value=a.id; $('a-title').value=a.title; $('a-subject').value=a.subject;
  $('a-class').value=a.targetClass; $('a-due').value=a.dueDate; $('a-marks').value=a.maxMarks;
  $('a-desc').value=a.description; $('asgn-modal-title').textContent='Edit Assignment';
  $('assignment-modal').classList.remove('hidden');
}

async function deleteAssignment(id) {
  if(!confirm('Delete this assignment?')) return;
  await fetch(`/api/assignments/${id}`,{method:'DELETE'});
  loadAssignments();
}

$('assignment-form').addEventListener('submit', async(e)=>{
  e.preventDefault();
  const id=$('a-id').value;
  const body={title:$('a-title').value,subject:$('a-subject').value,targetClass:$('a-class').value,dueDate:$('a-due').value,maxMarks:parseInt($('a-marks').value),description:$('a-desc').value,teacherId:currentTeacher.id};
  if(id) await fetch(`/api/assignments/${id}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  else   await fetch('/api/assignments',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  closeModal('assignment-modal'); loadAssignments();
});

/* RESULTS */
async function loadResults() {
  const res = await fetch('/api/results');
  const results = await res.json();
  $('results-tbody').innerHTML = results.length ? results.map(r=>`
    <tr>
      <td><strong>${r.rollNo}</strong></td>
      <td>${r.studentName}</td>
      <td>Semester ${r.semester}</td>
      <td style="font-weight:700;color:var(--primary)">${r.sgpa}</td>
      <td style="font-weight:700">${r.cgpa}</td>
      <td>#${r.rank||'—'}</td>
      <td><span class="badge-${r.status==='Pass'?'success':'danger'}">${r.status}</span></td>
    </tr>`).join('') : '<tr><td colspan="7" class="no-data">No results available.</td></tr>';
}

/* NOTIFICATIONS */
async function loadNotifications() {
  const res = await fetch('/api/notifications');
  const notifs = await res.json();
  $('notif-list-teacher').innerHTML = notifs.map(n=>`
    <div class="notif-item ${n.priority}">
      <div class="notif-head"><div class="notif-title">${n.title}</div><div class="notif-date">${n.date}</div></div>
      <div class="notif-msg">${n.message}</div>
      <span class="notif-type">${n.type.toUpperCase()}</span>
    </div>`).join('');
}

function openNotifModal() { $('notif-form').reset(); $('notif-modal').classList.remove('hidden'); }

$('notif-form').addEventListener('submit', async(e)=>{
  e.preventDefault();
  const body={title:$('n-title').value,message:$('n-msg').value,type:$('n-type').value,priority:$('n-priority').value,targetAudience:'all'};
  await fetch('/api/notifications',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  closeModal('notif-modal'); loadNotifications();
});

/* COURSES */
async function loadCourses() {
  const res = await fetch('/api/courses');
  const courses = await res.json();
  $('courses-grid').innerHTML = courses.map(c=>`
    <div class="course-card">
      <div class="course-code">${c.code}</div>
      <div class="course-name">${c.name}</div>
      <div class="course-dept">${c.department}</div>
      <div class="course-meta">
        <span class="course-badge">Semester ${c.semester}</span>
        <span class="course-badge">${c.credits} Credits</span>
        <span class="course-badge">Max ${c.maxStudents}</span>
      </div>
    </div>`).join('');
}

/* MODAL HELPERS */
function closeModal(id) { $(id).classList.add('hidden'); }
window.addEventListener('click', (e) => {
  ['student-modal','assignment-modal','notif-modal'].forEach(id=>{
    if(e.target.id===id) closeModal(id);
  });
});
