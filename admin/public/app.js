/* Admin Portal JavaScript */
let allStudents=[], allTeachers=[], allCourses=[];

const $=(id)=>document.getElementById(id);
const setText=(id,v)=>{const e=$(id);if(e)e.textContent=v;};
const today=()=>new Date().toLocaleDateString('en-IN',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
const formatINR=(n)=>'₹'+Number(n).toLocaleString('en-IN');

function togglePwd(){
  const i=$('login-password');
  i.type=i.type==='password'?'text':'password';
}
function autoFillAdmin(){
  $('login-email').value='admin@mdmc.com';
  $('login-password').value='admin123';
}

/* LOGIN */
$('login-form').addEventListener('submit',async(e)=>{
  e.preventDefault();
  const email=$('login-email').value.trim(),password=$('login-password').value.trim();
  const btn=$('btn-login');btn.textContent='Verifying…';btn.disabled=true;
  try{
    const res=await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
    const data=await res.json();
    if(data.success){showDashboard();}
    else{$('login-error').classList.remove('hidden');setTimeout(()=>$('login-error').classList.add('hidden'),3000);}
  }catch(e){$('login-error').classList.remove('hidden');}
  finally{btn.textContent='Access Admin Panel';btn.disabled=false;}
});

function showDashboard(){
  $('page-login').classList.add('hidden');
  $('page-dashboard').classList.remove('hidden');
  document.body.style.background='#F5F3FF';
  $('topbar-date').textContent=today();
  loadAnalytics();
}

function toggleSidebar(){
  const s=$('sidebar');
  s.classList.toggle(window.innerWidth<=768?'mobile-open':'collapsed');
}

function logout(){
  $('page-dashboard').classList.add('hidden');
  $('page-login').classList.remove('hidden');
  $('login-email').value='';$('login-password').value='';
  document.body.style.background='';
}

/* SECTION NAV */
function showSection(name,el){
  event&&event.preventDefault();
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.querySelectorAll('.section').forEach(s=>{s.classList.remove('active');s.classList.add('hidden');});
  if(el)el.classList.add('active');
  const sec=$(`section-${name}`);
  sec.classList.remove('hidden');sec.classList.add('active');
  sec.style.animation='none';sec.offsetHeight;sec.style.animation='slideInTop 0.5s ease both';
  const titles={dashboard:'Analytics Dashboard',students:'Manage Students',teachers:'Manage Teachers',courses:'Courses & Subjects',fees:'Fee Management'};
  setText('page-title',titles[name]||name);
  if(name==='dashboard') loadAnalytics();
  if(name==='students')  loadStudents();
  if(name==='teachers')  loadTeachers();
  if(name==='courses')   loadCourses();
  if(name==='fees')      loadFees();
}

/* ANALYTICS */
async function loadAnalytics(){
  try{
    const res=await fetch('/api/analytics');
    const d=await res.json();
    setText('an-students',d.totalStudents);
    setText('an-teachers',d.totalTeachers);
    setText('an-courses',d.totalCourses);
    setText('an-attendance',d.avgAttendance+'%');
    setText('an-fee-collected',formatINR(d.totalFeeCollected));
    setText('an-fee-pending',formatINR(d.totalFeePending));
    setText('an-cgpa',d.avgCgpa);
    // Fee progress
    const total=d.totalFeeCollected+d.totalFeePending;
    const pct=total?Math.round(d.totalFeeCollected/total*100):0;
    setText('fee-pct',pct+'%');
    const fp=$('fee-progress');
    if(fp){setTimeout(()=>{fp.style.width=pct+'%';},100);}
    // Dept breakdown
    const dept=d.deptBreakdown;
    const max=Math.max(...Object.values(dept));
    const colors={'Computer Science':'#7C3AED','Information Technology':'#2563EB','Electronics':'#059669','Mechanical':'#D97706'};
    const deptHtml=Object.entries(dept).map(([name,count])=>`
      <div class="dept-bar-item">
        <div class="dept-bar-label"><span class="dept-bar-name">${name}</span><span class="dept-bar-count">${count} students</span></div>
        <div class="dept-bar-track"><div class="dept-bar-fill" style="width:${Math.round(count/max*100)}%;background:${colors[name]||'var(--primary)'};"></div></div>
      </div>`).join('');
    const deptEl=$('dept-breakdown');if(deptEl)deptEl.innerHTML=deptHtml;
    // Dept chart boxes
    const chartEl=$('dept-chart');
    if(chartEl)chartEl.innerHTML=Object.entries(dept).map(([name,count])=>`
      <div style="flex:1;min-width:140px;text-align:center;padding:1rem;border-radius:var(--radius-sm);background:${colors[name]||'var(--primary)'}15;border:1px solid ${colors[name]||'var(--primary)'}30;">
        <div style="font-size:1.8rem;font-weight:800;color:${colors[name]||'var(--primary)'}">${count}</div>
        <div style="font-size:0.8rem;color:var(--text2);margin-top:0.2rem">${name}</div>
      </div>`).join('');
  }catch(err){console.error(err);}
}

/* STUDENTS */
async function loadStudents(){
  const res=await fetch('/api/students');
  allStudents=await res.json();
  renderStudents(allStudents);
}
function renderStudents(list){
  $('students-tbody').innerHTML=list.map(s=>`
    <tr>
      <td><strong>${s.rollNo}</strong></td>
      <td><div style="display:flex;align-items:center;gap:0.5rem"><div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--secondary));color:#fff;display:flex;align-items:center;justify-content:center;font-size:0.7rem;font-weight:700">${s.avatar||s.name.substring(0,2).toUpperCase()}</div>${s.name}</div></td>
      <td>${s.department}</td>
      <td>${s.class}</td>
      <td>Year ${s.year}</td>
      <td><strong style="color:var(--primary)">${s.cgpa}</strong></td>
      <td><span style="color:${s.attendance>=75?'var(--success)':'var(--danger)'};font-weight:600">${s.attendance}%</span></td>
      <td><button class="btn-edit" onclick="editStudent('${s.id}')">Edit</button> <button class="btn-delete" onclick="deleteStudent('${s.id}')">Delete</button></td>
    </tr>`).join('');
}
function filterStudents(){
  const q=$('stu-search').value.toLowerCase();
  const dept=$('stu-dept').value;
  const yr=$('stu-year').value;
  renderStudents(allStudents.filter(s=>
    (!q||s.name.toLowerCase().includes(q)||s.rollNo.toLowerCase().includes(q))&&
    (!dept||s.department===dept)&&
    (!yr||s.year===parseInt(yr))
  ));
}
function openStudentModal(s=null){
  setText('stu-modal-title',s?'Edit Student':'Add Student');
  $('student-form').reset();$('s-id').value='';
  if(s){$('s-id').value=s.id;$('s-name').value=s.name;$('s-email').value=s.email;$('s-roll').value=s.rollNo;$('s-class').value=s.class;$('s-dept').value=s.department;$('s-year').value=s.year;$('s-phone').value=s.phone||'';$('s-dob').value=s.dob||'';$('s-address').value=s.address||'';}
  $('student-modal').classList.remove('hidden');
}
function editStudent(id){openStudentModal(allStudents.find(s=>s.id===id));}
async function deleteStudent(id){
  if(!confirm('Delete this student?'))return;
  await fetch(`/api/students/${id}`,{method:'DELETE'});
  loadStudents();
}
$('student-form').addEventListener('submit',async(e)=>{
  e.preventDefault();
  const id=$('s-id').value;
  const body={name:$('s-name').value,email:$('s-email').value,rollNo:$('s-roll').value,class:$('s-class').value,department:$('s-dept').value,year:parseInt($('s-year').value),phone:$('s-phone').value,dob:$('s-dob').value,address:$('s-address').value};
  if(id)await fetch(`/api/students/${id}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  else  await fetch('/api/students',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  closeModal('student-modal');loadStudents();
});

/* TEACHERS */
async function loadTeachers(){
  const res=await fetch('/api/teachers');
  allTeachers=await res.json();
  $('teachers-tbody').innerHTML=allTeachers.map(t=>`
    <tr>
      <td><strong>${t.employeeId}</strong></td>
      <td><div style="display:flex;align-items:center;gap:0.5rem"><div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#7C3AED,#A78BFA);color:#fff;display:flex;align-items:center;justify-content:center;font-size:0.7rem;font-weight:700">${t.avatar}</div>${t.name}</div></td>
      <td>${t.department}</td>
      <td>${t.qualification||'—'}</td>
      <td>${t.experience||0} yrs</td>
      <td>${(t.subjects||[]).join(', ').substring(0,40)||'—'}</td>
      <td><button class="btn-edit" onclick="editTeacher('${t.id}')">Edit</button> <button class="btn-delete" onclick="deleteTeacher('${t.id}')">Delete</button></td>
    </tr>`).join('');
}
function openTeacherModal(t=null){
  setText('tch-modal-title',t?'Edit Teacher':'Add Teacher');
  $('teacher-form').reset();$('t-id').value='';
  if(t){$('t-id').value=t.id;$('t-name').value=t.name;$('t-email').value=t.email;$('t-empid').value=t.employeeId;$('t-dept').value=t.department;$('t-qual').value=t.qualification||'';$('t-exp').value=t.experience||'';$('t-phone').value=t.phone||'';}
  $('teacher-modal').classList.remove('hidden');
}
function editTeacher(id){openTeacherModal(allTeachers.find(t=>t.id===id));}
async function deleteTeacher(id){
  if(!confirm('Delete this teacher?'))return;
  await fetch(`/api/teachers/${id}`,{method:'DELETE'});
  loadTeachers();
}
$('teacher-form').addEventListener('submit',async(e)=>{
  e.preventDefault();
  const id=$('t-id').value;
  const body={name:$('t-name').value,email:$('t-email').value,employeeId:$('t-empid').value,department:$('t-dept').value,qualification:$('t-qual').value,experience:parseInt($('t-exp').value)||0,phone:$('t-phone').value};
  if(id)await fetch(`/api/teachers/${id}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  else  await fetch('/api/teachers',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  closeModal('teacher-modal');loadTeachers();
});

/* COURSES */
async function loadCourses(){
  const res=await fetch('/api/courses');
  allCourses=await res.json();
  const tRes=await fetch('/api/teachers');
  const teachers=await tRes.json();
  $('admin-courses-grid').innerHTML=allCourses.map(c=>{
    const t=teachers.find(t=>t.id===c.teacherId);
    return`<div class="course-card">
      <div class="course-code">${c.code}</div>
      <div class="course-name">${c.name}</div>
      <div class="course-dept">${c.department}</div>
      ${t?`<div style="margin-top:0.4rem;font-size:0.8rem;color:var(--text2)">👨‍🏫 ${t.name}</div>`:''}
      <div class="course-meta">
        <span class="course-badge">Sem ${c.semester}</span>
        <span class="course-badge">${c.credits} Credits</span>
        <span class="course-badge">Max ${c.maxStudents}</span>
      </div>
      <div class="course-actions">
        <button class="btn-edit" onclick="editCourse('${c.id}')">Edit</button>
        <button class="btn-delete" onclick="deleteCourse('${c.id}')">Delete</button>
      </div>
    </div>`;}).join('');
}
function openCourseModal(c=null){
  setText('crs-modal-title',c?'Edit Course':'Add Course');
  $('course-form').reset();$('c-id').value='';
  if(c){$('c-id').value=c.id;$('c-name').value=c.name;$('c-code').value=c.code;$('c-dept').value=c.department;$('c-credits').value=c.credits;$('c-sem').value=c.semester;$('c-max').value=c.maxStudents;}
  $('course-modal').classList.remove('hidden');
}
function editCourse(id){openCourseModal(allCourses.find(c=>c.id===id));}
async function deleteCourse(id){
  if(!confirm('Delete this course?'))return;
  await fetch(`/api/courses/${id}`,{method:'DELETE'});
  loadCourses();
}
$('course-form').addEventListener('submit',async(e)=>{
  e.preventDefault();
  const id=$('c-id').value;
  const body={name:$('c-name').value,code:$('c-code').value,department:$('c-dept').value,credits:parseInt($('c-credits').value),semester:parseInt($('c-sem').value),maxStudents:parseInt($('c-max').value)};
  if(id)await fetch(`/api/courses/${id}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  else  await fetch('/api/courses',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  closeModal('course-modal');loadCourses();
});

/* FEES */
async function loadFees(){
  const res=await fetch('/api/fees');
  const fees=await res.json();
  const totalFee=fees.reduce((s,f)=>s+f.totalFee,0);
  const collected=fees.reduce((s,f)=>s+f.paid,0);
  const pending=fees.reduce((s,f)=>s+f.pending,0);
  setText('fee-total-stat',formatINR(totalFee));
  setText('fee-collected-stat',formatINR(collected));
  setText('fee-pending-stat',formatINR(pending));
  setText('fee-records-stat',fees.length);
  $('fees-tbody').innerHTML=fees.map(f=>`
    <tr>
      <td><strong>${f.rollNo||'—'}</strong></td>
      <td>${f.studentName}</td>
      <td>Year ${f.year}</td>
      <td>${formatINR(f.totalFee)}</td>
      <td style="color:var(--success);font-weight:600">${formatINR(f.paid)}</td>
      <td style="color:${f.pending>0?'var(--danger)':'var(--success)'};font-weight:600">${formatINR(f.pending)}</td>
      <td>${f.dueDate}</td>
      <td><span class="badge-${f.pending===0?'success':f.pending<f.totalFee?'warning':'danger'}">${f.pending===0?'Fully Paid':f.pending<f.totalFee?'Partial':'Pending'}</span></td>
    </tr>`).join('');
}

/* MODAL HELPERS */
function closeModal(id){$(id).classList.add('hidden');}
window.addEventListener('click',(e)=>{
  ['student-modal','teacher-modal','course-modal'].forEach(id=>{if(e.target.id===id)closeModal(id);});
});
