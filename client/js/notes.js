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
const createNoteBtn = document.getElementById('create-note-btn');
const noteModal = document.getElementById('note-modal');
const noteForm = document.getElementById('note-form');
const cancelBtn = document.getElementById('cancel-btn');
const closeBtn = document.querySelector('.close');
const notesAlert = document.getElementById('notes-alert');
const notesList = document.getElementById('notes-list');
const searchBtn = document.getElementById('search-btn');
const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('category-filter');
const favoritesBtn = document.getElementById('favorites-btn');
const clearFiltersBtn = document.getElementById('clear-filters-btn');
const uploadModal = document.getElementById('upload-modal');
const uploadForm = document.getElementById('upload-form');
const uploadCloseBtn = document.getElementById('upload-close');
const uploadCancelBtn = document.getElementById('upload-cancel-btn');

let currentNoteId = null;
let allNotes = [];

// Open modal for creating note
createNoteBtn.addEventListener('click', () => {
    currentNoteId = null;
    document.getElementById('modal-title').textContent = 'Create Note';
    noteForm.reset();
    noteModal.classList.remove('hidden');
});

// Close modal
function closeModal() {
    noteModal.classList.add('hidden');
    noteForm.reset();
    currentNoteId = null;
}

cancelBtn.addEventListener('click', closeModal);
closeBtn.addEventListener('click', closeModal);
window.addEventListener('click', (e) => {
    if (e.target === noteModal) closeModal();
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

// Fetch all notes
async function fetchNotes(filters = {}) {
    try {
        let url = `${API_URL}/notes`;
        
        // Add query parameters for filters
        if (filters.search) {
            url = `${API_URL}/notes/search?q=${encodeURIComponent(filters.search)}`;
        }
        
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        
        if (data.success) {
            allNotes = data.data;
            
            // Apply client-side filters
            let filteredNotes = allNotes;
            
            if (filters.category) {
                filteredNotes = filteredNotes.filter(note => note.category === filters.category);
            }
            
            if (filters.favorites) {
                filteredNotes = filteredNotes.filter(note => note.isFavorite);
            }
            
            displayNotes(filteredNotes);
        } else {
            showAlert(data.message || 'Failed to fetch notes', 'error');
        }
    } catch (error) {
        console.error('Error fetching notes:', error);
        showAlert('Network error. Please try again.', 'error');
    }
}

// Display notes
function displayNotes(notes) {
    if (!notes || notes.length === 0) {
        notesList.innerHTML = '<p class="loading">No notes found. Create your first note!</p>';
        return;
    }
    
    notesList.innerHTML = notes.map(note => {
        // Build attachments HTML if any exist
        const attachmentsHtml = note.attachments && note.attachments.length > 0 
            ? `<div class="note-attachments">
                <strong>📎 Attachments:</strong>
                ${note.attachments.map(att => `
                    <a href="${API_URL.replace('/api', '')}${att.url}" target="_blank" class="attachment-link">
                        ${att.filename}
                    </a>
                `).join(' | ')}
            </div>`
            : '';
        
        return `
            <div class="note-card">
                <div class="note-header">
                    <h3>${note.title}</h3>
                    <button class="note-favorite" onclick="toggleFavorite('${note._id}', ${!note.isFavorite})">
                        ${note.isFavorite ? '⭐' : '☆'}
                    </button>
                </div>
                <p class="note-content">${note.content}</p>
                <div class="note-meta">
                    <span class="note-category">${note.category}</span>
                    <span>${new Date(note.createdAt).toLocaleDateString()}</span>
                </div>
                ${note.tags && note.tags.length > 0 ? `
                    <div class="note-tags">
                        ${note.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                ` : ''}
                ${attachmentsHtml}
                <div class="note-actions">
                    <button class="btn btn-primary" onclick="editNote('${note._id}')">Edit</button>
                    <button class="btn btn-secondary" onclick="openUploadModal('${note._id}')">Upload File</button>
                    <button class="btn btn-danger" onclick="deleteNote('${note._id}')">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

// Create or update note
noteForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const title = document.getElementById('note-title').value;
    const content = document.getElementById('note-content').value;
    const category = document.getElementById('note-category').value;
    const tagsInput = document.getElementById('note-tags').value;
    const isFavorite = document.getElementById('note-favorite').checked;
    
    // Parse tags
    const tags = tagsInput ? tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag) : [];
    
    const noteData = { title, content, category, tags, isFavorite };
    
    try {
        const url = currentNoteId ? `${API_URL}/notes/${currentNoteId}` : `${API_URL}/notes`;
        const method = currentNoteId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(noteData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert(currentNoteId ? 'Note updated successfully' : 'Note created successfully', 'success');
            closeModal();
            fetchNotes();
        } else {
            showAlert(data.message || 'Operation failed', 'error');
        }
    } catch (error) {
        console.error('Error saving note:', error);
        showAlert('Network error. Please try again.', 'error');
    }
});

// Edit note
window.editNote = async (noteId) => {
    try {
        const response = await fetch(`${API_URL}/notes/${noteId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        
        if (data.success) {
            const note = data.data;
            currentNoteId = noteId;
            
            document.getElementById('modal-title').textContent = 'Edit Note';
            document.getElementById('note-title').value = note.title;
            document.getElementById('note-content').value = note.content;
            document.getElementById('note-category').value = note.category;
            document.getElementById('note-tags').value = note.tags ? note.tags.join(', ') : '';
            document.getElementById('note-favorite').checked = note.isFavorite;
            
            noteModal.classList.remove('hidden');
        }
    } catch (error) {
        console.error('Error fetching note:', error);
        showAlert('Failed to load note', 'error');
    }
};

// Delete note
window.deleteNote = async (noteId) => {
    if (!confirm('Are you sure you want to delete this note?')) return;
    
    try {
        const response = await fetch(`${API_URL}/notes/${noteId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert('Note deleted successfully', 'success');
            fetchNotes();
        } else {
            showAlert(data.message || 'Failed to delete note', 'error');
        }
    } catch (error) {
        console.error('Error deleting note:', error);
        showAlert('Network error. Please try again.', 'error');
    }
};

// Toggle favorite
window.toggleFavorite = async (noteId, isFavorite) => {
    try {
        const response = await fetch(`${API_URL}/notes/${noteId}/favorite`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        
        if (data.success) {
            fetchNotes();
        }
    } catch (error) {
        console.error('Error toggling favorite:', error);
    }
};

// Search notes
searchBtn.addEventListener('click', () => {
    const searchTerm = searchInput.value.trim();
    if (searchTerm) {
        fetchNotes({ search: searchTerm });
    } else {
        fetchNotes();
    }
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

// Filter by category
categoryFilter.addEventListener('change', () => {
    const category = categoryFilter.value;
    if (category) {
        fetchNotes({ category });
    } else {
        fetchNotes();
    }
});

// Show favorites
favoritesBtn.addEventListener('click', () => {
    fetchNotes({ favorites: true });
});

// Clear filters
clearFiltersBtn.addEventListener('click', () => {
    searchInput.value = '';
    categoryFilter.value = '';
    fetchNotes();
});

// Open upload modal
window.openUploadModal = (noteId) => {
    document.getElementById('upload-note-id').value = noteId;
    uploadModal.classList.remove('hidden');
};

// Handle file upload
uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const noteId = document.getElementById('upload-note-id').value;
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
                    fetchNotes();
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
        
        xhr.open('POST', `${API_URL}/notes/${noteId}/upload`);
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
    notesAlert.textContent = message;
    notesAlert.className = `alert ${type} show`;
    
    setTimeout(() => {
        notesAlert.className = 'alert';
    }, 5000);
}

// Initialize
fetchNotes();
