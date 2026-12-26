checkAuth();

const passwordAlert = document.getElementById('password-alert');

function showPasswordAlert(message, type) {
    passwordAlert.textContent = message;
    passwordAlert.className = `alert ${type} show`;
}

document.getElementById('logout-link').addEventListener('click', (e) => {
    e.preventDefault();
    logout();
});

document.getElementById('password-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        const response = await fetch(`${API_URL}/auth/change-password`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${getAuthToken()}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
                currentPassword: document.getElementById('current-password').value,
                newPassword: document.getElementById('new-password').value
            })
        });
        const data = await response.json();
        if (!response.ok) return showPasswordAlert(data.message, 'error');

        const user = { ...getCurrentUser(), mustChangePassword: false };
        localStorage.setItem('user', JSON.stringify(user));
        showPasswordAlert('Password changed. Opening your dashboard...', 'success');
        setTimeout(() => { window.location.href = `${user.role}-dashboard.html`; }, 1000);
    } catch (error) {
        showPasswordAlert('Network error. Please try again.', 'error');
    }
});
