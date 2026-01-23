/**
 * Admin Course Management JavaScript
 */

const API_URL = 'http://localhost:5000/api';

let currentCourseId = null;
let allCourses = [];

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
    if (!isAuthenticated() || getCurrentUser().role !== 'admin') {
        window.location.href = 'index.html';
        return;
    }

    document.getElementById('userName').textContent = getCurrentUser().name || 'Admin';
    
    // Set current year as default
    document.getElementById('year').value = new Date().getFullYear();

    await loadFaculty();
    await loadCourses();
    await loadDepartments();

    // Event listeners for filters
    document.getElementById('searchInput').addEventListener('input', filterCourses);
    document.getElementById('departmentFilter').addEventListener('change', filterCourses);
    document.getElementById('statusFilter').addEventListener('change', filterCourses);
});

// ============================================
// LOAD DATA
// ============================================

async function loadCourses() {
    try {
        const response = await fetch(`${API_URL}/courses`, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            }
        });

        const data = await response.json();

        if (response.ok && data.success) {
            allCourses = data.data;
            displayCourses(allCourses);
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error loading courses:', error);
        showToast(error.message, 'error');
        document.getElementById('coursesContainer').innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-circle"></i>
                <p>Error loading courses</p>
            </div>
        `;
    }
}

async function loadFaculty() {
    try {
        const response = await fetch(`${API_URL}/admin/users?role=faculty`, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            }
        });

        const data = await response.json();

        if (response.ok && data.success) {
            const facultySelect = document.getElementById('faculty');
            facultySelect.innerHTML = '<option value="">Select Faculty</option>';
            
            data.data.forEach(faculty => {
                facultySelect.innerHTML += `
                    <option value="${faculty._id}">${faculty.name} - ${faculty.email}</option>
                `;
            });
        }
    } catch (error) {
        console.error('Error loading faculty:', error);
    }
}

async function loadDepartments() {
    // Extract unique departments from courses
    const departments = [...new Set(allCourses.map(c => c.department))].sort();
    const departmentFilter = document.getElementById('departmentFilter');
    
    departments.forEach(dept => {
        departmentFilter.innerHTML += `<option value="${dept}">${dept}</option>`;
    });
}

// ============================================
// DISPLAY COURSES
// ============================================

function displayCourses(courses) {
    const container = document.getElementById('coursesContainer');

    if (courses.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book"></i>
                <h3>No Courses Found</h3>
                <p>Create your first course to get started</p>
            </div>
        `;
        return;
    }

    container.innerHTML = courses.map(course => `
        <div class="course-card">
            <div class="course-header">
                <div>
                    <h3>${course.courseCode} - ${course.courseName}</h3>
                    <p class="course-meta">
                        <i class="fas fa-building"></i> ${course.department} | 
                        <i class="fas fa-calendar"></i> ${course.semester} ${course.year} |
                        <i class="fas fa-award"></i> ${course.credits} Credits
                    </p>
                </div>
                <span class="badge badge-${course.enrollmentStatus}">
                    ${course.enrollmentStatus}
                </span>
            </div>

            <div class="course-body">
                <p class="course-description">${course.description || 'No description'}</p>
                
                <div class="course-info">
                    <div class="info-item">
                        <i class="fas fa-chalkboard-teacher"></i>
                        <span>${course.faculty?.name || 'No faculty assigned'}</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-users"></i>
                        <span>${course.enrolledCount || 0} students ${course.maxStudents ? `/ ${course.maxStudents}` : ''}</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-${course.isActive ? 'check-circle' : 'times-circle'}"></i>
                        <span>${course.isActive ? 'Active' : 'Inactive'}</span>
                    </div>
                </div>

                ${course.prerequisites && course.prerequisites.length > 0 ? `
                    <div class="prerequisites">
                        <strong>Prerequisites:</strong> ${course.prerequisites.join(', ')}
                    </div>
                ` : ''}
            </div>

            <div class="course-actions">
                <button class="btn btn-sm btn-secondary" onclick="editCourse('${course._id}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-sm btn-info" onclick="viewEnrollments('${course._id}')">
                    <i class="fas fa-user-check"></i> Enrollments
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteCourse('${course._id}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `).join('');
}

// ============================================
// FILTER COURSES
// ============================================

