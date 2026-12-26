// Admin Activity Logs JavaScript

// State
let activities = [];
let currentPage = 1;
let totalPages = 1;
const limit = 20;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    if (!checkAuth('admin')) return;
    
    const user = getCurrentUser();
    document.getElementById('userName').textContent = user.name || 'Admin';
    loadActivityLogs();
    loadActivityStats();
    setupSearchListener();
});

// Load Activity Logs
async function loadActivityLogs() {
    try {
        const roleFilter = document.getElementById('roleFilter').value;
        const actionFilter = document.getElementById('actionFilter').value;
        const dateFilter = document.getElementById('dateFilter').value;

        let url = `${API_URL}/admin/activity?page=${currentPage}&limit=${limit}`;
        if (roleFilter) url += `&role=${roleFilter}`;
        if (actionFilter) url += `&action=${actionFilter}`;
        if (dateFilter) {
            const day = new Date(`${dateFilter}T00:00`);
            url += `&from=${day.toISOString()}&to=${new Date(day.getTime() + 864e5 - 1).toISOString()}`;
        }

        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            }
        });

        const data = await response.json();

        if (data.success) {
            activities = data.data.map(log => ({
                ...log, action: log.actionType, description: log.actionDescription, role: log.userRole, timestamp: log.createdAt
            }));
            totalPages = Math.max(1, data.pages);
            renderActivities(activities);
            updatePagination();
        } else {
            showToast(data.message || 'Failed to load activities', 'error');
        }
    } catch (error) {
        console.error('Error loading activities:', error);
        showToast('Failed to load activities', 'error');
    }
}

// Load Activity Statistics
async function loadActivityStats() {
    try {
        const midnight = new Date();
        midnight.setHours(0, 0, 0, 0);
        const [all, today, actions] = await Promise.all([
            apiCall(`${API_URL}/admin/activity/stats`),
            apiCall(`${API_URL}/admin/activity/stats?from=${midnight.toISOString()}`),
            apiCall(`${API_URL}/admin/activity/actions`)
        ]);
        document.getElementById('totalActivities').textContent = all.totalActivities;
        document.getElementById('loginCount').textContent = today.logins.successful;
        document.getElementById('failedCount').textContent = today.logins.failed;

        const filter = document.getElementById('actionFilter');
        const chosen = filter.value;
        filter.innerHTML = '<option value="">All actions</option>' + actions.map(action =>
            `<option value="${escapeHtml(action)}">${escapeHtml(formatAction(action))}</option>`).join('');
        filter.value = chosen;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Render Activities Table
function renderActivities(activitiesToRender) {
    const tbody = document.getElementById('activityTableBody');

    if (activitiesToRender.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-row">
                    <i class="fas fa-history" style="font-size: 3rem; color: #d1d5db; margin-bottom: 1rem;"></i>
                    <p>No activities found</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = activitiesToRender.map(activity => {
        const actionClass = getActionClass(activity.action);
        const actionIcon = getActionIcon(activity.action);
        
        return `
            <tr>
                <td>${escapeHtml(formatDateTime(activity.timestamp))}</td>
                <td>
                    <div class="user-info">
                        <div class="user-avatar">${escapeHtml(activity.userId?.name?.charAt(0).toUpperCase() || '?')}</div>
                        <span>${escapeHtml(activity.userId?.name || 'Not signed in')}</span>
                    </div>
                </td>
                <td><span class="badge badge-${activity.role || 'student'}">${escapeHtml(capitalize(activity.role || 'N/A'))}</span></td>
                <td>
                    <span class="action-badge ${actionClass}">
                        <i class="${actionIcon}"></i> ${escapeHtml(formatAction(activity.action))}
                    </span>
                </td>
                <td class="description-cell">${escapeHtml(activity.description || '-')}</td>
                <td><code>${escapeHtml(activity.ipAddress || '-')}</code></td>
            </tr>
        `;
    }).join('');
}

// Get Action Class for Styling
function getActionClass(action) {
    const actionMap = {
        'LOGIN_SUCCESS': 'action-success',
        'LOGOUT': 'action-info',
        'NOTE_CREATED': 'action-primary',
        'ASSIGNMENT_CREATED': 'action-primary',
        'ASSIGNMENT_SUBMITTED': 'action-warning',
        'RESOURCE_UPLOADED': 'action-info',
        'USER_CREATED': 'action-success',
        'USER_UPDATED': 'action-warning',
        'USER_DELETED': 'action-danger',
        'PASSWORD_RESET': 'action-warning',
        'LOGIN_FAILED': 'action-danger'
    };
    return actionMap[action] || 'action-default';
}

// Get Action Icon
function getActionIcon(action) {
    const iconMap = {
        'LOGIN_SUCCESS': 'fas fa-sign-in-alt',
        'LOGOUT': 'fas fa-sign-out-alt',
        'NOTE_CREATED': 'fas fa-file-alt',
        'ASSIGNMENT_CREATED': 'fas fa-tasks',
        'ASSIGNMENT_SUBMITTED': 'fas fa-paper-plane',
        'RESOURCE_UPLOADED': 'fas fa-upload',
        'USER_CREATED': 'fas fa-user-plus',
        'USER_UPDATED': 'fas fa-user-edit',
        'USER_DELETED': 'fas fa-user-times',
        'PASSWORD_RESET': 'fas fa-key',
        'LOGIN_FAILED': 'fas fa-exclamation-triangle'
    };
    return iconMap[action] || 'fas fa-circle';
}

// Format Action Name
function formatAction(action) {
    if (!action) return 'N/A';
    return capitalize(action.replace(/_/g, ' ').toLowerCase());
}

// Search Functionality
function setupSearchListener() {
    const searchInput = document.getElementById('searchInput');
    let searchTimeout;

    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            const searchTerm = e.target.value.toLowerCase();
            const filtered = activities.filter(activity =>
                activity.userId?.name?.toLowerCase().includes(searchTerm) ||
                activity.action?.toLowerCase().includes(searchTerm) ||
                activity.description?.toLowerCase().includes(searchTerm)
            );
            renderActivities(filtered);
        }, 300);
    });
}

// Pagination
function updatePagination() {
    document.getElementById('pageInfo').textContent = `Page ${currentPage} of ${totalPages}`;
    document.getElementById('prevBtn').disabled = currentPage === 1;
    document.getElementById('nextBtn').disabled = currentPage === totalPages;
}

function previousPage() {
    if (currentPage > 1) {
        currentPage--;
        loadActivityLogs();
    }
}

function nextPage() {
    if (currentPage < totalPages) {
        currentPage++;
        loadActivityLogs();
    }
}

// Refresh Logs
function refreshLogs() {
    currentPage = 1;
    loadActivityLogs();
    loadActivityStats();
    showToast('Activity logs refreshed', 'success');
}
