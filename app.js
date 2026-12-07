const departments = [
  { id: 'library', name: 'Library', officer: 'Mrs. Ada Okafor' },
  { id: 'hostel', name: 'Student Affairs', officer: 'Mr. David Musa' },
  { id: 'bursary', name: 'Bursary', officer: 'Mrs. Grace Bello' },
  { id: 'department', name: 'Computer Science', officer: 'Dr. Samuel Adeyemi' }
];

const defaultStudents = [
  { id: 'SST/2024/001', name: 'Maryam Yusuf', program: 'Computer Science', level: '400', statuses: ['approved', 'approved', 'pending', 'locked'], last: 'Bursary clearance' },
  { id: 'SST/2024/018', name: 'John Adebayo', program: 'Cybersecurity', level: '400', statuses: ['approved', 'approved', 'approved', 'pending'], last: 'Department clearance' },
  { id: 'SST/2024/024', name: 'Chioma Eze', program: 'Software Engineering', level: '300', statuses: ['approved', 'pending', 'locked', 'locked'], last: 'Student Affairs clearance' },
  { id: 'SST/2024/031', name: 'Ibrahim Lawal', program: 'Information Technology', level: '400', statuses: ['approved', 'approved', 'approved', 'approved'], last: 'Completed' },
  { id: 'SST/2024/042', name: 'Tolu Martins', program: 'Computer Science', level: '200', statuses: ['pending', 'locked', 'locked', 'locked'], last: 'Library clearance' }
];

let students = JSON.parse(localStorage.getItem('topics-students')) || defaultStudents;
let currentRole = 'student';
let currentPage = 'Dashboard';
let selectedStudent = students[0];

const roleSelect = document.getElementById('roleSelect');
const content = document.getElementById('content');
const nav = document.getElementById('mainNav');
const searchInput = document.getElementById('searchInput');

function save() {
  localStorage.setItem('topics-students', JSON.stringify(students));
}

function initials(name) {
  return name.split(' ').map(word => word[0]).join('').slice(0, 2).toUpperCase();
}

function pageHeading(eyebrow, title, action = '') {
  return `<div class="page-heading"><div><span>${eyebrow}</span><h1>${title}</h1></div>${action}</div>`;
}

function navItems() {
  if (currentRole === 'student') return ['Dashboard', 'Clearance Status', 'Print Clearance'];
  if (currentRole === 'officer') return ['Dashboard', 'Pending Approvals', 'Students'];
  return ['Dashboard', 'Students', 'Departments', 'Reports'];
}

function renderNav() {
  nav.innerHTML = '<p class="nav-label">MAIN MENU</p>' + navItems().map(item =>
    `<button class="nav-item ${currentPage === item ? 'active' : ''}" data-page="${item}"><span>□</span>${item}</button>`
  ).join('');

  nav.querySelectorAll('[data-page]').forEach(button => {
    button.addEventListener('click', () => {
      currentPage = button.dataset.page;
      renderNav();
      renderPage();
      closeSidebar();
    });
  });
}

function statCard(label, value, tone) {
  return `<div class="stat-card card"><div class="stat-icon ${tone}">✓</div><div><span>${label}</span><strong>${value}</strong></div></div>`;
}

function renderStudent() {
  const student = selectedStudent;
  const completed = student.statuses.filter(status => status === 'approved').length;
  const percent = completed * 25;

  if (currentPage === 'Print Clearance') {
    content.innerHTML = pageHeading('STUDENT PORTAL', 'Clearance Certificate', '<button class="primary-btn" onclick="window.print()">Print clearance</button>') + clearanceCertificate(student);
    return;
  }

  content.innerHTML = pageHeading('STUDENT PORTAL', currentPage === 'Clearance Status' ? 'Clearance Status' : 'Good morning, Maryam', '<button class="primary-btn" onclick="window.print()">Print clearance</button>') + `
    <section class="student-grid">
      <div class="card progress-card">
        <div class="card-head"><div><span>CLEARANCE PROGRESS</span><h2>${completed === 4 ? 'Clearance complete' : 'Clearance in progress'}</h2></div><div class="progress-ring"><span>${completed}/4</span></div></div>
        <div class="progress-bar"><div style="width:${percent}%"></div></div>
        <p class="progress-note">Complete each department in the required sequence.</p>
      </div>
      <div class="card student-card">
        <div class="student-avatar">${initials(student.name)}</div>
        <div><span>STUDENT</span><h2>${student.name}</h2><p>${student.id}</p></div>
        <div class="student-info"><span>Programme<strong>${student.program}</strong></span><span>Level<strong>${student.level} Level</strong></span></div>
      </div>
    </section>
    <section class="card timeline-card">
      <div class="card-title"><div><span>CLEARANCE PIPELINE</span><h2>Department approvals</h2></div><span class="status-pill">${completed} of 4 approved</span></div>
      <div class="timeline">${departments.map((department, index) => {
        const status = student.statuses[index];
        const label = status === 'approved' ? 'Cleared' : status === 'pending' ? 'Awaiting approval' : 'Not yet available';
        return `<div class="timeline-step ${status}"><div class="step-icon">${status === 'approved' ? '✓' : index + 1}</div><div class="step-line"></div><div class="step-copy"><span>STEP ${index + 1}</span><h3>${department.name}</h3><p>${department.officer}</p><small class="step-status ${status}">${label}</small></div></div>`;
      }).join('')}</div>
    </section>`;
}

