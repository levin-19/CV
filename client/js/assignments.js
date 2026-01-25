// API Configuration
const API_URL = 'http://localhost:5000/api';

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
document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
});

// Get elements
const createAssignmentBtn = document.getElementById('create-assignment-btn');
const assignmentModal = document.getElementById('assignment-modal');
const assignmentForm = document.getElementById('assignment-form');
const cancelBtn = document.getElementById('cancel-btn');
const closeBtn = document.querySelector('.close');
const assignmentsAlert = document.getElementById('assignments-alert');
const assignmentsList = document.getElementById('assignments-list');
const tabs = document.querySelectorAll('.tab');
const uploadModal = document.getElementById('upload-modal');
const uploadForm = document.getElementById('upload-form');
const uploadCloseBtn = document.getElementById('upload-close');
const uploadCancelBtn = document.getElementById('upload-cancel-btn');

// Hide create button for students (only faculty can create assignments)
if (userRole === 'student') {
    createAssignmentBtn.style.display = 'none';
}

let currentAssignmentId = null;
let currentStatus = '';

// Open modal for creating assignment
createAssignmentBtn.addEventListener('click', () => {
    currentAssignmentId = null;
    document.getElementById('modal-title').textContent = 'Create Assignment';
    assignmentForm.reset();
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
        assignmentsList.innerHTML = userRole === 'student' 
            ? '<p class="loading">No assignments found. Check your enrolled courses.</p>'
            : '<p class="loading">No assignments found. Create your first assignment!</p>';
        return;
    }
    
    assignmentsList.innerHTML = assignments.map(assignment => {
        const dueDate = new Date(assignment.dueDate);
        const isOverdue = dueDate < new Date() && assignment.status !== 'submitted' && assignment.status !== 'graded';
        
        // Build attachments HTML if any exist
        const attachmentsHtml = assignment.attachments && assignment.attachments.length > 0 
            ? `<div class="assignment-attachments">
                <strong>📎 Attachments:</strong>
                ${assignment.attachments.map(att => `
                    <a href="${API_URL.replace('/api', '')}${att.url}" target="_blank" class="attachment-link">
                        ${att.filename}
                    </a>
                `).join(' | ')}
            </div>`
            : '';
        
        // Student actions: Only upload and submit
        const studentActions = `
            ${assignment.status !== 'submitted' && assignment.status !== 'graded' ? `
                <button class="btn btn-success" onclick="submitAssignment('${assignment._id}')">Mark as Submitted</button>
            ` : ''}
            <button class="btn btn-secondary" onclick="openUploadModal('${assignment._id}')">Upload File</button>
        `;
        
        // Faculty actions: Full control
        const facultyActions = `
            <button class="btn btn-primary" onclick="editAssignment('${assignment._id}')">Edit</button>
            ${assignment.status !== 'submitted' && assignment.status !== 'graded' ? `
                <button class="btn btn-success" onclick="submitAssignment('${assignment._id}')">Mark as Submitted</button>
            ` : ''}
            <button class="btn btn-secondary" onclick="openUploadModal('${assignment._id}')">Upload File</button>
            <button class="btn btn-danger" onclick="deleteAssignment('${assignment._id}')">Delete</button>
        `;
        
        return `
            <div class="assignment-card priority-${assignment.priority}">
                <div class="assignment-header">
                    <h3>${assignment.title}</h3>
                    <span class="assignment-status ${assignment.status}">${formatStatus(assignment.status)}</span>
                </div>
                <p class="assignment-description">${assignment.description || ''}</p>
                <div class="assignment-meta">
                    <span>📚 ${assignment.subject}</span>
                    <span>📅 Due: ${dueDate.toLocaleDateString()} ${isOverdue ? '⚠️ Overdue' : ''}</span>
                    <span>⚡ Priority: ${assignment.priority}</span>
                    ${assignment.tags && assignment.tags.length > 0 ? `<span>🏷️ ${assignment.tags.join(', ')}</span>` : ''}
                </div>
                ${attachmentsHtml}
                <div class="assignment-actions">
                    ${userRole === 'student' ? studentActions : facultyActions}
                </div>
            </div>
        `;
    }).join('');
}

// Format status text
function formatStatus(status) {
    return status.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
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
            
            document.getElementById('modal-title').textContent = 'Edit Assignment';
            document.getElementById('assignment-title').value = assignment.title;
            document.getElementById('assignment-description').value = assignment.description || '';
            document.getElementById('assignment-subject').value = assignment.subject;
            document.getElementById('assignment-dueDate').value = assignment.dueDate.split('T')[0];
            document.getElementById('assignment-priority').value = assignment.priority;
            document.getElementById('assignment-status').value = assignment.status;
            document.getElementById('assignment-tags').value = assignment.tags ? assignment.tags.join(', ') : '';
            
            assignmentModal.classList.remove('hidden');
        }
    } catch (error) {
        console.error('Error fetching assignment:', error);
        showAlert('Failed to load assignment', 'error');
    }
};

// Delete assignment
window.deleteAssignment = async (assignmentId) => {
    if (!confirm('Are you sure you want to delete this assignment?')) return;
    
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
window.submitAssignment = async (assignmentId) => {
    if (!confirm('Mark this assignment as submitted?')) return;
    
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

// Initialize
fetchAssignments();
