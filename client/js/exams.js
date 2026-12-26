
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
const createExamBtn = document.getElementById('create-exam-btn');
const examModal = document.getElementById('exam-modal');
const examForm = document.getElementById('exam-form');
const cancelBtn = document.getElementById('cancel-btn');
const closeBtn = document.querySelector('.close');
const examsAlert = document.getElementById('exams-alert');
const examsList = document.getElementById('exams-list');

let currentExamId = null;

// Hide create button for students
if (userRole === 'student') {
    if (createExamBtn) createExamBtn.style.display = 'none';
}

// Open modal for creating exam
createExamBtn.addEventListener('click', () => {
    if (userRole === 'student') {
        showAlert('Students cannot create exams', 'error');
        return;
    }
    currentExamId = null;
    document.getElementById('modal-title').textContent = 'Add Exam';
    examForm.reset();
    examModal.classList.remove('hidden');
});

// Close modal
function closeModal() {
    examModal.classList.add('hidden');
    examForm.reset();
    currentExamId = null;
}

cancelBtn.addEventListener('click', closeModal);
closeBtn.addEventListener('click', closeModal);
window.addEventListener('click', (e) => {
    if (e.target === examModal) closeModal();
});

// Fetch exams
async function fetchExams() {
    try {
        const response = await fetch(`${API_URL}/exams`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        
        if (data.success) {
            displayExams(data.data);
        } else {
            showAlert(data.message || 'Failed to fetch exams', 'error');
        }
    } catch (error) {
        console.error('Error fetching exams:', error);
        showAlert('Network error. Please try again.', 'error');
    }
}

// Display exams grouped by subject/course
function displayExams(exams) {
    if (!exams || exams.length === 0) {
        examsList.innerHTML = `<p class="loading">No exams scheduled${userRole === 'faculty' ? '. Add your first exam!' : ' yet.'}</p>`;
        return;
    }
    
    // Group exams by subject
    const examsBySubject = {};
    exams.forEach(exam => {
        if (!examsBySubject[exam.subject]) {
            examsBySubject[exam.subject] = [];
        }
        examsBySubject[exam.subject].push(exam);
    });
    
    // Sort exams within each subject by date
    Object.keys(examsBySubject).forEach(subject => {
        examsBySubject[subject].sort((a, b) => new Date(a.date) - new Date(b.date));
    });
    
    // Display grouped exams
    examsList.innerHTML = Object.keys(examsBySubject).sort().map(subject => {
        const subjectExams = examsBySubject[subject];
        const examsHtml = subjectExams.map(exam => {
        const examDate = new Date(exam.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        let badge = 'upcoming';
        let badgeText = 'Upcoming';
        
        if (examDate.toDateString() === today.toDateString()) {
            badge = 'today';
            badgeText = 'Today!';
        } else if (examDate < today) {
            badge = 'past';
            badgeText = 'Past';
        }
        
        return `
            <div class="exam-card">
                <div class="exam-header">
                    <h3>📘 ${escapeHtml(exam.subject)}</h3>
                    <span class="exam-badge ${badge}">${badgeText}</span>
                    <span class="exam-type-badge">${escapeHtml(exam.examType || 'other')}</span>
                </div>
                <div class="exam-details">
                    <div class="exam-detail">
                        <strong>Date:</strong> ${examDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                    <div class="exam-detail">
                        <strong>Time:</strong> ${escapeHtml(exam.time)}
                    </div>
                    <div class="exam-detail">
                        <strong>Duration:</strong> ${escapeHtml(exam.duration)} minutes
                    </div>
                    <div class="exam-detail">
                        <strong>Venue:</strong> ${escapeHtml(exam.venue)}
                    </div>
                </div>
                ${exam.syllabus ? `
                    <div class="exam-syllabus">
                        <strong>Syllabus:</strong> ${escapeHtml(exam.syllabus)}
                    </div>
                ` : ''}
                ${exam.instructions ? `
                    <p style="margin-top: 1rem; color: var(--text-secondary);">
                        <strong>Instructions:</strong> ${escapeHtml(exam.instructions)}
                    </p>
                ` : ''}
                ${exam.canManage ? `
                <div class="exam-actions">
                    <button class="btn btn-primary" onclick="editExam('${exam._id}')">Edit</button>
                    <button class="btn btn-danger" onclick="deleteExam('${exam._id}')">Delete</button>
                </div>
                ` : ''}
            </div>
            `;
        }).join('');
        
        return `
            <div class="course-section" style="margin-bottom: 2rem;">
                <h2 class="course-title" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">📚 ${escapeHtml(subject)}</h2>
                <div class="course-exams">
                    ${examsHtml}
                </div>
            </div>
        `;
    }).join('');
}

// Create or update exam
examForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const subject = document.getElementById('exam-subject').value;
    const date = document.getElementById('exam-date').value;
    const time = document.getElementById('exam-time').value;
    const duration = parseInt(document.getElementById('exam-duration').value);
    const venue = document.getElementById('exam-venue').value;
    const examType = document.getElementById('exam-type').value;
    const syllabus = document.getElementById('exam-syllabus').value;
    const instructions = document.getElementById('exam-instructions').value;
    
    const course = document.getElementById('exam-course').value;
    
    const examData = { subject, course, date, time, duration, venue, examType, syllabus, instructions };
    
    try {
        const url = currentExamId 
            ? `${API_URL}/exams/${currentExamId}` 
            : `${API_URL}/exams`;
        const method = currentExamId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(examData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert(currentExamId ? 'Exam updated successfully' : 'Exam added successfully', 'success');
            closeModal();
            fetchExams();
        } else {
            showAlert(data.message || 'Operation failed', 'error');
        }
    } catch (error) {
        console.error('Error saving exam:', error);
        showAlert('Network error. Please try again.', 'error');
    }
});

