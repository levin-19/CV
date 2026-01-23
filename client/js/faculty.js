/**
 * Faculty Frontend JavaScript
 * Handles faculty listing, search, and CRUD operations
 * 
 * Role-Based UI Control:
 * - Students: Can only view faculty profiles (no add/edit/delete buttons)
 * - Admin: Full CRUD access (add, edit, delete buttons visible)
 * 
 * Role is extracted from JWT token stored in localStorage
 */

// API Configuration
const API_URL = 'http://localhost:5000/api';

// State variables
let currentPage = 1;
let totalPages = 1;
let currentUser = null;
let facultyToDelete = null;

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadFaculty();
    setupEventListeners();
    
    // Set correct dashboard link based on role
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const dashboardLink = document.getElementById('dashboardLink');
    if (dashboardLink) {
        if (user.role === 'admin') {
            dashboardLink.href = 'admin-dashboard.html';
        } else if (user.role === 'faculty') {
            dashboardLink.href = 'faculty-dashboard.html';
        } else {
            dashboardLink.href = 'student-dashboard.html';
        }
    }
});

/**
 * Check if user is authenticated
 * Redirect to login if not
 */
function checkAuth() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (!token || !user) {
        window.location.href = 'index.html';
        return;
    }

    try {
        currentUser = JSON.parse(user);
        document.getElementById('user-name').textContent = currentUser.name;
        
        // Show admin actions if user is admin
        if (currentUser.role === 'admin') {
            document.getElementById('admin-actions').classList.remove('hidden');
        }
    } catch (error) {
        console.error('Error parsing user data:', error);
        logout();
    }
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Logout button
    document.getElementById('logout-btn').addEventListener('click', logout);
    
    // Search
    document.getElementById('search-btn').addEventListener('click', handleSearch);
    document.getElementById('search-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    // Filters
    document.getElementById('department-filter').addEventListener('change', loadFaculty);
    document.getElementById('designation-filter').addEventListener('change', loadFaculty);
    
    // Add faculty button (admin only)
    document.getElementById('add-faculty-btn')?.addEventListener('click', openAddModal);
    
    // Faculty form submission
    document.getElementById('faculty-form').addEventListener('submit', handleFacultySubmit);
    
    // Pagination
    document.getElementById('prev-page').addEventListener('click', () => changePage(-1));
    document.getElementById('next-page').addEventListener('click', () => changePage(1));
    
    // Close modals when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.add('hidden');
            }
        });
    });
}

// ============================================
// API CALLS
// ============================================

/**
 * Get authorization header with JWT token
 */
function getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };
}

/**
 * Load faculty list from API
 */
async function loadFaculty() {
    const grid = document.getElementById('faculty-grid');
    grid.innerHTML = '<p class="loading">Loading faculty...</p>';
    
    try {
        const department = document.getElementById('department-filter').value;
        const designation = document.getElementById('designation-filter').value;
        
        let url = `${API_URL}/faculty?page=${currentPage}&limit=9`;
        if (department) url += `&department=${encodeURIComponent(department)}`;
        if (designation) url += `&designation=${encodeURIComponent(designation)}`;
        
        const response = await fetch(url, {
            method: 'GET',
            headers: getAuthHeader()
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to load faculty');
        }
        
        renderFacultyGrid(data.data);
        updatePagination(data.page, data.pages, data.total);
        
    } catch (error) {
        console.error('Error loading faculty:', error);
        grid.innerHTML = `<p class="error-message">Error: ${error.message}</p>`;
    }
}

/**
 * Search faculty
 */
async function handleSearch() {
    const query = document.getElementById('search-input').value.trim();
    const grid = document.getElementById('faculty-grid');
    
    if (query.length < 2) {
        if (query.length === 0) {
            loadFaculty();
            return;
        }
        showToast('Search query must be at least 2 characters', 'warning');
        return;
    }
    
    grid.innerHTML = '<p class="loading">Searching...</p>';
    
    try {
        const response = await fetch(`${API_URL}/faculty/search?q=${encodeURIComponent(query)}`, {
            method: 'GET',
            headers: getAuthHeader()
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Search failed');
        }
        
        renderFacultyGrid(data.data);
        document.getElementById('pagination').classList.add('hidden');
        
    } catch (error) {
        console.error('Search error:', error);
        grid.innerHTML = `<p class="error-message">Error: ${error.message}</p>`;
    }
}

/**
 * Get single faculty details
 */
async function getFacultyDetails(id) {
    try {
        const response = await fetch(`${API_URL}/faculty/${id}`, {
            method: 'GET',
            headers: getAuthHeader()
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to load faculty details');
        }
        
        return data.data;
        
    } catch (error) {
        console.error('Error getting faculty details:', error);
        showToast(error.message, 'error');
        return null;
    }
}

/**
 * Create new faculty (Admin only)
 */
async function createFaculty(formData) {
    const token = localStorage.getItem('token');
    
    const response = await fetch(`${API_URL}/faculty`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        },
        body: formData
    });
    
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || 'Failed to create faculty');
    }
    
    return data;
}