function renderOfficer() {
  const query = searchInput.value.trim().toLower();
  let displayed = students.filter(student => (`${student.name} ${student.id} ${student.program}`).toLowerCase().includes(query));
  if (currentPage === 'Pending Approvals') displayed = displayed.filter(student => student.statuses.includes('pending'));
  const pendingCount = displayed.filter(student => student.statuses.includes('pending')).length;

  content.innerHTML = pageHeading('OFFICER PORTAL', currentPage === 'Pending Approvals' ? 'Pending approvals' : currentPage === 'Students' ? 'Students' : 'Officer dashboard', '<button class="secondary-btn">Export list</button>') + `
    <section class="stats-row">${statCard('Students assigned', displayed.length, 'blue')}${statCard('Awaiting approval', pendingCount, 'amber')}${statCard('Cleared today', '3', 'green')}</section>
    ${studentTable(displayed, true)}
    ${currentPage === 'Dashboard' ? `<section class="card quick-action"><div><div><span>SELECTED STUDENT</span><h3 id="selectedName">${selectedStudent.name}</h3><p>${selectedStudent.last}</p></div></div><button class="approve-btn" id="approveButton">✓ Approve clearance</button></section>` : ''}`;

  document.querySelectorAll('#studentTable tbody tr').forEach((row, index) => {
    row.addEventListener('click', () => {
      selectedStudent = displayed[index];
      renderOfficer();
    });
  });

  const approveButton = document.getElementById('approveButton');
  if (approveButton) approveButton.addEventListener('click', approveNext);
}

function approveNext() {
  const index = students.findIndex(student => student.id === selectedStudent.id);
  if (index === -1) return;
  const statuses = [...students[index].statuses];
  const active = statuses.findIndex(status => status === 'pending');
  if (active === -1) return;
  statuses[active] = 'approved';
  if (statuses[active + 1] === 'locked') statuses[active + 1] = 'pending';
  students[index].statuses = statuses;
  students[index].last = active === statuses.length - 1 ? 'Completed' : `${departments[active + 1].name} clearance`;
  selectedStudent = students[index];
  save();
  renderOfficer();
}

function studentTable(displayed, officer = false) {
  return `<section class="table-card card"><div class="table-toolbar"><div><span>${officer ? 'QUEUE' : 'STUDENT RECORDS'}</span><h2>${displayed.length} students</h2></div></div><div class="table-wrap"><table id="studentTable"><thead><tr><th>Student</th><th>Matriculation no.</th><th>Programme</th><th>Stage</th><th>Status</th></tr></thead><tbody>${displayed.map(student => {
    const complete = student.statuses.every(status => status === 'approved');
    return `<tr><td><div class="student-cell"><div>${initials(student.name)}</div><strong>${student.name}</strong></div></td><td>${student.id}</td><td>${student.program}</td><td>${student.last}</td><td><span class="table-status ${complete ? 'approved' : 'pending'}">${complete ? 'Complete' : 'In progress'}</span></td></tr>`;
  }).join('')}</tbody></table></div></section>`;
}

