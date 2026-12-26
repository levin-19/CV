/**
 * Finds what the assistant may use to answer one student:
 * their own notes, and the course work and resources they can already open.
 */
const Note = require('../models/Note');
const Assignment = require('../models/Assignment');
const Resource = require('../models/Resource');
const Exam = require('../models/Exam');
const Course = require('../models/Course');
const Submission = require('../models/Submission');
const { approvedCourseIds, visibleItemsFilter } = require('../utils/access');
const { canRead, getSaved, readAndSave } = require('./fileText');

const BUDGET = 60_000;       // characters of material sent with one question
const CHUNK = 1_800;
const NEW_FILES_PER_QUESTION = 4; // reading a PDF takes time, so spread it over questions

/** Everything the student can study from, newest first. */
const listDocuments = async (user, { includeNotes }) => {
    const courseIds = await approvedCourseIds(user);
    const [notes, assignments, resources] = await Promise.all([
        includeNotes ? Note.find({ user: user._id }).sort({ updatedAt: -1 }).limit(300) : [],
        Assignment.find({ course: { $in: courseIds } }).sort({ updatedAt: -1 }).limit(100),
        Resource.find(await visibleItemsFilter(user)).sort({ updatedAt: -1 }).limit(100)
    ]);
    return [
        ...notes.map((n) => ({
            key: `note:${n._id}`, title: n.title, kind: 'Note', url: '/notes.html',
            text: n.content, files: n.attachments
        })),
        ...assignments.map((a) => ({
            key: `assignment:${a._id}`, title: a.title, kind: 'Assignment', url: '/assignments.html',
            text: a.description || '', files: a.attachments
        })),
        ...resources.map((r) => ({
            key: `resource:${r._id}`, title: r.title, kind: 'Resource', url: r.url,
            text: r.description || '', files: r.attachments
        }))
    ];
};

const split = (text) => {
    const parts = [];
    let rest = text.trim();
    while (rest.length > CHUNK) {
        const breakAt = Math.max(rest.lastIndexOf('\n', CHUNK), rest.lastIndexOf('. ', CHUNK), rest.lastIndexOf('।', CHUNK));
        const end = breakAt > CHUNK / 2 ? breakAt + 1 : CHUNK;
        parts.push(rest.slice(0, end));
        rest = rest.slice(end).trim();
    }
    if (rest) parts.push(rest);
    return parts;
};

const toChunks = async (documents) => {
    const files = documents.flatMap((d) => d.files).filter((f) => canRead(f.filename));
    const saved = await getSaved(files.map((f) => f.url));
    const unread = files.filter((f) => !saved.has(f.url));
    await Promise.all(unread.slice(0, NEW_FILES_PER_QUESTION).map(async (f) => saved.set(f.url, await readAndSave(f.url))));

    const chunks = documents.flatMap((d) => [
        ...split(d.text).map((text) => ({ label: `${d.kind}: ${d.title}`, url: d.url, text })),
        ...d.files.flatMap((f) => (saved.get(f.url) || []).flatMap((page, i) => split(page).map((text) => (
            /\.pdf$/i.test(f.filename)
                ? { label: `${f.filename}, page ${i + 1}`, url: `${f.url}#page=${i + 1}`, text }
                : { label: f.filename, url: f.url, text }
        ))))
    ]);
    return { chunks, unreadFiles: Math.max(0, unread.length - NEW_FILES_PER_QUESTION) };
};

// \p{M} keeps Bangla vowel signs attached to their letters
const words = (text) => (text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || []).filter((w) => w.length > 1);

/** Best matches first (BM25). Ties keep their order, which is newest first. */
const rank = (chunks, query) => {
    const terms = [...new Set(words(query))];
    const counted = chunks.map((chunk) => {
        const counts = new Map();
        const list = words(`${chunk.label} ${chunk.text}`);
        for (const w of list) counts.set(w, (counts.get(w) || 0) + 1);
        return { chunk, counts, length: list.length };
    });
    const average = counted.reduce((sum, c) => sum + c.length, 0) / (counted.length || 1) || 1;
    const weight = new Map(terms.map((t) => {
        const n = counted.filter((c) => c.counts.has(t)).length;
        return [t, Math.log(1 + (counted.length - n + 0.5) / (n + 0.5))];
    }));
    return counted
        .map(({ chunk, counts, length }) => ({
            chunk,
            score: terms.reduce((sum, t) => {
                const f = counts.get(t) || 0;
                return sum + weight.get(t) * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * length / average));
            }, 0)
        }))
        .sort((a, b) => b.score - a.score)
        .map((x) => x.chunk);
};

/** Returns numbered sources that fit the budget. */
const findSources = async (user, { query, includeNotes, focus }) => {
    let documents = await listDocuments(user, { includeNotes: includeNotes || Boolean(focus) });
    if (focus) documents = documents.filter((d) => d.key === focus);
    const { chunks, unreadFiles } = await toChunks(documents);

    const total = chunks.reduce((sum, c) => sum + c.text.length, 0);
    const picked = [];
    let left = BUDGET;
    for (const chunk of total > BUDGET ? rank(chunks, query) : chunks) {
        if (chunk.text.length > left) break;
        left -= chunk.text.length;
        picked.push(chunk);
    }
    return {
        sources: picked.map((chunk, i) => ({ n: i + 1, ...chunk })),
        incomplete: picked.length < chunks.length || unreadFiles > 0
    };
};

/** Courses, open work and exams. Names, emails and grades are deliberately left out. */
const getSchedule = async (user) => {
    const courseIds = await approvedCourseIds(user);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const [courses, courseWork, personal, done, exams] = await Promise.all([
        Course.find({ _id: { $in: courseIds } }).select('courseCode courseName'),
        Assignment.find({ course: { $in: courseIds } }).populate('course', 'courseCode').sort({ dueDate: -1 }).limit(60),
        Assignment.find({ user: user._id, course: null, status: { $in: ['pending', 'in-progress'] } }).sort({ dueDate: 1 }).limit(30),
        Submission.find({ student: user._id, status: { $in: ['submitted', 'graded'] } }).distinct('assignment'),
        Exam.find({ ...(await visibleItemsFilter(user)), date: { $gte: today } }).sort({ date: 1 }).limit(30)
    ]);
    const finished = new Set(done.map(String));
    const day = (date) => date.toISOString().slice(0, 10);
    return {
        courses: courses.map((c) => `${c.courseCode} ${c.courseName}`),
        openAssignments: [
            ...courseWork.filter((a) => !finished.has(String(a._id))).map((a) => ({
                title: a.title, course: a.course?.courseCode, subject: a.subject, due: day(a.dueDate), graded: true
            })),
            ...personal.map((a) => ({ title: a.title, subject: a.subject, due: day(a.dueDate), graded: false }))
        ].sort((a, b) => a.due.localeCompare(b.due)),
        upcomingExams: exams.map((e) => ({
            subject: e.subject, type: e.examType, date: day(e.date), time: e.time, syllabus: e.syllabus?.slice(0, 500)
        }))
    };
};

module.exports = { listDocuments, findSources, getSchedule, rank, split };