/**
 * Update faculty (Admin only)
 */
async function updateFaculty(id, formData) {
    const token = localStorage.getItem('token');
    
    const response = await fetch(`${API_URL}/faculty/${id}`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`
        },
        body: formData
    });
    
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || 'Failed to update faculty');
    }
    
    return data;
}

/**
 * Delete faculty (Admin only)
 */
async function deleteFaculty(id) {
    const response = await fetch(`${API_URL}/faculty/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader()
    });
    
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || 'Failed to delete faculty');
    }
    
    return data;
}

/**
 * Update faculty status (Admin only)
 */
async function updateFacultyStatus(id, isActive) {
    const response = await fetch(`${API_URL}/faculty/${id}/status`, {
        method: 'PATCH',
        headers: getAuthHeader(),
        body: JSON.stringify({ isActive })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || 'Failed to update status');
    }
    
    return data;
}

// ============================================
// UI RENDERING
// ============================================

/**
 * Render faculty cards in grid
 */
function renderFacultyGrid(facultyList) {
    const grid = document.getElementById('faculty-grid');
    
    if (!facultyList || facultyList.length === 0) {
        grid.innerHTML = '<p class="no-data">No faculty members found</p>';
        return;
    }
    
    grid.innerHTML = facultyList.map(faculty => `
        <div class="faculty-card" data-id="${faculty._id}">
            <div class="faculty-photo">
                <img src="${getPhotoUrl(faculty.profilePhoto)}" 
                     alt="${faculty.fullName}"
                     onerror="this.src='https://via.placeholder.com/150?text=No+Photo'">
                ${!faculty.isActive ? '<span class="status-badge inactive">Inactive</span>' : ''}
            </div>
            <div class="faculty-info">
                <h3 class="faculty-name">${faculty.fullName}</h3>
                <span class="designation-badge">${faculty.designation}</span>
                <p class="department"><strong>Dept:</strong> ${faculty.department}</p>
                <p class="email"><a href="mailto:${faculty.email}">${faculty.email}</a></p>
                ${faculty.coursesTaught && faculty.coursesTaught.length > 0 ? 
                    `<p class="courses"><strong>Courses:</strong> ${faculty.coursesTaught.slice(0, 3).join(', ')}${faculty.coursesTaught.length > 3 ? '...' : ''}</p>` : ''}
            </div>
            <div class="faculty-actions">
                <button class="btn btn-primary btn-sm" onclick="viewFaculty('${faculty._id}')">View Details</button>
                ${currentUser.role === 'admin' ? `
                    <button class="btn btn-secondary btn-sm" onclick="editFaculty('${faculty._id}')">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="confirmDelete('${faculty._id}', '${faculty.fullName}')">Delete</button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

/**
 * Get photo URL
 */
function getPhotoUrl(photo) {
    if (!photo || photo === 'default-faculty.png') {
        return 'https://via.placeholder.com/150?text=Faculty';
    }
    return `http://localhost:5000/uploads/faculty/${photo}`;
}

/**
 * Update pagination controls
 */
function updatePagination(page, pages, total) {
    const pagination = document.getElementById('pagination');
    
    if (pages <= 1) {
        pagination.classList.add('hidden');
        return;
    }
    
    currentPage = page;
    totalPages = pages;
    
    pagination.classList.remove('hidden');
    document.getElementById('page-info').textContent = `Page ${page} of ${pages} (${total} total)`;
    document.getElementById('prev-page').disabled = page <= 1;
    document.getElementById('next-page').disabled = page >= pages;
}

/**
 * Change page
 */
function changePage(delta) {
    const newPage = currentPage + delta;
    if (newPage >= 1 && newPage <= totalPages) {
        currentPage = newPage;
        loadFaculty();
    }
}

// ============================================
// MODAL HANDLERS
// ============================================

/**
 * View faculty details
 */
async function viewFaculty(id) {
    const faculty = await getFacultyDetails(id);
    if (!faculty) return;
    
    const modal = document.getElementById('faculty-modal');
    const details = document.getElementById('faculty-details');
    
    details.innerHTML = `
        <div class="faculty-detail-view">
            <div class="detail-header">
                <img src="${getPhotoUrl(faculty.profilePhoto)}" 
                     alt="${faculty.fullName}" 
                     class="detail-photo"
                     onerror="this.src='https://via.placeholder.com/200?text=No+Photo'">
                <div class="detail-title">
                    <h2>${faculty.fullName}</h2>
                    <span class="designation-badge large">${faculty.designation}</span>
                    ${!faculty.isActive ? '<span class="status-badge inactive">Inactive</span>' : '<span class="status-badge active">Active</span>'}
                </div>
            </div>
            <div class="detail-body">
                <div class="detail-row">
                    <strong>Department:</strong>
                    <span>${faculty.department}</span>
                </div>
                <div class="detail-row">
                    <strong>Email:</strong>
                    <a href="mailto:${faculty.email}">${faculty.email}</a>
                </div>
                ${faculty.phone ? `
                    <div class="detail-row">
                        <strong>Phone:</strong>
                        <span>${faculty.phone}</span>
                    </div>
                ` : ''}
                ${faculty.officeLocation ? `
                    <div class="detail-row">
                        <strong>Office:</strong>
                        <span>${faculty.officeLocation}</span>
                    </div>
                ` : ''}
                ${faculty.officeHours ? `
                    <div class="detail-row">
                        <strong>Office Hours:</strong>
                        <span>${faculty.officeHours}</span>
                    </div>
                ` : ''}
                ${faculty.coursesTaught && faculty.coursesTaught.length > 0 ? `
                    <div class="detail-row">
                        <strong>Courses Taught:</strong>
                        <div class="courses-list">
                            ${faculty.coursesTaught.map(course => `<span class="course-tag">${course}</span>`).join('')}
                        </div>
                    </div>
                ` : ''}
                ${faculty.bio ? `
                    <div class="detail-row bio">
                        <strong>About:</strong>
                        <p>${faculty.bio}</p>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

/**
 * Close details modal
 */
function closeModal() {
    document.getElementById('faculty-modal').classList.add('hidden');
}

/**
 * Open add faculty modal (Admin only)
 */
function openAddModal() {
    const form = document.getElementById('faculty-form');
    form.reset();
    document.getElementById('faculty-id').value = '';
    document.getElementById('form-modal-title').textContent = 'Add New Faculty';
    document.getElementById('submit-btn').textContent = 'Add Faculty';
    document.getElementById('status-group').classList.add('hidden');
    document.getElementById('faculty-form-modal').classList.remove('hidden');
}

/**
 * Edit faculty (Admin only)
 */
async function editFaculty(id) {
    const faculty = await getFacultyDetails(id);
    if (!faculty) return;
    
    document.getElementById('faculty-id').value = faculty._id;
    document.getElementById('fullName').value = faculty.fullName;
    document.getElementById('designation').value = faculty.designation;
    document.getElementById('department').value = faculty.department;
    document.getElementById('email').value = faculty.email;
    document.getElementById('phone').value = faculty.phone || '';
    document.getElementById('officeLocation').value = faculty.officeLocation || '';
    document.getElementById('officeHours').value = faculty.officeHours || '';
    document.getElementById('coursesTaught').value = faculty.coursesTaught ? faculty.coursesTaught.join(', ') : '';
    document.getElementById('bio').value = faculty.bio || '';
    document.getElementById('isActive').checked = faculty.isActive;
    
    document.getElementById('form-modal-title').textContent = 'Edit Faculty';
    document.getElementById('submit-btn').textContent = 'Update Faculty';
    document.getElementById('status-group').classList.remove('hidden');
    document.getElementById('faculty-form-modal').classList.remove('hidden');
}

/**
 * Close form modal
 */
function closeFormModal() {
    document.getElementById('faculty-form-modal').classList.add('hidden');
}

/**
 * Handle faculty form submission
 */
async function handleFacultySubmit(e) {
    e.preventDefault();
    
    const submitBtn = document.getElementById('submit-btn');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving...';
    
    try {
        const formData = new FormData();
        const facultyId = document.getElementById('faculty-id').value;
        
        // Append form fields
        formData.append('fullName', document.getElementById('fullName').value);
        formData.append('designation', document.getElementById('designation').value);
        formData.append('department', document.getElementById('department').value);
        formData.append('email', document.getElementById('email').value);
        
        const phone = document.getElementById('phone').value;
        if (phone) formData.append('phone', phone);
        
        const officeLocation = document.getElementById('officeLocation').value;
        if (officeLocation) formData.append('officeLocation', officeLocation);
        
        const officeHours = document.getElementById('officeHours').value;
        if (officeHours) formData.append('officeHours', officeHours);
        
        const coursesTaught = document.getElementById('coursesTaught').value;
        if (coursesTaught) formData.append('coursesTaught', coursesTaught);
        
        const bio = document.getElementById('bio').value;
        if (bio) formData.append('bio', bio);
        
        // Handle profile photo
        const photoInput = document.getElementById('profilePhoto');
        if (photoInput.files.length > 0) {
            formData.append('profilePhoto', photoInput.files[0]);
        }
        
        let result;
        if (facultyId) {
            // Update existing faculty
            result = await updateFaculty(facultyId, formData);
            showToast('Faculty updated successfully', 'success');
        } else {
            // Create new faculty
            result = await createFaculty(formData);
            showToast('Faculty created successfully', 'success');
        }
        
        closeFormModal();
        loadFaculty();
        
    } catch (error) {
        console.error('Error saving faculty:', error);
        showToast(error.message, 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
}

/**
 * Confirm delete
 */
function confirmDelete(id, name) {
    facultyToDelete = id;
    document.getElementById('delete-faculty-name').textContent = name;
    document.getElementById('delete-modal').classList.remove('hidden');
    
    document.getElementById('confirm-delete-btn').onclick = async () => {
        try {
            await deleteFaculty(facultyToDelete);
            showToast('Faculty deleted successfully', 'success');
            closeDeleteModal();
            loadFaculty();
        } catch (error) {
            showToast(error.message, 'error');
        }
    };
}

/**
 * Close delete modal
 */
function closeDeleteModal() {
    document.getElementById('delete-modal').classList.add('hidden');
    facultyToDelete = null;
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    
    toastMessage.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

/**
 * Logout user
 */
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}
