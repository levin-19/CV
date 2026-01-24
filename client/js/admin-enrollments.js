/**
 * Admin Enrollment Management JavaScript
 */

let currentEnrollmentId = null;
let allEnrollments = [];

document.addEventListener('DOMContentLoaded', async () => {
    if (!checkAuth('admin')) return;

    document.getElementById('userName').textContent = getCurrentUser().name || 'Admin';

    await loadCourses();
    await loadEnrollments();

    document.getElementById('statusFilter').addEventListener('change', loadEnrollments);
    document.getElementById('courseFilter').addEventListener('change', loadEnrollments);
});

async function loadCourses() {
    try {
        const response = await fetch(`${API_URL}/courses`, {
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });

        const data = await response.json();
        if (response.ok && data.success) {
            const courseFilter = document.getElementById('courseFilter');
            data.data.forEach(course => {
                courseFilter.innerHTML += `
                    <option value="${escapeHtml(course._id)}">${escapeHtml(course.courseCode)} - ${escapeHtml(course.courseName)}</option>
                `;
            });
        }
    } catch (error) {
        console.error('Error loading courses:', error);
    }
}

async function loadEnrollments() {
    try {
        const status = document.getElementById('statusFilter').value;
        const courseId = document.getElementById('courseFilter').value;
        
        let url = `${API_URL}/enrollments?`;
        if (status) url += `status=${status}&`;
        if (courseId) url += `courseId=${courseId}`;

        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });

        const data = await response.json();

        if (response.ok && data.success) {
            allEnrollments = data.data;
            displayEnrollments(data.data);
            updateStats(data.data);
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error loading enrollments:', error);
        showToast(error.message, 'error');
    }
}

function displayEnrollments(enrollments) {
    const container = document.getElementById('enrollmentsContainer');

    if (enrollments.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-user-check"></i>
                <h3>No Enrollments Found</h3>
                <p>No enrollment requests match the selected filters</p>
            </div>
        `;
        return;
    }

    container.innerHTML = enrollments.map(enrollment => `
        <div class="enrollment-card">
            <div class="enrollment-header">
                <div class="student-info">
                    <h3>${escapeHtml(enrollment.student.name)}</h3>
                    <p>${escapeHtml(enrollment.student.email)}</p>
                </div>
                <span class="badge badge-${escapeHtml(enrollment.status)}">
                    ${escapeHtml(enrollment.status)}
                </span>
            </div>

            <div class="enrollment-body">
                <div class="course-info">
                    <h4><i class="fas fa-book"></i> ${escapeHtml(enrollment.course.courseCode)} - ${escapeHtml(enrollment.course.courseName)}</h4>
                    <p>${escapeHtml(enrollment.course.department)} | ${escapeHtml(enrollment.course.semester)} ${escapeHtml(enrollment.course.year)}</p>
                </div>

                <div class="enrollment-meta">
                    <div class="meta-item">
                        <i class="fas fa-calendar"></i>
                        <span>Requested: ${escapeHtml(new Date(enrollment.enrollmentDate).toLocaleDateString())}</span>
                    </div>
                    ${enrollment.approvalDate ? `
                        <div class="meta-item">
                            <i class="fas fa-user-shield"></i>
                            <span>By: ${escapeHtml(enrollment.approvedBy?.name || 'Admin')} on ${escapeHtml(new Date(enrollment.approvalDate).toLocaleDateString())}</span>
                        </div>
                    ` : ''}
                    ${enrollment.rejectionReason ? `
                        <div class="meta-item rejection-reason">
                            <i class="fas fa-info-circle"></i>
                            <span>Reason: ${escapeHtml(enrollment.rejectionReason)}</span>
                        </div>
                    ` : ''}
                </div>
            </div>

            <div class="enrollment-actions">
                ${enrollment.status === 'pending' ? `
                    <button class="btn btn-sm btn-success" onclick="approveEnrollment('${escapeHtml(enrollment._id)}')">
                        <i class="fas fa-check"></i> Approve
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="openRejectModal('${escapeHtml(enrollment._id)}')">
                        <i class="fas fa-times"></i> Reject
                    </button>
                ` : ''}
                <button class="btn btn-sm btn-danger" onclick="removeEnrollment('${escapeHtml(enrollment._id)}')">
                    <i class="fas fa-trash"></i> Remove
                </button>
            </div>
        </div>
    `).join('');
}

function updateStats(enrollments) {
    const pending = enrollments.filter(e => e.status === 'pending').length;
    const approved = enrollments.filter(e => e.status === 'approved').length;
    const rejected = enrollments.filter(e => e.status === 'rejected').length;

    document.getElementById('pendingCount').textContent = pending;
    document.getElementById('approvedCount').textContent = approved;
    document.getElementById('rejectedCount').textContent = rejected;
}

async function approveEnrollment(enrollmentId) {
    if (!confirm('Approve this enrollment request?')) return;

    try {
        const response = await fetch(`${API_URL}/enrollments/${enrollmentId}/approve`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });

        const data = await response.json();
        if (response.ok && data.success) {
            showToast(data.message, 'success');
            await loadEnrollments();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error approving enrollment:', error);
        showToast(error.message, 'error');
    }
}

function openRejectModal(enrollmentId) {
    currentEnrollmentId = enrollmentId;
    document.getElementById('rejectionReason').value = '';
    document.getElementById('rejectModal').classList.remove('hidden');
}

function closeRejectModal() {
    document.getElementById('rejectModal').classList.add('hidden');
    currentEnrollmentId = null;
}

async function confirmReject(event) {
    event.preventDefault();

    const reason = document.getElementById('rejectionReason').value;

    try {
        const response = await fetch(`${API_URL}/enrollments/${currentEnrollmentId}/reject`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ reason })
        });

        const data = await response.json();
        if (response.ok && data.success) {
            showToast(data.message, 'success');
            closeRejectModal();
            await loadEnrollments();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error rejecting enrollment:', error);
        showToast(error.message, 'error');
    }
}

async function removeEnrollment(enrollmentId) {
    if (!confirm('Remove this student from the course? This action cannot be undone.')) return;

    try {
        const response = await fetch(`${API_URL}/enrollments/${enrollmentId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${getAuthToken()}` }
        });

        const data = await response.json();
        if (response.ok && data.success) {
            showToast(data.message, 'success');
            await loadEnrollments();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        console.error('Error removing enrollment:', error);
        showToast(error.message, 'error');
    }
}
