// ===================================================================================
// ENHANCED STUDENT MANAGEMENT SYSTEM WITH BULK IMPORT (Excel/CSV)
// ===================================================================================

// Global state variables
let currentUser = null;
let currentRole = null;
let admins = [];
let students = [];
let faculty = [];
let courses = [];
let attendance = [];
let materials = []; // For assignments and notes

// MongoDB Connection Simulation
// In production, replace these with actual API calls to your MongoDB backend
const MONGODB_API_URL = 'http://localhost:3000/api'; // Change to your backend URL

// --- 1. APP INITIALIZATION ---
function initializeApp() {
    loadDataFromLocalStorage();
    const today = new Date().toISOString().split('T')[0];
    const attDateEl = document.getElementById('attendanceDate');
    const editAttDateEl = document.getElementById('editAttendanceDate');
    if (attDateEl) attDateEl.value = today;
    if (editAttDateEl) editAttDateEl.value = today;
}

// Load and save
function loadDataFromLocalStorage() {
    const storedStudents = localStorage.getItem('sms_students');
    if (storedStudents && storedStudents !== '[]') {
        admins = JSON.parse(localStorage.getItem('sms_admins') || '[]');
        students = JSON.parse(localStorage.getItem('sms_students') || '[]');
        faculty = JSON.parse(localStorage.getItem('sms_faculty') || '[]');
        courses = JSON.parse(localStorage.getItem('sms_courses') || '[]');
        attendance = JSON.parse(localStorage.getItem('sms_attendance') || '[]');
        materials = JSON.parse(localStorage.getItem('sms_materials') || '[]');
    } else {
        initializeSampleData();
    }
}

function initializeSampleData() {
    admins = [{ id: 1, username: 'admin', password: 'admin123' }];
    courses = [
        { id: 1, name: 'Computer Science', code: 'CSE', credits: 4 },
        { id: 2, name: 'Information Technology', code: 'IT', credits: 4 },
    ];
    faculty = [
        { id: 1, name: 'Dr. Rajesh Kumar', empId: 'FAC001', email: 'rajesh@college.edu', password: 'faculty123', department: 'CSE' },
        { id: 2, name: 'Prof. Sunita Sharma', empId: 'FAC002', email: 'sunita@college.edu', password: 'faculty123', department: 'IT' },
    ];
    students = [
        { id: 1, name: 'Rahul Sharma', rollNo: '2023CSE0001', email: 'rahul@gmail.com', course: 'CSE', password: 'student123' },
        { id: 2, name: 'Priya Singh', rollNo: '2022IT00001', email: 'priya@gmail.com', course: 'IT', password: 'student123' },
    ];
    attendance = [];
    materials = [];
    saveDataToLocalStorage();
}

function saveDataToLocalStorage() {
    localStorage.setItem('sms_admins', JSON.stringify(admins));
    localStorage.setItem('sms_students', JSON.stringify(students));
    localStorage.setItem('sms_faculty', JSON.stringify(faculty));
    localStorage.setItem('sms_courses', JSON.stringify(courses));
    localStorage.setItem('sms_attendance', JSON.stringify(attendance));
    localStorage.setItem('sms_materials', JSON.stringify(materials));
}

// --- MONGODB API FUNCTIONS (Simulated) ---
async function saveMaterialToMongoDB(material) {
    materials.push(material);
    saveDataToLocalStorage();
    return material;
}

async function getMaterialsFromMongoDB(filters = {}) {
    let result = materials;
    if (filters.type) result = result.filter(m => m.type === filters.type);
    if (filters.course) result = result.filter(m => m.course === filters.course);
    return result;
}

async function deleteMaterialFromMongoDB(materialId) {
    materials = materials.filter(m => m.id !== materialId);
    saveDataToLocalStorage();
}

// --- 2. LOGIN AND UI MANAGEMENT ---
function selectRole(role, element) {
    currentRole = role;
    document.querySelectorAll('.role-btn').forEach(btn => btn.classList.remove('active'));
    if (element) element.classList.add('active');
    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.style.display = 'block';

    const loginUsername = document.getElementById('loginUsername');
    if (loginUsername) {
        if (role === 'admin') loginUsername.value = 'admin';
        else if (role === 'faculty') loginUsername.value = 'FAC001';
        else if (role === 'student') loginUsername.value = '2023CSE0001';
    }
}

