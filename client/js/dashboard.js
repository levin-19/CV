/** Dashboard for students and faculty: what is coming up, soonest first. */
const role = window.location.pathname.includes('faculty') ? 'faculty' : 'student';
checkAuth(role);

const me = getCurrentUser();
document.getElementById('user-name').textContent = me.name || 'User';
document.getElementById('logout-btn').addEventListener('click', logout);
document.getElementById('greeting').textContent = me.name ? `Hello, ${me.name}` : 'Dashboard';

const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function showAgenda(assignments, exams) {
    const items = [
        ...assignments
            .filter(a => a.status === 'pending' || a.status === 'in-progress')
            .map(a => ({
                date: a.dueDate, title: a.title, href: 'assignments.html', days: dayParts(a.dueDate).days,
                kind: 'Assignment', detail: a.course ? `${a.course.courseCode} ${a.subject}` : a.subject
            }))
            // Faculty have nothing left to do once their own deadline has passed
            .filter(a => role === 'student' || a.days >= 0),
        ...exams
            .map(e => ({
                date: e.date, title: e.subject, href: 'exams.html', days: dayParts(e.date).days,
                kind: `${capitalize(e.examType)} exam`, detail: `${e.time}, ${e.venue}`
            }))
            .filter(e => e.days >= 0)
    ].sort((a, b) => a.days - b.days);

    const work = items.filter(i => i.kind === 'Assignment').length;
    const parts = [work && count(work, 'assignment'), items.length - work && count(items.length - work, 'exam')].filter(Boolean);
    document.getElementById('summary').textContent = parts.length ? `${parts.join(' and ')} coming up` : 'Nothing is due right now';

    document.getElementById('agenda').innerHTML = items.length === 0
        ? `<p class="loading">${role === 'student' ? 'Join a course to see its assignments and exams here.' : 'Post an assignment or exam and it will show here.'}</p>`
        : items.slice(0, 8).map(item => `
            <div class="ruled-row">
                ${marginDate(item.date)}
                <div class="ruled-body">
                    <div class="ruled-main">
                        <h3><a href="${item.href}">${escapeHtml(item.title)}</a></h3>
                        <p class="facts"><span>${escapeHtml(item.kind)}</span><span>${escapeHtml(item.detail)}</span></p>
                    </div>
                    <span class="${item.days < 0 ? 'late' : 'facts'}">${item.days < 0 ? `Overdue, due ${daysAway(item.days)}` : capitalize(daysAway(item.days))}</span>
                </div>
            </div>`).join('');
}

const showLinks = (id, items, empty) => {
    document.getElementById(id).innerHTML = items.join('') || `<li class="loading">${empty}</li>`;
};

(async () => {
    try {
        const [assignments, exams, side] = await Promise.all([
            apiCall(`${API_URL}/assignments`),
            apiCall(`${API_URL}/exams`),
            apiCall(role === 'student' ? `${API_URL}/notes` : `${API_URL}/courses/faculty/${me.id}`)
        ]);
        showAgenda(assignments, exams);
        if (role === 'student') {
            showLinks('recent-notes', side.slice(0, 4).map(note =>
                `<li><a href="notes.html">${escapeHtml(note.title)}<small>${formatDate(note.updatedAt)}</small></a></li>`), 'No notes yet');
        } else {
            showLinks('my-courses', side.map(course =>
                `<li><a href="assignments.html">${escapeHtml(course.courseCode)} ${escapeHtml(course.courseName)}<small>${escapeHtml(course.semester)} ${escapeHtml(course.year)}</small></a></li>`), 'No courses assigned yet');
        }
    } catch (error) {
        document.getElementById('summary').textContent = error.message;
        document.getElementById('agenda').innerHTML = '<p class="loading">Could not load your schedule. Reload the page to try again.</p>';
    }
})();
