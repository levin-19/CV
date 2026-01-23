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

// Show role-specific links
if (user.role === 'admin') {
    document.getElementById('adminLink').style.display = 'block';
    // Hide academic content links for admin
    document.getElementById('notesLink').style.display = 'none';
    document.getElementById('assignmentsLink').style.display = 'none';
    document.getElementById('resourcesLink').style.display = 'none';
    document.getElementById('examsLink').style.display = 'none';
}
if (user.role === 'faculty') {
    document.getElementById('facultyDashLink').style.display = 'block';
}

// Handle logout
document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
});

// Render role-based dashboard
function renderDashboard() {
    const contentContainer = document.getElementById('dashboard-content');
    const title = document.getElementById('dashboard-title');
    const subtitle = document.getElementById('dashboard-subtitle');
    
    if (user.role === 'admin') {
        renderAdminDashboard(contentContainer, title, subtitle);
    } else if (user.role === 'faculty') {
        renderFacultyDashboard(contentContainer, title, subtitle);
    } else {
        renderStudentDashboard(contentContainer, title, subtitle);
    }
}

// Render Admin Dashboard
function renderAdminDashboard(container, title, subtitle) {
    title.textContent = 'Admin Dashboard';
    subtitle.textContent = 'Manage users, faculty, and monitor system activity';
    
    container.innerHTML = `
        <!-- Admin Stats -->
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon">👥</div>
                <div class="stat-info">
                    <h3 id="total-users">0</h3>
                    <p>Total Users</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">👨‍🏫</div>
                <div class="stat-info">
                    <h3 id="total-faculty">0</h3>
                    <p>Faculty Members</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">👨‍🎓</div>
                <div class="stat-info">
                    <h3 id="total-students">0</h3>
                    <p>Students</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">📊</div>
                <div class="stat-info">
                    <h3 id="total-activities">0</h3>
                    <p>Recent Activities</p>
                </div>
            </div>
        </div>
        
        <!-- Admin Quick Actions -->
        <div class="section">
            <h3>Quick Actions</h3>
            <div class="quick-actions">
                <a href="admin-users.html" class="action-card">
                    <div class="action-icon">👥</div>
                    <div class="action-text">
                        <h4>Manage Users</h4>
                        <p>View and edit users</p>
                    </div>
                </a>
                <a href="admin-faculty.html" class="action-card">
                    <div class="action-icon">👨‍🏫</div>
                    <div class="action-text">
                        <h4>Manage Faculty</h4>
                        <p>Faculty profiles</p>
                    </div>
                </a>
                <a href="admin-activity.html" class="action-card">
                    <div class="action-icon">📊</div>
                    <div class="action-text">
                        <h4>Activity Logs</h4>
                        <p>Monitor system activity</p>
                    </div>
                </a>
                <a href="faculty.html" class="action-card">
                    <div class="action-icon">📋</div>
                    <div class="action-text">
                        <h4>View Faculty</h4>
                        <p>Faculty directory</p>
                    </div>
                </a>
            </div>
        </div>
        
        <!-- Recent Activity -->
        <div class="section">
            <h3>Recent System Activity</h3>
            <div id="recent-activity" class="items-list">
                <p class="loading">Loading recent activity...</p>
            </div>
        </div>
    `;
    
    fetchAdminStats();
}