function login() {
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;

    if (!currentRole || !username || !password) {
        showAlert('Please select a role, and enter username and password.', 'danger');
        return;
    }

    let userFound = null;
    if (currentRole === 'admin') {
        userFound = admins.find(u => u.username === username && u.password === password);
    } else if (currentRole === 'faculty') {
        userFound = faculty.find(u => u.empId === username && u.password === password);
    } else if (currentRole === 'student') {
        userFound = students.find(u => u.rollNo === username && u.password === password);
    }

    if (userFound) {
        currentUser = userFound;
        showDashboard();
    } else {
        showAlert('Invalid credentials!', 'danger');
    }
}

function showDashboard() {
    const loginSection = document.getElementById('loginSection');
    if (loginSection) loginSection.style.display = 'none';
    const userInfo = document.getElementById('userInfo');
    if (userInfo) userInfo.style.display = 'flex';
    const welcomeText = document.getElementById('welcomeText');
    if (welcomeText) welcomeText.textContent = `Welcome, ${currentUser.name || currentUser.username}!`;
    
    document.querySelectorAll('.dashboard').forEach(d => d.style.display = 'none');

    if (currentRole === 'admin') {
        document.getElementById('adminDashboard').style.display = 'block';
        loadAdminData();
    } else if (currentRole === 'faculty') {
        document.getElementById('facultyDashboard').style.display = 'block';
        loadFacultyData();
    } else if (currentRole === 'student') {
        document.getElementById('studentDashboard').style.display = 'block';
        loadStudentData();
    }
}

function logout() {
    currentUser = null;
    currentRole = null;
    document.getElementById('loginSection').style.display = 'block';
    document.getElementById('userInfo').style.display = 'none';
    document.querySelectorAll('.dashboard').forEach(dash => dash.style.display = 'none');
    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.style.display = 'none';
    document.querySelectorAll('.role-btn').forEach(btn => btn.classList.remove('active'));
}

function switchTab(element, tabName) {
    const parent = element.closest('.dashboard');
    parent.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    parent.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    element.classList.add('active');
    parent.querySelector(`#${tabName}Tab`)?.classList.add('active');
}

function switchFacultyTab(element, tabName) {
    switchTab(element, tabName);
    if (tabName === 'uploadMaterial') {
        loadUploadedMaterials();
    }
}

function switchStudentTab(element, tabName) {
    switchTab(element, tabName);
    if (tabName === 'assignments') loadStudentAssignments();
    else if (tabName === 'notes') loadStudentNotes();
    else if (tabName === 'myAttendance') loadStudentAttendance();
}

// --- 3. ADMIN FUNCTIONS ---
function loadAdminData() {
    updateAdminStats();
    populateCourseDropdowns();
    loadStudentsTable();
    loadFacultyTable();
    loadCoursesTable();
}

function updateAdminStats() {
    document.getElementById('totalStudents').textContent = students.length;
    document.getElementById('totalFaculty').textContent = faculty.length;
    document.getElementById('totalCourses').textContent = courses.length;
}

function populateCourseDropdowns() {
    const selects = document.querySelectorAll('#studentCourse, #attendanceCourse, #editAttendanceCourse, #materialCourse');
    selects.forEach(select => {
        if (!select) return;
        select.innerHTML = '<option value="">Select Course</option>';
        courses.forEach(course => {
            const opt = document.createElement('option');
            opt.value = course.code;
            opt.textContent = `${course.name} (${course.code})`;
            select.appendChild(opt);
        });
    });
}

function getStudentAttendancePercentage(studentId) {
    const studentRecords = attendance.filter(a => a.studentId === studentId);
    if (studentRecords.length === 0) return 100;
    const presentCount = studentRecords.filter(a => a.status === 'Present').length;
    return Math.round((presentCount / studentRecords.length) * 100);
}

function loadStudentsTable() {
    const tbody = document.getElementById('studentsTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    students.forEach(s => {
        const attendancePercent = getStudentAttendancePercentage(s.id);
        const attendanceColor = attendancePercent < 75 ? 'red' : 'green';
        tbody.innerHTML += `
            <tr>
                <td>${s.rollNo}</td>
                <td>${s.name}</td>
                <td>${s.course}</td>
                <td style="color: ${attendanceColor}; font-weight: bold;">${attendancePercent}%</td>
                <td class="actions-cell">
                    <button class="btn btn-warning" style="padding: 5px 10px;" onclick="showChangePasswordModal('student', ${s.id})">Password</button>
                    <button class="btn btn-danger" style="padding: 5px 10px;" onclick="deleteStudent(${s.id})">Delete</button>
                </td>
            </tr>
        `;
    });
}