function filterCourses() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const departmentFilter = document.getElementById('departmentFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;

    const filtered = allCourses.filter(course => {
        const matchesSearch = 
            course.courseCode.toLowerCase().includes(searchTerm) ||
            course.courseName.toLowerCase().includes(searchTerm) ||
            course.department.toLowerCase().includes(searchTerm);
        
        const matchesDepartment = !departmentFilter || course.department === departmentFilter;
        const matchesStatus = !statusFilter || course.enrollmentStatus === statusFilter;

        return matchesSearch && matchesDepartment && matchesStatus;
    });

    displayCourses(filtered);
}

// ============================================
// MODAL OPERATIONS
// ============================================

function openCourseModal() {
    currentCourseId = null;
    document.getElementById('modalTitle').textContent = 'Create Course';
    document.getElementById('courseForm').reset();
    document.getElementById('year').value = new Date().getFullYear();
    document.getElementById('isActive').checked = true;
    document.getElementById('courseModal').classList.remove('hidden');
}

function closeCourseModal() {
    document.getElementById('courseModal').classList.add('hidden');
    currentCourseId = null;
}

async function editCourse(courseId) {
    try {
        const response = await fetch(`${API_URL}/courses/${courseId}`, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            }
        });

        const data = await response.json();

        if (response.ok && data.success) {
            const course = data.data;
            currentCourseId = courseId;

            document.getElementById('modalTitle').textContent = 'Edit Course';
            document.getElementById('courseCode').value = course.courseCode;
            document.getElementById('courseName').value = course.courseName;
            document.getElementById('description').value = course.description || '';
            document.getElementById('department').value = course.department;
            document.getElementById('faculty').value = course.faculty._id;
            document.getElementById('semester').value = course.semester;
            document.getElementById('year').value = course.year;
            document.getElementById('enrollmentStatus').value = course.enrollmentStatus;
            document.getElementById('maxStudents').value = course.maxStudents || '';
            document.getElementById('syllabus').value = course.syllabus || '';
            document.getElementById('prerequisites').value = course.prerequisites?.join(', ') || '';
            document.getElementById('isActive').checked = course.isActive;

            document.getElementById('courseModal').classList.remove('hidden');
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error loading course:', error);
        showToast(error.message, 'error');
    }
}

// ============================================
// SAVE COURSE
// ============================================

async function saveCourse(event) {
    event.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    submitBtn.disabled = true;

    try {
        const prerequisites = document.getElementById('prerequisites').value
            .split(',')
            .map(p => p.trim())
            .filter(p => p);

        const courseData = {
            courseCode: document.getElementById('courseCode').value.toUpperCase(),
            courseName: document.getElementById('courseName').value,
            description: document.getElementById('description').value,
            department: document.getElementById('department').value,
            credits: parseInt(document.getElementById('credits').value),
            semester: document.getElementById('semester').value,
            year: parseInt(document.getElementById('year').value),
            faculty: document.getElementById('faculty').value,
            enrollmentStatus: document.getElementById('enrollmentStatus').value,
            maxStudents: document.getElementById('maxStudents').value || null,
            syllabus: document.getElementById('syllabus').value,
            prerequisites: prerequisites,
            isActive: document.getElementById('isActive').checked
        };

        const url = currentCourseId 
            ? `${API_URL}/courses/${currentCourseId}`
            : `${API_URL}/courses`;
        
        const method = currentCourseId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(courseData)
        });

        const data = await response.json();

        if (response.ok && data.success) {
            showToast(data.message, 'success');
            closeCourseModal();
            await loadCourses();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error saving course:', error);
        showToast(error.message, 'error');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// ============================================
// DELETE COURSE
// ============================================

async function deleteCourse(courseId) {
    if (!confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/courses/${courseId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            }
        });

        const data = await response.json();

        if (response.ok && data.success) {
            showToast(data.message, 'success');
            await loadCourses();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error deleting course:', error);
        showToast(error.message, 'error');
    }
}

// ============================================
// NAVIGATE TO ENROLLMENTS
// ============================================

function viewEnrollments(courseId) {
    window.location.href = `admin-enrollments.html?courseId=${courseId}`;
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    window.location.href = 'index.html';
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast toast-${type} show`;
    
    setTimeout(() => {
        toast.className = 'toast';
    }, 3000);
}