function renderAdmin() {
  if (currentPage === 'Departments') {
    content.innerHTML = pageHeading('ADMINISTRATOR', 'Departments') + `<section class="department-grid">${departments.map((department, index) => `<div class="card department-card"><div class="dept-icon large">${department.name.split(' ').map(word => word[0]).join('').slice(0, 2)}</div><span>DEPARTMENT ${index + 1}</span><h2>${department.name}</h2><p>${department.officer}</p></div>`).join('')}</section>`;
    return;
  }

  if (currentPage === 'Reports') {
    content.innerHTML = pageHeading('ADMINISTRATOR', 'Clearance reports', '<button class="primary-btn" onclick="window.print()">Print report</button>') + `
      <section class="card report-card"><div class="report-controls"><div><span>GENERATE REPORT</span><h2>Select department</h2></div><select id="departmentReport"><option value="all">All departments</option>${departments.map(department => `<option value="${department.id}">${department.name}</option>`).join('')}</select><button class="primary-btn" id="printSelected">Print selected report</button></div><div class="report-summary"><div><span>Records found</span><strong id="recordCount">${students.length}</strong></div><div><span>Cleared</span><strong>${students.filter(student => student.statuses.every(status => status === 'approved')).length}</strong></div><div><span>Generated</span><strong>22 Nov 2026</strong></div></div></section>`;
    document.getElementById('printSelected').addEventListener('click', () => window.print());
    return;
  }

  if (currentPage === 'Students') {
    content.innerHTML = pageHeading('ADMINISTRATOR', 'Student records') + studentTable(students);
    return;
  }

  const completeCount = students.filter(student => student.statuses.every(status => status === 'approved')).length;
  content.innerHTML = pageHeading('ADMINISTRATOR', 'Administration overview', '<button class="primary-btn" onclick="window.print()">Print report</button>') + `
    <section class="stats-row">${statCard('Total students', students.length, 'blue')}${statCard('Cleared students', completeCount, 'green')}${statCard('In progress', students.length - completeCount, 'amber')}${statCard('Departments', 4, 'purple')}</section>
    <section class="admin-grid">${studentTable(students.slice(0, 4))}<div class="card department-summary"><div class="card-title"><div><span>OVERVIEW</span><h2>Department status</h2></div></div>${departments.map(department => `<div class="dept-row"><div class="dept-icon">${department.name.slice(0, 2)}</div><div><strong>${department.name}</strong><span>Sequential clearance</span></div><b>✓</b></div>`).join('')}</div></section>`;
}

function clearanceCertificate(student) {
  return `<article class="clearance-form"><div class="form-header"><div class="school-seal">SST</div><div><h1>SCHOOL OF SCIENCE AND TECHNOLOGY</h1><p>Student Clearance Certificate</p></div></div><div class="form-meta"><div><span>Student name</span><strong>${student.name}</strong></div><div><span>Matriculation no.</span><strong>${student.id}</strong></div><div><span>Programme</span><strong>${student.program}</strong></div><div><span>Level</span><strong>${student.level} Level</strong></div></div><table class="clearance-table"><thead><tr><th>S/N</th><th>Department</th><th>Officer</th><th>Status</th><th>Signature</th></tr></thead><tbody>${departments.map((department, index) => `<tr><td>${index + 1}</td><td>${department.name}</td><td>${department.officer}</td><td><span class="cleared-text">${student.statuses[index] === 'approved' ? 'CLEARED' : 'PENDING'}</span></td><td>${student.statuses[index] === 'approved' ? '✓' : ''}</td></tr>`).join('')}</tbody></table><p class="form-note">This certifies that the above-named student has completed the prescribed clearance process.</p><div class="signature-row"><div>Registrar</div><div>Dean</div></div></article>`;
}

function renderPage() {
  if (currentRole === 'student') renderStudent();
  if (currentRole === 'officer') renderOfficer();
  if (currentRole === 'admin') renderAdmin();
}

roleSelect.addEventListener('change', event => {
  currentRole = event.target.value;
  currentPage = 'Dashboard';
  const details = { student: ['Maryam Yusuf', 'Student'], officer: ['Ada Okafor', 'Department Officer'], admin: ['A. Administrator', 'Administrator'] };
  document.getElementById('topUserName').textContent = details[currentRole][0];
  document.getElementById('topUserRole').textContent = details[currentRole][1];
  renderNav();
  renderPage();
});

searchInput.addEventListener('input', () => {
  if (currentRole === 'officer') renderOfficer();
});

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('overlay').classList.remove('show');
}

document.getElementById('menuButton').addEventListener('click', () => {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('overlay').classList.add('show');
});
document.getElementById('overlay').addEventListener('click', closeSidebar);

renderNav();
renderPage();