function loadFacultyTable() {
    const tbody = document.getElementById('facultyTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    faculty.forEach(f => {
        tbody.innerHTML += `
            <tr>
                <td>${f.empId}</td>
                <td>${f.name}</td>
                <td>${f.email}</td>
                <td>${f.department}</td>
                <td class="actions-cell">
                    <button class="btn btn-warning" style="padding: 5px 10px;" onclick="showChangePasswordModal('faculty', ${f.id})">Password</button>
                    <button class="btn btn-danger" style="padding: 5px 10px;" onclick="deleteFaculty(${f.id})">Delete</button>
                </td>
            </tr>
        `;
    });
}

function loadCoursesTable() {
    const tbody = document.getElementById('coursesTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    courses.forEach(c => {
        const count = students.filter(s => s.course === c.code).length;
        tbody.innerHTML += `
            <tr>
                <td>${c.code}</td>
                <td>${c.name}</td>
                <td>${c.credits}</td>
                <td>${count}</td>
                <td class="actions-cell">
                    <button class="btn btn-danger" style="padding: 5px 10px;" onclick="deleteCourse(${c.id})">Delete</button>
                </td>
            </tr>
        `;
    });
}

function addStudent() {
    const name = document.getElementById('studentName').value;
    const rollNo = document.getElementById('studentRoll').value.toUpperCase();
    const email = document.getElementById('studentEmail').value;
    const course = document.getElementById('studentCourse').value;

    if (!name || !rollNo || !email || !course) {
        showAlert('Please fill all fields.', 'danger');
        return;
    }
    if (rollNo.length !== 13) {
        showAlert('Roll Number must be exactly 13 characters.', 'danger');
        return;
    }
    if (students.some(s => s.rollNo === rollNo)) {
        showAlert('This Roll Number already exists.', 'danger');
        return;
    }

    const newStudent = {
        id: Date.now(),
        name,
        rollNo,
        email,
        course,
        password: 'student123'
    };
    students.push(newStudent);
    saveDataToLocalStorage();
    loadStudentsTable();
    updateAdminStats();
    document.getElementById('addStudentModal').close();
    // Clear form fields
    document.getElementById('studentName').value = '';
    document.getElementById('studentRoll').value = '';
    document.getElementById('studentEmail').value = '';
    document.getElementById('studentCourse').value = '';
    showAlert('Student added successfully!', 'success');
}

function deleteStudent(studentId) {
    if (confirm('Are you sure you want to delete this student?')) {
        students = students.filter(s => s.id !== studentId);
        attendance = attendance.filter(a => a.studentId !== studentId);
        saveDataToLocalStorage();
        loadStudentsTable();
        updateAdminStats();
        showAlert('Student deleted.', 'success');
    }
}

function addFaculty() {
    const name = document.getElementById('facultyName').value;
    const empId = document.getElementById('facultyEmpId').value.toUpperCase();
    const email = document.getElementById('facultyEmail').value;
    const department = document.getElementById('facultyDepartment').value;
    const password = document.getElementById('facultyPassword').value;

    if (!name || !empId || !email || !department || !password) {
        showAlert('Please fill all fields.', 'danger');
        return;
    }
    if (faculty.some(f => f.empId === empId)) {
        showAlert('This Employee ID already exists.', 'danger');
        return;
    }
    if (password.length < 6) {
        showAlert('Password must be at least 6 characters.', 'danger');
        return;
    }

    const newFaculty = {
        id: Date.now(),
        name,
        empId,
        email,
        department,
        password
    };
    faculty.push(newFaculty);
    saveDataToLocalStorage();
    loadFacultyTable();
    updateAdminStats();
    document.getElementById('addFacultyModal').close();
    // Clear form fields
    document.getElementById('facultyName').value = '';
    document.getElementById('facultyEmpId').value = '';
    document.getElementById('facultyEmail').value = '';
    document.getElementById('facultyDepartment').value = '';
    document.getElementById('facultyPassword').value = '';
    showAlert('Faculty added successfully!', 'success');
}

function deleteFaculty(facultyId) {
    if (confirm('Are you sure you want to delete this faculty member?')) {
        faculty = faculty.filter(f => f.id !== facultyId);
        saveDataToLocalStorage();
        loadFacultyTable();
        updateAdminStats();
        showAlert('Faculty deleted.', 'success');
    }
}

