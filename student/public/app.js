/* ── App State ── */
let currentStudent = null;

/* ── Utility ── */
const formatINR = (n) => '₹' + Number(n).toLocaleString('en-IN');
const today = () => new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
const gradeClass = (g) => g.startsWith('A') ? 'grade-A' : g.startsWith('B') ? 'grade-B' : g.startsWith('C') ? 'grade-C' : 'grade-F';

/* ── Page helpers ── */
const $ = (id) => document.getElementById(id);
const setText = (id, val) => { const el=$(id); if(el) el.textContent = val; };

/* ── Toggle password visibility ── */
function togglePwd(inputId, btn) {
  const inp = $(inputId);
  if (inp.type === 'password') { inp.type = 'text'; btn.textContent = '🙈'; }
  else { inp.type = 'password'; btn.textContent = '👁'; }
}

/* ── Auto Fill Random Student ── */
async function autoFillStudent() {
  try {
    const res = await fetch('/api/students/credentials');
    const students = await res.json();
    const rand = students[Math.floor(Math.random() * students.length)];
    $('login-email').value = rand.email;
    $('login-password').value = rand.password;
    $('login-email').parentElement.style.borderColor = '#2563EB';
  } catch(e) {
    console.error('Auto fill error:', e);
  }
}

/* ── Login ── */
$('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('login-email').value.trim();
  const password = $('login-password').value.trim();
  const btn = $('btn-login');
  btn.textContent = 'Logging in...'; btn.disabled = true;
  try {
    const res = await fetch('/api/student/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.success) {
      currentStudent = data.student;
      showDashboard();
    } else {
      $('login-error').classList.remove('hidden');
      setTimeout(() => $('login-error').classList.add('hidden'), 3000);
    }
  } catch(err) {
    $('login-error').classList.remove('hidden');
  } finally {
    btn.textContent = 'Login to Portal'; btn.disabled = false;
  }
});

/* ── Show Dashboard ── */
function showDashboard() {
  $('page-login').classList.add('hidden');
  $('page-dashboard').classList.remove('hidden');
  document.body.style.background = '#F0F6FF';
  populateSidebar();
  showSection('profile', document.querySelector('.nav-item[data-section="profile"]'));
  $('topbar-date').textContent = today();
}

/* ── Populate Sidebar ── */
function populateSidebar() {
  const s = currentStudent;
  setText('mini-name', s.name); setText('mini-roll', s.rollNo);
  setText('mini-avatar', s.avatar); $('mini-avatar').textContent = s.avatar;
  $('topbar-avatar').textContent = s.avatar;
}

/* ── Section navigation ── */
function showSection(name, el) {
  event && event.preventDefault();
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.section').forEach(s => { s.classList.remove('active'); s.classList.add('hidden'); });
  if(el) el.classList.add('active');
  const sec = $(`section-${name}`);
  sec.classList.remove('hidden');
  sec.classList.add('active');
  // Re-trigger animation
  sec.style.animation = 'none'; sec.offsetHeight;
  sec.style.animation = 'slideInTop 0.5s ease both';
  setText('page-title', name.charAt(0).toUpperCase() + name.slice(1));
  loadSection(name);
}

/* ── Load section data ── */
async function loadSection(name) {
  const id = currentStudent.id;
  if (name === 'profile')       loadProfile();
  if (name === 'attendance')    await loadAttendance(id);
  if (name === 'results')       await loadResults(id);
  if (name === 'assignments')   await loadAssignments(id);
  if (name === 'notifications') await loadNotifications();
  if (name === 'fees')          await loadFees(id);
}

/* ── PROFILE ── */
function loadProfile() {
  const s = currentStudent;
  setText('profile-avatar-lg', s.avatar);
  setText('prof-name', s.name);
  setText('prof-dept', s.department);
  setText('prof-year', `Year ${s.year}`);
  setText('prof-class', s.class);
  setText('prof-roll', s.rollNo);
  setText('prof-dept2', s.department);
  setText('prof-email', s.email);
  setText('prof-phone', s.phone);
  setText('prof-dob', s.dob);
  setText('prof-address', s.address);
  setText('stat-cgpa', s.cgpa.toFixed(1));
  setText('stat-attendance', s.attendance + '%');
  setText('stat-year', `Year ${s.year}`);
}

/* ── ATTENDANCE ── */
async function loadAttendance(id) {
  const s = currentStudent;
  const pct = s.attendance;
  const present = Math.round(pct * 0.26);
  const total = 26;
  const absent = total - present;
  setText('att-percent', pct + '%');
  setText('att-present', present);
  setText('att-absent', absent);
  setText('att-total', total);
  // Update SVG circle
  const circle = document.querySelector('.att-big-circle circle:last-child');
  if(circle) {
    const circumference = 2 * Math.PI * 50;
    const offset = circumference * (1 - pct/100);
    circle.setAttribute('stroke-dasharray', circumference.toFixed(0));
    circle.setAttribute('stroke-dashoffset', offset.toFixed(0));
  }
}

