const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { start, stop, request, createUser, fileForm } = require('./helpers');

const inAWeek = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
const exam = { subject: 'Databases', examType: 'final', date: inAWeek, time: '10:00', duration: 120, venue: 'Hall A' };
const work = { title: 'ER diagram', description: 'Draw it', subject: 'Databases', dueDate: inAWeek };

let admin, faculty, otherFaculty, student, outsider, course;

before(async () => {
    await start();
    admin = await createUser('admin', 'admin');
    faculty = await createUser('faculty', 'faculty');
    otherFaculty = await createUser('otherfaculty', 'faculty');
    student = await createUser('student', 'student');
    outsider = await createUser('outsider', 'student');

    course = (await request('POST', '/api/courses', {
        token: admin.token,
        body: { courseCode: 'CSE301', courseName: 'Databases', department: 'CSE', credits: 3, semester: 'Fall', year: 2026, faculty: faculty.id }
    })).data;
    const enrollment = await request('POST', '/api/enrollments', { token: student.token, body: { courseId: course._id } });
    assert.equal(enrollment.status, 201);
    const approved = await request('PUT', `/api/enrollments/${enrollment.data._id}/approve`, { token: admin.token });
    assert.equal(approved.status, 200);
});

after(stop);

const post = (body, who = faculty) => request('POST', '/api/assignments', { token: who.token, body });

test('exams: students can read but not create, change or delete', async () => {
    const created = await request('POST', '/api/exams', { token: faculty.token, body: exam });
    assert.equal(created.status, 201);
    const url = `/api/exams/${created.data._id}`;
    assert.equal((await request('GET', url, { token: student.token })).status, 200);
    assert.equal((await request('POST', '/api/exams', { token: student.token, body: exam })).status, 403);
    assert.equal((await request('PUT', url, { token: student.token, body: { venue: 'X' } })).status, 403);
    assert.equal((await request('DELETE', url, { token: student.token })).status, 403);
    assert.equal((await request('DELETE', url, { token: otherFaculty.token })).status, 403);
    assert.equal((await request('DELETE', url, { token: faculty.token })).status, 200);
});

test('course exams are hidden from students outside the course', async () => {
    const created = await request('POST', '/api/exams', { token: faculty.token, body: { ...exam, course: course._id } });
    assert.equal(created.status, 201);
    const ids = async (who) => (await request('GET', '/api/exams', { token: who.token })).data.map((e) => e._id);
    assert.ok((await ids(student)).includes(created.data._id));
    assert.ok(!(await ids(outsider)).includes(created.data._id));
    assert.equal((await request('GET', `/api/exams/${created.data._id}`, { token: outsider.token })).status, 404);
    const foreign = await request('POST', '/api/exams', { token: otherFaculty.token, body: { ...exam, course: course._id } });
    assert.equal(foreign.status, 403);
});

test('pending tasks list course exams and unfinished course work', async () => {
    const posted = await post({ ...work, title: 'Pending one', course: course._id });
    const tasks = async () => (await request('GET', '/api/enrollments/pending-tasks', { token: student.token })).data;
    let data = await tasks();
    assert.ok(data.exams.some((e) => e.title === 'Databases'));
    assert.ok(data.assignments.some((a) => a._id === posted.data._id));
    await request('PUT', `/api/assignments/${posted.data._id}/submit`, { token: student.token });
    data = await tasks();
    assert.ok(!data.assignments.some((a) => a._id === posted.data._id));
});