function addCourse() {
    const code = document.getElementById('courseCode').value.toUpperCase();
    const name = document.getElementById('courseName').value;
    const credits = parseInt(document.getElementById('courseCredits').value);

    if (!code || !name || !credits) {
        showAlert('Please fill all fields.', 'danger');
        return;
    }
    if (courses.some(c => c.code === code)) {
        showAlert('This Course Code already exists.', 'danger');
        return;
    }

    const newCourse = {
        id: Date.now(),
        code,
        name,
        credits
    };
    courses.push(newCourse);
    saveDataToLocalStorage();
    loadCoursesTable();
    updateAdminStats();
    populateCourseDropdowns();
    document.getElementById('addCourseModal').close();
    // Clear form fields
    document.getElementById('courseCode').value = '';
    document.getElementById('courseName').value = '';
    document.getElementById('courseCredits').value = '';
    showAlert('Course added successfully!', 'success');
}

function deleteCourse(courseId) {
    const course = courses.find(c => c.id === courseId);
    const studentsInCourse = students.filter(s => s.course === course.code).length;
    
    if (studentsInCourse > 0) {
        showAlert(`Cannot delete course. ${studentsInCourse} students are enrolled.`, 'danger');
        return;
    }

    if (confirm('Are you sure you want to delete this course?')) {
        courses = courses.filter(c => c.id !== courseId);
        saveDataToLocalStorage();
        loadCoursesTable();
        updateAdminStats();
        populateCourseDropdowns();
        showAlert('Course deleted.', 'success');
    }
}

function showChangePasswordModal(role, id) {
    const user = role === 'student' ? students.find(u => u.id === id) : faculty.find(u => u.id === id);
    if (!user) return;

    document.getElementById('changePasswordRole').value = role;
    document.getElementById('changePasswordId').value = id;
    document.getElementById('changePasswordUser').innerText = user.name;
    document.getElementById('newPassword').value = '';
    document.getElementById('changePasswordModal').showModal();
}

function changePassword() {
    const role = document.getElementById('changePasswordRole').value;
    const id = parseInt(document.getElementById('changePasswordId').value);
    const newPassword = document.getElementById('newPassword').value;

    if (newPassword.length < 6) {
        showAlert('Password must be at least 6 characters.', 'danger');
        return;
    }

    let userArray = role === 'student' ? students : faculty;
    const user = userArray.find(u => u.id === id);
    if (user) {
        user.password = newPassword;
        saveDataToLocalStorage();
        showAlert('Password updated successfully!', 'success');
        document.getElementById('changePasswordModal').close();
    }
}


// --------------------------- BULK IMPORT HELPERS ----------------------------------

/**
 * Utility: get cell value by trying multiple possible headings (case-insensitive).
 * row - object from sheet_to_json
 * names - array of candidate names
 */
function getCell(row, names = []) {
    for (const n of names) {
        if (n in row && row[n] !== undefined && row[n] !== null) return String(row[n]).trim();
    }
    // try lower-case matches
    const keys = Object.keys(row);
    for (const key of keys) {
        const lk = key.toLowerCase();
        for (const n of names) {
            if (lk === n.toLowerCase() && row[key] !== undefined && row[key] !== null) return String(row[key]).trim();
        }
    }
    return '';
}

/**
 * Parse uploaded file (.xlsx, .xls, .csv) to array of row objects.
 * Returns Promise -> array
 */
function parseFileToJson(file) {
    return new Promise((resolve, reject) => {
        const name = file.name.toLowerCase();
        const reader = new FileReader();

        reader.onerror = () => reject(new Error('File read error'));

        if (name.endsWith('.csv')) {
            reader.onload = (e) => {
                try {
                    const csvData = e.target.result;
                    const workbook = XLSX.read(csvData, { type: 'string', raw: false });
                    const first = workbook.SheetNames[0];
                    const sheet = workbook.Sheets[first];
                    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
                    resolve(rows);
                } catch (err) { reject(err); }
            };
            reader.readAsText(file);
        } else {
            // xls/xlsx (binary)
            reader.onload = (e) => {
                try {   
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const first = workbook.SheetNames[0];
                    const sheet = workbook.Sheets[first];
                    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
                    resolve(rows);
                } catch (err) { reject(err); }
            };
            reader.readAsArrayBuffer(file);
        }
    });
}

// --------------------------- IMPORT STUDENTS ----------------------------------

