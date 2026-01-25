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
const createResourceBtn = document.getElementById('create-resource-btn');
const resourceModal = document.getElementById('resource-modal');
const resourceForm = document.getElementById('resource-form');
const cancelBtn = document.getElementById('cancel-btn');
const closeBtn = document.querySelector('.close');
const resourcesAlert = document.getElementById('resources-alert');
const resourcesList = document.getElementById('resources-list');
const typeFilter = document.getElementById('type-filter');
const uploadModal = document.getElementById('upload-modal');
const uploadForm = document.getElementById('upload-form');
const uploadCloseBtn = document.getElementById('upload-close');
const uploadCancelBtn = document.getElementById('upload-cancel-btn');

let currentResourceId = null;

// Open modal for creating resource
createResourceBtn.addEventListener('click', () => {
    currentResourceId = null;
    document.getElementById('modal-title').textContent = 'Add Resource';
    resourceForm.reset();
    resourceModal.classList.remove('hidden');
});

// Close modal
function closeModal() {
    resourceModal.classList.add('hidden');
    resourceForm.reset();
    currentResourceId = null;
}

cancelBtn.addEventListener('click', closeModal);
closeBtn.addEventListener('click', closeModal);
window.addEventListener('click', (e) => {
    if (e.target === resourceModal) closeModal();
    if (e.target === uploadModal) closeUploadModal();
});

// Close upload modal
function closeUploadModal() {
    uploadModal.classList.add('hidden');
    uploadForm.reset();
    document.querySelector('.upload-progress').classList.add('hidden');
}

uploadCloseBtn.addEventListener('click', closeUploadModal);
uploadCancelBtn.addEventListener('click', closeUploadModal);

// Filter by type
typeFilter.addEventListener('change', () => {
    const type = typeFilter.value;
    fetchResources(type);
});

// Fetch resources
async function fetchResources(type = '') {
    try {
        let url = `${API_URL}/resources`;
        if (type) {
            url += `?type=${type}`;
        }
        
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        
        if (data.success) {
            displayResources(data.data);
        } else {
            showAlert(data.message || 'Failed to fetch resources', 'error');
        }
    } catch (error) {
        console.error('Error fetching resources:', error);
        showAlert('Network error. Please try again.', 'error');
    }
}

// Display resources
function displayResources(resources) {
    if (!resources || resources.length === 0) {
        resourcesList.innerHTML = '<p class="loading">No resources found. Add your first resource!</p>';
        return;
    }
    
    resourcesList.innerHTML = resources.map(resource => {
        // Build attachments HTML if any exist
        const attachmentsHtml = resource.attachments && resource.attachments.length > 0 
            ? `<div class="resource-attachments">
                <strong>📎 Attachments:</strong>
                ${resource.attachments.map(att => `
                    <a href="${API_URL.replace('/api', '')}${att.url}" target="_blank" class="attachment-link">
                        ${att.filename}
                    </a>
                `).join(' | ')}
            </div>`
            : '';
        
        return `
            <div class="resource-card">
                <span class="resource-type ${resource.type}">${resource.type}</span>
                <h3>${resource.title}</h3>
                ${resource.category ? `<p class="resource-category"><strong>Category:</strong> ${resource.category}</p>` : ''}
                ${resource.description ? `<p>${resource.description}</p>` : ''}
                <a href="${resource.url}" target="_blank" rel="noopener noreferrer">${resource.url}</a>
                ${resource.tags && resource.tags.length > 0 ? `
                    <div class="note-tags">
                        ${resource.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                ` : ''}
                ${attachmentsHtml}
                <div class="resource-actions">
                    <button class="btn btn-primary" onclick="editResource('${resource._id}')">Edit</button>
                    <button class="btn btn-secondary" onclick="openUploadModal('${resource._id}')">Upload File</button>
                    <button class="btn btn-danger" onclick="deleteResource('${resource._id}')">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

// Create or update resource
resourceForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const title = document.getElementById('resource-title').value;
    const type = document.getElementById('resource-type').value;
    const category = document.getElementById('resource-category').value;
    const url = document.getElementById('resource-url').value;
    const description = document.getElementById('resource-description').value;
    const tagsInput = document.getElementById('resource-tags').value;
    
    const tags = tagsInput ? tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag) : [];
    
    const resourceData = { title, type, category, url, description, tags };
    
    try {
        const apiUrl = currentResourceId 
            ? `${API_URL}/resources/${currentResourceId}` 
            : `${API_URL}/resources`;
        const method = currentResourceId ? 'PUT' : 'POST';
        
        const response = await fetch(apiUrl, {
            method,
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(resourceData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert(currentResourceId ? 'Resource updated successfully' : 'Resource added successfully', 'success');
            closeModal();
            fetchResources();
        } else {
            showAlert(data.message || 'Operation failed', 'error');
        }
    } catch (error) {
        console.error('Error saving resource:', error);
        showAlert('Network error. Please try again.', 'error');
    }
});

// Edit resource
window.editResource = async (resourceId) => {
    try {
        const response = await fetch(`${API_URL}/resources/${resourceId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        
        if (data.success) {
            const resource = data.data;
            currentResourceId = resourceId;
            
            document.getElementById('modal-title').textContent = 'Edit Resource';
            document.getElementById('resource-title').value = resource.title;
            document.getElementById('resource-type').value = resource.type;
            document.getElementById('resource-category').value = resource.category || '';
            document.getElementById('resource-url').value = resource.url;
            document.getElementById('resource-description').value = resource.description || '';
            document.getElementById('resource-tags').value = resource.tags ? resource.tags.join(', ') : '';
            
            resourceModal.classList.remove('hidden');
        }
    } catch (error) {
        console.error('Error fetching resource:', error);
        showAlert('Failed to load resource', 'error');
    }
};

// Delete resource
window.deleteResource = async (resourceId) => {
    if (!confirm('Are you sure you want to delete this resource?')) return;
    
    try {
        const response = await fetch(`${API_URL}/resources/${resourceId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Resource deleted successfully', 'success');
            fetchResources();
        } else {
            showAlert(data.message || 'Failed to delete resource', 'error');
        }
    } catch (error) {
        console.error('Error deleting resource:', error);
        showAlert('Network error. Please try again.', 'error');
    }
};

// Open upload modal
window.openUploadModal = (resourceId) => {
    document.getElementById('upload-resource-id').value = resourceId;
    uploadModal.classList.remove('hidden');
};

// Handle file upload
uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const resourceId = document.getElementById('upload-resource-id').value;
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
                    fetchResources();
                } else {
                    showAlert(data.message || 'Upload failed', 'error');
                }
            } else {
                try {
                    const errorData = JSON.parse(xhr.responseText);
                    showAlert(errorData.message || 'Upload failed', 'error');
                } catch (err) {
                    showAlert('Upload failed: ' + xhr.statusText, 'error');
                }
            }
            progressContainer.classList.add('hidden');
        });
        
        xhr.open('POST', `${API_URL}/resources/${resourceId}/upload`);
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
    resourcesAlert.textContent = message;
    resourcesAlert.className = `alert ${type} show`;
    
    setTimeout(() => {
        resourcesAlert.className = 'alert';
    }, 5000);
}

// Initialize
fetchResources();