test('course assignment: post, upload, submit, grade', async () => {
    const posted = await post({ ...work, course: course._id });
    assert.equal(posted.status, 201);
    const url = `/api/assignments/${posted.data._id}`;
    const view = async () => (await request('GET', url, { token: student.token })).data;

    assert.equal((await view()).status, 'pending');
    assert.equal((await request('GET', url, { token: outsider.token })).status, 404);
    assert.equal((await request('PUT', url, { token: student.token, body: { title: 'hacked' } })).status, 403);
    assert.equal((await request('DELETE', url, { token: student.token })).status, 403);

    const gradeUrl = `${url}/submissions/${student.id}/grade`;
    assert.equal((await request('PUT', gradeUrl, { token: faculty.token, body: { grade: 'A' } })).status, 400, 'not submitted yet');

    const uploaded = await request('POST', `${url}/upload`, { token: student.token, body: fileForm('my answer', 'answer.txt') });
    assert.equal(uploaded.status, 200);
    const hidden = await request('GET', `${url}/submissions`, { token: faculty.token });
    assert.deepEqual(hidden.data.students[0].attachments, [], 'drafts are private');

    assert.equal((await request('PUT', `${url}/submit`, { token: student.token })).status, 200);
    assert.equal((await request('PUT', `${url}/submit`, { token: student.token })).status, 400);
    assert.equal((await request('POST', `${url}/upload`, { token: student.token, body: fileForm('late', 'late.txt') })).status, 400);

    const list = await request('GET', `${url}/submissions`, { token: faculty.token });
    assert.equal(list.data.students.length, 1);
    const file = list.data.students[0].attachments[0];
    assert.equal((await request('GET', file.url, { token: faculty.token })).text, 'my answer');
    assert.equal((await request('GET', file.url, { token: outsider.token })).status, 404);

    assert.equal((await request('PUT', gradeUrl, { token: student.token, body: { grade: 'A+' } })).status, 403);
    assert.equal((await request('PUT', gradeUrl, { token: otherFaculty.token, body: { grade: 'F' } })).status, 404);
    assert.equal((await request('PUT', gradeUrl, { token: faculty.token, body: { grade: 'A-', feedback: 'Good' } })).status, 200);
    const graded = await view();
    assert.equal(graded.status, 'graded');
    assert.equal(graded.grade, 'A-');

    assert.equal((await request('DELETE', url, { token: faculty.token })).status, 200);
    assert.equal((await request('GET', file.url, { token: faculty.token })).status, 404, 'files are removed too');
});

test('assignments: only the course faculty can post, and nobody can set protected fields', async () => {
    assert.equal((await post({ ...work, course: course._id }, student)).status, 403);
    assert.equal((await post({ ...work, course: course._id }, otherFaculty)).status, 403);
    assert.equal((await post({ ...work, status: 'graded' }, student)).status, 400);

    const mine = await post({
        ...work, grade: 'A+', user: faculty.id, attachments: [{ filename: 'x', url: '/etc/passwd' }]
    }, student);
    assert.equal(mine.status, 201);
    assert.equal(mine.data.grade, undefined);
    assert.deepEqual(mine.data.attachments, []);
    assert.equal(mine.data.user, student.id);
    const changed = await request('PUT', `/api/assignments/${mine.data._id}`, {
        token: student.token, body: { attachments: [{ filename: 'x', url: '/etc/passwd' }], user: faculty.id }
    });
    assert.deepEqual(changed.data.attachments, []);
    assert.equal(changed.data.user, student.id);
    assert.equal((await request('GET', `/api/assignments/${mine.data._id}`, { token: faculty.token })).status, 404);
});

test('note files are private to their owner', async () => {
    const note = await request('POST', '/api/notes', { token: student.token, body: { title: 'n', content: 'c' } });
    const upload = await request('POST', `/api/notes/${note.data._id}/upload`, { token: student.token, body: fileForm('secret', 'নোট.txt') });
    assert.equal(upload.status, 200);
    const { url, filename } = upload.data.uploadedFile;
    assert.equal(filename, 'নোট.txt');
    assert.equal((await request('GET', url)).status, 401);
    assert.equal((await request('GET', url, { token: outsider.token })).status, 404);
    assert.equal((await request('GET', url, { token: faculty.token })).status, 404);
    assert.equal((await request('GET', url, { token: student.token })).text, 'secret');
});

test('the login cookie opens files and nothing else', async () => {
    const login = await request('POST', '/api/auth/login', { body: { email: student.email, password: 'Password1' } });
    assert.equal(login.status, 200);
    const cookie = login.headers.get('set-cookie');
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /Path=\/api\/files/);
    const headers = { cookie: cookie.split(';')[0] };
    const upload = await request('POST', `/api/notes/${(await request('POST', '/api/notes', { token: student.token, body: { title: 'n', content: 'c' } })).data._id}/upload`, { token: student.token, body: fileForm('ok', 'a.txt') });
    assert.equal((await request('GET', upload.data.uploadedFile.url, { headers })).status, 200);
    assert.equal((await request('GET', '/api/notes', { headers })).status, 401);
});

test('uploads: wrong type, fake image and oversize are refused', async () => {
    const note = await request('POST', '/api/notes', { token: student.token, body: { title: 'n', content: 'c' } });
    const url = `/api/notes/${note.data._id}/upload`;
    const send = (content, name) => request('POST', url, { token: student.token, body: fileForm(content, name) });
    assert.equal((await send('<script>', 'page.html')).status, 400);
    assert.equal((await send(new Uint8Array(4 * 1024 * 1024 + 1), 'big.pdf')).status, 400);
    const fake = await request('POST', '/api/admin/profile/upload', { token: admin.token, body: fileForm('not an image', 'me.png', 'profileImage') });
    assert.equal(fake.status, 400);
});