async function importStudentsExcel() {
    const fileInput = document.getElementById('bulkStudentFile');
    if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
        showAlert('Please choose an Excel/CSV file to import students.', 'danger');
        return;
    }
    const file = fileInput.files[0];

    try {
        const rows = await parseFileToJson(file);
        if (!rows || rows.length === 0) {
            showAlert('No rows found in file.', 'danger');
            fileInput.value = '';
            return;
        }

        let added = 0, skipped = 0;
        for (const row of rows) {
            const name = getCell(row, ['Name', 'FullName', 'name']);
            const roll = getCell(row, ['RollNo', 'Roll', 'rollno', 'Roll Number']);
            const email = getCell(row, ['Email', 'email']);
            const course = getCell(row, ['Course', 'course', 'CourseCode', 'Course Code']);

            if (!name || !roll || !email || !course) {
                skipped++;
                continue;
            }

            const rollUpper = roll.toUpperCase();
            if (rollUpper.length !== 13) { skipped++; continue; }
            if (students.some(s => s.rollNo === rollUpper)) { skipped++; continue; }

            const newStudent = {
                id: Date.now() + Math.floor(Math.random() * 1000),
                name,
                rollNo: rollUpper,
                email,
                course,
                password: 'student123'
            };
            students.push(newStudent);
            added++;
        }

        saveDataToLocalStorage();
        loadStudentsTable();
        updateAdminStats();
        populateCourseDropdowns();
        showAlert(`Students imported: ${added}. Skipped: ${skipped}.`, 'success');
    } catch (err) {
        console.error(err);
        showAlert('Failed to parse file. Make sure it is a valid Excel/CSV.', 'danger');
    } finally {
        fileInput.value = '';
    }
}

// --------------------------- IMPORT FACULTY ----------------------------------

async function importFacultyExcel() {
    const fileInput = document.getElementById('bulkFacultyFile');
    if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
        showAlert('Please choose an Excel/CSV file to import faculty.', 'danger');
        return;
    }
    const file = fileInput.files[0];

    try {
        const rows = await parseFileToJson(file);
        if (!rows || rows.length === 0) {
            showAlert('No rows found in file.', 'danger');
            fileInput.value = '';
            return;
        }

        let added = 0, skipped = 0;
        for (const row of rows) {
            const name = getCell(row, ['Name', 'FullName', 'name']);
            const empIdRaw = getCell(row, ['EmpId', 'EmpID', 'EmployeeID', 'Emp Id', 'empid']);
            const email = getCell(row, ['Email', 'email']);
            const department = getCell(row, ['Department', 'Dept', 'department']);

            if (!name || !empIdRaw || !email || !department) {
                skipped++;
                continue;
            }

            const empId = empIdRaw.toUpperCase();
            if (faculty.some(f => f.empId === empId)) { skipped++; continue; }

            const newFaculty = {
                id: Date.now() + Math.floor(Math.random() * 1000),
                name,
                empId,
                email,
                department,
                password: 'faculty123'
            };
            faculty.push(newFaculty);
            added++;
        }

        saveDataToLocalStorage();
        loadFacultyTable();
        updateAdminStats();
        showAlert(`Faculty imported: ${added}. Skipped: ${skipped}.`, 'success');
    } catch (err) {
        console.error(err);
        showAlert('Failed to parse file. Make sure it is a valid Excel/CSV.', 'danger');
    } finally {
        fileInput.value = '';
    }
}

// --------------------------- IMPORT COURSES ----------------------------------

async function importCoursesExcel() {
    const fileInput = document.getElementById('bulkCourseFile');
    if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
        showAlert('Please choose an Excel/CSV file to import courses.', 'danger');
        return;
    }
    const file = fileInput.files[0];

    try {
        const rows = await parseFileToJson(file);
        if (!rows || rows.length === 0) {
            showAlert('No rows found in file.', 'danger');
            fileInput.value = '';
            return;
        }

        let added = 0, skipped = 0;
        for (const row of rows) {
            const codeRaw = getCell(row, ['Code', 'CourseCode', 'code']);
            const name = getCell(row, ['Name', 'CourseName', 'name']);
            const creditsRaw = getCell(row, ['Credits', 'Credit', 'credits']);

            if (!codeRaw || !name || !creditsRaw) { skipped++; continue; }

            const code = String(codeRaw).toUpperCase();
            const credits = parseInt(creditsRaw) || 0;
            if (!credits || courses.some(c => c.code === code)) { skipped++; continue; }

            const newCourse = { id: Date.now() + Math.floor(Math.random() * 1000), code, name, credits };
            courses.push(newCourse);
            added++;
        }

        saveDataToLocalStorage();
        loadCoursesTable();
        updateAdminStats();
        populateCourseDropdowns();
        showAlert(`Courses imported: ${added}. Skipped: ${skipped}.`, 'success');
    } catch (err) {
        console.error(err);
        showAlert('Failed to parse file. Make sure it is a valid Excel/CSV.', 'danger');
    } finally {
        fileInput.value = '';
    }
}