// Render Faculty Dashboard
function renderFacultyDashboard(container, title, subtitle) {
    title.textContent = 'Faculty Dashboard';
    subtitle.textContent = 'Manage your profile and view academic content';
    
    container.innerHTML = `
        <!-- Faculty Stats -->
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon">📝</div>
                <div class="stat-info">
                    <h3 id="notes-count">0</h3>
                    <p>Total Notes</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">📚</div>
                <div class="stat-info">
                    <h3 id="assignments-count">0</h3>
                    <p>Assignments</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🔗</div>
                <div class="stat-info">
                    <h3 id="resources-count">0</h3>
                    <p>Resources</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">📅</div>
                <div class="stat-info">
                    <h3 id="exams-count">0</h3>
                    <p>Upcoming Exams</p>
                </div>
            </div>
        </div>
        
        <!-- Faculty Quick Actions -->
        <div class="section">
            <h3>Quick Actions</h3>
            <div class="quick-actions">
                <a href="faculty-dashboard.html" class="action-card">
                    <div class="action-icon">👤</div>
                    <div class="action-text">
                        <h4>My Profile</h4>
                        <p>Update your profile</p>
                    </div>
                </a>
                <a href="notes.html" class="action-card">
                    <div class="action-icon">📝</div>
                    <div class="action-text">
                        <h4>Create Note</h4>
                        <p>Add study notes</p>
                    </div>
                </a>
                <a href="assignments.html" class="action-card">
                    <div class="action-icon">📚</div>
                    <div class="action-text">
                        <h4>New Assignment</h4>
                        <p>Track assignments</p>
                    </div>
                </a>
                <a href="resources.html" class="action-card">
                    <div class="action-icon">🔗</div>
                    <div class="action-text">
                        <h4>Add Resource</h4>
                        <p>Learning materials</p>
                    </div>
                </a>
            </div>
        </div>
        
        <!-- Recent Activity -->
        <div class="section">
            <h3>Recent Notes</h3>
            <div id="recent-notes" class="items-list">
                <p class="loading">Loading recent notes...</p>
            </div>
        </div>
        
        <div class="section">
            <h3>Pending Assignments</h3>
            <div id="pending-assignments" class="items-list">
                <p class="loading">Loading assignments...</p>
            </div>
        </div>
    `;
    
    fetchAcademicStats();
}

// Render Student Dashboard
function renderStudentDashboard(container, title, subtitle) {
    title.textContent = 'Student Dashboard';
    subtitle.textContent = "Here's an overview of your academic activities";
    
    container.innerHTML = `
        <!-- Student Stats -->
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-icon">📝</div>
                <div class="stat-info">
                    <h3 id="notes-count">0</h3>
                    <p>Total Notes</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">📚</div>
                <div class="stat-info">
                    <h3 id="assignments-count">0</h3>
                    <p>Assignments</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">🔗</div>
                <div class="stat-info">
                    <h3 id="resources-count">0</h3>
                    <p>Resources</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon">📅</div>
                <div class="stat-info">
                    <h3 id="exams-count">0</h3>
                    <p>Upcoming Exams</p>
                </div>
            </div>
        </div>
        
        <!-- Student Quick Actions -->
        <div class="section">
            <h3>Quick Actions</h3>
            <div class="quick-actions">
                <a href="notes.html" class="action-card">
                    <div class="action-icon">📝</div>
                    <div class="action-text">
                        <h4>Create Note</h4>
                        <p>Add study notes</p>
                    </div>
                </a>
                <a href="assignments.html" class="action-card">
                    <div class="action-icon">📚</div>
                    <div class="action-text">
                        <h4>New Assignment</h4>
                        <p>Track assignments</p>
                    </div>
                </a>
                <a href="resources.html" class="action-card">
                    <div class="action-icon">🔗</div>
                    <div class="action-text">
                        <h4>Add Resource</h4>
                        <p>Save learning materials</p>
                    </div>
                </a>
                <a href="exams.html" class="action-card">
                    <div class="action-icon">📅</div>
                    <div class="action-text">
                        <h4>Schedule Exam</h4>
                        <p>Add exam date</p>
                    </div>
                </a>
            </div>
        </div>
        
        <!-- Recent Activity -->
        <div class="section">
            <h3>Recent Notes</h3>
            <div id="recent-notes" class="items-list">
                <p class="loading">Loading recent notes...</p>
            </div>
        </div>
        
        <div class="section">
            <h3>Pending Assignments</h3>
            <div id="pending-assignments" class="items-list">
                <p class="loading">Loading assignments...</p>
            </div>
        </div>
        
        <div class="section">
            <h3>Upcoming Exams</h3>
            <div id="upcoming-exams" class="items-list">
                <p class="loading">Loading exams...</p>
            </div>
        </div>
    `;
    
    fetchAcademicStats();
}