// Edit exam
window.editExam = async (examId) => {
    if (userRole === 'student') {
        showAlert('Students cannot edit exams', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/exams/${examId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        
        if (data.success) {
            const exam = data.data;
            currentExamId = examId;
            
            document.getElementById('modal-title').textContent = 'Edit Exam';
            document.getElementById('exam-subject').value = exam.subject;
            document.getElementById('exam-course').value = exam.course || '';
            document.getElementById('exam-date').value = exam.date.split('T')[0];
            document.getElementById('exam-time').value = exam.time;
            document.getElementById('exam-duration').value = exam.duration;
            document.getElementById('exam-venue').value = exam.venue;
            document.getElementById('exam-type').value = exam.examType || 'other';
            document.getElementById('exam-syllabus').value = exam.syllabus || '';
            document.getElementById('exam-instructions').value = exam.instructions || '';
            
            examModal.classList.remove('hidden');
        }
    } catch (error) {
        console.error('Error fetching exam:', error);
        showAlert('Failed to load exam', 'error');
    }
};

// Delete exam
window.deleteExam = async (examId) => {
    if (userRole === 'student') {
        showAlert('Students cannot delete exams', 'error');
        return;
    }
    
    if (!confirm('Are you sure you want to delete this exam?')) return;
    
    try {
        const response = await fetch(`${API_URL}/exams/${examId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Exam deleted successfully', 'success');
            fetchExams();
        } else {
            showAlert(data.message || 'Failed to delete exam', 'error');
        }
    } catch (error) {
        console.error('Error deleting exam:', error);
        showAlert('Network error. Please try again.', 'error');
    }
};

// Show alert
function showAlert(message, type) {
    examsAlert.textContent = message;
    examsAlert.className = `alert ${type} show`;
    
    setTimeout(() => {
        examsAlert.className = 'alert';
    }, 5000);
}

// Initialize
if (userRole === 'faculty') {
    loadTaughtCourses(document.getElementById('exam-course')).catch(() => showAlert('Could not load your courses', 'error'));
}
fetchExams();
