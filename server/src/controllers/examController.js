/** Exam schedule. Faculty publish exams and can change only their own; students can only read. */
const Exam = require('../models/Exam');
const { pick, fail } = require('../utils/request');
const { same, teaches, canSeeCourseItem, visibleItemsFilter } = require('../utils/access');

const FIELDS = ['subject', 'course', 'examType', 'date', 'time', 'duration', 'venue', 'roomNumber',
    'totalMarks', 'instructions', 'syllabus', 'semester'];

const present = (exam, user) => ({ ...exam.toObject(), canManage: user.role === 'faculty' && same(exam.createdBy, user) });

const readValues = async (req) => {
    const values = pick(req.body, FIELDS);
    if (values.course === '') values.course = null;
    const allowed = !values.course || (await teaches(req.user, values.course));
    return { values, allowed };
};

const getExams = async (req, res, next) => {
    try {
        const filter = await visibleItemsFilter(req.user);
        if (req.query.upcoming === 'true') filter.date = { $gte: new Date() };
        const exams = await Exam.find(filter).sort({ date: 1, time: 1 });
        res.json({ success: true, count: exams.length, data: exams.map((e) => present(e, req.user)) });
    } catch (error) {
        next(error);
    }
};

const getExam = async (req, res, next) => {
    try {
        const exam = await Exam.findById(req.params.id);
        if (!exam || !(await canSeeCourseItem(req.user, exam))) return fail(res, 404, 'Exam not found');
        res.json({ success: true, data: present(exam, req.user) });
    } catch (error) {
        next(error);
    }
};

const createExam = async (req, res, next) => {
    try {
        const { values, allowed } = await readValues(req);
        if (!allowed) return fail(res, 403, 'You can only add exams to a course you teach');
        const exam = await Exam.create({ ...values, createdBy: req.user._id });
        res.status(201).json({ success: true, message: 'Exam created successfully', data: present(exam, req.user) });
    } catch (error) {
        next(error);
    }
};

const loadOwn = async (req, res) => {
    const exam = await Exam.findById(req.params.id);
    if (!exam) return void fail(res, 404, 'Exam not found');
    if (!same(exam.createdBy, req.user)) return void fail(res, 403, 'You can only change exams you created');
    return exam;
};

const updateExam = async (req, res, next) => {
    try {
        const exam = await loadOwn(req, res);
        if (!exam) return;
        const { values, allowed } = await readValues(req);
        if (!allowed) return fail(res, 403, 'You can only add exams to a course you teach');
        exam.set(values);
        await exam.save();
        res.json({ success: true, message: 'Exam updated successfully', data: present(exam, req.user) });
    } catch (error) {
        next(error);
    }
};

const deleteExam = async (req, res, next) => {
    try {
        const exam = await loadOwn(req, res);
        if (!exam) return;
        await exam.deleteOne();
        res.json({ success: true, message: 'Exam deleted successfully', data: {} });
    } catch (error) {
        next(error);
    }
};

module.exports = { getExams, getExam, createExam, updateExam, deleteExam };