// --- 4. FACULTY FUNCTIONS ---
function loadFacultyData() {
    populateCourseDropdowns();
    loadUploadedMaterials();
}

function loadStudentsForAttendance() {
    const courseCode = document.getElementById('attendanceCourse').value;
    const container = document.getElementById('attendanceStudentsList');
    if (!container) return;
    container.innerHTML = '';
    if (!courseCode) return;

    const courseStudents = students.filter(s => s.course === courseCode);
    if (courseStudents.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666;">No students enrolled in this course.</p>';
        return;
    }

    courseStudents.forEach(s => {
        container.innerHTML += `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; border-bottom: 1px solid #eee;">
                <span><strong>${s.rollNo}</strong> - ${s.name}</span>
                <div>
                    <label style="margin-right: 15px; cursor: pointer;">
                        <input type="radio" name="att_${s.id}" value="Present" checked> 
                        <span style="color: green; font-weight: bold;">Present</span>
                    </label>
                    <label style="cursor: pointer;">
                        <input type="radio" name="att_${s.id}" value="Absent"> 
                        <span style="color: red; font-weight: bold;">Absent</span>
                    </label>
                </div>
            </div>
        `;
    });
}

function saveAttendance() {
    const date = document.getElementById('attendanceDate').value;
    const course = document.getElementById('attendanceCourse').value;
    if (!date || !course) {
        showAlert('Please select a date and course.', 'danger');
        return;
    }

    const studentsInCourse = students.filter(s => s.course === course).map(s => s.id);
    attendance = attendance.filter(a => !(a.date === date && studentsInCourse.includes(a.studentId)));

    const inputs = document.querySelectorAll('#attendanceStudentsList input[type="radio"]:checked');
    inputs.forEach(input => {
        attendance.push({
            studentId: parseInt(input.name.split('_')[1]),
            date: date,
            status: input.value
        });
    });

    saveDataToLocalStorage();
    showAlert(`Attendance saved for ${inputs.length} students!`, 'success');
}

function loadAttendanceForEdit() {
    const date = document.getElementById('editAttendanceDate').value;
    const courseCode = document.getElementById('editAttendanceCourse').value;
    const container = document.getElementById('editAttendanceStudentsList');
    const updateBtn = document.getElementById('updateAttendanceBtn');
    if (!container || !updateBtn) return;
    container.innerHTML = '';
    updateBtn.style.display = 'none';

    if (!date || !courseCode) return;

    const courseStudents = students.filter(s => s.course === courseCode);
    if (courseStudents.length === 0) {
        container.innerHTML = '<p>No students in this course.</p>';
        return;
    }

    let recordsFound = false;
    courseStudents.forEach(student => {
        const record = attendance.find(a => a.studentId === student.id && a.date === date);
        if (record) recordsFound = true;

        const isPresent = record?.status === 'Present';
        const isAbsent = record?.status === 'Absent';

        container.innerHTML += `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; border-bottom: 1px solid #eee;">
                <span><strong>${student.rollNo}</strong> - ${student.name}</span>
                <div>
                    <label style="margin-right: 15px; cursor: pointer;">
                        <input type="radio" name="edit_att_${student.id}" value="Present" ${isPresent ? 'checked' : ''}> 
                        <span style="color: green; font-weight: bold;">Present</span>
                    </label>
                    <label style="cursor: pointer;">
                        <input type="radio" name="edit_att_${student.id}" value="Absent" ${isAbsent ? 'checked' : ''}> 
                        <span style="color: red; font-weight: bold;">Absent</span>
                    </label>
                </div>
            </div>
        `;
    });

    if (recordsFound) updateBtn.style.display = 'inline-block';
    else container.innerHTML = '<p style="text-align: center; color: #666;">No attendance records found for this date and course.</p>';
}

