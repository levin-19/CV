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
    document.getElementById('add-faculty-btn')?.addEventListener('click', () => { window.location.href = 'admin-faculty.html'; });
    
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

/** The page was written for an older data shape; map current profiles onto it */
function normalize(profile) {
    return { ...profile, email: profile.universityEmail, isActive: profile.status === 'active' };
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
        
        renderFacultyGrid(data.data.map(normalize));
        updatePagination(data.page, data.pages, data.total);
        
    } catch (error) {
        console.error('Error loading faculty:', error);
        grid.innerHTML = `<p class="error-message">Error: ${escapeHtml(error.message)}</p>`;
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
        
        renderFacultyGrid(data.data.map(normalize));
        document.getElementById('pagination').classList.add('hidden');
        
    } catch (error) {
        console.error('Search error:', error);
        grid.innerHTML = `<p class="error-message">Error: ${escapeHtml(error.message)}</p>`;
    }
}

/**
 * Get single faculty details
 */
async function getFacultyDetails(id) {
    try {
        const response = await fetch(`${API_URL}/faculty/profile/${id}`, {
            method: 'GET',
            headers: getAuthHeader()
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to load faculty details');
        }
        
        return normalize(data.data);
        
    } catch (error) {
        console.error('Error getting faculty details:', error);
        showToast(error.message, 'error');
        return null;
    }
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
                <img src="${photoUrl(faculty.profileImage)}" 
                     alt="${escapeHtml(faculty.fullName)}">
                ${!faculty.isActive ? '<span class="status-badge inactive">Inactive</span>' : ''}
            </div>
            <div class="faculty-info">
                <h3 class="faculty-name">${escapeHtml(faculty.fullName)}</h3>
                <span class="designation-badge">${escapeHtml(faculty.designation)}</span>
                <p class="department"><strong>Dept:</strong> ${escapeHtml(faculty.department)}</p>
                <p class="email"><a href="mailto:${escapeHtml(faculty.email)}">${escapeHtml(faculty.email)}</a></p>
                ${faculty.coursesTaught && faculty.coursesTaught.length > 0 ? 
                    `<p class="courses"><strong>Courses:</strong> ${escapeHtml(faculty.coursesTaught.slice(0, 3).join(', '))}${faculty.coursesTaught.length > 3 ? '...' : ''}</p>` : ''}
            </div>
            <div class="faculty-actions">
                <button class="btn btn-secondary btn-sm" onclick="viewFaculty('${faculty._id}')">View details</button>
                ${currentUser.role === 'admin' ? `
                    <button class="btn btn-secondary btn-sm" onclick="window.location.href='admin-faculty.html'">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="confirmDelete('${faculty._id}', ${jsArg(faculty.fullName)})">Delete</button>
                ` : ''}
            </div>
        </div>
    `).join('');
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
                <img src="${photoUrl(faculty.profileImage)}" 
                     alt="${escapeHtml(faculty.fullName)}" 
                     class="detail-photo">
                <div class="detail-title">
                    <h2>${escapeHtml(faculty.fullName)}</h2>
                    <span class="designation-badge large">${escapeHtml(faculty.designation)}</span>
                    ${!faculty.isActive ? '<span class="status-badge inactive">Inactive</span>' : '<span class="status-badge active">Active</span>'}
                </div>
            </div>
            <div class="detail-body">
                <div class="detail-row">
                    <strong>Department:</strong>
                    <span>${escapeHtml(faculty.department)}</span>
                </div>
                <div class="detail-row">
                    <strong>Email:</strong>
                    <a href="mailto:${escapeHtml(faculty.email)}">${escapeHtml(faculty.email)}</a>
                </div>
                ${faculty.phone ? `
                    <div class="detail-row">
                        <strong>Phone:</strong>
                        <span>${escapeHtml(faculty.phone)}</span>
                    </div>
                ` : ''}
                ${faculty.officeLocation ? `
                    <div class="detail-row">
                        <strong>Office:</strong>
                        <span>${escapeHtml(faculty.officeLocation)}</span>
                    </div>
                ` : ''}
                ${faculty.officeHours ? `
                    <div class="detail-row">
                        <strong>Office Hours:</strong>
                        <span>${escapeHtml(faculty.officeHours)}</span>
                    </div>
                ` : ''}
                ${faculty.coursesTaught && faculty.coursesTaught.length > 0 ? `
                    <div class="detail-row">
                        <strong>Courses Taught:</strong>
                        <div class="courses-list">
                            ${faculty.coursesTaught.map(course => `<span class="course-tag">${escapeHtml(course)}</span>`).join('')}
                        </div>
                    </div>
                ` : ''}
                ${faculty.bio ? `
                    <div class="detail-row bio">
                        <strong>About:</strong>
                        <p>${escapeHtml(faculty.bio)}</p>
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