test('resources: web links only, and only the author can change them', async () => {
    const body = { title: 'MIT', url: 'https://ocw.mit.edu', category: 'CS', type: 'website' };
    assert.equal((await request('POST', '/api/resources', { token: student.token, body: { ...body, url: 'javascript:alert(1)' } })).status, 400);
    const created = await request('POST', '/api/resources', { token: student.token, body });
    assert.equal(created.status, 201);
    const url = `/api/resources/${created.data._id}`;
    assert.equal((await request('PUT', url, { token: outsider.token, body: { title: 'x' } })).status, 403);
    assert.equal((await request('DELETE', url, { token: outsider.token })).status, 403);
    assert.equal((await request('GET', '/api/resources', { token: outsider.token })).data[0].canManage, false);
    assert.equal((await request('DELETE', url, { token: student.token })).status, 200);
});

test('repeated wrong passwords are blocked', async () => {
    const victim = await createUser('victim', 'student');
    const login = (password) => request('POST', '/api/auth/login', { body: { email: victim.email, password } });
    const statuses = [];
    for (let i = 0; i < 9; i++) statuses.push((await login('wrong')).status);
    assert.deepEqual(statuses, [...Array(8).fill(401), 429]);
    assert.equal((await login('Password1')).status, 429, 'blocked even with the right password');
    assert.equal((await request('POST', '/api/auth/login', { body: { email: student.email, password: 'Password1' } })).status, 200);
});

test('failed logins appear in the activity log', async () => {
    await request('POST', '/api/auth/login', { body: { email: 'nobody@university.edu', password: 'x' } });
    const log = await require('../server/src/models/ActivityLog').findOne({ 'metadata.attemptedEmail': 'nobody@university.edu' });
    assert.equal(log?.actionType, 'LOGIN_FAILED');
});

test('a temporary password must be replaced before anything else', async () => {
    const created = await request('POST', '/api/admin/users', {
        token: admin.token, body: { name: 'New Person', email: 'new@university.edu', password: 'Temporary1!', role: 'student' }
    });
    assert.equal(created.status, 201);
    const { data } = await request('POST', '/api/auth/login', { body: { email: 'new@university.edu', password: 'Temporary1!' } });
    assert.equal(data.user.mustChangePassword, true);
    const change = (currentPassword, newPassword) =>
        request('POST', '/api/auth/change-password', { token: data.token, body: { currentPassword, newPassword } });
    assert.equal((await request('GET', '/api/notes', { token: data.token })).status, 403);
    assert.equal((await change('wrong', 'MyOwnPass1')).status, 400);
    assert.equal((await change('Temporary1!', 'short1')).status, 400);
    assert.equal((await change('Temporary1!', 'MyOwnPass1')).status, 200);
    assert.equal((await request('GET', '/api/notes', { token: data.token })).status, 200);

    const reset = await request('POST', `/api/admin/users/${created.data.id}/reset-password`, { token: admin.token, body: { newPassword: 'Another1!' } });
    assert.equal(reset.status, 200);
});

test('faculty profiles: admin creates, students view', async () => {
    const created = await request('POST', '/api/faculty/profile', {
        token: admin.token,
        body: { userId: faculty.id, fullName: 'Dr F', designation: 'Lecturer', department: 'CSE', universityEmail: 'f@university.edu', phone: '01700000000' }
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.phone, '01700000000');
    assert.equal((await request('GET', `/api/faculty/profile/${created.data._id}`, { token: student.token })).status, 200);
    assert.equal((await request('GET', '/api/faculty/search?q=((', { token: student.token })).status, 200);
});

test('admin pages are closed to everyone else', async () => {
    for (const path of ['/api/admin/users', '/api/admin/stats', '/api/admin/activity', '/api/auth/users', '/api/enrollments']) {
        assert.equal((await request('GET', path, { token: student.token })).status, 403, path);
        assert.equal((await request('GET', path, { token: faculty.token })).status, 403, path);
        assert.equal((await request('GET', path, { token: admin.token })).status, 200, path);
        assert.equal((await request('GET', path)).status, 401, path);
    }
});

test('sign-up always creates a student', async () => {
    const body = { name: 'Sneaky', email: 'sneaky@university.edu', password: 'Password1', role: 'admin' };
    const { status, data } = await request('POST', '/api/auth/register', { body });
    assert.equal(status, 201);
    assert.equal(data.user.role, 'student');
});