function updateAttendance() {
    const date = document.getElementById('editAttendanceDate').value;
    const inputs = document.querySelectorAll('#editAttendanceStudentsList input[type="radio"]:checked');

    inputs.forEach(input => {
        const studentId = parseInt(input.name.split('_')[2]);
        const status = input.value;

        const attendanceIndex = attendance.findIndex(a => a.studentId === studentId && a.date === date);
        if (attendanceIndex !== -1) attendance[attendanceIndex].status = status;
    });

    saveDataToLocalStorage();
    showAlert(`Attendance updated!`, 'success');
}

// --- 5. MATERIAL UPLOAD/DOWNLOAD FUNCTIONS ---
function uploadMaterial() {
    const type = document.getElementById('materialType').value;
    const course = document.getElementById('materialCourse').value;
    const title = document.getElementById('materialTitle').value;
    const description = document.getElementById('materialDescription').value;
    const fileInput = document.getElementById('materialFile');

    if (!course || !title || !description) {
        showAlert('Please fill all fields.', 'danger');
        return;
    }

    if (!fileInput.files || fileInput.files.length === 0) {
        showAlert('Please select a file to upload.', 'danger');
        return;
    }

    const file = fileInput.files[0];
    const reader = new FileReader();

    reader.onload = async function(e) {
        const material = {
            id: Date.now(),
            type: type,
            course: course,
            title: title,
            description: description,
            fileName: file.name,
            fileSize: (file.size / 1024).toFixed(2) + ' KB',
            fileData: e.target.result,
            uploadedBy: currentUser?.name || 'Unknown',
            uploadedById: currentUser?.id || null,
            uploadDate: new Date().toISOString().split('T')[0]
        };

        await saveMaterialToMongoDB(material);
        showAlert(`${type === 'assignment' ? 'Assignment' : 'Notes'} uploaded successfully!`, 'success');
        
        // Reset form
        document.getElementById('materialTitle').value = '';
        document.getElementById('materialDescription').value = '';
        document.getElementById('materialFile').value = '';
        
        loadUploadedMaterials();
    };

    reader.readAsDataURL(file);
}

async function loadUploadedMaterials() {
    const container = document.getElementById('uploadedMaterialsList');
    if (!container) return;
    container.innerHTML = '';

    const allMaterials = await getMaterialsFromMongoDB();

    if (allMaterials.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666;">No materials uploaded yet.</p>';
        return;
    }

    allMaterials.forEach(material => {
        const icon = material.type === 'assignment' ? '📝' : '📚';
        container.innerHTML += `
            <div class="file-item">
                <div>
                    <strong>${icon} ${material.title}</strong><br>
                    <small style="color: #666;">
                        ${material.course} | ${material.fileName} (${material.fileSize}) | 
                        Uploaded: ${material.uploadDate}
                    </small><br>
                    <small style="color: #888;">${material.description}</small>
                </div>
                <button class="btn btn-danger" style="padding: 8px 15px;" onclick="deleteMaterial(${material.id})">
                    🗑️ Delete
                </button>
            </div>
        `;
    });
}

async function deleteMaterial(materialId) {
    if (confirm('Are you sure you want to delete this material?')) {
        await deleteMaterialFromMongoDB(materialId);
        showAlert('Material deleted successfully!', 'success');
        loadUploadedMaterials();
    }
}

// --- 6. STUDENT FUNCTIONS ---
async function loadStudentData() {
    await loadStudentAssignments();
    await loadStudentNotes();
    loadStudentAttendance();
}

async function loadStudentAssignments() {
    const container = document.getElementById('studentAssignmentsList');
    if (!container) return;
    container.innerHTML = '';

    const studentCourse = currentUser?.course;
    const assignments = await getMaterialsFromMongoDB({ type: 'assignment', course: studentCourse });

    if (assignments.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666;">No assignments available yet.</p>';
        return;
    }

    assignments.forEach(assignment => {
        container.innerHTML += `
            <div class="file-item">
                <div>
                    <strong>📝 ${assignment.title}</strong><br>
                    <small style="color: #666;">
                        ${assignment.fileName} (${assignment.fileSize}) | 
                        Uploaded: ${assignment.uploadDate} by ${assignment.uploadedBy}
                    </small><br>
                    <small style="color: #888;">${assignment.description}</small>
                </div>
                <button class="btn btn-info" style="padding: 8px 15px;" onclick="downloadMaterial(${assignment.id})">
                    📥 Download
                </button>
            </div>
        `;
    });
}

