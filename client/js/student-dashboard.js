// API Configuration
const API_URL = 'http://localhost:5000/api';

// Check authentication
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || '{}');

if (!token) {
    window.location.href = 'index.html';
}

// Verify user is student
if (user.role !== 'student') {
    if (user.role === 'admin') {
        window.location.href = 'admin-dashboard.html';
    } else if (user.role === 'faculty') {
        window.location.href = 'faculty-dashboard.html';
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

// Fetch dashboard statistics
async function fetchDashboardStats() {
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
        displayUpcomingExams(examsData.data || []);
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
                <p>${assignment.subject} • Due: ${dueDate.toLocaleDateString()} ${isOverdue ? '<span style="color: red;">(Overdue!)</span>' : ''}</p>
            </div>
        `;
    }).join('');
}

// Display upcoming exams
function displayUpcomingExams(exams) {
    const container = document.getElementById('upcoming-exams');
    
    const upcomingExams = exams.filter(exam => new Date(exam.date) >= new Date()).slice(0, 5);
    
    if (upcomingExams.length === 0) {
        container.innerHTML = '<p class="loading">No upcoming exams scheduled.</p>';
        return;
    }
    
    container.innerHTML = upcomingExams.map(exam => {
        const examDate = new Date(exam.date);
        
        return `
            <div class="item">
                <h4>${exam.subject}</h4>
                <p>${examDate.toLocaleDateString()} at ${exam.time} • ${exam.venue}</p>
            </div>
        `;
    }).join('');
}

// Display enrolled courses
async function displayEnrolledCourses() {
    const container = document.getElementById('enrolled-courses');
    
    try {
        const response = await fetch(`${API_URL}/enrollments/my-enrollments`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        
        if (!data.success || !data.data || data.data.length === 0) {
            container.innerHTML = '<p class="loading">You are not enrolled in any courses yet. <a href="student-courses.html">Browse available courses</a></p>';
            return;
        }
        
        // Filter only approved enrollments
        const approvedEnrollments = data.data.filter(enrollment => enrollment.status === 'approved');
        
        if (approvedEnrollments.length === 0) {
            container.innerHTML = '<p class="loading">No approved enrollments yet. Check your <a href="student-courses.html">enrollment requests</a></p>';
            return;
        }
        
        container.innerHTML = approvedEnrollments.map(enrollment => {
            const course = enrollment.course;
            return `
                <div class="item">
                    <h4>${course.courseCode} - ${course.courseName}</h4>
                    <p>Department: ${course.department} • Credits: ${course.credits} • Faculty: ${course.faculty?.name || 'TBA'}</p>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error fetching enrolled courses:', error);
        container.innerHTML = '<p class="loading">Failed to load enrolled courses.</p>';
    }
}

// Initialize dashboard
fetchDashboardStats();
displayEnrolledCourses();
