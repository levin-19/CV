
// Check authentication
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || '{}');
const userRole = localStorage.getItem('role');

if (!token) {
    window.location.href = 'index.html';
}

// Block admin from accessing academic content
if (userRole === 'admin') {
    alert('Admin cannot access academic content. Redirecting to admin dashboard.');
    window.location.href = 'admin-dashboard.html';
}

// Set correct dashboard link based on role
const dashboardLink = document.getElementById('dashboardLink');
if (dashboardLink) {
    if (userRole === 'faculty') {
        dashboardLink.href = 'faculty-dashboard.html';
    } else {
        dashboardLink.href = 'student-dashboard.html';
    }
}

// Set user name in navbar
document.getElementById('user-name').textContent = user.name || 'User';

// Handle logout
document.getElementById('logout-btn').addEventListener('click', logout);

// Get elements
const createAssignmentBtn = document.getElementById('create-assignment-btn');
const assignmentModal = document.getElementById('assignment-modal');
const assignmentForm = document.getElementById('assignment-form');
const cancelBtn = document.getElementById('cancel-btn');
const closeBtn = assignmentModal.querySelector('.close-btn');
const assignmentsAlert = document.getElementById('assignments-alert');
const assignmentsList = document.getElementById('assignments-list');
const tabs = document.querySelectorAll('.tab');
const uploadModal = document.getElementById('upload-modal');
const uploadForm = document.getElementById('upload-form');
const uploadCloseBtn = document.getElementById('upload-close');
const uploadCancelBtn = document.getElementById('upload-cancel-btn');

let currentAssignmentId = null;
let currentStatus = '';

// Open modal for creating assignment
createAssignmentBtn.addEventListener('click', () => {
    currentAssignmentId = null;
    document.getElementById('modal-title').textContent = 'New assignment';
    assignmentForm.reset();
    setCourseField('', false);
    assignmentModal.classList.remove('hidden');
});

// Close assignment modal
function closeAssignmentModal() {
    assignmentModal.classList.add('hidden');
    assignmentForm.reset();
    currentAssignmentId = null;
}

cancelBtn.addEventListener('click', closeAssignmentModal);
closeBtn.addEventListener('click', closeAssignmentModal);

// Close upload modal
function closeUploadModal() {
    uploadModal.classList.add('hidden');
    uploadForm.reset();
    document.querySelector('.upload-progress').classList.add('hidden');
}

uploadCloseBtn.addEventListener('click', closeUploadModal);
uploadCancelBtn.addEventListener('click', closeUploadModal);

// Handle tab clicks
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentStatus = tab.dataset.status;
        fetchAssignments(currentStatus);
    });
});

// Fetch assignments
async function fetchAssignments(status = '') {
    try {
        let url = `${API_URL}/assignments`;
        if (status) {
            url += `?status=${status}`;
        }
        
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        
        if (data.success) {
            displayAssignments(data.data);
        } else {
            showAlert(data.message || 'Failed to fetch assignments', 'error');
        }
    } catch (error) {
        console.error('Error fetching assignments:', error);
        showAlert('Network error. Please try again.', 'error');
    }
}