async function loadStudentNotes() {
    const container = document.getElementById('studentNotesList');
    if (!container) return;
    container.innerHTML = '';

    const studentCourse = currentUser?.course;
    const notes = await getMaterialsFromMongoDB({ type: 'notes', course: studentCourse });

    if (notes.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666;">No notes available yet.</p>';
        return;
    }

    notes.forEach(note => {
        container.innerHTML += `
            <div class="file-item">
                <div>
                    <strong>📚 ${note.title}</strong><br>
                    <small style="color: #666;">
                        ${note.fileName} (${note.fileSize}) | 
                        Uploaded: ${note.uploadDate} by ${note.uploadedBy}
                    </small><br>
                    <small style="color: #888;">${note.description}</small>
                </div>
                <button class="btn btn-info" style="padding: 8px 15px;" onclick="downloadMaterial(${note.id})">
                    📥 Download
                </button>
            </div>
        `;
    });
}

function downloadMaterial(materialId) {
    const material = materials.find(m => m.id === materialId);
    if (!material) {
        showAlert('Material not found!', 'danger');
        return;
    }

    const link = document.createElement('a');
    link.href = material.fileData;
    link.download = material.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showAlert('Download started!', 'success');
}

function loadStudentAttendance() {
    const container = document.getElementById('studentAttendanceRecord');
    if (!container) return;
    container.innerHTML = '';

    const studentAttendance = attendance.filter(a => a.studentId === currentUser?.id);

    if (studentAttendance.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666;">No attendance records yet.</p>';
        return;
    }

    const presentCount = studentAttendance.filter(a => a.status === 'Present').length;
    const absentCount = studentAttendance.filter(a => a.status === 'Absent').length;
    const percentage = Math.round((presentCount / studentAttendance.length) * 100);
    const percentageColor = percentage >= 75 ? 'green' : 'red';

    container.innerHTML = `
        <div style="background: white; padding: 20px; border-radius: 10px; margin-bottom: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
            <h4 style="text-align: center; margin-bottom: 15px;">Attendance Summary</h4>
            <div style="display: flex; justify-content: space-around; text-align: center;">
                <div>
                    <h3 style="color: green;">${presentCount}</h3>
                    <p>Present</p>
                </div>
                <div>
                    <h3 style="color: red;">${absentCount}</h3>
                    <p>Absent</p>
                </div>
                <div>
                    <h3 style="color: ${percentageColor};">${percentage}%</h3>
                    <p>Percentage</p>
                </div>
            </div>
        </div>
        <h4>Detailed Records</h4>
        <table class="data-table">
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                ${studentAttendance.sort((a, b) => new Date(b.date) - new Date(a.date)).map(record => {
                    const statusColor = record.status === 'Present' ? 'green' : 'red';
                    return `
                        <tr>
                            <td>${record.date}</td>
                            <td style="color: ${statusColor}; font-weight: bold;">${record.status}</td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
}

// --- 7. UTILITY FUNCTIONS ---
function showAlert(message, type = 'success') {
    const alertBox = document.createElement('div');
    alertBox.className = `alert alert-${type}`;
    alertBox.textContent = message;
    alertBox.style.cssText = `position: fixed; top: 20px; right: 20px; z-index: 9999; animation: slideIn 0.3s ease-out;`;
    document.body.appendChild(alertBox);
    setTimeout(() => {
        alertBox.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => alertBox.remove(), 300);
    }, 3000);
}

// --- KICKSTART THE APP ---
window.onload = initializeApp;
function bulkUploadMaterials() {
    const files = document.getElementById('bulkMaterialFile').files;
    if (!files.length) {
        showAlert("Please select files to upload.", "danger");
        return;
    }

    [...files].forEach(file => {
        const reader = new FileReader();
        reader.onload = async e => {
            const material = {
                id: Date.now() + Math.random(),
                type: document.getElementById('materialType').value,
                course: document.getElementById('materialCourse').value,
                title: file.name,
                description: "Bulk uploaded file",
                fileName: file.name,
                fileSize: (file.size / 1024).toFixed(2) + ' KB',
                fileData: e.target.result,
                uploadedBy: currentUser?.name || "Unknown",
                uploadedById: currentUser?.id || null,
                uploadDate: new Date().toISOString().split("T")[0]
            };
            await saveMaterialToMongoDB(material);
        };
        reader.readAsDataURL(file);
    });

    showAlert("Bulk materials uploaded!", "success");
    loadUploadedMaterials();
}
