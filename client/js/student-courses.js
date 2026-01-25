/**
 * Student Course Enrollment JavaScript
 */

const API_URL = 'http://localhost:5000/api';

// Check authentication
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || '{}');

if (!token) {
    window.location.href = 'index.html';
}

// Verify user is student
if (user.role !== 'student') {
    if (user.role === 'admin') {
        window.location.href = 'admin-dashboard.html';
    } else if (user.role === 'faculty') {
        window.location.href = 'faculty-dashboard.html';
    }
}

// Set user name in navbar
document.getElementById('user-name').textContent = user.name || 'User';

// Handle logout
document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    window.location.href = 'index.html';
});

let allCourses = [];

document.addEventListener('DOMContentLoaded', async () => {
    await loadCourses();
    await loadEnrollments();

    document.getElementById('searchInput').addEventListener('input', filterCourses);
    document.getElementById('departmentFilter').addEventListener('change', filterCourses);
    document.getElementById('semesterFilter').addEventListener('change', filterCourses);
});

async function loadCourses() {
    try {
        const response = await fetch(`${API_URL}/courses`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = await response.json();
        if (response.ok && data.success) {
            allCourses = data.data;
            populateFilters();
            displayCourses(allCourses);
        }
    } catch (error) {
        console.error('Error loading courses:', error);
        showToast('Error loading courses', 'error');
    }
}

function populateFilters() {
    const departments = [...new Set(allCourses.map(c => c.department))].sort();
    const semesters = [...new Set(allCourses.map(c => c.semester))].sort();
    
    const deptFilter = document.getElementById('departmentFilter');
    const semFilter = document.getElementById('semesterFilter');
    
    departments.forEach(dept => {
        deptFilter.innerHTML += `<option value="${dept}">${dept}</option>`;
    });
    
    semesters.forEach(sem => {
        semFilter.innerHTML += `<option value="${sem}">${sem}</option>`;
    });
}

function displayCourses(courses) {
    const container = document.getElementById('coursesContainer');
    const openCourses = courses.filter(c => c.isActive && c.enrollmentStatus === 'open');

    if (openCourses.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:2rem;color:#6b7280;"><i class="fas fa-book" style="font-size:3rem;margin-bottom:1rem;"></i><h3>No Available Courses</h3></div>';
        return;
    }

    container.innerHTML = openCourses.map(course => `
        <div class="course-card">
            <div class="course-header">
                <div class="course-code">${course.courseCode}</div>
                <span class="badge-${course.enrollmentStatus}">${course.enrollmentStatus}</span>
            </div>
            <h3 class="course-title">${course.courseName}</h3>
            <p style="color:#6b7280;font-size:0.9rem;margin-bottom:1rem;">${course.description || 'No description'}</p>
            <div class="course-info">
                <div class="info-row"><i class="fas fa-building"></i><span>${course.department}</span></div>
                <div class="info-row"><i class="fas fa-calendar"></i><span>${course.semester} ${course.year}</span></div>
                <div class="info-row"><i class="fas fa-award"></i><span>${course.credits} Credits</span></div>
                <div class="info-row"><i class="fas fa-chalkboard-teacher"></i><span>${course.faculty?.name || 'TBA'}</span></div>
                ${course.maxStudents ? `<div class="info-row"><i class="fas fa-users"></i><span>${course.enrolledCount || 0}/${course.maxStudents} enrolled</span></div>` : ''}
            </div>
            ${course.myEnrollmentStatus ? `
                <span class="enrollment-status status-${course.myEnrollmentStatus}">${course.myEnrollmentStatus.toUpperCase()}</span>
            ` : `
                <button class="btn-enroll" onclick="enrollInCourse('${course._id}')" ${course.maxStudents && course.enrolledCount >= course.maxStudents ? 'disabled' : ''}>
                    <i class="fas fa-user-plus"></i> Enroll Now
                </button>
            `}
        </div>
    `).join('');
}

function filterCourses() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const dept = document.getElementById('departmentFilter').value;
    const sem = document.getElementById('semesterFilter').value;

    const filtered = allCourses.filter(course => {
        const matchSearch = course.courseCode.toLowerCase().includes(search) || 
                           course.courseName.toLowerCase().includes(search);
        const matchDept = !dept || course.department === dept;
        const matchSem = !sem || course.semester === sem;
        return matchSearch && matchDept && matchSem;
    });

    displayCourses(filtered);
}

async function enrollInCourse(courseId) {
    if (!confirm('Enroll in this course? Your request will be pending admin approval.')) return;

    try {
        const response = await fetch(`${API_URL}/enrollments`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ courseId })
        });

        const data = await response.json();
        if (response.ok && data.success) {
            showToast(data.message, 'success');
            await loadCourses();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error enrolling:', error);
        showToast(error.message, 'error');
    }
}

async function loadEnrollments() {
    try {
        const response = await fetch(`${API_URL}/enrollments/my-enrollments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = await response.json();
        if (response.ok && data.success) {
            displayEnrollments(data.data);
        }
    } catch (error) {
        console.error('Error loading enrollments:', error);
    }
}

function displayEnrollments(enrollments) {
    const container = document.getElementById('enrollmentsContainer');

    if (enrollments.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:2rem;color:#6b7280;"><i class="fas fa-user-check" style="font-size:3rem;margin-bottom:1rem;"></i><h3>No Enrollments Yet</h3><p>Browse available courses and enroll to get started</p></div>';
        return;
    }

    container.innerHTML = enrollments.map(enrollment => `
        <div class="course-card">
            <div class="course-header">
                <div class="course-code">${enrollment.course.courseCode}</div>
                <span class="enrollment-status status-${enrollment.status}">${enrollment.status.toUpperCase()}</span>
            </div>
            <h3 class="course-title">${enrollment.course.courseName}</h3>
            <div class="course-info">
                <div class="info-row"><i class="fas fa-building"></i><span>${enrollment.course.department}</span></div>
                <div class="info-row"><i class="fas fa-calendar"></i><span>${enrollment.course.semester} ${enrollment.course.year}</span></div>
                <div class="info-row"><i class="fas fa-clock"></i><span>Requested: ${new Date(enrollment.enrollmentDate).toLocaleDateString()}</span></div>
                ${enrollment.approvalDate ? `<div class="info-row"><i class="fas fa-check"></i><span>Processed: ${new Date(enrollment.approvalDate).toLocaleDateString()}</span></div>` : ''}
                ${enrollment.rejectionReason ? `<div class="info-row" style="color:#dc2626;"><i class="fas fa-info-circle"></i><span>Reason: ${enrollment.rejectionReason}</span></div>` : ''}
            </div>
        </div>
    `).join('');
}

function showTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    document.getElementById('availableTab').style.display = tab === 'available' ? 'block' : 'none';
    document.getElementById('enrolledTab').style.display = tab === 'enrolled' ? 'block' : 'none';
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast toast-${type} show`;
    setTimeout(() => { toast.className = 'toast'; }, 3000);
}