// Display assignments
function displayAssignments(assignments) {
    if (!assignments || assignments.length === 0) {
        assignmentsList.innerHTML = '<p class="loading">Nothing here.</p>';
        return;
    }
    
    assignmentsList.innerHTML = assignments.map(assignment => {
        const dueDate = new Date(assignment.dueDate);
        // Due dates have no time, so work is overdue only once that day is over
        const isOverdue = dueDate.getTime() + 24 * 60 * 60 * 1000 < Date.now() && !(assignment.isCourseAssignment && userRole === 'faculty') && assignment.status !== 'submitted' && assignment.status !== 'graded';
        
        // Build attachments HTML if any exist
        const attachmentsHtml = assignment.attachments?.length
            ? `<p><strong>Files:</strong> ${attachmentLinks(assignment.attachments)}</p>`
            : '';
        
        const isStudentCourseWork = assignment.isCourseAssignment && userRole === 'student';
        const isFinished = assignment.status === 'submitted' || assignment.status === 'graded';
        const id = assignment._id;

        const actions = [];
        if (assignment.isCourseAssignment && assignment.canManage) {
            actions.push(`<button class="btn btn-success" onclick="openSubmissions('${id}')">Submissions</button>`);
        }
        if (assignment.canManage) {
            actions.push(`<button class="btn btn-secondary" onclick="editAssignment('${id}')">Edit</button>`);
        }
        if (!isFinished && (isStudentCourseWork || !assignment.isCourseAssignment)) {
            actions.push(`<button class="btn btn-success" onclick="submitAssignment('${id}', ${isStudentCourseWork})">${isStudentCourseWork ? 'Submit' : 'Mark as Submitted'}</button>`);
        }
        if (assignment.canManage || !isFinished) {
            actions.push(`<button class="btn btn-secondary" onclick="openUploadModal('${id}')">Upload file</button>`);
        }
        if (assignment.canManage) {
            actions.push(`<button class="btn btn-danger" onclick="deleteAssignment('${id}', ${assignment.isCourseAssignment})">Delete</button>`);
        }
        
        const { days } = dayParts(assignment.dueDate);
        const showStatus = !(assignment.isCourseAssignment && userRole === 'faculty');

        return `
            <article class="ruled-row assignment-card">
                ${marginDate(assignment.dueDate)}
                <div class="ruled-body">
                    <div class="ruled-main">
                        <h3>${escapeHtml(assignment.title)}</h3>
                        <p class="facts">
                            <span>${escapeHtml(assignment.course ? `${assignment.course.courseCode} ${assignment.subject}` : assignment.subject)}</span>
                            ${isFinished ? '' : `<span class="${isOverdue ? 'late' : ''}">${isOverdue ? 'Overdue, due' : 'Due'} ${daysAway(days)}</span>`}
                            ${assignment.priority === 'high' && !isFinished ? '<span>High priority</span>' : ''}
                        </p>
                        <p>${escapeHtml(assignment.description)}</p>
                        ${assignment.tags?.length ? `<div class="note-tags">${assignment.tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}</div>` : ''}
                        ${attachmentsHtml}
                        ${assignment.submissionFiles?.length ? `<p><strong>Your files:</strong> ${attachmentLinks(assignment.submissionFiles)}</p>` : ''}
                        ${assignment.isCourseAssignment && assignment.grade ? `
                            <p class="assignment-grade">
                                <strong>Grade: ${escapeHtml(assignment.grade)}</strong>
                                ${assignment.feedback ? `<br>${escapeHtml(assignment.feedback)}` : ''}
                            </p>
                        ` : ''}
                    </div>
                    <div class="ruled-side">
                        ${showStatus ? `<span class="assignment-status ${escapeHtml(assignment.status)}">${formatStatus(assignment.status)}</span>` : ''}
                        ${actions.length ? `<div class="assignment-actions">${actions.join('')}</div>` : ''}
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

// Format status text
function formatStatus(status) {
    return escapeHtml(capitalize(status.replace('-', ' ')));
}

// Create or update assignment
assignmentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const title = document.getElementById('assignment-title').value;
    const description = document.getElementById('assignment-description').value;
    const subject = document.getElementById('assignment-subject').value;
    const dueDate = document.getElementById('assignment-dueDate').value;
    const priority = document.getElementById('assignment-priority').value;
    const status = document.getElementById('assignment-status').value;
    const tagsInput = document.getElementById('assignment-tags').value;
    
    const tags = tagsInput ? tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag) : [];
    
    const assignmentData = { title, description, subject, dueDate, priority, status, tags };
    if (userRole === 'faculty' && !currentAssignmentId) {
        assignmentData.course = document.getElementById('assignment-course').value;
    }
    
    try {
        const url = currentAssignmentId 
            ? `${API_URL}/assignments/${currentAssignmentId}` 
            : `${API_URL}/assignments`;
        const method = currentAssignmentId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(assignmentData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert(currentAssignmentId ? 'Assignment updated successfully' : 'Assignment created successfully', 'success');
            closeAssignmentModal();
            fetchAssignments(currentStatus);
        } else {
            showAlert(data.message || 'Operation failed', 'error');
        }
    } catch (error) {
        console.error('Error saving assignment:', error);
        showAlert('Network error. Please try again.', 'error');
    }
});

// Edit assignment
window.editAssignment = async (assignmentId) => {
    try {
        const response = await fetch(`${API_URL}/assignments/${assignmentId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        
        if (data.success) {
            const assignment = data.data;
            currentAssignmentId = assignmentId;
            
            document.getElementById('modal-title').textContent = 'Edit assignment';
            document.getElementById('assignment-title').value = assignment.title;
            document.getElementById('assignment-description').value = assignment.description || '';
            document.getElementById('assignment-subject').value = assignment.subject;
            document.getElementById('assignment-dueDate').value = assignment.dueDate.split('T')[0];
            document.getElementById('assignment-priority').value = assignment.priority;
            document.getElementById('assignment-status').value = assignment.status === 'graded' ? 'submitted' : assignment.status;
            setCourseField(assignment.course?._id || '', true);
            document.getElementById('assignment-tags').value = assignment.tags ? assignment.tags.join(', ') : '';
            
            assignmentModal.classList.remove('hidden');
        }
    } catch (error) {
        console.error('Error fetching assignment:', error);
        showAlert('Failed to load assignment', 'error');
    }
};

// Delete assignment
window.deleteAssignment = async (assignmentId, isCourseAssignment) => {
    const warning = isCourseAssignment ? ' All student submissions and grades for it will be deleted too.' : '';
    if (!confirm('Are you sure you want to delete this assignment?' + warning)) return;
    
    try {
        const response = await fetch(`${API_URL}/assignments/${assignmentId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Assignment deleted successfully', 'success');
            fetchAssignments(currentStatus);
        } else {
            showAlert(data.message || 'Failed to delete assignment', 'error');
        }
    } catch (error) {
        console.error('Error deleting assignment:', error);
        showAlert('Network error. Please try again.', 'error');
    }
};

// Submit assignment
window.submitAssignment = async (assignmentId, isCourseAssignment) => {
    const question = isCourseAssignment
        ? 'Submit this assignment? You cannot add files afterwards.'
        : 'Mark this assignment as submitted?';
    if (!confirm(question)) return;
    
    try {
        const response = await fetch(`${API_URL}/assignments/${assignmentId}/submit`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Assignment marked as submitted', 'success');
            fetchAssignments(currentStatus);
        } else {
            showAlert(data.message || 'Failed to submit assignment', 'error');
        }
    } catch (error) {
        console.error('Error submitting assignment:', error);
        showAlert('Network error. Please try again.', 'error');
    }
};

// Open upload modal
window.openUploadModal = (assignmentId) => {
    document.getElementById('upload-assignment-id').value = assignmentId;
    uploadModal.classList.remove('hidden');
};

// Handle file upload
uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const assignmentId = document.getElementById('upload-assignment-id').value;
    const fileInput = document.getElementById('file-input');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('Please select a file');
        return;
    }
    
    const formData = new FormData();
    formData.append('file', file);
    
    const progressContainer = document.querySelector('.upload-progress');
    const progressFill = document.getElementById('progress-fill');
    const progressText = document.getElementById('progress-text');
    
    progressContainer.classList.remove('hidden');
    
    try {
        const xhr = new XMLHttpRequest();
        
        // Upload progress
        xhr.upload.addEventListener('progress', (e) => {
            if (e.lengthComputable) {
                const percentComplete = (e.loaded / e.total) * 100;
                progressFill.style.width = percentComplete + '%';
                progressText.textContent = Math.round(percentComplete) + '%';
            }
        });
        
        // Upload complete
        xhr.addEventListener('load', () => {
            if (xhr.status === 200) {
                const data = JSON.parse(xhr.responseText);
                if (data.success) {
                    showAlert('File uploaded successfully', 'success');
                    closeUploadModal();
                    fetchAssignments(currentStatus);
                } else {
                    showAlert(data.message || 'Upload failed', 'error');
                }
            } else {
                try {
                    const errorData = JSON.parse(xhr.responseText);
                    showAlert(errorData.message || 'Upload failed', 'error');
                } catch (e) {
                    showAlert('Upload failed: ' + xhr.statusText, 'error');
                }
            }
            progressContainer.classList.add('hidden');
        });
        
        xhr.open('POST', `${API_URL}/assignments/${assignmentId}/upload`);
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        xhr.send(formData);
    } catch (error) {
        console.error('Error uploading file:', error);
        showAlert('Network error. Please try again.', 'error');
        progressContainer.classList.add('hidden');
    }
});

// Show alert
function showAlert(message, type) {
    assignmentsAlert.textContent = message;
    assignmentsAlert.className = `alert ${type} show`;
    
    setTimeout(() => {
        assignmentsAlert.className = 'alert';
    }, 5000);
}

// Course choice: faculty only, and fixed once the assignment is posted
function setCourseField(courseId, locked) {
    const select = document.getElementById('assignment-course');
    select.value = courseId;
    select.disabled = locked;
    // Course work has one status per student, so the status box applies to personal items only
    document.getElementById('assignment-status-group').classList.toggle('hidden', Boolean(courseId));
}

// Submissions and grading (faculty)
const submissionsModal = document.getElementById('submissions-modal');

window.openSubmissions = async (assignmentId) => {
    const list = document.getElementById('submissions-list');
    list.innerHTML = '<p class="loading">Loading submissions...</p>';
    submissionsModal.classList.remove('hidden');
    
    try {
        const { title, students } = await apiCall(`${API_URL}/assignments/${assignmentId}/submissions`);
        document.getElementById('submissions-title').textContent = `Submissions: ${title}`;
        
        list.innerHTML = students.length === 0
            ? '<p class="loading">No approved students in this course yet.</p>'
            : students.map(({ student, status, submittedAt, attachments, grade, feedback }) => `
                <form class="submission-row" data-student="${escapeHtml(student._id)}">
                    <div class="submission-head">
                        <strong>${escapeHtml(student.name)}</strong>
                        <span class="assignment-status ${escapeHtml(status)}">${formatStatus(status)}</span>
                    </div>
                    ${submittedAt ? `<p>Submitted ${escapeHtml(formatDateTime(submittedAt))}</p>` : ''}
                    ${attachments.length ? `<p>${attachmentLinks(attachments)}</p>` : ''}
                    ${status === 'submitted' || status === 'graded' ? `
                        <div class="submission-grade">
                            <input name="grade" maxlength="20" placeholder="Grade" aria-label="Grade" value="${escapeHtml(grade)}" required>
                            <input name="feedback" maxlength="2000" placeholder="Feedback (optional)" aria-label="Feedback" value="${escapeHtml(feedback)}">
                            <button type="submit" class="btn btn-primary">Save</button>
                        </div>
                    ` : ''}
                </form>
            `).join('');
        
        list.querySelectorAll('form').forEach(form => form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const button = form.querySelector('button');
            button.disabled = true;
            try {
                await apiCall(`${API_URL}/assignments/${assignmentId}/submissions/${form.dataset.student}/grade`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ grade: form.grade.value, feedback: form.feedback.value })
                });
                const badge = form.querySelector('.assignment-status');
                badge.className = 'assignment-status graded';
                badge.textContent = 'Graded';
                button.textContent = 'Saved';
            } catch (error) {
                button.textContent = 'Save';
                alert(error.message);
            }
            button.disabled = false;
        }));
    } catch (error) {
        list.innerHTML = `<p class="loading">${escapeHtml(error.message)}</p>`;
    }
};

document.getElementById('submissions-close').addEventListener('click', () => submissionsModal.classList.add('hidden'));

// Initialize
if (userRole === 'faculty') {
    const courseSelect = document.getElementById('assignment-course');
    document.getElementById('assignment-course-group').classList.remove('hidden');
    courseSelect.addEventListener('change', () => setCourseField(courseSelect.value, false));
    loadTaughtCourses(courseSelect).catch(() => showAlert('Could not load your courses', 'error'));
}
fetchAssignments();