// Fetch Admin Statistics
async function fetchAdminStats() {
    try {
        // Fetch all users
        const usersResponse = await fetch(`${API_URL}/admin/users`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const usersData = await usersResponse.json();
        
        if (usersData.success) {
            const users = usersData.data;
            document.getElementById('total-users').textContent = users.length;
            document.getElementById('total-faculty').textContent = users.filter(u => u.role === 'faculty').length;
            document.getElementById('total-students').textContent = users.filter(u => u.role === 'student').length;
        }
        
        // Fetch recent activity
        const activityResponse = await fetch(`${API_URL}/admin/activities?limit=10`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const activityData = await activityResponse.json();
        
        if (activityData.success) {
            const activities = activityData.data.activities || [];
            document.getElementById('total-activities').textContent = activityData.data.total || 0;
            displayRecentActivity(activities);
        }
    } catch (error) {
        console.error('Error fetching admin stats:', error);
    }
}

// Display Recent Activity
function displayRecentActivity(activities) {
    const container = document.getElementById('recent-activity');
    
    if (!activities || activities.length === 0) {
        container.innerHTML = '<p class="loading">No recent activity.</p>';
        return;
    }
    
    container.innerHTML = activities.slice(0, 5).map(activity => `
        <div class="item">
            <h4>${activity.action}</h4>
            <p>${activity.performedBy?.name || 'Unknown'} • ${new Date(activity.timestamp).toLocaleString()}</p>
        </div>
    `).join('');
}

// Fetch Academic Statistics (for Faculty and Students)
async function fetchAcademicStats() {
    try {
        // Fetch notes count
        const notesResponse = await fetch(`${API_URL}/notes`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const notesData = await notesResponse.json();
        const notesCount = notesData.success ? notesData.data.length : 0;
        document.getElementById('notes-count').textContent = notesCount;
        
        // Fetch assignments count
        const assignmentsResponse = await fetch(`${API_URL}/assignments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const assignmentsData = await assignmentsResponse.json();
        const assignmentsCount = assignmentsData.success ? assignmentsData.data.length : 0;
        document.getElementById('assignments-count').textContent = assignmentsCount;
        
        // Fetch resources count
        const resourcesResponse = await fetch(`${API_URL}/resources`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const resourcesData = await resourcesResponse.json();
        const resourcesCount = resourcesData.success ? resourcesData.data.length : 0;
        document.getElementById('resources-count').textContent = resourcesCount;
        
        // Fetch exams count
        const examsResponse = await fetch(`${API_URL}/exams`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const examsData = await examsResponse.json();
        const examsCount = examsData.success ? examsData.data.length : 0;
        document.getElementById('exams-count').textContent = examsCount;
        
        // Display recent items
        displayRecentNotes(notesData.data || []);
        displayPendingAssignments(assignmentsData.data || []);
        
        // Only show upcoming exams for students
        if (user.role === 'student') {
            displayUpcomingExams(examsData.data || []);
        }
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
    }
}

// Display recent notes
function displayRecentNotes(notes) {
    const container = document.getElementById('recent-notes');
    
    if (!notes || notes.length === 0) {
        container.innerHTML = '<p class="loading">No notes yet. Create your first note!</p>';
        return;
    }
    
    // Show only recent 5 notes
    const recentNotes = notes.slice(0, 5);
    
    container.innerHTML = recentNotes.map(note => `
        <div class="item">
            <h4>${note.title}</h4>
            <p>${note.category} • ${new Date(note.createdAt).toLocaleDateString()}</p>
        </div>
    `).join('');
}

// Display pending assignments
function displayPendingAssignments(assignments) {
    const container = document.getElementById('pending-assignments');
    
    const pendingAssignments = assignments.filter(a => a.status === 'pending' || a.status === 'in-progress');
    
    if (pendingAssignments.length === 0) {
        container.innerHTML = '<p class="loading">No pending assignments. Great job!</p>';
        return;
    }
    
    // Show only first 5
    const recentPending = pendingAssignments.slice(0, 5);
    
    container.innerHTML = recentPending.map(assignment => {
        const dueDate = new Date(assignment.dueDate);
        const isOverdue = dueDate < new Date();
        
        return `
            <div class="item">
                <h4>${assignment.title}</h4>
                <p>${assignment.course} • Due: ${dueDate.toLocaleDateString()} ${isOverdue ? '(Overdue!)' : ''}</p>
            </div>
        `;
    }).join('');
}

// Display upcoming exams
function displayUpcomingExams(exams) {
    const container = document.getElementById('upcoming-exams');
    
    const upcomingExams = exams.filter(exam => new Date(exam.examDate) >= new Date()).slice(0, 5);
    
    if (upcomingExams.length === 0) {
        container.innerHTML = '<p class="loading">No upcoming exams scheduled.</p>';
        return;
    }
    
    container.innerHTML = upcomingExams.map(exam => {
        const examDate = new Date(exam.examDate);
        
        return `
            <div class="item">
                <h4>${exam.course}</h4>
                <p>${examDate.toLocaleDateString()} at ${exam.startTime} • ${exam.venue}</p>
            </div>
        `;
    }).join('');
}

// Initialize dashboard
renderDashboard();