/* ── RESULTS ── */
async function loadResults(id) {
  try {
    const res = await fetch(`/api/student/${id}/results`);
    const data = await res.json();
    setText('res-cgpa', data.cgpa || currentStudent.cgpa);
    setText('res-sgpa', data.sgpa || currentStudent.cgpa);
    setText('res-rank', data.rank ? `#${data.rank}` : '—');
    setText('res-status', data.status || 'Pass');
    const tbody = $('results-tbody');
    if(data.subjects && data.subjects.length) {
      tbody.innerHTML = data.subjects.map(sub => `
        <tr>
          <td><strong>${sub.code}</strong></td>
          <td>${sub.name}</td>
          <td>${sub.internal}/${sub.max*0.32|0}</td>
          <td>${sub.external}/${sub.max*0.68|0}</td>
          <td>${sub.total}/${sub.max}</td>
          <td><span class="${gradeClass(sub.grade)}">${sub.grade}</span></td>
          <td><span class="badge-${sub.result==='Pass'?'success':'danger'}">${sub.result}</span></td>
        </tr>`).join('');
    } else {
      tbody.innerHTML = '<tr><td colspan="7" class="no-data">No results available for current semester.</td></tr>';
    }
  } catch(e) { console.error(e); }
}

/* ── ASSIGNMENTS ── */
async function loadAssignments(id) {
  try {
    const res = await fetch(`/api/student/${id}/assignments`);
    const data = await res.json();
    const cont = $('assignments-list');
    if(!data.length) { cont.innerHTML = '<p style="color:var(--text2)">No assignments found.</p>'; return; }
    cont.innerHTML = data.map(a => `
      <div class="card asgn-card">
        <div class="asgn-title">${a.title}</div>
        <div class="asgn-subject">${a.subject}</div>
        <div class="asgn-desc">${a.description}</div>
        <div class="asgn-meta">
          <span class="asgn-due">Due: ${a.dueDate}</span>
          <span class="asgn-marks">Max Marks: ${a.maxMarks}</span>
          <span class="asgn-badge ${a.submissions.includes(id)?'asgn-submitted':'asgn-pending'}">${a.submissions.includes(id)?'Submitted':'Pending'}</span>
        </div>
      </div>`).join('');
  } catch(e) { console.error(e); }
}

/* ── NOTIFICATIONS ── */
async function loadNotifications() {
  try {
    const res = await fetch('/api/notifications');
    const data = await res.json();
    $('notifications-list').innerHTML = data.map(n => `
      <div class="notif-item ${n.priority}">
        <div class="notif-head">
          <div class="notif-title">${n.title}</div>
          <div class="notif-date">${n.date}</div>
        </div>
        <div class="notif-msg">${n.message}</div>
        <span class="notif-type">${n.type.toUpperCase()}</span>
      </div>`).join('');
  } catch(e) { console.error(e); }
}

/* ── FEES ── */
async function loadFees(id) {
  try {
    const res = await fetch(`/api/student/${id}/fees`);
    const data = await res.json();
    setText('fee-total', formatINR(data.totalFee));
    setText('fee-paid', formatINR(data.paid));
    setText('fee-pending', formatINR(data.pending));
    const tbody = $('fee-tbody');
    if(data.transactions && data.transactions.length) {
      tbody.innerHTML = data.transactions.map(t => `
        <tr>
          <td><strong>${t.id}</strong></td>
          <td>${formatINR(t.amount)}</td>
          <td>${t.date}</td>
          <td>${t.mode}</td>
          <td><span class="badge-success">${t.status}</span></td>
        </tr>`).join('');
    } else {
      tbody.innerHTML = '<tr><td colspan="5" class="no-data">No transactions found.</td></tr>';
    }
  } catch(e) { console.error(e); }
}

/* ── Sidebar Toggle ── */
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  if(window.innerWidth <= 768) {
    sidebar.classList.toggle('mobile-open');
  } else {
    sidebar.classList.toggle('collapsed');
  }
}

/* ── Logout ── */
function logout() {
  currentStudent = null;
  $('page-dashboard').classList.add('hidden');
  $('page-login').classList.remove('hidden');
  $('page-login').classList.add('active');
  $('login-email').value = ''; $('login-password').value = '';
  document.body.style.background = '';
}

/* ── Init date ── */
document.addEventListener('DOMContentLoaded', () => {
  $('topbar-date') && ($('topbar-date').textContent = today());
});
