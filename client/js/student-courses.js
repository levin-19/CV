/**
 * Student Course Enrollment JavaScript
 */

let allCourses = [];

document.addEventListener('DOMContentLoaded', async () => {
    if (!isAuthenticated() || getCurrentUser().role !== 'student') {
        window.location.href = 'index.html';
        return;
    }

    document.getElementById('user-name').textContent = getCurrentUser().name || 'Student';
    
    document.getElementById('logout-btn').addEventListener('click', logout);

    await loadCourses();
    await loadEnrollments();

    document.getElementById('searchInput').addEventListener('input', filterCourses);
    document.getElementById('departmentFilter').addEventListener('change', filterCourses);
    document.getElementById('semesterFilter').addEventListener('change', filterCourses);
});

async function loadCourses() {
    try {
        const response = await fetch(`${API_URL}/courses`, {
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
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
    
    deptFilter.length = 1; // keep only "All" when reloading
    semFilter.length = 1;

    departments.forEach(dept => {
        deptFilter.innerHTML += `<option value="${escapeHtml(dept)}">${escapeHtml(dept)}</option>`;
    });
    
    semesters.forEach(sem => {
        semFilter.innerHTML += `<option value="${escapeHtml(sem)}">${escapeHtml(sem)}</option>`;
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
                <div class="course-code">${escapeHtml(course.courseCode)}</div>
                <span class="badge-${escapeHtml(course.enrollmentStatus)}">${escapeHtml(course.enrollmentStatus)}</span>
            </div>
            <h3 class="course-title">${escapeHtml(course.courseName)}</h3>
            <p style="color:#6b7280;font-size:0.9rem;margin-bottom:1rem;">${escapeHtml(course.description || 'No description')}</p>
            <div class="course-info">
                <div class="info-row"><i class="fas fa-building"></i><span>${escapeHtml(course.department)}</span></div>
                <div class="info-row"><i class="fas fa-calendar"></i><span>${escapeHtml(course.semester)} ${escapeHtml(course.year)}</span></div>
                <div class="info-row"><i class="fas fa-award"></i><span>${escapeHtml(course.credits)} Credits</span></div>
                <div class="info-row"><i class="fas fa-chalkboard-teacher"></i><span>${escapeHtml(course.faculty?.name || 'TBA')}</span></div>
                ${course.maxStudents ? `<div class="info-row"><i class="fas fa-users"></i><span>${course.enrolledCount || 0}/${escapeHtml(course.maxStudents)} enrolled</span></div>` : ''}
            </div>
            ${course.myEnrollmentStatus ? `
                <span class="enrollment-status status-${escapeHtml(course.myEnrollmentStatus)}">${escapeHtml(course.myEnrollmentStatus.toUpperCase())}</span>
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
                'Authorization': `Bearer ${getAuthToken()}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ courseId })
        });

        const data = await response.json();
        if (response.ok && data.success) {
            showToast(data.message, 'success');
            await loadCourses();
            await loadEnrollments();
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
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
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

    container.innerHTML = enrollments.filter(e => e.course).map(enrollment => `
        <div class="course-card">
            <div class="course-header">
                <div class="course-code">${escapeHtml(enrollment.course.courseCode)}</div>
                <span class="enrollment-status status-${escapeHtml(enrollment.status)}">${escapeHtml(enrollment.status.toUpperCase())}</span>
            </div>
            <h3 class="course-title">${escapeHtml(enrollment.course.courseName)}</h3>
            <div class="course-info">
                <div class="info-row"><i class="fas fa-building"></i><span>${escapeHtml(enrollment.course.department)}</span></div>
                <div class="info-row"><i class="fas fa-calendar"></i><span>${escapeHtml(enrollment.course.semester)} ${escapeHtml(enrollment.course.year)}</span></div>
                <div class="info-row"><i class="fas fa-clock"></i><span>Requested: ${new Date(enrollment.enrollmentDate).toLocaleDateString()}</span></div>
                ${enrollment.approvalDate ? `<div class="info-row"><i class="fas fa-check"></i><span>Processed: ${new Date(enrollment.approvalDate).toLocaleDateString()}</span></div>` : ''}
                ${enrollment.rejectionReason ? `<div class="info-row" style="color:#dc2626;"><i class="fas fa-info-circle"></i><span>Reason: ${escapeHtml(enrollment.rejectionReason)}</span></div>` : ''}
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
