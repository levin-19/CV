// API Configuration
const API_URL = 'http://localhost:5000/api';

// Check authentication
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || '{}');

if (!token) {
    window.location.href = 'index.html';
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

let currentResourceId = null;

// Open modal for creating resource
createResourceBtn.addEventListener('click', () => {
    currentResourceId = null;
    document.getElementById('modal-title').textContent = 'Add Resource';
    resourceForm.reset();
    resourceModal.classList.add('show');
});

// Close modal
function closeModal() {
    resourceModal.classList.remove('show');
    resourceForm.reset();
    currentResourceId = null;
}

cancelBtn.addEventListener('click', closeModal);
closeBtn.addEventListener('click', closeModal);
window.addEventListener('click', (e) => {
    if (e.target === resourceModal) closeModal();
});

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
    
    resourcesList.innerHTML = resources.map(resource => `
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
            <div class="resource-actions">
                <button class="btn btn-primary" onclick="editResource('${resource._id}')">Edit</button>
                <button class="btn btn-danger" onclick="deleteResource('${resource._id}')">Delete</button>
            </div>
        </div>
    `).join('');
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
            
            resourceModal.classList.add('show');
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
